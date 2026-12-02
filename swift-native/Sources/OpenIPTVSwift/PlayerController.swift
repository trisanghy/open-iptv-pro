import SwiftUI
import AVKit
import AppKit
import OpenIPTVCore

@MainActor
final class PlayerController: ObservableObject {
    let player = AVPlayer()
    @Published private(set) var activeChannel: IPTVChannel?
    @Published private(set) var status = "Chưa phát"
    @Published private(set) var isPlaying = false
    @Published private(set) var activeURL = ""
    @Published var fit = "contain"
    @Published var muted = false { didSet { player.isMuted = muted } }
    @Published private(set) var seekableDuration: Double = 0
    @Published private(set) var relayLabel = ""
    @Published private(set) var relayError = ""
    @Published private(set) var relayPreparing = false
    @Published private(set) var relayMode: RelayPolicy.Mode?
    private let relay = LocalHLSRelay()
    private var relayTask: Task<Void,Never>?
    private var relayGeneration = UUID()
    private var clock: Timer?
    private var intentToPlay = false
    private let supportsAutoTimeshift: Bool
    private var autoTimeshift = AutoTimeshiftPolicy()
    @Published var automaticTimeshift = false {
        didSet { if supportsAutoTimeshift { UserDefaults.standard.set(automaticTimeshift, forKey: "swift.autoTimeshift") } }
    }
    @Published var timeshiftMinutes = 10 {
        didSet { if supportsAutoTimeshift { UserDefaults.standard.set(AutoTimeshiftPolicy.minutes(timeshiftMinutes), forKey: "swift.timeshiftMinutes") } }
    }
    private var stall = PlaybackStallWatchdog()
    @Published var volume: Double = 0.8 {
        didSet { player.volume = Float(volume) }
    }
    private var observation: NSKeyValueObservation?
    private var itemObservation: NSKeyValueObservation?
    private var endObservation: NSObjectProtocol?
    private var didReachEnd = false
    private var currentCandidateIndex = 0
    private let awake = PlaybackAwakeAssertion()

