import Foundation

// Direct contract port of src-tauri/src/smart.rs. The native transport is separate.
public enum SmartCatalog {
    public enum Kind: String, CaseIterable, Identifiable, Sendable {
        case country, category, language, global, freetv
        public var id: String { rawValue }
        public var label: String {
            switch self { case .country: return "Quốc gia"; case .category: return "Danh mục"; case .language: return "Ngôn ngữ"; case .global: return "Toàn cầu"; case .freetv: return "Free-TV/IPTV" }
        }
        public var hasOptions: Bool { self != .global && self != .freetv }
    }
    public struct Option: Identifiable, Equatable, Sendable {
        public let code: String
        public let name: String
        public let flag: String
        public var id: String { code }
    }
    public struct Endpoint: Sendable {
        public let url: URL
        public let limit: Int
    }
    public struct Stats: Equatable, Sendable {
        public let channels: Int
        public let declared: Int
        public var duplicateURLs: Int { max(0, declared - channels) }
    }
    private static let base = "https://iptv-org.github.io"
    private static func asciiLetters(_ s: String) -> Bool { s.utf8.allSatisfy { (97...122).contains($0) } }
    public static func validCode(_ code: String, kind: Kind) -> Bool {
        let c = code.trimmingCharacters(in:.whitespacesAndNewlines).lowercased()
        switch kind {
        case .country: return c.utf8.count == 2 && asciiLetters(c)
        case .language: return c.utf8.count == 3 && asciiLetters(c)
        case .category: return (2...32).contains(c.utf8.count) && c.utf8.allSatisfy { (97...122).contains($0) || $0 == 45 }
        case .global, .freetv: return true
        }
    }
    public static func optionsEndpoint(_ kind: Kind) -> Endpoint? {
        let file: String
        switch kind { case .country: file = "countries"; case .category: file = "categories"; case .language: file = "languages"; default: return nil }
        return Endpoint(url:URL(string:base + "/api/" + file + ".json")!,limit:kind == .country ? 250_000 : 280_000)
    }
    public static func playlistEndpoint(_ kind: Kind, code: String) throws -> Endpoint {
        let c = code.trimmingCharacters(in:.whitespacesAndNewlines).lowercased()
        guard validCode(c,kind:kind) else { throw IPTVParseError.invalidText }
        let url: String
        switch kind {
        case .country: url = base + "/iptv/countries/" + c + ".m3u"
        case .category: url = base + "/iptv/categories/" + c + ".m3u"
        case .language: url = base + "/iptv/languages/" + c + ".m3u"
        case .global: url = base + "/iptv/index.m3u"
        case .freetv: url = "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8"
        }
        return Endpoint(url:URL(string:url)!,limit:kind.hasOptions ? 3_000_000 : 12_000_000)
    }
    public static func decodeOptions(_ data: Data, kind: Kind) throws -> [Option] {
        guard let endpoint = optionsEndpoint(kind), data.count <= endpoint.limit else { throw IPTVParseError.tooLarge }
        guard let rows = try JSONSerialization.jsonObject(with:data) as? [[String:Any]] else { throw IPTVParseError.invalidText }
        var seen = Set<String>()
        let options = rows.compactMap { row -> Option? in
            guard let code = row[kind == .category ? "id" : "code"] as? String,
                let name = row["name"] as? String, validCode(code,kind:kind),
                seen.insert(code.lowercased()).inserted else { return nil }
            return Option(code:code,name:name,flag:row["flag"] as? String ?? "")
        }
        return Array(options.prefix(kind == .country ? 450 : 500))
    }
    public static func stats(_ bytes: Data) throws -> Stats {
        var body = String(decoding:bytes,as:UTF8.self)
        if body.hasPrefix("\u{feff}") { body.removeFirst() }
        guard body.trimmingCharacters(in:.whitespacesAndNewlines).hasPrefix("#EXTM3U") else { throw IPTVParseError.invalidText }
        var declared = 0; var unique = Set<String>()
        for raw in body.components(separatedBy:.newlines) {
            let l = raw.trimmingCharacters(in:.whitespacesAndNewlines)
            if l.hasPrefix("#EXTINF:") { declared += 1 }
            else if !l.isEmpty, !l.hasPrefix("#"), IPTVParser.allowedStream(l), let url = URL(string:l) { unique.insert(url.absoluteString) }
        }
        guard declared > 0, !unique.isEmpty else { throw IPTVParseError.emptyPlaylist }
        return Stats(channels:unique.count,declared:declared)
    }
    /// Rust smart::catalog_options wire contract for the bundled renderer.
    public static func bridgeOptions(_ data: Data, kind: Kind) throws -> [[String:String]] {
        try decodeOptions(data,kind:kind).map { item in
            var row = ["code":item.code,"name":item.name]
            if kind == .country { row["flag"] = item.flag }
            return row
        }
    }
    /// Rust smart::load wire contract; no playlist is automatically imported.
    public static func bridgePlaylist(_ data: Data, kind: Kind, code: String, fetchedAt: String) throws -> [String:Any] {
        let endpoint = try playlistEndpoint(kind,code:code)
        guard data.count <= endpoint.limit else { throw IPTVParseError.tooLarge }
        let summary = try stats(data)
        var content = String(decoding:data,as:UTF8.self)
        if content.hasPrefix("\u{feff}") { content.removeFirst() }
        let normalized = code.trimmingCharacters(in:.whitespacesAndNewlines).lowercased()
        let region: String
        let provider: String
        switch kind {
        case .country: region = normalized.uppercased(); provider = "iptv-org · quốc gia"
        case .category: region = normalized; provider = "iptv-org · danh mục"
        case .language: region = normalized; provider = "iptv-org · ngôn ngữ"
        case .global: region = "ALL"; provider = "iptv-org · toàn cầu"
        case .freetv: region = "ALL"; provider = "Free-TV/IPTV · nguồn chọn lọc"
        }
        return ["kind":kind.rawValue,"code":region,"country":region,"url":endpoint.url.absoluteString,
                "content":content,"provider":provider,"fetchedAt":fetchedAt,"channels":summary.channels,
                "declared":summary.declared,"duplicateUrls":summary.duplicateURLs]
    }
    // This allowlist is deliberately narrower than Rust's arbitrary-host DNS pinning.
    public static func trustedEndpoint(_ url: URL) -> Bool {
        url.scheme == "https" && url.user == nil && url.password == nil &&
        (url.port == nil || url.port == 443) &&
        ["iptv-org.github.io","raw.githubusercontent.com"].contains(url.host?.lowercased() ?? "")
    }
}
