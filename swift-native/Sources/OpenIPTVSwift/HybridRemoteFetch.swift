import Foundation
import Darwin
import OpenIPTVCore

/// Rust safe_network.rs contract: public IPs only, pin DNS, no automatic redirect,
/// bounded body. Uses macOS system curl with TLS hostname verification intact.
enum HybridRemoteFetch {
    private static func failure(_ message: String) -> NSError {
        NSError(domain: "SwiftSafeNetwork", code: 1, userInfo: [NSLocalizedDescriptionKey: message])
    }
    private static func resolve(_ host: String) throws -> [String] {
        var info: UnsafeMutablePointer<addrinfo>?
        var hints = addrinfo()
        hints.ai_family = AF_UNSPEC
        hints.ai_socktype = SOCK_STREAM
        guard getaddrinfo(host, nil, &hints, &info) == 0, let first = info else { throw failure("Không phân giải được DNS") }
        defer { freeaddrinfo(first) }
        var cursor: UnsafeMutablePointer<addrinfo>? = first
        var addresses: [String] = []
        while let node = cursor {
            let item = node.pointee
            if let address = item.ai_addr {
                var buffer = [CChar](repeating: 0, count: Int(NI_MAXHOST))
                if getnameinfo(address, item.ai_addrlen, &buffer, socklen_t(buffer.count), nil, 0, NI_NUMERICHOST) == 0 {
                    let ip = String(cString: buffer)
                    if !addresses.contains(ip) { addresses.append(ip) }
                }
            }
            cursor = item.ai_next
        }
        guard HybridRemotePolicy.approvedDNS(addresses) else { throw failure("DNS chứa địa chỉ nội bộ hoặc đặc biệt") }
        return addresses
    }
    static func read(_ raw: String, limit: Int, httpsOnly: Bool = false) throws -> Data {
        guard limit > 0, let initial = URL(string: raw), HybridRemotePolicy.valid(initial, httpsOnly: httpsOnly) else { throw failure("URL nguồn không hợp lệ hoặc không công khai") }
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent("oip-fetch-" + UUID().uuidString, isDirectory: true)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: false, attributes: [.posixPermissions: 0o700])
        defer { try? FileManager.default.removeItem(at: folder) }
        var target = initial
        for step in 0...4 {
            try Task.checkCancellation()
            guard let host = HybridRemotePolicy.host(target) else { throw failure("Thiếu hostname") }
            let port = target.port ?? (target.scheme == "https" ? 443 : 80)
            let addresses = try resolve(host)
            let chosen = addresses[0]
            let headers = folder.appendingPathComponent("headers")
            try? FileManager.default.removeItem(at: headers)
            let proc = Process()
            proc.executableURL = URL(fileURLWithPath: "/usr/bin/curl")
            var args = ["-q", "--silent", "--show-error", "--globoff", "--noproxy", "*", "--proxy", "",
                        "--proto", httpsOnly ? "=https" : "=http,https", "--connect-timeout", "6", "--max-time", "15",
                        "--max-filesize", String(limit), "--dump-header", headers.path,
                        "--user-agent", "Mozilla/5.0 (compatible; OpenIPTVPro-SwiftLab)", "--output", "-"]
            if !HybridRemotePolicy.publicIP(host) {
                args += ["--resolve", host + ":" + String(port) + ":" + (chosen.contains(":") ? "[" + chosen + "]" : chosen)]
            }
            args += ["--url", target.absoluteString]
            proc.arguments = args
            proc.standardInput = FileHandle.nullDevice
            proc.standardError = FileHandle.nullDevice
            let pipe = Pipe(); proc.standardOutput = pipe
            try proc.run()
            var body = Data()
            do {
                while let chunk = try pipe.fileHandleForReading.read(upToCount: 65536), !chunk.isEmpty {
                    try Task.checkCancellation()
                    guard chunk.count <= limit - body.count else { throw failure("Nguồn vượt giới hạn") }
                    body.append(chunk)
                }
            } catch {
                if proc.isRunning { proc.terminate() }
                try? pipe.fileHandleForReading.close()
                proc.waitUntilExit()
                throw error
            }
            proc.waitUntilExit()
            guard proc.terminationStatus == 0 else { throw failure("Không tải được nguồn (curl \(proc.terminationStatus))") }
            let headerText = try String(contentsOf: headers, encoding: .utf8)
            let blocks = headerText.replacingOccurrences(of: "\r\n", with: "\n").components(separatedBy: "\n\n")
            guard let block = blocks.last(where: { $0.hasPrefix("HTTP/") }),
                  let first = block.components(separatedBy: "\n").first,
                  let status = first.split(separator: " ").dropFirst().first.flatMap({ Int($0) }) else { throw failure("Phản hồi HTTP không hợp lệ") }
            if (300..<400).contains(status) {
                guard step < 4,
                      let location = block.components(separatedBy: "\n").first(where: { $0.lowercased().hasPrefix("location:") }),
                      let next = HybridRemotePolicy.redirect(from: target, location: String(location.dropFirst(9)).trimmingCharacters(in: .whitespaces), httpsOnly: httpsOnly)
                else { throw failure("Redirect bị chặn hoặc vượt giới hạn") }
                target = next
                continue
            }
            guard (200..<300).contains(status) else { throw failure("HTTP \(status)") }
            return body
        }
        throw failure("Redirect vượt giới hạn")
    }
    static func playlist(_ raw: String) throws -> String {
        let data = try read(raw, limit: 25 * 1024 * 1024)
        guard let text = String(data: data, encoding: .utf8) else { throw failure("M3U không phải UTF-8") }
        return text.hasPrefix("\u{feff}") ? String(text.dropFirst()) : text
    }
    static func guide(_ raw: String) throws -> String {
        let data = try read(raw, limit: 12 * 1024 * 1024, httpsOnly: true)
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent("oip-epg-" + UUID().uuidString)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: false, attributes: [.posixPermissions: 0o700])
        defer { try? FileManager.default.removeItem(at: dir) }
        let file = dir.appendingPathComponent("epg")
        try data.write(to: file, options: .atomic)
        return try HybridGuideFile.decode(file)
    }
}
