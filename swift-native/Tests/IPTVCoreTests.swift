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
}