    init(supportsAutoTimeshift: Bool = false) {
        self.supportsAutoTimeshift = supportsAutoTimeshift
        if supportsAutoTimeshift {
            automaticTimeshift = UserDefaults.standard.bool(forKey: "swift.autoTimeshift")
            timeshiftMinutes = AutoTimeshiftPolicy.minutes(UserDefaults.standard.object(forKey: "swift.timeshiftMinutes") as? Int ?? 10)
        }
        player.allowsExternalPlayback = true
        player.volume = Float(volume)
        player.automaticallyWaitsToMinimizeStalling = true
        observation = player.observe(\.timeControlStatus, options: [.initial, .new]) { [weak self] player, _ in
            DispatchQueue.main.async {
                self?.isPlaying = player.timeControlStatus == .playing
                self?.refreshAwake()
                if player.timeControlStatus == .playing {
                    if self?.intentToPlay == true { self?.status = "Đang phát" }
                } else if player.timeControlStatus == .waitingToPlayAtSpecifiedRate {
                    if self?.intentToPlay == true { self?.status = "Đang kết nối..." }
                } else if let self, self.activeChannel != nil,
                          !self.didReachEnd, !self.status.hasPrefix("Không có đường dẫn"),
                          !self.status.hasPrefix("Luồng này không phát được") {
                    self.status = "Đã tạm dừng"
                }
            }
        }
        // AVPlayer's media clock may stop during buffering. A wall-clock timer
        // still checks the stream while video time is not advancing.
        let timer = Timer(timeInterval: 1, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.tick() }
        }
        RunLoop.main.add(timer, forMode: .common)
        clock = timer
    }

    private func refreshAwake() {
        awake.active(PlaybackAwakePolicy.shouldInhibit(hasSource: player.currentItem != nil && !activeURL.isEmpty,
            ready: player.currentItem?.status == .readyToPlay, playing: player.timeControlStatus == .playing,
            ended: didReachEnd, wantsPlayback: intentToPlay))
    }
    private func tick() {
        refreshAwake()
        let safeDuration = seekWindow()?.available ?? 0
        if abs(seekableDuration - safeDuration) > 0.1 { seekableDuration = safeDuration }
        let waiting = intentToPlay && activeChannel != nil && player.timeControlStatus == .waitingToPlayAtSpecifiedRate
        if !relayPreparing && !relayLabel.isEmpty && !relay.running { relayFailed("FFmpeg đã dừng."); return }
        if !relayPreparing && stall.observe(waiting: waiting, now: ProcessInfo.processInfo.systemUptime) { nextAlternate(); return }
        let livePlaying = intentToPlay && player.timeControlStatus == .playing && player.currentItem?.status == .readyToPlay && !didReachEnd
        if supportsAutoTimeshift && autoTimeshift.shouldStart(enabled: automaticTimeshift, available: hasFFmpeg && RelayPolicy.validSource(activeURL), livePlaying: livePlaying, relayBusy: relayPreparing || !relayLabel.isEmpty) {
            startRelay(.timeshift(AutoTimeshiftPolicy.minutes(timeshiftMinutes)), manual: false)
        }
    }

    private func seekWindow() -> TimeshiftPlaybackPolicy.Window? {
        guard let range = player.currentItem?.seekableTimeRanges.last?.timeRangeValue else { return nil }
        return TimeshiftPlaybackPolicy.window(start: CMTimeGetSeconds(range.start),
            end: CMTimeGetSeconds(CMTimeRangeGetEnd(range)), minutes: timeshiftMinutes)
    }
    private var liveAction: TimeshiftPlaybackPolicy.LiveAction {
        let isTimeshift: Bool
        if case .some(.timeshift(_)) = relayMode { isTimeshift = true } else { isTimeshift = false }
        return TimeshiftPlaybackPolicy.liveAction(hasChannel: activeChannel != nil,
            timeshift: isTimeshift, seekable: seekableDuration)
    }
    var canJumpLive: Bool { liveAction != .unavailable }
    func seekBack(_ seconds: Double) {
        guard let window = seekWindow(),
              let target = TimeshiftPlaybackPolicy.rewind(current: CMTimeGetSeconds(player.currentTime()),
                  seconds: seconds, window: window) else { return }
        player.seek(to: CMTime(seconds:target, preferredTimescale:600))
    }
    func jumpLive() {
        switch liveAction {
        case .unavailable: return
        case .original: returnOriginal()
        case .seekEdge:
            guard let range = player.currentItem?.seekableTimeRanges.last?.timeRangeValue else { return }
            player.seek(to:CMTimeRangeGetEnd(range)); intentToPlay = true; player.play()
        }
    }

    func play(_ channel: IPTVChannel) {
        autoTimeshift.visit(channel.id)
        activeChannel = channel
        intentToPlay = true; stall.reset()
        currentCandidateIndex = 0
        openCandidate()
    }
    private func openCandidate() {
        endRelay()
        relayError = ""
        guard let channel = activeChannel else { return }
        stall.reset()
        let candidates = [channel.url] + channel.alternates
        guard candidates.indices.contains(currentCandidateIndex),
              let url = URL(string: candidates[currentCandidateIndex]),
              IPTVParser.allowedStream(candidates[currentCandidateIndex]) else {
            intentToPlay = false; player.pause(); player.replaceCurrentItem(with: nil)
            activeURL = ""; isPlaying = false; status = "Không có đường dẫn video hợp lệ"; awake.active(false); return
        }
        activeURL = url.absoluteString
        intentToPlay = true
        status = "Đang tải luồng \(currentCandidateIndex + 1)/\(candidates.count)..."
        openItem(url)
    }
    private func openItem(_ url: URL) {
        itemObservation = nil
        if let token = endObservation { NotificationCenter.default.removeObserver(token) }
        didReachEnd = false
        awake.active(false)
        let item = AVPlayerItem(url: url)
        endObservation = NotificationCenter.default.addObserver(forName: .AVPlayerItemDidPlayToEndTime, object: item, queue: .main) { [weak self, weak item] _ in
            Task { @MainActor [weak self, weak item] in
                guard let self, let item, self.player.currentItem === item else { return }
                self.didReachEnd = true; self.intentToPlay = false; self.stall.reset()
                if self.relayPreparing { self.endRelay(); self.autoTimeshift.suppress() }
                self.player.pause(); self.isPlaying = false; self.awake.active(false); self.status = "Đã kết thúc"
            }
        }
        itemObservation = item.observe(\.status, options: [.new]) { [weak self] item, _ in
            DispatchQueue.main.async {
                guard let self else { return }
                if self.player.currentItem === item && item.status == .failed && self.intentToPlay {
                    if !self.relayLabel.isEmpty { self.relayFailed("AVPlayer không đọc được HLS cục bộ.") } else { self.nextAlternate() }
                }
            }
        }
        player.replaceCurrentItem(with: item)
        player.play()
    }
    var selectedLinkIndex: Int { currentCandidateIndex }
    func selectLink(_ index: Int) {
        guard let channel = activeChannel, (0...channel.alternates.count).contains(index) else { return }
        currentCandidateIndex = index
        intentToPlay = true
        openCandidate()
    }
    func nextAlternate() {
        if !relayLabel.isEmpty { relayFailed("Luồng HLS cục bộ bị gián đoạn."); return }
        guard let channel = activeChannel else { return }
        if currentCandidateIndex < channel.alternates.count {
            currentCandidateIndex += 1
            openCandidate()
        } else {
            status = "Luồng này không phát được bằng AVPlayer (có thể thiếu codec hoặc DASH)."
            intentToPlay = false; player.pause(); awake.active(false)
        }
    }
    func toggle() {
        guard player.currentItem != nil else { return }
        stall.reset()
        intentToPlay = player.timeControlStatus == .paused
        if intentToPlay {
            if didReachEnd { didReachEnd = false; player.seek(to: .zero) }
            player.play()
        } else {
            if relayPreparing { endRelay(); autoTimeshift.suppress() }
            player.pause(); awake.active(false)
        }
    }
    func stop() {
        endRelay()
        intentToPlay = false; stall.reset()
        player.pause(); player.replaceCurrentItem(with: nil)
        if let token = endObservation { NotificationCenter.default.removeObserver(token); endObservation = nil }
        itemObservation = nil; didReachEnd = false; isPlaying = false
        autoTimeshift.visit(nil)
        activeChannel = nil; activeURL = ""; status = "Đã dừng"
        awake.active(false)
    }
    var hasFFmpeg: Bool { LocalHLSRelay.ffmpeg != nil }
    func startRelay(_ mode: RelayPolicy.Mode, manual: Bool = true) {
        guard activeChannel != nil, RelayPolicy.validSource(activeURL), !relayPreparing, relayLabel.isEmpty else { return }
        if manual { autoTimeshift.markManualStart() }
        let source = activeURL
        let preserveLive: Bool
        if case .timeshift = mode { preserveLive = player.currentItem != nil } else { preserveLive = false }
        endRelay(); relayError = ""; relayMode = mode; relayPreparing = true
        let generation = relayGeneration
        stall.reset()
        if !preserveLive { intentToPlay = false; player.pause(); awake.active(false) }
        relayTask = Task { @MainActor [weak self] in
            guard let self else { return }
            do {
                let url = try await self.relay.start(source:source,mode:mode)
                guard self.relayGeneration == generation, !Task.isCancelled else { return }
                self.relayPreparing = false
                switch mode { case .compatibility: self.relayLabel = "Tương thích H.264/AAC"; case .timeshift(let minutes): self.relayLabel = "Timeshift \(minutes) phút" }
                let resume = preserveLive ? self.intentToPlay : true
                self.intentToPlay = resume; self.stall.reset(); self.openItem(url)
                if !resume { self.player.pause(); self.awake.active(false) }
            } catch {
                guard self.relayGeneration == generation else { return }
                if preserveLive {
                    self.endRelay(); self.relayError = error.localizedDescription
                } else { self.relayFailed(error.localizedDescription) }
            }
        }
    }
    func returnOriginal() { autoTimeshift.suppress(); relayError = ""; openCandidate() }
    private func relayFailed(_ message: String) { autoTimeshift.suppress(); openCandidate(); relayError = message }
    private func endRelay() {
        relayGeneration = UUID(); relayTask?.cancel(); relayTask = nil
        relay.stop(); relayPreparing = false; relayMode = nil; relayLabel = ""
    }
    deinit {
        relayTask?.cancel(); clock?.invalidate(); awake.active(false)
        if let token = endObservation { NotificationCenter.default.removeObserver(token) }
    }
}

