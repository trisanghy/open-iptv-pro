import Foundation

/// Cached XMLTV payload, including the station display names used by Rust.
public struct EPGDocument: Codable, Sendable {
    public var programs: [IPTVProgram]
    public var aliases: [String: [String]]
    public var loadedAt: Date
    public init(programs: [IPTVProgram] = [], aliases: [String: [String]] = [:], loadedAt: Date = Date()) {
        self.programs = programs; self.aliases = aliases; self.loadedAt = loadedAt
    }
    public static func normalized(_ value: String) -> String {
        let folded = IPTVParser.folded(value)
            .replacingOccurrences(of: #"\s*\((?:nguon|source)\s*\d+\)\s*$"#, with: "", options: .regularExpression)
            .replacingOccurrences(of: #"\b(?:hd|fhd|uhd|4k|1080p|720p)\b"#, with: "", options: .regularExpression)
        return folded.replacingOccurrences(of: "[^a-z0-9]", with: "", options: .regularExpression)
    }
    public static func detailedTitle(_ title: String, description: String, subtitle: String) -> String {
        let base = title.trimmingCharacters(in: .whitespacesAndNewlines)
        let folded = IPTVParser.folded(base)
        guard folded.range(of: #"^phim(?:\s+(?:truyen|viet|nuoc ngoai|hoat hinh))?(?:\s*\([^)\n]{1,35}\))?$"#, options:.regularExpression) != nil else { return base }
        for value in [subtitle, description] {
            let candidate = value.trimmingCharacters(in:.whitespacesAndNewlines)
            guard (9...150).contains(candidate.count),
                  candidate.range(of: #"[\r\n!?;]|\.\s+\S"#, options:.regularExpression) == nil,
                  IPTVParser.folded(candidate).range(of: #"^.{4,110}\s*[-–—:]\s*(?:tap|phan)\s*\d{1,4}(?:$|[\s,.):\-–—])"#, options:.regularExpression) != nil else { continue }
            return base + ": " + candidate
        }
        return base
    }
}

/// Match exact station IDs first. Ambiguous normalized aliases are deliberately
/// not guessed: VTV1 must never be assigned a VTV2 schedule.
public struct EPGIndex: Sendable {
    private var byID: [String: [IPTVProgram]]
    private var names: [String: Set<String>] = [:]
    public let stationIDs: [String]
    public init(_ document: EPGDocument) {
        byID = Dictionary(grouping: document.programs, by: \.channelID).mapValues { $0.sorted { $0.start < $1.start } }
        stationIDs = byID.keys.sorted()
        for id in stationIDs {
            for name in [id] + (document.aliases[id] ?? []) {
                let key = EPGDocument.normalized(name)
                if !key.isEmpty { names[key, default: []].insert(id) }
            }
        }
    }
    public func station(for channel: IPTVChannel, manual: String? = nil) -> String? {
        if let manual, byID[manual] != nil { return manual }
        if !channel.tvgID.isEmpty, byID[channel.tvgID] != nil { return channel.tvgID }
        for raw in [channel.tvgID, channel.name] {
            let key = EPGDocument.normalized(raw)
            if !key.isEmpty, let candidates = names[key], candidates.count == 1 { return candidates.first }
        }
        return nil
    }
    public func schedule(for channel: IPTVChannel, manual: String? = nil, offsetMinutes: Int = 0,
                         from: Date, to: Date) -> [IPTVProgram] {
        guard to > from, let id = station(for:channel, manual:manual) else { return [] }
        let shift = Double(max(-720, min(720, offsetMinutes))) * 60
        return (byID[id] ?? []).compactMap { original in
            guard original.stop.addingTimeInterval(shift) > from, original.start.addingTimeInterval(shift) < to else { return nil }
            if shift == 0 { return original }
            var p = original
            p.start = p.start.addingTimeInterval(shift); p.stop = p.stop.addingTimeInterval(shift)
            return p
        }
    }
    public func currentAndNext(for channel: IPTVChannel, manual: String? = nil,
                               offsetMinutes: Int = 0, now: Date) -> (IPTVProgram?, IPTVProgram?) {
        let list = schedule(for:channel, manual:manual, offsetMinutes:offsetMinutes,
                            from:now.addingTimeInterval(-86400), to:now.addingTimeInterval(7 * 86400))
        return (list.first { $0.start <= now && $0.stop > now }, list.first { $0.start > now })
    }
}

public enum ChannelOrder {
    public static func move(_ channels: inout [IPTVChannel], from source: String, to destination: String) -> Bool {
        guard source != destination,
              let a = channels.firstIndex(where: {$0.id == source}),
              let b = channels.firstIndex(where: {$0.id == destination}) else { return false }
        let item = channels.remove(at:a)
        channels.insert(item, at:b)
        return true
    }
}
