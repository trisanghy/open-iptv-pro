import SwiftUI
import Foundation
import AppKit
import OpenIPTVCore

struct RecordingJob: Codable, Identifiable {
    var id = UUID()
    var channel: String
    var url: String
    var start: Date
    var end: Date
    var status = "Chờ"
    var file: String? = nil
    var error: String? = nil
    var channelID: String? = nil
    var title: String? = nil
    var bytes: Int64? = nil
    var lateMs: Int64? = nil
}

/// Native Swift process orchestration, same FFmpeg stream-copy approach as Rust DVR.
/// No background recording while the application is closed.
@MainActor
final class RecordingCenter: ObservableObject {
    @Published private(set) var jobs: [RecordingJob] = []
    @Published private(set) var folder: URL
    @Published private(set) var activeID: UUID?
    @Published var error = ""
    private var process: Process?
    private var timer: Timer?
    private var stopping = false
    private let root: URL
    private var storage: URL { root.appendingPathComponent("dvr-v1.json") }
    var ffmpeg: URL? {
        let choices = [Bundle.main.resourceURL?.appendingPathComponent("ffmpeg").path,
            ProcessInfo.processInfo.environment["OPEN_IPTV_FFMPEG"],
            "/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "/usr/bin/ffmpeg"].compactMap { $0 }
        return choices.first(where: { FileManager.default.isExecutableFile(atPath: $0) }).map { URL(fileURLWithPath: $0) }
    }
    init() {
        root = FileManager.default.urls(for: .applicationSupportDirectory,in:.userDomainMask)[0].appendingPathComponent("OpenIPTVSwiftNative",isDirectory:true)
        folder = FileManager.default.urls(for:.moviesDirectory,in:.userDomainMask)[0].appendingPathComponent("Open IPTV Pro",isDirectory:true)
        if let saved = UserDefaults.standard.string(forKey: "swiftDVRFolder") { folder = URL(fileURLWithPath:saved,isDirectory:true) }
        if let bytes = try? Data(contentsOf:storage), let restored = try? JSONDecoder().decode([RecordingJob].self,from:bytes) { jobs = restored }
        for index in jobs.indices where ["Đang ghi","Hoàn thiện"].contains(jobs[index].status) {
            jobs[index].status = "Gián đoạn"; jobs[index].error = "Ứng dụng đã thoát khi đang ghi."
        }
        persist()
        timer = Timer.scheduledTimer(withTimeInterval:1,repeats:true) { [weak self] _ in
            Task { @MainActor in self?.tick() }
        }
    }
    func chooseFolder() {
        let panel = NSOpenPanel(); panel.canChooseDirectories = true; panel.canChooseFiles = false
        panel.canCreateDirectories = true; panel.allowsMultipleSelection = false
        guard panel.runModal() == .OK, let url = panel.url else { return }
        folder = url; UserDefaults.standard.set(url.path,forKey:"swiftDVRFolder")
    }
    func add(channel: IPTVChannel, start: Date, end: Date, title: String = "Chương trình IPTV") {
        error = ""
        guard IPTVParser.allowedStream(channel.url), DVRPolicy.valid(start:start,end:end,now:Date()) else {
            error = "Lịch ghi phải kéo dài 1 phút đến 8 giờ và chưa hết hạn."; return
        }
        guard !hasConflict(start:start,end:end) else { error = "Lịch ghi trùng thời gian một lịch đã đặt."; return }
        jobs.append(RecordingJob(channel:String(channel.name.prefix(120)),url:channel.url,start:start,end:end,
                                 channelID:channel.id,title:String(title.prefix(220))))
        persist(); tick()
    }
    private func hasConflict(start: Date, end: Date) -> Bool {
        jobs.contains { ["Chờ","Đang ghi","Hoàn thiện"].contains($0.status) &&
            DVRPolicy.overlaps(start:start,end:end,otherStart:$0.start,otherEnd:$0.end) }
    }
    func exportPending() {
        let pending = jobs.filter { $0.status == "Chờ" && $0.end > Date() }.map {
            DVRPendingBackup.Entry(channelId:$0.channelID ?? "",channelName:$0.channel,title:$0.title ?? "IPTV",
                url:$0.url,startAt:Int64($0.start.timeIntervalSince1970*1000),endAt:Int64($0.end.timeIntervalSince1970*1000))
        }
        let panel = NSSavePanel(); panel.nameFieldStringValue = "recordings-pending.json"
        guard panel.runModal() == .OK, let url = panel.url else { return }
        do { try JSONEncoder().encode(DVRPendingBackup(pending:pending)).write(to:url,options:.atomic); error = "" }
        catch { self.error = error.localizedDescription }
    }
    func importPending() {
        let panel = NSOpenPanel(); panel.allowedFileTypes = ["json"]
        guard panel.runModal() == .OK, let url = panel.url else { return }
        do {
            let backup = try DVRPendingBackup.decode(Data(contentsOf:url))
            let now = Date()
            let alert = NSAlert(); alert.messageText = "Nhập lịch ghi từ bản sao lưu?"
            alert.informativeText = "Chỉ thêm lịch tương lai hợp lệ và không trùng. Hãy đảm bảo bạn có quyền sử dụng các nguồn."
            alert.addButton(withTitle:"Nhập"); alert.addButton(withTitle:"Hủy")
            guard alert.runModal() == .alertFirstButtonReturn else { return }
            var added = 0
            for entry in backup.pending {
                let start = Date(timeIntervalSince1970:Double(entry.startAt)/1000)
                let end = Date(timeIntervalSince1970:Double(entry.endAt)/1000)
                guard start > now,DVRPolicy.valid(start:start,end:end,now:now),!hasConflict(start:start,end:end) else { continue }
                jobs.append(RecordingJob(channel:String(entry.channelName.prefix(120)),url:entry.url,start:start,end:end,
                    channelID:entry.channelId,title:String(entry.title.prefix(220))))
                added += 1
            }
            persist(); error = "Đã nhập \(added)/\(backup.pending.count) lịch."
        } catch { self.error = "Không nhập được lịch: " + error.localizedDescription }
    }
    func stop() {
        guard let process, process.isRunning, !stopping else { return }
        stopping = true
        if let id = activeID, let i = jobs.firstIndex(where: { $0.id == id }) { jobs[i].status = "Hoàn thiện"; persist() }
        process.interrupt()
    }
    func cancel(_ id: UUID) {
        guard let i = jobs.firstIndex(where: { $0.id == id }),jobs[i].status == "Chờ" else { return }
        jobs[i].status = "Đã hủy"; persist()
    }
    func reveal(_ job: RecordingJob) {
        guard let path = job.file, FileManager.default.fileExists(atPath:path) else { return }
        NSWorkspace.shared.activateFileViewerSelecting([URL(fileURLWithPath:path)])
    }
    private func persist() {
        do {
            try FileManager.default.createDirectory(at:root,withIntermediateDirectories:true)
            try JSONEncoder().encode(jobs).write(to:storage,options:.atomic)
        } catch { self.error = "Không lưu được DVR: " + error.localizedDescription }
    }
    private func tick() {
        let now = Date()
        if let id = activeID, let current = jobs.first(where:{$0.id == id}), current.end <= now { stop() }
        var dirty = false
        for index in jobs.indices where jobs[index].status == "Chờ" && jobs[index].end <= now {
            jobs[index].status = "Đã lỡ"; dirty = true
        }
        if dirty { persist() }
        guard ffmpeg != nil, activeID == nil, let next = jobs.filter({$0.status == "Chờ" && $0.start <= now && $0.end > now}).min(by:{$0.start < $1.start}) else { return }
        begin(next)
    }
    private func begin(_ job: RecordingJob) {
        guard let i = jobs.firstIndex(where:{$0.id == job.id}) else { return }
        guard let ffmpeg else { jobs[i].status = "Lỗi"; jobs[i].error = "Thiếu FFmpeg"; persist(); return }
        do {
            try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true)
            let filename = DVRPolicy.safeFile(job.channel) + "-" + DVRPolicy.safeFile(job.title ?? "IPTV") + "-" + job.id.uuidString
            let dest = folder.appendingPathComponent(filename + ".mp4")
            let temp = folder.appendingPathComponent(filename + ".partial.mp4")
            let p = Process()
            p.executableURL = ffmpeg
            p.arguments = DVRPolicy.arguments(url:job.url,seconds:max(1,Int(job.end.timeIntervalSinceNow)),destination:temp.path)
            p.standardInput = FileHandle.nullDevice; p.standardOutput = FileHandle.nullDevice; p.standardError = FileHandle.nullDevice
            p.terminationHandler = { [weak self] ended in
                let result = ended.terminationStatus
                Task { @MainActor in self?.finished(job.id,status:result,temp:temp,final:dest) }
            }
            try p.run(); process = p; activeID = job.id; stopping = false
            jobs[i].status = "Đang ghi"; jobs[i].file = temp.path; jobs[i].lateMs = Int64(max(0,Date().timeIntervalSince(job.start))*1000); persist()
        } catch { jobs[i].status = "Lỗi"; jobs[i].error = error.localizedDescription; persist() }
    }
    private func finished(_ id: UUID,status: Int32,temp: URL,final: URL) {
        guard activeID == id, let i = jobs.firstIndex(where:{$0.id == id}) else { return }
        let size = (try? FileManager.default.attributesOfItem(atPath:temp.path)[.size] as? NSNumber)?.int64Value ?? 0
        jobs[i].bytes = size
        if status == 0 && size > 0 {
            do {
                try FileManager.default.moveItem(at:temp,to:final)
                jobs[i].status = "Đã ghi"; jobs[i].file = final.path
            } catch { jobs[i].status = "Lỗi"; jobs[i].error = "Không hoàn thiện MP4: " + error.localizedDescription }
        } else {
            jobs[i].status = stopping ? "Đã dừng" : "Lỗi"
            jobs[i].error = "FFmpeg exit \(status) · \(size) bytes. File tạm chưa xác minh."
        }
        process = nil; activeID = nil; stopping = false; persist(); tick()
    }
    deinit { timer?.invalidate(); if process?.isRunning == true { process?.terminate() } }
}

