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

 // Rust renderer/theme-boot.js and ui-style.js: strict #RRGGBB, opt-in custom accent.
public enum RustAccent {
    public static let stock: UInt32 = 0xbc7cff
    public static func parse(_ value: String) -> UInt32? {
        let bytes = Array(value.utf8)
        guard bytes.count == 7, bytes[0] == 35,
              bytes.dropFirst().allSatisfy({ (48...57).contains($0) || (65...70).contains($0) || (97...102).contains($0) }) else { return nil }
        return UInt32(value.dropFirst(), radix: 16)
    }
    public static func resolved(custom: Bool, value: String) -> UInt32 {
        custom ? (parse(value) ?? stock) : stock
    }
    public static func foreground(for rgb: UInt32) -> UInt32 {
        let weights = [0.2126, 0.7152, 0.0722]
        let channels = [16, 8, 0].map { Double((rgb >> $0) & 255) / 255 }
        let luminance = zip(channels, weights).reduce(0.0) { total, pair in
            let c = pair.0
            return total + pair.1 * (c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4))
        }
        return luminance > 0.35 ? 0x111827 : 0xffffff
    }
}
public enum RustDensity: String, CaseIterable {
    case compact, comfort
    public init(saved: String) { self = Self(rawValue: saved) ?? .comfort }
    public var label: String { self == .compact ? "Compact · Nhiều nội dung" : "Comfort · Dễ nhìn" }
}

public enum RustStylePreset: String, CaseIterable {
    case current, minimal, material3, hig, liquid, softgray
    public init(saved: String) { self = Self(rawValue: saved) ?? .current }
    public var label: String {
        switch self { case .current: return "Hiện tại"; case .minimal: return "Minimalism"; case .material3: return "Material Design 3"; case .hig: return "Apple HIG"; case .liquid: return "Liquid Glass"; case .softgray: return "Soft Gray" }
    }
    public var cardRadius: Double {
        switch self { case .current, .softgray: return 15; case .hig: return 12; case .minimal: return 3; case .material3: return 22; case .liquid: return 19 }
    }
    public var controlRadius: Double {
        switch self { case .current, .softgray: return 10; case .hig: return 9; case .minimal: return 3; case .material3: return 24; case .liquid: return 28 }
    }
    public func palette(appearance: RustAppearance) -> [UInt32] {
        self == .softgray ? [0x18191e, 0x24252d, 0x2e303a, 0x383943] : appearance.palette
    }
    public func primary(appearance: RustAppearance, custom: Bool, value: String) -> UInt32 {
        if self == .softgray { return 0xa5abc9 }
        if custom, let chosen = RustAccent.parse(value) { return chosen }
        if self == .minimal { return appearance == .light ? 0x101923 : 0xf3f6fb }
        if self == .hig { return appearance == .light ? 0x007aff : 0x0a84ff }
        return RustAccent.stock
    }
}
