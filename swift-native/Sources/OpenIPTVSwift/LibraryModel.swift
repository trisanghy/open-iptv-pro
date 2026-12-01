import Foundation
import AppKit
import AVFoundation
import Combine
import OpenIPTVCore

@MainActor
final class LibraryModel: ObservableObject {
    @Published private(set) var library: IPTVLibraryData
    @Published var search = ""
    @Published var selectedGroup = "Tất cả"
    @Published var selectedSource: UUID?
    @Published var favoritesOnly = false
    @Published private(set) var programs: [IPTVProgram] = []
    @Published var working = false
    @Published var message = ""
    @Published var showError = false
    @Published var sourceURL = ""
    @Published var epgURL = ""
    @Published var darkMode = true
    @Published var resumeOnLaunch = false
    @Published private(set) var linkResults: [String: String] = [:]
    @Published private(set) var checkingLinks = false
    let player = PlayerController()
    private let speech = AVSpeechSynthesizer()
    private var playerUpdates: AnyCancellable?

    private static var storageURL: URL {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return base.appendingPathComponent("OpenIPTVSwiftNative", isDirectory: true)
            .appendingPathComponent("library-v1.json")
    }
    init() {
        if let data = try? Data(contentsOf: Self.storageURL),
           let decoded = try? JSONDecoder().decode(IPTVLibraryData.self, from: data) {
            library = decoded
        } else { library = IPTVLibraryData() }
        darkMode = library.preferredTheme != "light"
        epgURL = library.lastEPGURL ?? ""
        resumeOnLaunch = library.resumeOnLaunch ?? false
        playerUpdates = player.objectWillChange.sink { [weak self] _ in self?.objectWillChange.send() }
        if resumeOnLaunch { resumeLast() }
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
        let activePrograms = term.isEmpty ? [] : programs.filter { $0.stop > Date() && $0.start < Date().addingTimeInterval(86400) }
        let titles = Dictionary(grouping: activePrograms, by: { IPTVParser.folded($0.channelID) })
        let allowed: Set<String>? = selectedSource.flatMap { id in
            library.sources.first(where: { $0.id == id }).map { Set($0.channelIDs) }
        }
        return library.channels.filter { c in
            if !enabled.contains(c.id) { return false }
            if favoritesOnly && !library.favoriteIDs.contains(c.id) { return false }
            if selectedGroup != "Tất cả" && selectedGroup != c.group { return false }
            if let allowed, !allowed.contains(c.id) { return false }
            return ChannelSearch.matches(term, channel: c, programs: (titles[IPTVParser.folded(c.tvgID)] ?? []).map(\.title))
        }
    }
    var selectedChannel: IPTVChannel? { player.activeChannel }
    var isFavorite: Bool { selectedChannel.map { library.favoriteIDs.contains($0.id) } ?? false }

    func persist() {
        library.preferredTheme = darkMode ? "dark" : "light"
        library.resumeOnLaunch = resumeOnLaunch
        let destination = Self.storageURL
        do {
            try FileManager.default.createDirectory(at: destination.deletingLastPathComponent(), withIntermediateDirectories: true)
            let data = try JSONEncoder().encode(library)
            try data.write(to: destination, options: .atomic)
        } catch { fail("Không lưu được dữ liệu: \(error.localizedDescription)") }
    }
    func fail(_ value: String) { message = value; showError = true; working = false }
    func select(_ channel: IPTVChannel) {
        player.play(channel)
        library.lastChannelID = channel.id
        persist()
    }
    func resumeLast() {
        guard let id = library.lastChannelID, let channel = library.channels.first(where: { $0.id == id }),
              library.sources.contains(where: { sourceEnabled($0) && $0.channelIDs.contains(id) }) else { return }
        select(channel)
    }
    func toggleFavorite() {
        guard let id = selectedChannel?.id else { return }
        if library.favoriteIDs.contains(id) { library.favoriteIDs.remove(id) }
        else { library.favoriteIDs.insert(id) }
        persist()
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
        do { programs = try EPGParser.parse(try readableXML(from: url))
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
        let data = output.fileHandleForReading.readDataToEndOfFile()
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
                    programs = try EPGParser.parse(try readableXML(from: file))
                } else { programs = try EPGParser.parse(data) }
                library.lastEPGURL = raw; persist()
                message = "Đã tải \(programs.count) chương trình EPG"
            } catch { fail("Không tải được XMLTV (URL .gz cần tải file trước): \(error.localizedDescription)") }
            working = false
        }
    }
    func currentProgram(_ channel: IPTVChannel, now: Date = Date()) -> (IPTVProgram?, IPTVProgram?) {
        EPGParser.currentAndNext(for: channel, programs: programs, now: now)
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
            darkMode = next.preferredTheme != "light"; resumeOnLaunch = next.resumeOnLaunch ?? false
            persist(); message = "Đã khôi phục dữ liệu"
        } catch { fail("Không thể khôi phục: \(error.localizedDescription)") }
    }
    func checkVisibleLinks() {
        guard !checkingLinks else { return }
        let batch = Array(filteredChannels.prefix(500))
        checkingLinks = true
        Task {
            defer { checkingLinks = false }
            for ch in batch {
                guard let url = URL(string: ch.url) else { continue }
                var request = URLRequest(url: url); request.httpMethod = "HEAD"; request.timeoutInterval = 5
                do {
                    let (_, response) = try await URLSession.shared.data(for: request)
                    let code = (response as? HTTPURLResponse)?.statusCode ?? 0
                    linkResults[ch.id] = (200..<400).contains(code) ? "HTTP \(code)" : "HTTP \(code) · chưa xác nhận phát"
                } catch { linkResults[ch.id] = "Không phản hồi HEAD" }
            }
            message = "Đã kiểm tra HTTP \(batch.count) link; kết quả HEAD không chứng minh phát được."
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
