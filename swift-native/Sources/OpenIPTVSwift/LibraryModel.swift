import Foundation
import AppKit
import AVFoundation
import Combine
import UserNotifications
import OpenIPTVCore

@MainActor
final class LibraryModel: ObservableObject {
    @Published private(set) var library: IPTVLibraryData
    @Published var search = ""
    @Published var selectedGroup = "Tất cả"
    @Published var selectedSource: UUID?
    @Published var favoritesOnly = false
    @Published private(set) var epgDocument = EPGDocument()
    @Published var epgOffset = 0
    @Published var channelSort = "manual"
    private var epgIndex = EPGIndex(EPGDocument())
    var programs: [IPTVProgram] { epgDocument.programs }
    var epgStations: [String] { epgIndex.stationIDs }
    var epgLoadedAt: Date? { programs.isEmpty ? nil : epgDocument.loadedAt }
    private static var epgCacheURL: URL { storageURL.deletingLastPathComponent().appendingPathComponent("epg-v2.json") }
    @Published var working = false
    @Published var message = ""
    @Published var showError = false
    @Published var sourceURL = ""
    @Published var epgURL = ""
    @Published var appearance = RustAppearance.dark
    @Published var resumeOnLaunch = false
    @Published private(set) var linkResults: [String: String] = [:]
    @Published private(set) var checkingLinks = false
    @Published private(set) var linkProgress = 0
    private var linkTask: Task<Void,Never>?
    let player = PlayerController(supportsAutoTimeshift: true)
    private let speech = AVSpeechSynthesizer()
    private var playerUpdates: AnyCancellable?
    private var reminderTimer: AnyCancellable?

    private static var storageURL: URL {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return base.appendingPathComponent("OpenIPTVSwiftNative", isDirectory: true)
            .appendingPathComponent("library-v1.json")
    }
    init(resumePlayback: Bool = true) {
        do {
            let saved = try DurableLibraryStore(target:Self.storageURL).load()
            library = saved.library
            if saved.recovered { message = "Đã phục hồi thư viện từ bản trước." }
        } catch {
            library = IPTVLibraryData()
            message = "Không đọc được thư viện; file lỗi sẽ được bảo toàn khi lưu."
            showError = true
        }
        appearance = RustAppearance(saved: library.preferredTheme)
        epgURL = library.lastEPGURL ?? ""
        resumeOnLaunch = library.resumeOnLaunch ?? false
        epgOffset = max(-720, min(720, library.epgOffsetMinutes ?? 0))
        channelSort = library.channelSort ?? "manual"
        if let data = try? Data(contentsOf:Self.epgCacheURL), data.count <= 64 * 1024 * 1024,
           let cached = try? JSONDecoder().decode(EPGDocument.self, from:data) {
            epgDocument = cached; epgIndex = EPGIndex(cached)
        }
        playerUpdates = player.objectWillChange.sink { [weak self] _ in self?.objectWillChange.send() }
        if resumePlayback && resumeOnLaunch { resumeLast() }
        reminderTimer = Timer.publish(every: 30, on: .main, in: .common).autoconnect().sink { [weak self] _ in
            Task { @MainActor [weak self] in self?.checkReminders() }
        }
        checkReminders()
    }

