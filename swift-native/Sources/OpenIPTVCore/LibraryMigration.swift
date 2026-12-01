import Foundation

/// Interoperability with the Rust/Electron formatVersion 1 primary storage.
public enum RustLibraryMigration {
    public struct Result {
        public let library: IPTVLibraryData
        public let skippedChannels: Int
        public let skippedImages: Int
        public let hasDVR: Bool
    }
    public static func decode(_ bytes: Data) throws -> Result {
        guard bytes.count <= 128 * 1024 * 1024,
              let envelope = try JSONSerialization.jsonObject(with: bytes) as? [String: Any],
              envelope["magic"] as? String == "open-iptv-pro-backup",
              envelope["formatVersion"] as? Int == 1,
              let storage = envelope["storage"] as? [String: String],
              let primary = storage["open-iptv-pro-4"] ?? storage["streamleaf-3"],
              primary.utf8.count <= 16 * 1024 * 1024,
              let state = try JSONSerialization.jsonObject(with: Data(primary.utf8)) as? [String: Any],
              let sources = state["sources"] as? [[String: Any]],
              let channels = state["channels"] as? [[String: Any]] else { throw IPTVParseError.invalidText }
        var library = IPTVLibraryData()
        let favorites = Set(state["favorites"] as? [String] ?? [])
        let favoriteKeys = Set(state["favoriteKeys"] as? [String] ?? [])
        let last = state["current"] as? String ?? ""
        var skipped = 0
        for source in sources {
            guard let id = source["id"] as? String else { continue }
            var entries: [IPTVChannel] = []
            for raw in channels where raw["sourceId"] as? String == id {
                guard let url = raw["url"] as? String, IPTVParser.allowedStream(url) else { skipped += 1; continue }
                let channel = IPTVChannel(name: raw["name"] as? String ?? "Kênh TV",
                    group: raw["group"] as? String ?? "Khác", url: url,
                    logo: raw["logo"] as? String ?? "", tvgID: raw["tvgId"] as? String ?? "")
                entries.append(channel)
                if favorites.contains(url) || favoriteKeys.contains("name:" + favoriteName(channel.name)) {
                    library.favoriteIDs.insert(channel.id)
                }
                if raw["id"] as? String == last || url == last { library.lastChannelID = channel.id }
            }
            let sourceRecord = IPTVSource(name: source["name"] as? String ?? "Nguồn Rust",
                address: source["origin"] as? String ?? "", channelIDs: entries.map(\.id))
            library.sources.append(sourceRecord)
            if source["enabled"] as? Bool == false { library.disabledSourceIDs = (library.disabledSourceIDs ?? []).union([sourceRecord.id]) }
            let known = Set(library.channels.map(\.id))
            library.channels.append(contentsOf: entries.filter { !known.contains($0.id) })
        }
        // Do not read/write any snapshot paths from untrusted backups.
        return Result(library: library, skippedChannels: skipped,
            skippedImages: (envelope["snapshotFiles"] as? [String: Any])?.count ?? 0,
            hasDVR: storage["open-iptv-pro-dvr-v1"] != nil)
    }
    public static func favoriteName(_ value: String) -> String {
        IPTVParser.folded(value)
            .replacingOccurrences(of: #"\b(?:ultra\s*hd|full\s*hd|fhd|uhd|hd|sd|1080p|720p|4k)\b"#, with: "", options: .regularExpression)
            .replacingOccurrences(of: "[^a-z0-9]+", with: "", options: .regularExpression)
    }
}

public enum ChannelSearch {
    public static func matches(_ query: String, channel: IPTVChannel, programs: [String] = []) -> Bool {
        let q = IPTVParser.folded(query)
        if q.isEmpty { return true }
        let fields = [channel.name, channel.group, channel.tvgID] + programs
        let combined = fields.map(IPTVParser.folded).joined(separator: " ")
        if q.split(separator: " ").allSatisfy({ combined.contains($0) }) { return true }
        // One-edit tolerance only for words with at least four characters.
        // Digits must agree: VTV1 must never become VTV2.
        guard q.count >= 4, !q.contains(" ") else { return false }
        return fields.flatMap { IPTVParser.folded($0).split(separator: " ").map(String.init) }.contains {
            $0.filter(\.isNumber) == q.filter(\.isNumber) && oneEdit(q, $0)
        }
    }
    static func oneEdit(_ a: String, _ b: String) -> Bool {
        let x = Array(a), y = Array(b)
        guard abs(x.count-y.count) <= 1 else { return false }
        var i = 0, j = 0, edits = 0
        while i < x.count && j < y.count {
            if x[i] == y[j] { i += 1; j += 1; continue }
            edits += 1
            if edits > 1 { return false }
            if x.count >= y.count { i += 1 }
            if y.count >= x.count { j += 1 }
        }
        return edits + x.count-i + y.count-j <= 1
    }
}
