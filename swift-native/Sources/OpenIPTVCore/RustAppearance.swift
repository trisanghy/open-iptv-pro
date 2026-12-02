import Foundation

// renderer/theme-boot.js and rust-dark-amoled-coherence-v23-8-98.css
public enum RustAppearance: String, CaseIterable, Sendable {
    case light, dark, amoled, auto
    public init(saved: String) { self = Self(rawValue: saved) ?? .auto }
    public var label: String {
        switch self { case .light: return "Sáng"; case .dark: return "Tối"; case .amoled: return "AMOLED"; case .auto: return "Theo hệ thống" }
    }
    public func resolved(systemDark: Bool) -> Self {
        self == .auto ? (systemDark ? .dark : .light) : self
    }
    // Semantic CSS tokens, RGB24.
    public var palette: [UInt32] {
        switch self {
        case .light: return [0xf3f6fb, 0xffffff, 0xf3f7fd, 0xdbe4ee]
        case .amoled: return [0x000000, 0x080808, 0x151515, 0x303036]
        case .dark, .auto: return [0x080e15, 0x101923, 0x152230, 0x344455]
        }
    }
}
public enum RecentChannelHistory {
    public static func recording(_ id: String, in previous: [String], limit: Int = 100) -> [String] {
        guard !id.isEmpty, limit > 0 else { return previous }
        var seen = Set<String>()
        return Array(([id] + previous).filter { !$0.isEmpty && seen.insert($0).inserted }.prefix(limit))
    }
    public static func visible(_ history: [String], channels: [IPTVChannel]) -> [IPTVChannel] {
        var byID: [String: IPTVChannel] = [:]
        for channel in channels { byID[channel.id] = channel }
        var seen = Set<String>()
        return history.compactMap { id in seen.insert(id).inserted ? byID[id] : nil }
    }
}