private final class PlaybackAwakeAssertion {
    private var child: Process?
    func active(_ enabled: Bool) {
        if enabled {
            if child?.isRunning == true { return }
            let proc = Process()
            proc.executableURL = URL(fileURLWithPath: "/usr/bin/caffeinate")
            proc.arguments = ["-d", "-i", "-w", String(ProcessInfo.processInfo.processIdentifier)]
            proc.standardInput = FileHandle.nullDevice
            proc.standardOutput = FileHandle.nullDevice
            proc.standardError = FileHandle.nullDevice
            do { try proc.run(); child = proc } catch { child = nil }
        } else if let proc = child {
            if proc.isRunning { proc.terminate() }
            proc.waitUntilExit()
            child = nil
        }
    }
    deinit { active(false) }
}

struct NativeVideoPlayer: NSViewRepresentable {
    @ObservedObject var controller: PlayerController
    func makeNSView(context: Context) -> AVPlayerView {
        let view = AVPlayerView()
        view.player = controller.player
        view.controlsStyle = .floating
        view.showsFullScreenToggleButton = true
        view.videoGravity = .resizeAspect
        return view
    }
    func updateNSView(_ view: AVPlayerView, context: Context) {
        if view.player !== controller.player { view.player = controller.player }
        view.videoGravity = controller.fit == "fill" ? .resizeAspectFill : controller.fit == "stretch" ? .resize : .resizeAspect
    }
}
