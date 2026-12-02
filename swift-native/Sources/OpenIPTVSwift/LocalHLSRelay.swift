import Foundation
import Network
import OpenIPTVCore

private final class RelayHTTPServer {
    let token = UUID().uuidString
    let listener: NWListener
    let folder: URL
    let mode: RelayPolicy.Mode
    private let queue = DispatchQueue(label:"org.openiptvpro.swift.hls")
    init(folder: URL, mode: RelayPolicy.Mode) throws {
        self.folder = folder; self.mode = mode
        let params = NWParameters.tcp
        params.requiredLocalEndpoint = .hostPort(host:"127.0.0.1",port:.any)
        listener = try NWListener(using:params)
    }
    func start() {
        listener.newConnectionHandler = { [weak self] c in
            guard let self else { c.cancel(); return }
            c.start(queue:self.queue)
            self.queue.asyncAfter(deadline:.now()+10) { c.cancel() }
            self.receive(c,buffer:Data())
        }
        listener.start(queue:queue)
    }
    var url: URL? {
        guard let port = listener.port else { return nil }
        return URL(string:"http://127.0.0.1:\(port.rawValue)/\(token)/\(mode.manifest)")
    }
    private func receive(_ c: NWConnection,buffer: Data) {
        c.receive(minimumIncompleteLength:1,maximumLength:8192) { [weak self] content,_,complete,error in
            guard let self,error == nil else { c.cancel(); return }
            var bytes = buffer
            if let content { bytes.append(content) }
            if bytes.count > 16384 { c.cancel(); return }
            if let end = bytes.range(of:Data([13,10,13,10])) {
                self.serve(c,request:String(decoding:bytes[..<end.lowerBound],as:UTF8.self))
            } else if complete { c.cancel() } else { self.receive(c,buffer:bytes) }
        }
    }
    private func serve(_ c: NWConnection,request: String) {
        let lines = request.components(separatedBy:"\r\n")
        let first = lines.first?.split(separator:" ") ?? []
        guard first.count == 3, first[0] == "GET" || first[0] == "HEAD",
              let file = RelayPolicy.requestedFile(String(first[1]),token:token,mode:mode) else {
            send(c,status:"404 Not Found",mime:"text/plain",body:Data()); return
        }
        let url = folder.appendingPathComponent(file)
        guard let attr = try? FileManager.default.attributesOfItem(atPath:url.path),
              attr[.type] as? FileAttributeType == .typeRegular,
              let count = attr[.size] as? NSNumber, count.int64Value <= 32*1024*1024,
              let bytes = try? Data(contentsOf:url),bytes.count <= 32*1024*1024 else {
            send(c,status:"404 Not Found",mime:"text/plain",body:Data()); return
        }
        send(c,status:"200 OK",mime:file.hasSuffix(".m3u8") ? "application/vnd.apple.mpegurl" : "video/mp2t",body:bytes,head:first[0] == "HEAD")
    }
    private func send(_ c:NWConnection,status:String,mime:String,body:Data,head:Bool=false) {
        var response = Data("HTTP/1.1 \(status)\r\nContent-Type: \(mime)\r\nContent-Length: \(body.count)\r\nCache-Control: no-store\r\nAccess-Control-Allow-Origin: *\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n".utf8)
        if !head { response.append(body) }
        c.send(content:response,completion:.contentProcessed { _ in c.cancel() })
    }
    func stop() { listener.cancel() }
    deinit { listener.cancel() }
}

@MainActor
final class LocalHLSRelay {
    private var server: RelayHTTPServer?
    private var process: Process?
    private var folder: URL?
    private var session = UUID()
    static var ffmpeg: URL? {
        [Bundle.main.resourceURL?.appendingPathComponent("ffmpeg").path,
         ProcessInfo.processInfo.environment["OPEN_IPTV_FFMPEG"],
         "/opt/homebrew/bin/ffmpeg","/usr/local/bin/ffmpeg","/usr/bin/ffmpeg"]
            .compactMap { $0 }.first { FileManager.default.isExecutableFile(atPath:$0) }
            .map { URL(fileURLWithPath:$0) }
    }
    var running: Bool { process?.isRunning == true }
    func start(source:String,mode:RelayPolicy.Mode) async throws -> URL {
        stop()
        guard let bin = Self.ffmpeg else { throw NSError(domain:"SwiftRelay",code:1,userInfo:[NSLocalizedDescriptionKey:"Chưa có FFmpeg trên máy."]) }
        let id = UUID(); session = id
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent("OpenIPTVSwift-" + id.uuidString,isDirectory:true)
        do {
            try FileManager.default.createDirectory(at:directory,withIntermediateDirectories:false,attributes:[.posixPermissions:0o700])
            folder = directory
            let http = try RelayHTTPServer(folder:directory,mode:mode); server = http; http.start()
            let p = Process(); p.executableURL = bin
            p.arguments = try RelayPolicy.arguments(mode:mode,source:source,folder:directory)
            p.standardInput = FileHandle.nullDevice; p.standardOutput = FileHandle.nullDevice; p.standardError = FileHandle.nullDevice
            try p.run(); process = p
            for _ in 0..<80 {
                try Task.checkCancellation()
                guard session == id else { throw CancellationError() }
                guard p.isRunning else { throw NSError(domain:"SwiftRelay",code:2,userInfo:[NSLocalizedDescriptionKey:"FFmpeg đã dừng trước khi có video."]) }
                if let url = http.url,
                   let manifest = try? String(contentsOf:directory.appendingPathComponent(mode.manifest),encoding:.utf8),
                   manifest.contains("#EXTINF:"),
                   let files = try? FileManager.default.contentsOfDirectory(atPath:directory.path),
                   files.contains(where:{ $0.hasPrefix("segment_") && RelayPolicy.allowedFile($0,mode:mode) }) { return url }
                try await Task.sleep(nanoseconds:250_000_000)
            }
            throw NSError(domain:"SwiftRelay",code:3,userInfo:[NSLocalizedDescriptionKey:"FFmpeg chưa tạo được video sau 20 giây."])
        } catch {
            if session == id { stop() }
            throw error
        }
    }
    func stop() {
        session = UUID(); server?.stop(); server = nil
        let old = process; let oldFolder = folder
        process = nil; folder = nil
        if let old,old.isRunning {
            old.terminationHandler = { _ in if let oldFolder { try? FileManager.default.removeItem(at:oldFolder) } }
            old.terminate()
            if !old.isRunning,let oldFolder { try? FileManager.default.removeItem(at:oldFolder) }
        } else if let oldFolder { try? FileManager.default.removeItem(at:oldFolder) }
    }
    deinit {
        server?.stop()
        if process?.isRunning == true { process?.terminate() }
        if let folder { try? FileManager.default.removeItem(at:folder) }
    }
}
