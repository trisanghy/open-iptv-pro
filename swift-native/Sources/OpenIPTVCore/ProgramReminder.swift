import Foundation

/// Rust renderer/advanced.js: persistent reminder, 10-minute lead, one delivery.
public struct ProgramReminder: Codable, Equatable, Sendable, Identifiable {
    public let station: String
    public let title: String
    public let channel: String
    public let start: Date
    public var done: Bool
    public var id: String { station + "|" + String(start.timeIntervalSince1970) }
    public init(station: String, title: String, channel: String, start: Date, done: Bool = false) {
        self.station = station; self.title = title; self.channel = channel; self.start = start; self.done = done
    }
    public enum Action: Equatable { case wait, deliver, expire }
    public func action(at now: Date) -> Action {
        guard !done else { return .wait }
        let remaining = start.timeIntervalSince(now)
        if remaining < -86400 { return .expire }
        if remaining <= 600 && remaining >= -60 { return .deliver }
        return .wait
    }
    public static func insert(_ item: Self, into items: inout [Self], now: Date) -> Bool {
        guard item.start > now, !items.contains(where: { $0.id == item.id }) else { return false }
        items.append(item)
        return true
    }
    public static func takeDue(_ items: inout [Self], now: Date) -> [Self] {
        var due: [Self] = []
        for i in items.indices {
            switch items[i].action(at: now) {
            case .wait: break
            case .deliver: items[i].done = true; due.append(items[i])
            case .expire: items[i].done = true
            }
        }
        return due
    }
}
