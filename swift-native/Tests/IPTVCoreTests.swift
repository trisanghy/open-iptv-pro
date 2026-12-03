import XCTest
import Foundation
@testable import OpenIPTVCore

final class IPTVCoreTests: XCTestCase {
    private let sample = """
    #EXTM3U
    #EXTINF:-1 tvg-id="vtv1.vn" tvg-logo="https://img.example/vtv1.png" group-title="VTV",VTV1 HD
    https://media.example/vtv1/index.m3u8
    #EXTINF:-1 tvg-id="vtv1.vn" group-title="VTV",VTV1 HD
    https://backup.example/vtv1.m3u8
    #EXTINF:-1 tvg-id="vtv3.vn" group-title="VTV",VTV3 HD
    https://media.example/vtv3.m3u8
    #EXTINF:-1 group-title="Địa phương",Lào Cai TV
    https://local.example/lc.m3u8
    """
    func test01BOMAndUTF8() throws {
        let c = try IPTVParser.parse(data: Data(("\u{feff}" + sample).utf8))
        XCTAssertEqual(c.count, 3)
    }
    func test02Metadata() throws {
        let c = try IPTVParser.parse(text: sample)[0]
        XCTAssertEqual(c.tvgID, "vtv1.vn")
        XCTAssertEqual(c.logo, "https://img.example/vtv1.png")
        XCTAssertEqual(c.group, "VTV")
    }
    func test03Alternates() throws {
        let c = try IPTVParser.parse(text: sample)[0]
        XCTAssertEqual(c.alternates, ["https://backup.example/vtv1.m3u8"])
    }
    func test04DistinctGroups() throws {
        let c = try IPTVParser.parse(text: sample)
        XCTAssertEqual(c[2].group, "Địa phương")
    }
    func test05MissingExtinf() throws {
        let c = try IPTVParser.parse(text: "#EXTM3U\nhttps://one.example/test.m3u8")
        XCTAssertEqual(c[0].name, "one.example")
    }
    func test06EXTGRP() throws {
        let c = try IPTVParser.parse(text: "#EXTM3U\n#EXTINF:-1,News\n#EXTGRP:Tin tức\nhttps://a.example/x")
        XCTAssertEqual(c[0].group, "Tin tức")
    }
    func test07TvgNameFallback() throws {
        let c = try IPTVParser.parse(text: "#EXTINF:-1 tvg-name=\"VTV10\",\nhttps://a.example/x")
        XCTAssertEqual(c[0].name, "VTV10")
    }
    func test08EncodedCommaInTitle() throws {
        let c = try IPTVParser.parse(text: "#EXTINF:-1 group-title=\"News, Arts\",VTV, Truyền hình\nhttps://a.example/x")
        XCTAssertEqual(c[0].group, "News, Arts")
    }
    func test09URLValidation() {
        XCTAssertFalse(IPTVParser.allowedStream("file:///etc/passwd"))
        XCTAssertFalse(IPTVParser.allowedStream("javascript:alert(1)"))
        XCTAssertFalse(IPTVParser.allowedStream("udp://239.2.2.1:1234"))
        XCTAssertTrue(IPTVParser.allowedStream("https://a.example/live.m3u8"))
    }
    func test10NoValidStreams() {
        XCTAssertThrowsError(try IPTVParser.parse(text: "#EXTM3U\nfile:///tmp/test.m3u8"))
    }
    func test11VietnameseSearchWithoutTone() {
        XCTAssertEqual(IPTVParser.folded("Truyền hình Đà Nẵng"), "truyen hinh da nang")
        XCTAssertTrue(IPTVParser.folded("ĐÀ NẴNG TV").contains("da nang"))
    }
    func test12StableIDs() {
        let a = IPTVChannel(name: "VTV", group: "News", url: "https://x.example")
        let b = IPTVChannel(name: "VTV", group: "News", url: "https://x.example")
        XCTAssertEqual(a.id, b.id)
    }
    func test13DifferentChannelsDifferentIDs() {
        let a = IPTVChannel(name: "VTV1", group: "News", url: "https://x.example")
        let b = IPTVChannel(name: "VTV2", group: "News", url: "https://x.example")
        XCTAssertNotEqual(a.id, b.id)
    }
    func test14DuplicateURLExcluded() throws {
        let c = try IPTVParser.parse(text: sample + "\n#EXTINF:-1 group-title=\"VTV\",VTV1 HD\nhttps://backup.example/vtv1.m3u8")
        XCTAssertEqual(c[0].alternates.count, 1)
    }
    func test15ExportRoundTrip() throws {
        let c = try IPTVParser.parse(text: sample)
        let again = try IPTVParser.parse(text: IPTVParser.export(c))
        XCTAssertEqual(c.count, again.count)
        XCTAssertEqual(c[0].alternates, again[0].alternates)
    }
    func test16LibraryCodable() throws {
        var lib = IPTVLibraryData()
        lib.channels = try IPTVParser.parse(text: sample)
        lib.sources = [IPTVSource(name: "Thử", address: "local", channelIDs: lib.channels.map(\.id))]
        lib.favoriteIDs = [lib.channels[0].id]
        let data = try JSONEncoder().encode(lib)
        let later = try JSONDecoder().decode(IPTVLibraryData.self, from: data)
        XCTAssertEqual(later.favoriteIDs, lib.favoriteIDs)
        XCTAssertEqual(later.sources[0].count, 3)
    }
    func test17EPGTimezone() {
        let d = EPGParser.date("20261201080000 +0700")
        XCTAssertEqual(d, EPGParser.date("20261201010000 +0000"))
    }
    func test18EPGCurrentNext() throws {
        let xml = """
        <tv><programme channel="vtv1.vn" start="20261201190000 +0700" stop="20261201200000 +0700"><title>Thời sự</title></programme>
        <programme channel="vtv1.vn" start="20261201200000 +0700" stop="20261201210000 +0700"><title>Phim truyện</title><desc>Tập 3</desc></programme></tv>
        """
        let programs = try EPGParser.parse(Data(xml.utf8))
        let c = try IPTVParser.parse(text: sample)[0]
        let now = try XCTUnwrap(EPGParser.date("20261201194500 +0700"))
        let current = EPGParser.currentAndNext(for: c, programs: programs, now: now)
        XCTAssertEqual(current.0?.title, "Thời sự")
        XCTAssertEqual(current.1?.title, "Phim truyện")
        XCTAssertEqual(current.1?.description, "Tập 3")
    }
    func test19NoProgramAtOtherTime() throws {
        let xml = "<tv><programme channel=\"vtv1.vn\" start=\"20261201190000 +0700\" stop=\"20261201200000 +0700\"><title>Thời sự</title></programme></tv>"
        let parsed = try EPGParser.parse(Data(xml.utf8))
        let current = EPGParser.currentAndNext(for: try IPTVParser.parse(text: sample)[0], programs: parsed, now: Date(timeIntervalSince1970: 0))
        XCTAssertNil(current.0)
        XCTAssertNotNil(current.1)
    }
    func test20MalformedXMLRejected() {
        XCTAssertThrowsError(try EPGParser.parse(Data("<tv><programme".utf8)))
    }

