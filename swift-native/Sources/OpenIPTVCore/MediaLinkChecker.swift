import Foundation
// Direct behavior port of Rust src-tauri/src/link_checker.rs @ bc3ff4ab.
// Transport for user-selected streams; strict Discovery DNS pinning is separate.
public struct MediaProbe: Sendable {
    public let code: Int
    public let url: URL
    public let kind: String
    public let data: Data
    public init(_ code: Int,_ url: URL,_ kind: String = "",_ data: Data = Data()) {
        self.code = code; self.url = url; self.kind = kind.lowercased()
        self.data = Data(data.prefix(98304))
    }
}
public struct MediaCheck: Sendable, Equatable {
    public enum Status: String, Sendable { case alive, dead, uncertain }
    public let status: Status
    public let reason: String
    public let rounds: Int
}
public enum MediaLinkChecker {
    public typealias Fetch = @Sendable (URL) async throws -> MediaProbe
    public static func signature(_ data: Data, kind: String) -> Bool {
        let b = Array(data.prefix(98304))
        guard b.count >= 160 else { return false }
        let text = String(decoding:b.prefix(180),as:UTF8.self).lowercased()
        if text.trimmingCharacters(in:.whitespacesAndNewlines).hasPrefix("<") || text.contains("<html") || text.contains("<!doctype html") { return false }
        if ["ftyp","moof","styp"].contains(String(decoding:b[4..<8],as:UTF8.self)) { return true }
        if b.count >= 564 && (0..<188).contains(where:{ b[$0] == 0x47 && b[$0+188] == 0x47 && b[$0+376] == 0x47 }) { return true }
        if b.count > 800 && b[0] == 0xff && (b[1] & 0xf0) == 0xf0 { return true }
        return b.count >= 400 && ["video/mp2t","video/mp4","audio/aac","audio/mpeg"].contains(where:{kind.lowercased().contains($0)})
    }
    static func text(_ p: MediaProbe) -> String { String(decoding:p.data,as:UTF8.self).replacingOccurrences(of:"\u{feff}",with:"") }
    static func hls(_ p: MediaProbe) -> Bool {
        let s = text(p)
        return (s.trimmingCharacters(in:.whitespacesAndNewlines).hasPrefix("#EXTM3U") && s.contains("#EXT-X-")) || p.kind.contains("mpegurl")
    }
    public static func references(_ content:String, master:Bool) -> [String] {
        var out:[String] = []; var expect = false
        for line in content.components(separatedBy:.newlines) {
            let l = line.trimmingCharacters(in:.whitespacesAndNewlines)
            if l.hasPrefix("#EXT-X-STREAM-INF:") { expect = true; continue }
            if l.isEmpty || l.hasPrefix("#") { continue }
            if !master || expect { out.append(l) }; expect = false
        }
        return out
    }
    public static func resolve(_ base:URL,_ raw:String) -> URL? {
        guard let u = URL(string:raw,relativeTo:base)?.absoluteURL,IPTVParser.allowedStream(u.absoluteString),u.user == nil,u.password == nil else { return nil }
        return u
    }
    static func outcome(_ status:MediaCheck.Status,_ reason:String,_ round:Int) -> MediaCheck {
        MediaCheck(status:status,reason:reason,rounds:round)
    }
    static func media(_ first:MediaProbe,fetch:Fetch,round:Int) async -> MediaCheck {
        var current = first
        for _ in 0..<2 {
            let s = text(current)
            if !s.contains("#EXT-X-STREAM-INF:") { break }
            var next:MediaProbe?
            for line in references(s,master:true).prefix(2) {
                if Task.isCancelled { return outcome(.uncertain,"Đã hủy",round) }
                if let url = resolve(current.url,line),let p = try? await fetch(url),(200..<300).contains(p.code),hls(p) { next = p; break }
            }
            guard let next else { return outcome(.uncertain,"Chưa đọc được media playlist",round) }
            current = next
        }
        let s = text(current)
        guard !s.contains("#EXT-X-STREAM-INF:") else { return outcome(.uncertain,"HLS master nhiều cấp",round) }
        for part in references(s,master:false).reversed().prefix(3) {
            if Task.isCancelled { return outcome(.uncertain,"Đã hủy",round) }
            if let url = resolve(current.url,part),let p = try? await fetch(url),(200..<300).contains(p.code),signature(p.data,kind:p.kind) {
                return outcome(.alive,"Đã nhận segment video/audio HLS",round)
            }
        }
        // Opaque encrypted bytes remain uncertain, not positive evidence.
        return outcome(.uncertain,"Chưa xác minh được segment HLS",round)
    }
    public static func check(_ raw:String,fetch:Fetch) async -> MediaCheck {
        guard IPTVParser.allowedStream(raw),let url = URL(string:raw),url.user == nil,url.password == nil else { return outcome(.uncertain,"URL không hỗ trợ",0) }
        var failures:[Int] = []
        for round in 1...2 {
            if Task.isCancelled { return outcome(.uncertain,"Đã hủy",round-1) }
            if let p = try? await fetch(url) {
                failures.append(p.code)
                if (200..<300).contains(p.code) {
                    if hls(p) { return await media(p,fetch:fetch,round:round) }
                    return signature(p.data,kind:p.kind) ? outcome(.alive,"Nhận dữ liệu media",round) : outcome(.uncertain,"Chưa có bằng chứng media",round)
                }
            } else { failures.append(0) }
            if round == 1 { try? await Task.sleep(nanoseconds:300_000_000) }
        }
        if failures.count == 2 && failures[0] == failures[1] && [404,410].contains(failures[0]) { return outcome(.dead,"GET HTTP \(failures[0]) hai lần",2) }
        return outcome(.uncertain,"HTTP \(failures) chưa đủ bằng chứng Die",2)
    }
}
