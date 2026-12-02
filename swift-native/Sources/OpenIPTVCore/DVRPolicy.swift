import Foundation

// Rust recordings.rs: one recording at a time, 1 minute–8 hours.
public enum DVRPolicy {
    public static func valid(start: Date, end: Date, now: Date) -> Bool {
        start.timeIntervalSince(now) >= -30 && end > now &&
        end.timeIntervalSince(start) >= 60 && end.timeIntervalSince(start) <= 8 * 3600
    }
    public static func overlaps(start: Date, end: Date, otherStart: Date, otherEnd: Date) -> Bool {
        start < otherEnd && end > otherStart
    }
    public static func safeFile(_ value: String) -> String {
        let clean = String(value.filter { $0.isLetter || $0.isNumber || $0 == " " || $0 == "-" || $0 == "_" }.prefix(70))
            .trimmingCharacters(in: .whitespacesAndNewlines).replacingOccurrences(of: " ", with: "_")
        return clean.isEmpty ? "channel" : clean
    }
    public static func arguments(url: String, seconds: Int, destination: String) -> [String] {
        ["-hide_banner", "-nostdin", "-loglevel", "error", "-n", "-rw_timeout", "10000000",
         "-i", url, "-t", String(max(1, seconds)), "-map", "0:v:0?", "-map", "0:a:0?",
         "-c", "copy", "-movflags", "+faststart", "-f", "mp4", destination]
    }
}
public struct DVRPendingBackup: Codable, Sendable {
    public struct Entry: Codable, Sendable {
        public var channelId: String
        public var channelName: String
        public var title: String
        public var url: String
        public var startAt: Int64
        public var endAt: Int64
        public init(channelId: String, channelName: String, title: String, url: String, startAt: Int64, endAt: Int64) {
            self.channelId = channelId; self.channelName = channelName; self.title = title
            self.url = url; self.startAt = startAt; self.endAt = endAt
        }
    }
    public var version: Int = 1
    public var pending: [Entry]
    public init(pending: [Entry]) { self.pending = pending }
    public static func decode(_ bytes: Data) throws -> Self {
        guard bytes.count <= 1_000_000 else { throw IPTVParseError.tooLarge }
        let result = try JSONDecoder().decode(Self.self, from: bytes)
        guard result.version == 1, result.pending.count <= 100 else { throw IPTVParseError.invalidText }
        guard result.pending.allSatisfy({ IPTVParser.allowedStream($0.url) }) else { throw IPTVParseError.unsupportedURL }
        return result
    }
}
