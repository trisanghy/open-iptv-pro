import Foundation

public enum HybridMediaPolicy {
    public static func guideXML(_ data: Data) throws -> String {
        guard data.count <= 35 * 1024 * 1024, var text = String(data: data, encoding: .utf8) else { throw IPTVParseError.invalidText }
        if text.hasPrefix("\u{feff}") { text.removeFirst() }
        guard text.contains("<tv"), text.contains("<channel") || text.contains("<programme") else { throw IPTVParseError.invalidText }
        return text
    }
    public struct MediaKind: Equatable, Sendable {
        public let hls: Bool, dash: Bool, vod: Bool, event: Bool, seekable: Bool
        public let format: String, mode: String
    }
    public static func classify(url: String, contentType: String, data: Data, ranges: Bool = false) -> MediaKind {
        let type = contentType.lowercased(), path = url.lowercased()
        let body = String(decoding: data.prefix(65536), as: UTF8.self)
        let hls = (body.trimmingCharacters(in: .whitespacesAndNewlines).hasPrefix("#EXTM3U") && body.contains("#EXT-X-")) || type.contains("mpegurl") || path.contains(".m3u8")
        let dash = type.contains("dash+xml") || path.contains(".mpd")
        let mp4 = type.contains("video/mp4") || path.contains(".mp4")
        let event = body.contains("#EXT-X-PLAYLIST-TYPE:EVENT")
        let vod = body.contains("#EXT-X-ENDLIST") || body.contains("#EXT-X-PLAYLIST-TYPE:VOD") || mp4
        return MediaKind(hls: hls, dash: dash, vod: vod, event: event, seekable: vod || event || (mp4 && ranges), format: dash ? "dash" : hls ? "hls" : mp4 ? "mp4" : "unknown", mode: vod ? "vod" : event ? "event" : hls ? "live" : "unknown")
    }
}