    func test21RustBackupImport() throws {
        let primary: [String: Any] = ["sources": [["id":"s","name":"Rust","origin":"https://example.org/list","enabled":false]],
            "channels": [["id":"c","sourceId":"s","name":"VTV1 HD","url":"https://example.org/live","tvgId":"vtv1.vn"],["sourceId":"s","url":"file:///tmp/test"]],
            "favoriteKeys":["name:vtv1"],"current":"c"]
        let encoded = String(data: try JSONSerialization.data(withJSONObject: primary), encoding: .utf8)!
        let envelope: [String:Any] = ["magic":"open-iptv-pro-backup","formatVersion":1,"storage":["open-iptv-pro-4":encoded],"snapshotFiles":[:]]
        let result = try RustLibraryMigration.decode(JSONSerialization.data(withJSONObject:envelope))
        XCTAssertEqual(result.library.channels.count,1)
        XCTAssertEqual(result.library.favoriteIDs.count,1)
        XCTAssertEqual(result.skippedChannels,1)
        XCTAssertEqual(result.library.disabledSourceIDs?.count,1)
        XCTAssertNotNil(result.library.lastChannelID)
    }
    func test22RejectBadBackup() { XCTAssertThrowsError(try RustLibraryMigration.decode(Data("{}".utf8))) }
    func test23SearchTypoAndEPG() {
        let c = IPTVChannel(name:"Hanoi TV",group:"Tin tức",url:"https://example.org/live")
        XCTAssertTrue(ChannelSearch.matches("hano",channel:c))
        XCTAssertTrue(ChannelSearch.matches("thoi su",channel:c,programs:["Thời sự 19h"]))
        XCTAssertTrue(ChannelSearch.matches("hanoii",channel:c))
        XCTAssertFalse(ChannelSearch.matches("VTV2",channel:IPTVChannel(name:"VTV1",group:"TV",url:"https://example.org")))
    }

    func test24StallWatchdogUsesElapsedWallClock() {
        var watchdog = PlaybackStallWatchdog()
        XCTAssertFalse(watchdog.observe(waiting:true, now:100))
        XCTAssertFalse(watchdog.observe(waiting:true, now:111.9))
        XCTAssertTrue(watchdog.observe(waiting:true, now:112))
        XCTAssertFalse(watchdog.observe(waiting:true, now:113))
    }
    func test25StallWatchdogResetsOnRecoveryOrPause() {
        var watchdog = PlaybackStallWatchdog()
        XCTAssertFalse(watchdog.observe(waiting:true, now:100))
        XCTAssertFalse(watchdog.observe(waiting:false, now:111))
        XCTAssertFalse(watchdog.observe(waiting:true, now:150))
        XCTAssertTrue(watchdog.observe(waiting:true, now:162))
    }
    func test26StallWatchdogResetsWhenOpeningAnotherLink() {
        var watchdog = PlaybackStallWatchdog()
        XCTAssertFalse(watchdog.observe(waiting:true, now:100))
        watchdog.reset()
        XCTAssertFalse(watchdog.observe(waiting:true, now:120))
        XCTAssertTrue(watchdog.observe(waiting:true, now:132))
    }

