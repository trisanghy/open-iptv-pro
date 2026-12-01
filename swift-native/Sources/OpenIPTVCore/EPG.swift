import Foundation
#if canImport(FoundationXML)
import FoundationXML
#endif

public struct IPTVProgram: Codable, Hashable, Sendable {
    public var channelID: String
    public var start: Date
    public var stop: Date
    public var title: String
    public var description: String
    public init(channelID: String, start: Date, stop: Date, title: String, description: String = "") {
        self.channelID = channelID; self.start = start; self.stop = stop
        self.title = title; self.description = description
    }
}

public enum EPGParser {
    public static func date(_ value: String) -> Date? {
        let cleaned = value.trimmingCharacters(in: .whitespacesAndNewlines)
        let patterns = ["yyyyMMddHHmmss Z", "yyyyMMddHHmm Z", "yyyyMMddHHmmss", "yyyyMMddHHmm", "yyyyMMddHHmmss 'Z'"]
        for pattern in patterns {
            let formatter = DateFormatter()
            formatter.locale = Locale(identifier: "en_US_POSIX")
            formatter.timeZone = TimeZone(secondsFromGMT: 0)
            formatter.dateFormat = pattern
            if let date = formatter.date(from: cleaned) { return date }
        }
        return nil
    }
    public static func parse(_ data: Data) throws -> [IPTVProgram] {
        try parseDocument(data).programs
    }
    public static func parseDocument(_ data: Data) throws -> EPGDocument {
        guard data.count <= 35 * 1_024 * 1_024 else { throw IPTVParseError.tooLarge }
        let delegate = XMLTVDelegate()
        let parser = XMLParser(data: data)
        parser.delegate = delegate
        // Prevent external entity resolution and network fetch during XML parsing.
        parser.shouldResolveExternalEntities = false
        guard parser.parse(), delegate.seenRoot, delegate.closedRoot else { throw parser.parserError ?? IPTVParseError.invalidText }
        return EPGDocument(programs: delegate.programs, aliases: delegate.aliases)
    }

    public static func currentAndNext(for channel: IPTVChannel, programs: [IPTVProgram], now: Date = Date()) -> (IPTVProgram?, IPTVProgram?) {
        let candidates = programs.filter { p in
            let id = IPTVParser.folded(p.channelID)
            return (!channel.tvgID.isEmpty && id == IPTVParser.folded(channel.tvgID)) || id == IPTVParser.folded(channel.name)
        }.sorted { $0.start < $1.start }
        let current = candidates.first { $0.start <= now && $0.stop > now }
        let next = candidates.first { $0.start > now }
        return (current, next)
    }
}

private final class XMLTVDelegate: NSObject, XMLParserDelegate {
    var programs: [IPTVProgram] = []
    var aliases: [String: [String]] = [:]
    private var displayChannel = ""
    private var subtitle = ""
    private var inProgram = false
    var seenRoot = false
    var closedRoot = false
    private var channel = "", start: Date?, stop: Date?, title = "", details = ""
    private var field: String? = nil
    private var buffer = ""
    func parser(_ parser: XMLParser, didStartElement elementName: String, namespaceURI: String?, qualifiedName qName: String?, attributes attributeDict: [String: String]) {
        if elementName == "tv" { seenRoot = true }
        if elementName == "channel", !inProgram {
            displayChannel = attributeDict["id"] ?? ""
            if !displayChannel.isEmpty { aliases[displayChannel, default: []] = aliases[displayChannel] ?? [] }
        }
        if elementName == "programme" {
            inProgram = true
            channel = attributeDict["channel"] ?? ""
            start = attributeDict["start"].flatMap(EPGParser.date)
            stop = attributeDict["stop"].flatMap(EPGParser.date)
            title = ""; details = ""; subtitle = ""
        }
        if (inProgram && ["title", "desc", "sub-title"].contains(elementName)) ||
            (!displayChannel.isEmpty && elementName == "display-name") {
            field = elementName; buffer = ""
        }
    }
    func parser(_ parser: XMLParser, foundCharacters string: String) { if field != nil { buffer += string } }
    func parser(_ parser: XMLParser, didEndElement elementName: String, namespaceURI: String?, qualifiedName qName: String?) {
        if field == elementName {
            if elementName == "title" { title = buffer.trimmingCharacters(in: .whitespacesAndNewlines) }
            if elementName == "desc" { details = String(buffer.trimmingCharacters(in: .whitespacesAndNewlines).prefix(4000)) }
            if elementName == "sub-title" { subtitle = buffer.trimmingCharacters(in: .whitespacesAndNewlines) }
            if elementName == "display-name", !displayChannel.isEmpty {
                let name = buffer.trimmingCharacters(in: .whitespacesAndNewlines)
                if !name.isEmpty { aliases[displayChannel, default: []].append(name) }
            }
            field = nil
        }
        if elementName == "tv" { closedRoot = true }
        if elementName == "channel" { displayChannel = "" }
        if elementName == "programme" {
            inProgram = false
            if let start, let stop, stop > start, !channel.isEmpty, !title.isEmpty {
                programs.append(IPTVProgram(channelID: channel, start: start, stop: stop,
                    title: EPGDocument.detailedTitle(title, description: details, subtitle: subtitle), description: details))
            }
        }
    }
}
