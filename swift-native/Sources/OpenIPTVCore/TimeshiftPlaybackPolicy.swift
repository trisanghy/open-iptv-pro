import Foundation

/// Rust advanced-core.js seekRange, restricted to the current contiguous native range.
public enum TimeshiftPlaybackPolicy {
    public struct Window: Equatable, Sendable {
        public let start: Double
        public let end: Double
        public var available: Double { end - start }
    }
    public static func window(start: Double, end: Double, minutes: Int) -> Window? {
        guard start.isFinite, end.isFinite, end >= start else { return nil }
        let limit = Double((1...32).contains(minutes) ? minutes : 10) * 60
        return Window(start: max(start, end - limit), end: end)
    }
    public static func rewind(current: Double, seconds: Double, window: Window) -> Double? {
        guard current.isFinite, seconds.isFinite, seconds > 0, window.available >= 2 else { return nil }
        return min(window.end, max(window.start, current - seconds))
    }
    public enum LiveAction: Equatable, Sendable { case unavailable, original, seekEdge }
    public static func liveAction(hasChannel: Bool, timeshift: Bool, seekable: Double) -> LiveAction {
        guard hasChannel else { return .unavailable }
        if timeshift { return .original }
        return seekable.isFinite && seekable > 0 ? .seekEdge : .unavailable
    }
}
