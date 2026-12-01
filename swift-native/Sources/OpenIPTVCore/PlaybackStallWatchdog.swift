import Foundation

/// Wall-clock stall detection, independent of the AVPlayer media clock.
public struct PlaybackStallWatchdog {
    private var since: TimeInterval?
    private let threshold: TimeInterval
    public init(threshold: TimeInterval = 12) { self.threshold = max(1, threshold) }
    public mutating func reset() { since = nil }
    public mutating func observe(waiting: Bool, now: TimeInterval) -> Bool {
        guard waiting else { reset(); return false }
        guard let first = since, now >= first else { since = now; return false }
        if now - first >= threshold { reset(); return true }
        return false
    }
}