    var channels: [IPTVChannel] { library.channels }
    var sources: [IPTVSource] { library.sources }
    var favoritesCount: Int { library.favoriteIDs.count }
    var groups: [String] {
        let list = Set(library.channels.map(\.group))
        return ["Tất cả"] + list.sorted { $0.localizedStandardCompare($1) == .orderedAscending }
    }
    var filteredChannels: [IPTVChannel] {
        let term = IPTVParser.folded(search)
        let enabled = Set(library.sources.filter { !(library.disabledSourceIDs ?? []).contains($0.id) }.flatMap(\.channelIDs))
        let now = Date()
        let activeEnd = now.addingTimeInterval(86400)
        let allowed: Set<String>? = selectedSource.flatMap { id in
            library.sources.first(where: { $0.id == id }).map { Set($0.channelIDs) }
        }
        let matched = library.channels.filter { c in
            if !enabled.contains(c.id) { return false }
            if favoritesOnly && !library.favoriteIDs.contains(c.id) { return false }
            if selectedGroup != "Tất cả" && selectedGroup != c.group { return false }
            if let allowed, !allowed.contains(c.id) { return false }
            if ChannelSearch.matches(term, channel: c) { return true }
            return !term.isEmpty && ChannelSearch.matches(term, channel:c,
                programs:epgIndex.schedule(for:c, manual:library.epgMappings?[c.id], offsetMinutes:epgOffset,
                    from:now, to:activeEnd).map(\.title))
        }
        switch channelSort {
        case "name": return matched.sorted { $0.name.localizedStandardCompare($1.name) == .orderedAscending }
        case "group": return matched.sorted {
            if $0.group == $1.group { return $0.name.localizedStandardCompare($1.name) == .orderedAscending }
            return $0.group.localizedStandardCompare($1.group) == .orderedAscending
        }
        default: return matched
        }
    }
    var enabledChannels: [IPTVChannel] {
        let ids = Set(library.sources.filter { sourceEnabled($0) }.flatMap(\.channelIDs))
        return library.channels.filter { ids.contains($0.id) }
    }
    var recentChannels: [IPTVChannel] { RecentChannelHistory.visible(library.recentChannelIDs ?? [], channels: enabledChannels) }
    var favoriteChannels: [IPTVChannel] { enabledChannels.filter { library.favoriteIDs.contains($0.id) } }
    var selectedChannel: IPTVChannel? { player.activeChannel }
    var isFavorite: Bool { selectedChannel.map { library.favoriteIDs.contains($0.id) } ?? false }

