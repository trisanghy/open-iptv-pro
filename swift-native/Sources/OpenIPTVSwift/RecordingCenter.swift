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
        for index in jobs.indices where jobs[index].status == "Đang ghi" {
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
    func add(channel: IPTVChannel, start: Date, end: Date) {
        guard ffmpeg != nil else { error = "Chưa có FFmpeg. Cần FFmpeg đã cài hoặc được đóng gói cùng app."; return }
        guard IPTVParser.allowedStream(channel.url), end > max(start,Date()), end.timeIntervalSince(start) <= 86400 else {
            error = "Thời gian ghi hình không hợp lệ (tối đa 24 giờ)."; return
        }
        jobs.append(RecordingJob(channel:channel.name,url:channel.url,start:start,end:end))
        persist(); tick()
    }
    func stop() {
        guard let process, process.isRunning else { return }
        stopping = true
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
        guard activeID == nil, let next = jobs.filter({$0.status == "Chờ" && $0.start <= now && $0.end > now}).min(by:{$0.start < $1.start}) else { return }
        begin(next)
    }
    private func begin(_ job: RecordingJob) {
        guard let i = jobs.firstIndex(where:{$0.id == job.id}) else { return }
        guard let ffmpeg else { jobs[i].status = "Lỗi"; jobs[i].error = "Thiếu FFmpeg"; persist(); return }
        do {
            try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true)
            let filename = String(job.channel.unicodeScalars.filter { CharacterSet.alphanumerics.contains($0) }.prefix(40).map(String.init).joined())
            let dest = folder.appendingPathComponent((filename.isEmpty ? "IPTV" : filename) + "-" + job.id.uuidString + ".ts")
            let p = Process()
            p.executableURL = ffmpeg
            p.arguments = ["-hide_banner","-nostdin","-loglevel","error","-n","-rw_timeout","10000000","-i",job.url,
                "-map","0:v:0?","-map","0:a:0?","-c","copy","-f","mpegts",dest.path]
            p.standardInput = FileHandle.nullDevice; p.standardOutput = FileHandle.nullDevice; p.standardError = FileHandle.nullDevice
            p.terminationHandler = { [weak self] ended in
                let result = ended.terminationStatus
                Task { @MainActor in self?.finished(job.id,status:result,path:dest.path) }
            }
            try p.run(); process = p; activeID = job.id; stopping = false
            jobs[i].status = "Đang ghi"; jobs[i].file = dest.path; persist()
        } catch { jobs[i].status = "Lỗi"; jobs[i].error = error.localizedDescription; persist() }
    }
    private func finished(_ id: UUID,status: Int32,path: String) {
        guard activeID == id, let i = jobs.firstIndex(where:{$0.id == id}) else { return }
        let size = (try? FileManager.default.attributesOfItem(atPath:path)[.size] as? NSNumber)?.intValue ?? 0
        jobs[i].status = (status == 0 || stopping) && size > 0 ? "Đã ghi" : "Lỗi"
        if jobs[i].status == "Lỗi" { jobs[i].error = "FFmpeg exit \(status) · \(size) bytes" }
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
                    Stepper("\(duration) phút",value:$duration,in:1...240)
                }
                HStack {
                    Button("Ghi ngay") { let now = Date(); center.add(channel:channel,start:now,end:now.addingTimeInterval(Double(duration*60))) }.disabled(center.ffmpeg == nil)
                    Button("Hẹn giờ") { center.add(channel:channel,start:start,end:start.addingTimeInterval(Double(duration*60))) }.disabled(center.ffmpeg == nil)
                    Button("Dừng ghi",role:.destructive) { center.stop() }.disabled(center.activeID == nil)
                }
            } else { Text("Chọn kênh để ghi hình hoặc đặt lịch.").foregroundStyle(.secondary) }
            if !center.error.isEmpty { Text(center.error).foregroundStyle(.red) }
            List(center.jobs.reversed()) { job in
                VStack(alignment:.leading,spacing:6) {
                    HStack { Text(job.channel).bold(); Spacer(); Text(job.status) }
                    Text(job.start.formatted() + " – " + job.end.formatted()).font(.caption)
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
