import Foundation

public enum HybridRendererStore {
    public static let limit = 64 * 1024 * 1024
    public static func validated(_ raw: String) throws -> Data {
        let data = Data(raw.utf8)
        guard data.count <= limit, let value = try JSONSerialization.jsonObject(with: data) as? [String: Any],
              value["channels"] is [Any], value["sources"] is [Any] else { throw IPTVParseError.invalidText }
        return data
    }
    public static func migrate(_ library: IPTVLibraryData) throws -> String? {
        guard !library.sources.isEmpty else { return nil }
        let byID = Dictionary(library.channels.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        var sources: [[String: Any]] = [], channels: [[String: Any]] = [], favorites: [String] = []
        var alternates: [String: [String]] = [:], current = ""
        for source in library.sources {
            let sid = source.id.uuidString
            let remote = IPTVParser.allowedStream(source.address)
            sources.append(["id": sid, "name": source.name, "origin": remote ? source.address : source.name,
                "type": remote ? "url" : "file", "enabled": library.channelEnabledInSource(source.id)])
            for cid in source.channelIDs {
                guard let c = byID[cid] else { continue }
                let id = sid + "|" + String(channels.count)
                channels.append(["id": id, "sourceId": sid, "name": c.name, "group": c.group,
                    "url": c.url, "logo": c.logo, "tvgId": c.tvgID, "status": "unchecked"])
                if !c.alternates.isEmpty { alternates[id] = c.alternates }
                if library.favoriteIDs.contains(cid) { favorites.append(c.url) }
                if library.resumeOnLaunch == true && library.lastChannelID == cid && library.channelEnabledInSource(source.id) { current = id }
            }
        }
        let state: [String: Any] = ["sources": sources, "channels": channels, "favorites": Array(Set(favorites)).sorted(),
            "alternates": alternates, "current": current, "autoRefreshM3UOnStart": false]
        let data = try JSONSerialization.data(withJSONObject: state, options: [.sortedKeys])
        let raw = String(decoding: data, as: UTF8.self)
        _ = try validated(raw)
        return raw
    }
}

private extension IPTVLibraryData {
    func channelEnabledInSource(_ id: UUID) -> Bool { !(disabledSourceIDs ?? []).contains(id) }
}