struct RecordingsPanel: View {
    @ObservedObject var center: RecordingCenter
    let channel: IPTVChannel?
    @State private var start = Date()
    @State private var duration = 30
    var body: some View {
        VStack(alignment:.leading,spacing:14) {
            Text("Ghi hình · DVR").font(.title2.bold())
            Text(center.ffmpeg == nil ? "Chưa có FFmpeg – tính năng ghi hình chưa thể chạy trên máy này." : "FFmpeg sẵn sàng · ghi trực tiếp luồng được phép sử dụng. App phải mở khi lịch đến giờ.").foregroundStyle(.secondary)
            HStack { Text(center.folder.path).lineLimit(1); Spacer(); Button("Thư mục lưu") { center.chooseFolder() } }
            if let channel {
                Text(channel.name).font(.headline)
                HStack {
                    DatePicker("Bắt đầu",selection:$start)
                    Stepper("\(duration) phút",value:$duration,in:1...480)
                }
                HStack {
                    Button("Ghi ngay") { let now = Date(); center.add(channel:channel,start:now,end:now.addingTimeInterval(Double(duration*60))) }.disabled(center.ffmpeg == nil)
                    Button("Hẹn giờ") { center.add(channel:channel,start:start,end:start.addingTimeInterval(Double(duration*60))) }
                    Button("Dừng ghi",role:.destructive) { center.stop() }.disabled(center.activeID == nil)
                }
            } else { Text("Chọn kênh để ghi hình hoặc đặt lịch.").foregroundStyle(.secondary) }
            HStack { Button("Xuất lịch chờ") { center.exportPending() }; Button("Nhập lịch chờ Rust / Swift") { center.importPending() } }
            if !center.error.isEmpty { Text(center.error).foregroundStyle(.secondary) }
            List(center.jobs.reversed()) { job in
                VStack(alignment:.leading,spacing:6) {
                    HStack { Text(job.channel).bold(); Spacer(); Text(job.status) }
                    if let title = job.title { Text(title).font(.subheadline) }
                    Text(job.start.formatted() + " – " + job.end.formatted()).font(.caption)
                    if let bytes = job.bytes { Text(ByteCountFormatter.string(fromByteCount:bytes,countStyle:.file)).font(.caption) }
                    if let error = job.error { Text(error).font(.caption).foregroundStyle(.red) }
                    HStack {
                        if job.status == "Chờ" { Button("Hủy lịch") { center.cancel(job.id) } }
                        if job.file != nil { Button("Mở thư mục") { center.reveal(job) } }
                    }
                }.padding(.vertical,4)
            }.frame(minHeight:220)
        }.padding(22).frame(width:720,height:540)
    }
}