    func persist() {
        library.preferredTheme = appearance.rawValue
        library.resumeOnLaunch = resumeOnLaunch
        library.epgOffsetMinutes = epgOffset
        library.channelSort = channelSort
        let destination = Self.storageURL
        do {
            try DurableLibraryStore(target:destination).save(library)
        } catch { fail("Không lưu được dữ liệu: \(error.localizedDescription)") }
    }
    func fail(_ value: String) { message = value; showError = true; working = false }
    func select(_ channel: IPTVChannel) {
        guard library.channelEnabled(channel.id) else { fail("Nguồn của kênh đã tắt hoặc bị xóa."); return }
        player.play(channel)
        library.lastChannelID = channel.id
        library.recentChannelIDs = RecentChannelHistory.recording(channel.id, in: library.recentChannelIDs ?? [])
        persist()
    }
    var pendingReminders: [ProgramReminder] { (library.programReminders ?? []).filter { !$0.done } }
    func hasReminder(_ program: IPTVProgram) -> Bool {
        let key = ProgramReminder(station: program.channelID, title: program.title, channel: "", start: program.start).id
        return (library.programReminders ?? []).contains { $0.id == key }
    }
    func toggleReminder(_ program: IPTVProgram, channel: IPTVChannel) {
        let reminder = ProgramReminder(station: program.channelID, title: program.title, channel: channel.name, start: program.start)
        var items = library.programReminders ?? []
        if let index = items.firstIndex(where: { $0.id == reminder.id }) {
            items.remove(at: index)
            message = "Đã bỏ lịch nhắc: " + program.title
        } else {
            guard ProgramReminder.insert(reminder, into: &items, now: Date()) else { return }
            message = "Đã lưu nhắc trước 10 phút: " + program.title
            UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { _, _ in }
        }
        library.programReminders = items
        persist()
        checkReminders()
    }
    private func checkReminders() {
        var items = library.programReminders ?? []
        let previous = items
        let due = ProgramReminder.takeDue(&items, now: Date())
        if items != previous { library.programReminders = items; persist() }
        guard !due.isEmpty else { return }
        message = "Sắp chiếu: " + due.map { $0.channel + " · " + $0.title }.joined(separator: " | ")
        for reminder in due {
            let content = UNMutableNotificationContent()
            content.title = "Open IPTV Pro · Sắp chiếu"
            content.body = reminder.channel + " · " + reminder.title
            content.sound = .default
            UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: reminder.id, content: content, trigger: nil)) { _ in }
        }
    }
    func resumeLast() {
        guard let id = library.lastChannelID, let channel = library.channels.first(where: { $0.id == id }),
              library.sources.contains(where: { sourceEnabled($0) && $0.channelIDs.contains(id) }) else { return }
        select(channel)
    }
    func toggleFavorite() {
        guard let channel = selectedChannel else { return }
        toggleFavorite(channel)
    }
    func toggleFavorite(_ channel: IPTVChannel) {
        if library.favoriteIDs.contains(channel.id) { library.favoriteIDs.remove(channel.id) }
        else { library.favoriteIDs.insert(channel.id) }
        persist()
    }
    func moveChannel(_ id: String, to target: String) -> Bool {
        guard channelSort == "manual" else { return false }
        if ChannelOrder.move(&library.channels, from:id, to:target) { persist(); return true }
        return false
    }
    func moveChannel(_ channel: IPTVChannel, by step: Int) {
        let visible = filteredChannels
        guard let index = visible.firstIndex(where: {$0.id == channel.id}), visible.indices.contains(index+step) else { return }
        _ = moveChannel(channel.id, to:visible[index+step].id)
    }
    func cycleChannel(step: Int) {
        let list = filteredChannels
        guard !list.isEmpty else { return }
        let current = list.firstIndex(where: { $0.id == selectedChannel?.id }) ?? (step > 0 ? -1 : 0)
        select(list[(current + step + list.count) % list.count])
    }
    func addPlaylist(_ data: Data, name: String, address: String) {
        do {
            let parsed = try IPTVParser.parse(data: data)
            let source = IPTVSource(name: name, address: address, channelIDs: parsed.map(\.id))
            library.sources.append(source)
            let known = Set(library.channels.map(\.id))
            library.channels += parsed.filter { !known.contains($0.id) }
            selectedSource = source.id
            selectedGroup = "Tất cả"; favoritesOnly = false
            persist()
            message = "Đã nhập \(parsed.count) kênh từ \(name)"
        } catch { fail("Lỗi M3U: \(error.localizedDescription)") }
    }
    func importFile() {
        let panel = NSOpenPanel()
        panel.title = "Chọn danh sách IPTV M3U"
        panel.allowedFileTypes = ["m3u", "m3u8", "txt"]
        panel.allowsMultipleSelection = false
        guard panel.runModal() == .OK, let url = panel.url else { return }
        do {
            let bytes = try Data(contentsOf: url)
            addPlaylist(bytes, name: url.lastPathComponent, address: url.absoluteString)
        } catch { fail("Không thể mở file: \(error.localizedDescription)") }
    }
    func importRemote() {
        let raw = sourceURL.trimmingCharacters(in: .whitespacesAndNewlines)
        guard IPTVParser.allowedStream(raw), let url = URL(string: raw) else { fail("URL M3U phải dùng HTTPS hoặc HTTP hợp lệ."); return }
        working = true; message = "Đang tải playlist..."
        Task {
            do {
                var request = URLRequest(url: url)
                request.timeoutInterval = 25
                let (data, response) = try await URLSession.shared.data(for: request)
                guard ((response as? HTTPURLResponse)?.statusCode ?? 500) < 400 else { throw IPTVParseError.invalidText }
                guard data.count <= IPTVParser.maxBytes else { throw IPTVParseError.tooLarge }
                addPlaylist(data, name: url.host ?? "Danh sách URL", address: raw)
                sourceURL = ""
            } catch { fail("Không tải được M3U: \(error.localizedDescription)") }
            working = false
        }
    }
    func deleteSelectedSource() {
        guard let id = selectedSource else { return }
        library.sources.removeAll { $0.id == id }
        library.disabledSourceIDs?.remove(id)
        let stillUsed = Set(library.sources.flatMap(\.channelIDs))
        library.channels.removeAll { !stillUsed.contains($0.id) }
        library.favoriteIDs.formIntersection(stillUsed)
        if let playing = selectedChannel, !stillUsed.contains(playing.id) { player.stop() }
        selectedSource = nil; selectedGroup = "Tất cả"
        persist()
    }
    func exportPlaylist() {
        let panel = NSSavePanel(); panel.nameFieldStringValue = "open-iptv-swift.m3u"
        guard panel.runModal() == .OK, let url = panel.url else { return }
        do { try IPTVParser.export(filteredChannels).write(to: url, atomically: true, encoding: .utf8) }
        catch { fail("Không xuất được file M3U: \(error.localizedDescription)") }
    }
    func importEPGFile() {
        let panel = NSOpenPanel()
        panel.title = "Chọn EPG XMLTV (.xml hoặc .gz)"
        panel.allowedFileTypes = ["xml", "xmltv", "gz"]
        guard panel.runModal() == .OK, let url = panel.url else { return }
        do { try acceptEPG(EPGParser.parseDocument(try readableXML(from: url)))
            message = "Đã tải \(programs.count) chương trình EPG"
        } catch { fail("Lỗi EPG: \(error.localizedDescription)") }
    }
    private func readableXML(from url: URL) throws -> Data {
        if url.pathExtension.lowercased() != "gz" { return try Data(contentsOf: url) }
        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: "/usr/bin/gunzip")
        proc.arguments = ["-c", url.path]
        let output = Pipe(); proc.standardOutput = output
        proc.standardError = FileHandle.nullDevice
        try proc.run()
        // Bound decompressed size before allocating the full XML document.
        var data = Data()
        while let chunk = try output.fileHandleForReading.read(upToCount: 65536), !chunk.isEmpty {
            if data.count + chunk.count > 35 * 1024 * 1024 {
                proc.terminate(); output.fileHandleForReading.closeFile(); proc.waitUntilExit()
                throw IPTVParseError.tooLarge
            }
            data.append(chunk)
        }
        proc.waitUntilExit()
        if proc.terminationStatus != 0 { throw IPTVParseError.invalidText }
        return data
    }
    func importEPGURL() {
        let raw = epgURL.trimmingCharacters(in: .whitespacesAndNewlines)
        guard IPTVParser.allowedStream(raw), let url = URL(string: raw) else { fail("URL EPG không hợp lệ"); return }
        working = true
        Task {
            do {
                var request = URLRequest(url: url); request.timeoutInterval = 30
                let (data, response) = try await URLSession.shared.data(for: request)
                guard ((response as? HTTPURLResponse)?.statusCode ?? 500) < 400 else { throw IPTVParseError.invalidText }
                // gzip XMLTV requires a local file, so import .xml from URL directly.
                if data.starts(with: [0x1f, 0x8b]) {
                    let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
                    try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
                    defer { try? FileManager.default.removeItem(at: folder) }
                    let file = folder.appendingPathComponent("epg.xml.gz")
                    try data.write(to: file)
                    try acceptEPG(EPGParser.parseDocument(try readableXML(from:file)))
                } else { try acceptEPG(EPGParser.parseDocument(data)) }
                library.lastEPGURL = raw; persist()
                message = "Đã tải \(programs.count) chương trình EPG"
            } catch { fail("Không tải được XMLTV (URL .gz cần tải file trước): \(error.localizedDescription)") }
            working = false
        }
    }
    private func acceptEPG(_ document: EPGDocument) throws {
        let data = try JSONEncoder().encode(document)
        guard data.count <= 64 * 1024 * 1024 else { throw IPTVParseError.tooLarge }
        let target = Self.epgCacheURL
        try FileManager.default.createDirectory(at:target.deletingLastPathComponent(),withIntermediateDirectories:true)
        try data.write(to:target,options:.atomic)
        epgIndex = EPGIndex(document); epgDocument = document
    }
    func currentProgram(_ channel: IPTVChannel, now: Date = Date()) -> (IPTVProgram?, IPTVProgram?) {
        epgIndex.currentAndNext(for:channel,manual:library.epgMappings?[channel.id],offsetMinutes:epgOffset,now:now)
    }
    func guideSchedule(_ channel: IPTVChannel, day: Date) -> [IPTVProgram] {
        let calendar = Calendar.current
        let start = calendar.startOfDay(for:day)
        let end = calendar.date(byAdding:.day,value:1,to:start) ?? start.addingTimeInterval(86400)
        return epgIndex.schedule(for:channel,manual:library.epgMappings?[channel.id],offsetMinutes:epgOffset,from:start,to:end)
    }
    func mapping(for channel: IPTVChannel) -> String { library.epgMappings?[channel.id] ?? "" }
    func setMapping(_ id: String, for channel: IPTVChannel) {
        var mappings = library.epgMappings ?? [:]
        if id.isEmpty { mappings.removeValue(forKey:channel.id) }
        else if epgStations.contains(id) { mappings[channel.id] = id }
        library.epgMappings = mappings; persist()
    }
    func resolvedEPG(for channel: IPTVChannel) -> String? {
        epgIndex.station(for:channel,manual:library.epgMappings?[channel.id])
    }
    func sourceEnabled(_ source: IPTVSource) -> Bool { !(library.disabledSourceIDs ?? []).contains(source.id) }
    func toggleSource(_ source: IPTVSource) {
        var disabled = library.disabledSourceIDs ?? []
        if disabled.contains(source.id) { disabled.remove(source.id) } else { disabled.insert(source.id) }
        library.disabledSourceIDs = disabled
        if let active = selectedChannel, !library.sources.contains(where: { sourceEnabled($0) && $0.channelIDs.contains(active.id) }) { player.stop() }
        persist()
    }
    func refreshSelectedSource() {
        guard let id = selectedSource, let source = sources.first(where: { $0.id == id }),
              IPTVParser.allowedStream(source.address), let url = URL(string: source.address) else { fail("Chỉ làm mới được nguồn URL."); return }
        working = true
        Task {
            defer { working = false }
            do {
                var request = URLRequest(url: url); request.timeoutInterval = 25
                let (data, response) = try await URLSession.shared.data(for: request)
                guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else { throw IPTVParseError.invalidText }
                let entries = try IPTVParser.parse(data: data)
                guard let i = library.sources.firstIndex(where: { $0.id == id }) else { return }
                let oldIDs = Set(library.sources[i].channelIDs)
                let favorites = Set(library.channels.filter { oldIDs.contains($0.id) && library.favoriteIDs.contains($0.id) }.map { RustLibraryMigration.favoriteName($0.name) })
                library.sources[i].channelIDs = entries.map(\.id)
                library.sources[i].count = entries.count
                let used = Set(library.sources.flatMap(\.channelIDs))
                library.channels.removeAll { !used.contains($0.id) }
                let known = Set(library.channels.map(\.id))
                library.channels += entries.filter { !known.contains($0.id) }
                library.favoriteIDs.formIntersection(used)
                for ch in entries where favorites.contains(RustLibraryMigration.favoriteName(ch.name)) { library.favoriteIDs.insert(ch.id) }
                persist(); message = "Đã làm mới \(entries.count) kênh"
            } catch { fail("Làm mới nguồn thất bại: \(error.localizedDescription)") }
        }
    }
    func saveBackup() {
        let panel = NSSavePanel(); panel.nameFieldStringValue = "Open-IPTV-Swift-backup.json"
        guard panel.runModal() == .OK, let url = panel.url else { return }
        do { try JSONEncoder().encode(library).write(to: url, options: .atomic); message = "Đã sao lưu thư viện Swift" }
        catch { fail(error.localizedDescription) }
    }
    func restoreBackup() {
        let panel = NSOpenPanel(); panel.allowedFileTypes = ["iptvbackup", "json"]
        guard panel.runModal() == .OK, let url = panel.url else { return }
        do {
            let bytes = try Data(contentsOf: url)
            guard bytes.count <= 128 * 1024 * 1024 else { throw IPTVParseError.tooLarge }
            let next: IPTVLibraryData
            var details = ""
            if url.pathExtension.lowercased() == "iptvbackup" {
                let imported = try RustLibraryMigration.decode(bytes)
                next = imported.library
                details = "\nBỏ qua \(imported.skippedChannels) link không hỗ trợ, \(imported.skippedImages) ảnh; DVR Rust chưa được nhập."
            } else { next = try JSONDecoder().decode(IPTVLibraryData.self, from: bytes) }
            let alert = NSAlert(); alert.messageText = "Khôi phục thư viện?"
            alert.informativeText = "Thay thư viện hiện tại bằng \(next.sources.count) nguồn, \(next.channels.count) kênh, \(next.favoriteIDs.count) yêu thích." + details
            alert.addButton(withTitle: "Khôi phục"); alert.addButton(withTitle: "Hủy")
            guard alert.runModal() == .alertFirstButtonReturn else { return }
            player.stop(); library = next; selectedSource = nil; selectedGroup = "Tất cả"
            appearance = RustAppearance(saved: next.preferredTheme); resumeOnLaunch = next.resumeOnLaunch ?? false
            epgOffset = max(-720,min(720,next.epgOffsetMinutes ?? 0)); channelSort = next.channelSort ?? "manual"
            persist(); message = "Đã khôi phục dữ liệu"
        } catch { fail("Không thể khôi phục: \(error.localizedDescription)") }
    }
    func cancelLinkCheck() { linkTask?.cancel() }
    func checkVisibleLinks() {
        guard !checkingLinks else { return }
        let batch = filteredChannels
        guard !batch.isEmpty else { message = "Không có kênh để kiểm tra"; return }
        checkingLinks = true; linkProgress = 0
        message = "Đang kiểm tra \(batch.count) luồng bằng GET/HLS"
        linkTask = Task {
            defer { checkingLinks = false; linkTask = nil }
            await withTaskGroup(of:(String,MediaCheck).self) { group in
                var next = 0
                for _ in 0..<min(4,batch.count) {
                    let ch = batch[next]; next += 1
                    group.addTask { (ch.id,await MediaLinkChecker.check(ch.url,fetch:{try await NativeMediaProbe.fetch($0)})) }
                }
                while let (id,result) = await group.next() {
                    if Task.isCancelled { group.cancelAll(); break }
                    let label = result.status == .alive ? "Sống (media)" : result.status == .dead ? "Die (HTTP)" : "Chưa rõ"
                    linkResults[id] = label + " · " + result.reason
                    linkProgress += 1
                    message = "Kiểm tra \(linkProgress)/\(batch.count) luồng"
                    if next < batch.count {
                        let ch = batch[next]; next += 1
                        group.addTask { (ch.id,await MediaLinkChecker.check(ch.url,fetch:{try await NativeMediaProbe.fetch($0)})) }
                    }
                }
            }
            message = Task.isCancelled ? "Đã hủy sau \(linkProgress)/\(batch.count) kênh" : "Đã kiểm tra \(linkProgress) kênh"
        }
    }
    func speakProgramTitle() {
        guard let channel = selectedChannel else { return }
        let title = currentProgram(channel).0?.title ?? channel.name
        speech.stopSpeaking(at: .immediate)
        let utterance = AVSpeechUtterance(string: title)
        utterance.voice = AVSpeechSynthesisVoice(language: "vi-VN")
        utterance.rate = 0.48
        speech.speak(utterance)
    }
}