    func test27EPGDisplayNameMapping() throws {
        let xml = """
        <tv><channel id="custom-one"><display-name>VTV1 HD</display-name></channel>
        <programme channel="custom-one" start="20261201190000 +0700" stop="20261201200000 +0700">
        <title>Thời sự</title></programme></tv>
        """
        let doc = try EPGParser.parseDocument(Data(xml.utf8))
        let index = EPGIndex(doc)
        let c = IPTVChannel(name:"VTV1",group:"TV",url:"https://example.org")
        XCTAssertEqual(index.station(for:c),"custom-one")
    }
    func test28EPGAmbiguousAliasAndManualMapping() {
        let now = Date(), stop = now.addingTimeInterval(3600)
        let doc = EPGDocument(programs:[
            IPTVProgram(channelID:"one",start:now,stop:stop,title:"A"),
            IPTVProgram(channelID:"two",start:now,stop:stop,title:"B")
        ],aliases:["one":["VTV HD"],"two":["VTV"]])
        let i = EPGIndex(doc), c = IPTVChannel(name:"VTV",group:"TV",url:"https://example.org")
        XCTAssertNil(i.station(for:c))
        XCTAssertEqual(i.station(for:c,manual:"two"),"two")
    }
    func test29EPGOffsetAndOverlappingWindow() {
        let start = Date(timeIntervalSince1970:10000)
        let doc = EPGDocument(programs:[IPTVProgram(channelID:"one",start:start,stop:start.addingTimeInterval(3600),title:"A")])
        let i = EPGIndex(doc), c = IPTVChannel(name:"TV",group:"TV",url:"https://example.org",tvgID:"one")
        let items = i.schedule(for:c,offsetMinutes:60,from:start.addingTimeInterval(4000),to:start.addingTimeInterval(5000))
        XCTAssertEqual(items.count,1)
        XCTAssertEqual(items.first?.start,start.addingTimeInterval(3600))
    }
    func test30EPGFilmTitleAndSubtitle() throws {
        let xml = """
        <tv><programme channel="one" start="20261201190000 +0700" stop="20261201200000 +0700">
        <title>Phim truyện</title><sub-title>Tình yêu trong ngõ nhỏ - Tập 21</sub-title>
        <desc>Nội dung tóm tắt. Không phải tên phim.</desc></programme></tv>
        """
        let doc = try EPGParser.parseDocument(Data(xml.utf8))
        XCTAssertEqual(doc.programs.first?.title,"Phim truyện: Tình yêu trong ngõ nhỏ - Tập 21")
        XCTAssertEqual(EPGDocument.detailedTitle("Phim truyện",description:"Đây là một câu. Đây là nội dung.",subtitle:""),"Phim truyện")
    }
    func test31EPGCacheRoundTrip() throws {
        let now = Date()
        let doc = EPGDocument(programs:[IPTVProgram(channelID:"one",start:now,stop:now.addingTimeInterval(60),title:"A")],aliases:["one":["VTV1"]])
        let copy = try JSONDecoder().decode(EPGDocument.self,from:JSONEncoder().encode(doc))
        XCTAssertEqual(copy.programs,doc.programs)
        XCTAssertEqual(copy.aliases,doc.aliases)
    }
    func test32ManualChannelReorder() {
        let a = IPTVChannel(name:"A",group:"1",url:"https://a.example")
        let b = IPTVChannel(name:"B",group:"2",url:"https://b.example")
        let c = IPTVChannel(name:"C",group:"1",url:"https://c.example")
        var list = [a,b,c]
        XCTAssertTrue(ChannelOrder.move(&list,from:a.id,to:c.id))
        XCTAssertEqual(list.map(\.name),["B","C","A"])
        XCTAssertTrue(ChannelOrder.move(&list,from:a.id,to:b.id))
        XCTAssertEqual(list.map(\.name),["A","B","C"])
        XCTAssertFalse(ChannelOrder.move(&list,from:"missing",to:c.id))
    }
    func test33LibraryGuideSettingsPersistence() throws {
        var lib = IPTVLibraryData()
        lib.epgOffsetMinutes = 60; lib.epgMappings = ["a":"one"]; lib.channelSort = "manual"
        let copy = try JSONDecoder().decode(IPTVLibraryData.self,from:JSONEncoder().encode(lib))
        XCTAssertEqual(copy.epgOffsetMinutes,60)
        XCTAssertEqual(copy.epgMappings?["a"],"one")
        XCTAssertEqual(copy.channelSort,"manual")
    }

