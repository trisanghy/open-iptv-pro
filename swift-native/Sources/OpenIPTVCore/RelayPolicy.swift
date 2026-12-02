import Foundation

// Rust compat.rs / recordings.rs: scoped HLS file and FFmpeg contracts.
public enum RelayPolicy {
    public enum Mode: Equatable, Sendable {
        case compatibility, timeshift(Int)
        public var manifest: String { self == .compatibility ? "live.m3u8" : "rolling.m3u8" }
    }
    public static func validSource(_ raw: String) -> Bool {
        guard IPTVParser.allowedStream(raw), let url = URL(string:raw) else { return false }
        return url.user == nil && url.password == nil
    }
    public static func allowedFile(_ name: String, mode: Mode) -> Bool {
        if name == mode.manifest { return true }
        let bytes = Array(name.utf8)
        return bytes.count == 17 && name.hasPrefix("segment_") && name.hasSuffix(".ts") &&
            bytes[8..<14].allSatisfy { (48...57).contains($0) }
    }
    public static func requestedFile(_ path: String, token: String, mode: Mode) -> String? {
        let prefix = "/" + token + "/"
        guard path.hasPrefix(prefix) else { return nil }
        let name = String(path.dropFirst(prefix.count))
        return allowedFile(name,mode:mode) ? name : nil
    }
    public static func arguments(mode: Mode, source: String, folder: URL) throws -> [String] {
        guard validSource(source) else { throw IPTVParseError.unsupportedURL }
        let prefix = ["-hide_banner","-nostdin","-loglevel","error","-rw_timeout","12000000"]
        let input = ["-protocol_whitelist","http,https,tcp,tls,crypto","-i",source,"-map","0:v:0","-map","0:a:0?"]
        var args: [String]
        switch mode {
        case .compatibility:
            args = prefix + ["-fflags","+genpts"] + input + [
                "-filter_threads","1","-vf","scale=w=min(720\\,iw):h=min(406\\,ih):force_original_aspect_ratio=decrease:force_divisible_by=2",
                "-c:v","libx264","-threads","2","-preset","ultrafast","-crf","30","-pix_fmt","yuv420p",
                "-force_key_frames","expr:gte(t,n_forced*2)","-c:a","aac","-b:a","96k","-ac","2",
                "-f","hls","-hls_time","2","-hls_list_size","8","-hls_delete_threshold","2",
                "-hls_flags","delete_segments+omit_endlist+independent_segments+temp_file"]
        case .timeshift(let minutes):
            guard (1...32).contains(minutes) else { throw IPTVParseError.invalidText }
            args = prefix + input + ["-c","copy","-f","hls","-hls_time","5","-hls_list_size",String(minutes*12),
                 "-hls_delete_threshold","3","-hls_flags","delete_segments+omit_endlist+temp_file"]
        }
        return args + ["-hls_segment_filename",folder.appendingPathComponent("segment_%06d.ts").path,folder.appendingPathComponent(mode.manifest).path]
    }
}

// Rust renderer/advanced.js: auto-start at most once per live channel visit.
// A manual return to LIVE suppresses auto-start until the next channel visit.
public struct AutoTimeshiftPolicy: Sendable {
    public private(set) var channelID: String?
    public private(set) var attempted = false
    public private(set) var suppressed = false
    public init() {}
    public static func minutes(_ stored: Int) -> Int { (1...32).contains(stored) ? stored : 10 }
    public mutating func visit(_ id: String?) {
        if channelID != id { channelID = id; attempted = false; suppressed = false }
    }
    public mutating func markManualStart() { attempted = true; suppressed = false }
    public mutating func suppress() { suppressed = true }
    public mutating func shouldStart(enabled: Bool, available: Bool, livePlaying: Bool, relayBusy: Bool) -> Bool {
        guard enabled, available, livePlaying, !relayBusy, channelID != nil, !attempted, !suppressed else { return false }
        attempted = true
        return true
    }
}
