import Foundation

public struct IPTVChannel: Codable, Identifiable, Hashable, Sendable {
    public let id: String
    public var name: String
    public var group: String
    public var url: String
    public var logo: String
    public var tvgID: String
    public var language: String
    public var alternates: [String]

    public init(name: String, group: String, url: String, logo: String = "", tvgID: String = "", language: String = "", alternates: [String] = []) {
        self.id = IPTVParser.stableID("\(name)|\(group)|\(url)")
        self.name = name
        self.group = group
        self.url = url
        self.logo = logo
        self.tvgID = tvgID
        self.language = language
        self.alternates = alternates
    }
}

public struct IPTVSource: Codable, Identifiable, Hashable, Sendable {
    public let id: UUID
    public var name: String
    public var address: String
    public var count: Int
    public var channelIDs: [String]
    public var importedAt: Date
    public init(name: String, address: String, channelIDs: [String]) {
        self.id = UUID(); self.name = name; self.address = address
        self.count = channelIDs.count; self.channelIDs = channelIDs; self.importedAt = Date()
    }
}

public enum IPTVParseError: LocalizedError {
    case invalidText, emptyPlaylist, tooLarge, unsupportedURL
    public var errorDescription: String? {
        switch self {
        case .invalidText: return "Không đọc được nội dung M3U UTF-8."
        case .emptyPlaylist: return "Playlist không có URL kênh http/https hợp lệ."
        case .tooLarge: return "Playlist vượt quá 25 MB."
        case .unsupportedURL: return "Chỉ cho phép địa chỉ http/https."
        }
    }
}

public enum IPTVParser {
    public static let maxBytes = 25 * 1_024 * 1_024
    public static func stableID(_ value: String) -> String {
        var hash: UInt64 = 0xcbf29ce484222325
        for b in value.utf8 { hash = (hash ^ UInt64(b)) &* 0x100000001b3 }
        return String(hash, radix: 16)
    }

    public static func folded(_ value: String) -> String {
        value.folding(options: [.caseInsensitive, .diacriticInsensitive], locale: Locale(identifier: "vi_VN"))
            .replacingOccurrences(of: "đ", with: "d").replacingOccurrences(of: "Đ", with: "d")
            .trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
    }

    public static func allowedStream(_ raw: String) -> Bool {
        guard let url = URL(string: raw), let scheme = url.scheme?.lowercased() else { return false }
        return (scheme == "https" || scheme == "http") && url.host != nil
    }

    public static func parse(data: Data) throws -> [IPTVChannel] {
        guard data.count <= maxBytes else { throw IPTVParseError.tooLarge }
        guard var text = String(data: data, encoding: .utf8) else { throw IPTVParseError.invalidText }
        if text.hasPrefix("\u{feff}") { text.removeFirst() }
        return try parse(text: text)
    }

    public static func parse(text: String) throws -> [IPTVChannel] {
        guard text.utf8.count <= maxBytes else { throw IPTVParseError.tooLarge }
        let pattern = #"([A-Za-z][A-Za-z0-9_-]*)\s*=\s*"([^"]*)""#
        let regex = try NSRegularExpression(pattern: pattern)
        var result: [IPTVChannel] = []
        var currentName = ""
        var attributes: [String: String] = [:]
        var currentGroup = ""
        var pending = false
        for rawLine in text.components(separatedBy: .newlines) {
            let line = rawLine.trimmingCharacters(in: .whitespacesAndNewlines)
            if line.isEmpty { continue }
            if line.hasPrefix("#EXTINF:") {
                pending = true; attributes = [:]; currentGroup = ""
                let ns = line as NSString
                let full = NSRange(location: 0, length: ns.length)
                for m in regex.matches(in: line, range: full) {
                    let key = ns.substring(with: m.range(at: 1)).lowercased()
                    let value = ns.substring(with: m.range(at: 2))
                    attributes[key] = value
                }
                // EXTINF titles are delimited by the final comma outside quotes.
                var comma: String.Index?
                var inQuotes = false
                for i in line.indices {
                    if line[i] == "\"" { inQuotes.toggle() }
                    if line[i] == "," && !inQuotes { comma = i }
                }
                currentName = comma.map { String(line[line.index(after: $0)...]).trimmingCharacters(in: .whitespaces) } ?? ""
                if currentName.isEmpty { currentName = attributes["tvg-name"] ?? "" }
            } else if line.hasPrefix("#EXTGRP:") {
                currentGroup = String(line.dropFirst("#EXTGRP:".count)).trimmingCharacters(in: .whitespaces)
            } else if line.hasPrefix("#") {
                continue
            } else if allowedStream(line) {
                let name = currentName.isEmpty ? (URL(string: line)?.host ?? "Kênh TV") : currentName
                result.append(IPTVChannel(name: name, group: attributes["group-title"] ?? (currentGroup.isEmpty ? "Khác" : currentGroup),
                    url: line, logo: attributes["tvg-logo"] ?? "", tvgID: attributes["tvg-id"] ?? "", language: attributes["tvg-language"] ?? ""))
                pending = false; currentName = ""; attributes = [:]; currentGroup = ""
            } else if pending {
                pending = false; currentName = ""; attributes = [:]; currentGroup = ""
            }
        }
        if result.isEmpty { throw IPTVParseError.emptyPlaylist }
        return mergeAlternates(result)
    }

    public static func mergeAlternates(_ channels: [IPTVChannel]) -> [IPTVChannel] {
        var output: [IPTVChannel] = []
        var positions: [String: Int] = [:]
        for channel in channels {
            let key = folded(channel.name) + "\u{1f}" + folded(channel.group)
            if let index = positions[key] {
                if output[index].url != channel.url && !output[index].alternates.contains(channel.url) {
                    output[index].alternates.append(channel.url)
                }
                if output[index].logo.isEmpty { output[index].logo = channel.logo }
                if output[index].tvgID.isEmpty { output[index].tvgID = channel.tvgID }
            } else {
                positions[key] = output.count
                output.append(channel)
            }
        }
        return output
    }

    public static func export(_ channels: [IPTVChannel]) -> String {
        var lines = ["#EXTM3U"]
        for c in channels {
            let name = c.name.replacingOccurrences(of: "\n", with: " ")
            let group = c.group.replacingOccurrences(of: "\"", with: "'")
            let logo = c.logo.replacingOccurrences(of: "\"", with: "'")
            let id = c.tvgID.replacingOccurrences(of: "\"", with: "'")
            for url in [c.url] + c.alternates where allowedStream(url) {
                lines.append("#EXTINF:-1 tvg-id=\"\(id)\" tvg-logo=\"\(logo)\" group-title=\"\(group)\",\(name)")
                lines.append(url)
            }
        }
        return lines.joined(separator: "\n") + "\n"
    }
}

public struct IPTVLibraryData: Codable, Sendable {
    public var channels: [IPTVChannel] = []
    public var sources: [IPTVSource] = []
    public var favoriteIDs: Set<String> = []
    public var lastChannelID: String? = nil
    public var lastEPGURL: String? = nil
    public var preferredTheme: String = "dark"
    public var recentChannelIDs: [String]? = nil
    public var disabledSourceIDs: Set<UUID>? = nil
    public var resumeOnLaunch: Bool? = nil
    public var epgOffsetMinutes: Int? = nil
    public var epgMappings: [String: String]? = nil
    public var channelSort: String? = nil
    public var programReminders: [ProgramReminder]? = nil
    public func channelEnabled(_ id: String) -> Bool {
        sources.contains { !(disabledSourceIDs ?? []).contains($0.id) && $0.channelIDs.contains(id) }
    }
    public init() {}
}