    func test34RustHallucinationFilter() {
        XCTAssertTrue(ASRQuality.knownGhienMiGoOutro("Hãy subcribe cho kênh nghiền mì gõ"))
        XCTAssertFalse(ASRQuality.knownGhienMiGoOutro("Hãy đăng ký kênh thông tin chính thức của đài."))
        XCTAssertFalse(ASRQuality.knownGhienMiGoOutro("Phóng sự giới thiệu nghệ sĩ Ghiền Mì Gõ."))
    }
    func test35RustMediaSignature() {
        var ts = Data(repeating:0,count:600); ts[0]=0x47; ts[188]=0x47; ts[376]=0x47
        XCTAssertTrue(MediaLinkChecker.signature(ts,kind:"application/octet-stream"))
        XCTAssertFalse(MediaLinkChecker.signature(Data(("<html>"+String(repeating:"a",count:600)).utf8),kind:"video/mp2t"))
    }
    func test36RustMediaReferences() {
        let base=URL(string:"https://example.com/a/live.m3u8")!
        XCTAssertEqual(MediaLinkChecker.references("#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=700000\nlow/index.m3u8",master:true),["low/index.m3u8"])
        XCTAssertEqual(MediaLinkChecker.resolve(base,"new.ts")?.absoluteString,"https://example.com/a/new.ts")
        XCTAssertNil(MediaLinkChecker.resolve(base,"file:///tmp/test"))
    }
    func test37RustMasterAndLatestSegment() async {
        let result=await MediaLinkChecker.check("https://example.com/master.m3u8") { url in
            if url.path == "/master.m3u8" { return MediaProbe(200,url,"",Data("#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=700000\nlive.m3u8".utf8)) }
            if url.path == "/live.m3u8" { return MediaProbe(200,url,"",Data("#EXTM3U\n#EXT-X-TARGETDURATION:5\n#EXTINF:5,\nold.ts\n#EXTINF:5,\nnew.ts".utf8)) }
            if url.path == "/new.ts" {
                var b=Data(repeating:0,count:600); b[0]=0x47; b[188]=0x47; b[376]=0x47
                return MediaProbe(200,url,"",b)
            }
            return MediaProbe(404,url)
        }
        XCTAssertEqual(result.status,.alive)
    }
    func test38Rust404And403() async {
        let dead=await MediaLinkChecker.check("https://example.com/gone"){MediaProbe(404,$0)}
        let uncertain=await MediaLinkChecker.check("https://example.com/forbidden"){MediaProbe(403,$0)}
        XCTAssertEqual(dead.status,.dead); XCTAssertEqual(dead.rounds,2); XCTAssertEqual(uncertain.status,.uncertain)
    }
    func test39RustEmptyHLS() async {
        let result=await MediaLinkChecker.check("https://example.com/live.m3u8"){MediaProbe(200,$0,"application/vnd.apple.mpegurl",Data("#EXTM3U\n#EXT-X-TARGETDURATION:5".utf8))}
        XCTAssertEqual(result.status,.uncertain)
    }
    func test40DurableStoreRecovery() throws {
        let dir=FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at:dir) }
        let store=DurableLibraryStore(target:dir.appendingPathComponent("library-v1.json"))
        var lib=IPTVLibraryData(); lib.preferredTheme="light"; try store.save(lib)
        lib.preferredTheme="dark"; try store.save(lib)
        XCTAssertEqual(try store.load().library.preferredTheme,"dark")
        try Data("broken".utf8).write(to:store.target)
        let restored=try store.load()
        XCTAssertTrue(restored.recovered); XCTAssertEqual(restored.library.preferredTheme,"light")
        try store.save(lib)
        XCTAssertEqual(try store.load().library.preferredTheme,"dark")
    }
    func test41RustAppearanceModes() {
        XCTAssertEqual(RustAppearance(saved: "invalid"), .auto)
        XCTAssertEqual(RustAppearance.auto.resolved(systemDark: true), .dark)
        XCTAssertEqual(RustAppearance.auto.resolved(systemDark: false), .light)
        XCTAssertEqual(RustAppearance.amoled.palette, [0x000000, 0x080808, 0x151515, 0x303036])
    }
    func test42RecentChannelHistory() {
        XCTAssertEqual(RecentChannelHistory.recording("b", in: ["a","b","a","c"], limit: 3), ["b","a","c"])
        XCTAssertEqual(RecentChannelHistory.recording("d", in: ["a","b","c"], limit: 2), ["d","a"])
    }
    func test43RecentAndAppearancePersistence() throws {
        let channels = try IPTVParser.parse(text: sample)
        var library = IPTVLibraryData()
        library.preferredTheme = "amoled"
        library.recentChannelIDs = [channels[2].id, "missing", channels[0].id]
        let loaded = try JSONDecoder().decode(IPTVLibraryData.self, from: JSONEncoder().encode(library))
        XCTAssertEqual(loaded.preferredTheme, "amoled")
        XCTAssertEqual(RecentChannelHistory.visible(loaded.recentChannelIDs ?? [], channels: [channels[0], channels[1]]).map(\.id), [channels[0].id])
    }
    func test44RustDVRTimeBounds() {
        let now = Date(timeIntervalSince1970: 1000)
        XCTAssertTrue(DVRPolicy.valid(start:now,end:now.addingTimeInterval(60),now:now))
        XCTAssertFalse(DVRPolicy.valid(start:now,end:now.addingTimeInterval(59),now:now))
        XCTAssertFalse(DVRPolicy.valid(start:now,end:now.addingTimeInterval(28801),now:now))
        XCTAssertFalse(DVRPolicy.valid(start:now.addingTimeInterval(-31),end:now.addingTimeInterval(120),now:now))
    }
    func test45RustDVROverlap() {
        let now = Date(timeIntervalSince1970: 1000)
        let end = now.addingTimeInterval(60)
        XCTAssertTrue(DVRPolicy.overlaps(start:now,end:end,otherStart:now.addingTimeInterval(30),otherEnd:end.addingTimeInterval(60)))
        XCTAssertFalse(DVRPolicy.overlaps(start:now,end:end,otherStart:end,otherEnd:end.addingTimeInterval(60)))
    }
    func test46RustDVRArgumentsAndName() {
        XCTAssertEqual(DVRPolicy.safeFile("../../hello\\evil"),"helloevil")
        let args = DVRPolicy.arguments(url:"https://example.com/live",seconds:60,destination:"clip.partial.mp4")
        XCTAssertTrue(args.contains("+faststart")); XCTAssertTrue(args.contains("mp4")); XCTAssertEqual(args.last,"clip.partial.mp4")
    }
    func test47RustDVRPendingBackup() throws {
        let row = DVRPendingBackup.Entry(channelId:"1",channelName:"TV",title:"News",url:"https://example.com/live",startAt:100000,endAt:160000)
        let source = DVRPendingBackup(pending:[row])
        let decoded = try DVRPendingBackup.decode(JSONEncoder().encode(source))
        XCTAssertEqual(decoded.version,1); XCTAssertEqual(decoded.pending.first?.title,"News")
        var bad = source; bad.version = 2
        XCTAssertThrowsError(try DVRPendingBackup.decode(JSONEncoder().encode(bad)))
    }

    func test48RustCatalogEndpoints() throws {
        let endpoint = try SmartCatalog.playlistEndpoint(.country,code:" VN ")
        XCTAssertEqual(endpoint.url.absoluteString,"https://iptv-org.github.io/iptv/countries/vn.m3u")
        XCTAssertEqual(endpoint.limit,3_000_000)
        XCTAssertThrowsError(try SmartCatalog.playlistEndpoint(.country,code:"../"))
        XCTAssertThrowsError(try SmartCatalog.playlistEndpoint(.category,code:"a/b"))
    }
    func test49RustCatalogOptions() throws {
        let data = Data(#"[{"code":"VN","name":"Vietnam","flag":"VN"},{"code":"bad","name":"Invalid"}]"#.utf8)
        XCTAssertEqual(try SmartCatalog.decodeOptions(data,kind:.country).map(\.code),["VN"])
        XCTAssertEqual(try SmartCatalog.bridgeOptions(data,kind:.country),[["code":"VN","name":"Vietnam","flag":"VN"]])
    }
    func test50RustCatalogStats() throws {
        let bytes = Data("#EXTM3U\n#EXTINF:-1,A\nhttps://example.com/a\n#EXTINF:-1,B\nhttps://example.com/a".utf8)
        let stats = try SmartCatalog.stats(bytes)
        XCTAssertEqual(stats.channels,1); XCTAssertEqual(stats.declared,2); XCTAssertEqual(stats.duplicateURLs,1)
        XCTAssertThrowsError(try SmartCatalog.stats(Data("not m3u".utf8)))
        let wire = try SmartCatalog.bridgePlaylist(bytes,kind:.country,code:"vn",fetchedAt:"fixture")
        XCTAssertEqual(wire["code"] as? String,"VN")
        XCTAssertEqual(wire["country"] as? String,"VN")
        XCTAssertEqual(wire["duplicateUrls"] as? Int,1)
        XCTAssertEqual(wire["provider"] as? String,"iptv-org · quốc gia")
        XCTAssertEqual(wire["content"] as? String,String(decoding:bytes,as:UTF8.self))
        XCTAssertThrowsError(try SmartCatalog.bridgePlaylist(bytes,kind:.country,code:"../",fetchedAt:"fixture"))
    }
    func test51RustCatalogTransportBoundary() {
        XCTAssertTrue(SmartCatalog.trustedEndpoint(URL(string:"https://iptv-org.github.io/api/countries.json")!))
        for raw in ["https://iptv-org.github.io.evil.example/a","http://iptv-org.github.io/a","https://127.0.0.1/a","https://u:p@iptv-org.github.io/a"] {
            XCTAssertFalse(SmartCatalog.trustedEndpoint(URL(string:raw)!))
        }
    }

    func test52RustRelayPaths() {
        XCTAssertTrue(RelayPolicy.allowedFile("live.m3u8",mode:.compatibility))
        XCTAssertTrue(RelayPolicy.allowedFile("segment_000123.ts",mode:.timeshift(8)))
        XCTAssertFalse(RelayPolicy.allowedFile("../segment_000123.ts",mode:.compatibility))
        XCTAssertFalse(RelayPolicy.allowedFile("segment_xxxxxx.ts",mode:.compatibility))
        XCTAssertNil(RelayPolicy.requestedFile("/wrong/live.m3u8",token:"secret",mode:.compatibility))
        XCTAssertEqual(RelayPolicy.requestedFile("/secret/live.m3u8",token:"secret",mode:.compatibility),"live.m3u8")
    }
    func test53RustTimeshiftArguments() throws {
        let folder = URL(fileURLWithPath:"/tmp/fixture")
        let args = try RelayPolicy.arguments(mode:.timeshift(32),source:"https://example.com/live",folder:folder)
        XCTAssertTrue(args.contains("384")); XCTAssertTrue(args.contains("copy"))
        XCTAssertEqual(args.last,"/tmp/fixture/rolling.m3u8")
        XCTAssertThrowsError(try RelayPolicy.arguments(mode:.timeshift(33),source:"https://example.com/live",folder:folder))
    }
    func test54RustCompatArguments() throws {
        let args = try RelayPolicy.arguments(mode:.compatibility,source:"https://example.com/live",folder:URL(fileURLWithPath:"/tmp/fixture"))
        XCTAssertTrue(args.contains("libx264")); XCTAssertTrue(args.contains("aac")); XCTAssertTrue(args.contains("ultrafast"))
        XCTAssertFalse(RelayPolicy.validSource("https://u:p@example.com/live"))
        XCTAssertFalse(RelayPolicy.validSource("file:///etc/passwd"))
    }


    func test55RustAccentStrictHex() {
        XCTAssertEqual(RustAccent.parse("#Ab12Ff"), 0xab12ff)
        for invalid in ["#abc", "bc7cff", "#GG1234", "#1234567", "#１２３４５６", " #123456"] {
            XCTAssertNil(RustAccent.parse(invalid))
        }
    }
    func test56RustAccentOptInAndFallback() {
        XCTAssertEqual(RustAccent.resolved(custom: false, value: "#123456"), RustAccent.stock)
        XCTAssertEqual(RustAccent.resolved(custom: true, value: "#123456"), 0x123456)
        XCTAssertEqual(RustAccent.resolved(custom: true, value: "invalid"), RustAccent.stock)
    }
    func test57RustAccentContrast() {
        XCTAssertEqual(RustAccent.foreground(for: 0xffffff), 0x111827)
        XCTAssertEqual(RustAccent.foreground(for: 0x000000), 0xffffff)
    }
    func test58RustDensitySavedFallback() {
        XCTAssertEqual(RustDensity(saved: "compact"), .compact)
        XCTAssertEqual(RustDensity(saved: "invalid"), .comfort)
    }

    func test59RustStylePresetRadius() {
        XCTAssertEqual(RustStylePreset.minimal.cardRadius, 3)
        XCTAssertEqual(RustStylePreset.material3.controlRadius, 24)
        XCTAssertEqual(RustStylePreset.liquid.cardRadius, 19)
        XCTAssertEqual(RustStylePreset.softgray.cardRadius, 15)
        XCTAssertEqual(RustStylePreset.softgray.controlRadius, 10)
        XCTAssertEqual(RustStylePreset.softgray.palette(appearance: .light), [0x18191e, 0x24252d, 0x2e303a, 0x383943])
        XCTAssertEqual(RustStylePreset.softgray.primary(appearance: .dark, custom: false, value: ""), 0xa5abc9)
    }
    func test60RustStylePresetAccent() {
        XCTAssertEqual(RustStylePreset.hig.primary(appearance: .light, custom: false, value: ""), 0x007aff)
        XCTAssertEqual(RustStylePreset.hig.primary(appearance: .dark, custom: true, value: "#123456"), 0x123456)
        XCTAssertEqual(RustStylePreset(saved: "unknown"), .current)
    }

    func test61PlaybackAwakeOnlyReadyPlayingSource() {
        XCTAssertTrue(PlaybackAwakePolicy.shouldInhibit(hasSource: true, ready: true, playing: true, ended: false, wantsPlayback: true))
        XCTAssertFalse(PlaybackAwakePolicy.shouldInhibit(hasSource: false, ready: true, playing: true, ended: false, wantsPlayback: true))
        XCTAssertFalse(PlaybackAwakePolicy.shouldInhibit(hasSource: true, ready: false, playing: true, ended: false, wantsPlayback: true))
    }
    func test62PlaybackAwakePauseEndAndIntent() {
        XCTAssertFalse(PlaybackAwakePolicy.shouldInhibit(hasSource: true, ready: true, playing: false, ended: false, wantsPlayback: true))
        XCTAssertFalse(PlaybackAwakePolicy.shouldInhibit(hasSource: true, ready: true, playing: true, ended: true, wantsPlayback: true))
        XCTAssertFalse(PlaybackAwakePolicy.shouldInhibit(hasSource: true, ready: true, playing: true, ended: false, wantsPlayback: false))
    }

    func test63RustAutoTimeshiftEligibilityAndSingleAttempt() {
        var state = AutoTimeshiftPolicy(); state.visit("a")
        XCTAssertFalse(state.shouldStart(enabled: false, available: true, livePlaying: true, relayBusy: false))
        XCTAssertFalse(state.shouldStart(enabled: true, available: false, livePlaying: true, relayBusy: false))
        XCTAssertFalse(state.shouldStart(enabled: true, available: true, livePlaying: false, relayBusy: false))
        XCTAssertFalse(state.shouldStart(enabled: true, available: true, livePlaying: true, relayBusy: true))
        XCTAssertTrue(state.shouldStart(enabled: true, available: true, livePlaying: true, relayBusy: false))
        XCTAssertFalse(state.shouldStart(enabled: true, available: true, livePlaying: true, relayBusy: false))
    }
    func test64RustAutoTimeshiftManualSuppressionAndChannelReset() {
        var state = AutoTimeshiftPolicy(); state.visit("a"); state.suppress(); state.visit("a")
        XCTAssertFalse(state.shouldStart(enabled: true, available: true, livePlaying: true, relayBusy: false))
        state.visit("b")
        XCTAssertTrue(state.shouldStart(enabled: true, available: true, livePlaying: true, relayBusy: false))
        state.visit(nil); state.visit("a"); state.markManualStart()
        XCTAssertFalse(state.shouldStart(enabled: true, available: true, livePlaying: true, relayBusy: false))
    }
    func test65RustAutoTimeshiftDurationBounds() {
        XCTAssertEqual(AutoTimeshiftPolicy.minutes(0), 10)
        XCTAssertEqual(AutoTimeshiftPolicy.minutes(33), 10)
        XCTAssertEqual(AutoTimeshiftPolicy.minutes(1), 1)
        XCTAssertEqual(AutoTimeshiftPolicy.minutes(32), 32)
    }
    func test66RustTimeshiftSeekWindowAndRewind() {
        let window = TimeshiftPlaybackPolicy.window(start: 0, end: 500, minutes: 5)!
        XCTAssertEqual(window.start, 200)
        XCTAssertEqual(window.available, 300)
        XCTAssertEqual(TimeshiftPlaybackPolicy.rewind(current: 205, seconds: 30, window: window), 200)
        XCTAssertNil(TimeshiftPlaybackPolicy.window(start: 4, end: 3, minutes: 10))
        XCTAssertNil(TimeshiftPlaybackPolicy.rewind(current: 1, seconds: 10,
            window: TimeshiftPlaybackPolicy.window(start: 0, end: 1, minutes: 10)!))
    }
    func test67RustLiveReturnWhileBufferPreparing() {
        XCTAssertEqual(TimeshiftPlaybackPolicy.liveAction(hasChannel: true, timeshift: true, seekable: 0), .original)
        XCTAssertEqual(TimeshiftPlaybackPolicy.liveAction(hasChannel: true, timeshift: false, seekable: 10), .seekEdge)
        XCTAssertEqual(TimeshiftPlaybackPolicy.liveAction(hasChannel: false, timeshift: true, seekable: 10), .unavailable)
    }
    func test68RustProgramReminderWindowAndExpiry() {
        let start = Date(timeIntervalSince1970: 1000000)
        let item = ProgramReminder(station: "vtv1", title: "News", channel: "VTV1", start: start)
        XCTAssertEqual(item.action(at: start.addingTimeInterval(-601)), .wait)
        XCTAssertEqual(item.action(at: start.addingTimeInterval(-600)), .deliver)
        XCTAssertEqual(item.action(at: start.addingTimeInterval(60)), .deliver)
        XCTAssertEqual(item.action(at: start.addingTimeInterval(61)), .wait)
        XCTAssertEqual(item.action(at: start.addingTimeInterval(86401)), .expire)
    }
    func test69RustProgramReminderDeduplicationAndPersistence() throws {
        let start = Date(timeIntervalSince1970: 1000000)
        let item = ProgramReminder(station: "vtv1", title: "News", channel: "VTV1", start: start)
        var items: [ProgramReminder] = []
        XCTAssertTrue(ProgramReminder.insert(item, into: &items, now: start.addingTimeInterval(-601)))
        XCTAssertFalse(ProgramReminder.insert(item, into: &items, now: start.addingTimeInterval(-601)))
        XCTAssertEqual(ProgramReminder.takeDue(&items, now: start.addingTimeInterval(-600)).count, 1)
        XCTAssertTrue(ProgramReminder.takeDue(&items, now: start).isEmpty)
        var library = IPTVLibraryData()
        library.programReminders = items
        let decoded = try JSONDecoder().decode(IPTVLibraryData.self, from: JSONEncoder().encode(library))
        XCTAssertEqual(decoded.programReminders, items)
    }
    func test70DisabledSourceCannotPlayThroughGuide() {
        var library = IPTVLibraryData()
        let a = IPTVSource(name: "A", address: "https://example.com/a", channelIDs: ["shared", "only-a"])
        let b = IPTVSource(name: "B", address: "https://example.com/b", channelIDs: ["shared"])
        library.sources = [a,b]
        library.disabledSourceIDs = [a.id]
        XCTAssertFalse(library.channelEnabled("only-a"))
        XCTAssertTrue(library.channelEnabled("shared"))
        XCTAssertFalse(library.channelEnabled("unknown"))
        library.disabledSourceIDs = [a.id,b.id]
        XCTAssertFalse(library.channelEnabled("shared"))
    }
    func test71HybridRendererStoreRejectsInvalidPayload() throws {
        XCTAssertThrowsError(try HybridRendererStore.validated("{\"sources\":[]}"))
        XCTAssertNoThrow(try HybridRendererStore.validated("{\"sources\":[],\"channels\":[]}"))
    }
    func test72HybridMigrationPreservesDisabledSourceAndFavorites() throws {
        var library = IPTVLibraryData()
        let channel = IPTVChannel(name:"VTV1",group:"TV",url:"https://example.com/live",alternates:["https://example.com/backup"])
        let source = IPTVSource(name:"Local",address:"file:///private/list.m3u",channelIDs:[channel.id])
        library.channels = [channel]; library.sources = [source]; library.disabledSourceIDs = [source.id]
        library.favoriteIDs = [channel.id]; library.lastChannelID = channel.id; library.resumeOnLaunch = true
        let raw = try XCTUnwrap(HybridRendererStore.migrate(library))
        let state = try XCTUnwrap(JSONSerialization.jsonObject(with:Data(raw.utf8)) as? [String:Any])
        XCTAssertEqual((state["sources"] as? [[String:Any]])?.first?["enabled"] as? Bool,false)
        XCTAssertEqual((state["sources"] as? [[String:Any]])?.first?["origin"] as? String,"Local")
        XCTAssertEqual(state["current"] as? String,"")
        XCTAssertEqual(state["favorites"] as? [String],[channel.url])
        XCTAssertEqual((state["alternates"] as? [String:[String]])?.values.first,channel.alternates)
    }
    func test73HybridEmptyNativeLibraryDoesNotOverwriteRenderer() throws {
        XCTAssertNil(try HybridRendererStore.migrate(IPTVLibraryData()))
    }
    func test74HybridXMLTVContract() throws {
        let xml = try HybridMediaPolicy.guideXML(Data("\u{feff}<tv><channel id=\"a\"/></tv>".utf8))
        XCTAssertTrue(xml.hasPrefix("<tv"))
        XCTAssertThrowsError(try HybridMediaPolicy.guideXML(Data("<html/>".utf8)))
        XCTAssertThrowsError(try HybridMediaPolicy.guideXML(Data([255])))
    }
    func test75HybridLiveAndVODClassification() {
        let live = HybridMediaPolicy.classify(url:"https://example.com/live",contentType:"application/vnd.apple.mpegurl",data:Data("#EXTM3U\n#EXT-X-TARGETDURATION:5".utf8))
        XCTAssertEqual(live.mode,"live"); XCTAssertFalse(live.seekable)
        let vod = HybridMediaPolicy.classify(url:"https://example.com/live.m3u8",contentType:"",data:Data("#EXTM3U\n#EXT-X-ENDLIST".utf8))
        XCTAssertEqual(vod.mode,"vod"); XCTAssertTrue(vod.seekable)
    }
    func test76HybridEventDASHAndMP4Classification() {
        let event = HybridMediaPolicy.classify(url:"https://example.com/live.m3u8",contentType:"",data:Data("#EXT-X-PLAYLIST-TYPE:EVENT".utf8))
        XCTAssertEqual(event.mode,"event"); XCTAssertTrue(event.seekable)
        XCTAssertEqual(HybridMediaPolicy.classify(url:"https://example.com/live.mpd",contentType:"",data:Data()).format,"dash")
        XCTAssertTrue(HybridMediaPolicy.classify(url:"https://example.com/file.mp4",contentType:"",data:Data()).vod)
    }
    func test77RustSafeRemoteAddresses() {
        for ip in ["0.0.0.0","127.0.0.1","10.1.2.3","169.254.169.254","192.168.1.1","172.16.1.2","100.64.1.1","198.18.1.2","192.0.2.1","198.51.100.1","203.0.113.1","224.0.0.1","::1","fe80::1","fc00::1","::ffff:127.0.0.1","2001:db8::1"] {
            XCTAssertFalse(HybridRemotePolicy.publicIP(ip), ip)
        }
        for ip in ["1.1.1.1","8.8.8.8","2606:4700:4700::1111"] { XCTAssertTrue(HybridRemotePolicy.publicIP(ip), ip) }
    }
    func test78RustSafeRemoteURLAndRedirect() {
        for raw in ["http://localhost/x","http://host.local/test","http://192.168.1.1/","http://2130706433/","http://[::1]/","file:///etc/passwd","https://user:pw@example.com/","http://127.000.000.001/","http://example.local./"] {
            XCTAssertFalse(HybridRemotePolicy.valid(URL(string:raw)!), raw)
        }
        let base = URL(string:"https://media.example.com/live")!
        XCTAssertTrue(HybridRemotePolicy.valid(base))
        XCTAssertEqual(HybridRemotePolicy.redirect(from:base,location:"/new")?.absoluteString,"https://media.example.com/new")
        XCTAssertNil(HybridRemotePolicy.redirect(from:base,location:"http://127.0.0.1/admin"))
        XCTAssertNil(HybridRemotePolicy.redirect(from:base,location:"http://cdn.example.com/new",httpsOnly:true))
    }
    func test79RustSafeRemoteRejectsMixedDNS() {
        XCTAssertTrue(HybridRemotePolicy.approvedDNS(["1.1.1.1","2606:4700:4700::1111"]))
        XCTAssertFalse(HybridRemotePolicy.approvedDNS(["1.1.1.1","127.0.0.1"]))
        XCTAssertFalse(HybridRemotePolicy.approvedDNS([]))
    }
}
