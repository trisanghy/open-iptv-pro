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
    private let relay = LocalHLSRelay()
    private var relayTask: Task<Void,Never>?
    private var relayGeneration = UUID()
    private var clock: Timer?
    private var intentToPlay = false
    private var stall = PlaybackStallWatchdog()
    @Published var volume: Double = 0.8 {
        didSet { player.volume = Float(volume) }
    }
    private var observation: NSKeyValueObservation?
    private var itemObservation: NSKeyValueObservation?
    private var currentCandidateIndex = 0
    private let awake = PlaybackAwakeAssertion()

    init() {
        player.allowsExternalPlayback = true
        player.volume = Float(volume)
        player.automaticallyWaitsToMinimizeStalling = true
        observation = player.observe(\.timeControlStatus, options: [.initial, .new]) { [weak self] player, _ in
            DispatchQueue.main.async {
                self?.isPlaying = player.timeControlStatus == .playing
                self?.awake.active(player.timeControlStatus == .playing)
                if player.timeControlStatus == .playing {
                    self?.intentToPlay = true
                    self?.status = "Đang phát"
                } else if player.timeControlStatus == .waitingToPlayAtSpecifiedRate {
                    self?.intentToPlay = true
                    self?.status = "Đang kết nối..."
                } else if let self, self.activeChannel != nil,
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

    private func tick() {
        let duration = player.currentItem?.seekableTimeRanges.last.map { CMTimeGetSeconds($0.timeRangeValue.duration) } ?? 0
        let safeDuration = duration.isFinite ? max(0, duration) : 0
        if abs(seekableDuration - safeDuration) > 0.1 { seekableDuration = safeDuration }
        let waiting = intentToPlay && activeChannel != nil && player.timeControlStatus == .waitingToPlayAtSpecifiedRate
        if !relayPreparing && !relayLabel.isEmpty && !relay.running { relayFailed("FFmpeg đã dừng."); return }
        if !relayPreparing && stall.observe(waiting: waiting, now: ProcessInfo.processInfo.systemUptime) { nextAlternate() }
    }

    func seekBack(_ seconds: Double) {
        guard let range = player.currentItem?.seekableTimeRanges.last?.timeRangeValue else { return }
        let current = CMTimeGetSeconds(player.currentTime())
        let first = CMTimeGetSeconds(range.start)
        let last = CMTimeGetSeconds(CMTimeRangeGetEnd(range))
        guard current.isFinite, first.isFinite, last.isFinite else { return }
        player.seek(to: CMTime(seconds:min(last,max(first,current-seconds)),preferredTimescale:600))
    }
    func jumpLive() {
        guard let range = player.currentItem?.seekableTimeRanges.last?.timeRangeValue else { return }
        player.seek(to:CMTimeRangeGetEnd(range)); intentToPlay = true; player.play()
    }

    func play(_ channel: IPTVChannel) {
        activeChannel = channel
        intentToPlay = true; stall.reset()
        currentCandidateIndex = 0
        openCandidate()
    }
    private func openCandidate() {
        endRelay()
        guard let channel = activeChannel else { return }
        stall.reset()
        let candidates = [channel.url] + channel.alternates
        guard candidates.indices.contains(currentCandidateIndex),
              let url = URL(string: candidates[currentCandidateIndex]),
              IPTVParser.allowedStream(candidates[currentCandidateIndex]) else {
            status = "Không có đường dẫn video hợp lệ"; awake.active(false); return
        }
        activeURL = url.absoluteString
        status = "Đang tải luồng \(currentCandidateIndex + 1)/\(candidates.count)..."
        openItem(url)
    }
    private func openItem(_ url: URL) {
        itemObservation = nil
        let item = AVPlayerItem(url: url)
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
        if intentToPlay { player.play() } else { player.pause() }
    }
    func stop() {
        endRelay()
        intentToPlay = false; stall.reset()
        player.pause(); player.replaceCurrentItem(with: nil)
        activeChannel = nil; activeURL = ""; status = "Đã dừng"
        awake.active(false)
    }
    var hasFFmpeg: Bool { LocalHLSRelay.ffmpeg != nil }
    func startRelay(_ mode: RelayPolicy.Mode) {
        guard activeChannel != nil, RelayPolicy.validSource(activeURL), !relayPreparing else { return }
        let source = activeURL
        endRelay(); relayError = ""; relayPreparing = true
        let generation = relayGeneration
        stall.reset(); intentToPlay = false; player.pause()
        relayTask = Task { @MainActor [weak self] in
            guard let self else { return }
            do {
                let url = try await self.relay.start(source:source,mode:mode)
                guard self.relayGeneration == generation, !Task.isCancelled else { return }
                self.relayPreparing = false
                switch mode { case .compatibility: self.relayLabel = "Tương thích H.264/AAC"; case .timeshift(let minutes): self.relayLabel = "Timeshift \(minutes) phút" }
                self.intentToPlay = true; self.stall.reset(); self.openItem(url)
            } catch {
                guard self.relayGeneration == generation else { return }
                self.relayFailed(error.localizedDescription)
            }
        }
    }
    func returnOriginal() { relayError = ""; openCandidate() }
    private func relayFailed(_ message: String) { openCandidate(); relayError = message }
    private func endRelay() {
        relayGeneration = UUID(); relayTask?.cancel(); relayTask = nil
        relay.stop(); relayPreparing = false; relayLabel = ""
    }
    deinit { relayTask?.cancel(); clock?.invalidate(); awake.active(false) }
}

private final class PlaybackAwakeAssertion {
    private var child: Process?
    func active(_ enabled: Bool) {
        if enabled {
            if child?.isRunning == true { return }
            let proc = Process()
            proc.executableURL = URL(fileURLWithPath: "/usr/bin/caffeinate")
            proc.arguments = ["-d", "-i", "-w", String(ProcessInfo.processInfo.processIdentifier)]
            proc.standardOutput = FileHandle.nullDevice
            proc.standardError = FileHandle.nullDevice
            do { try proc.run(); child = proc } catch { child = nil }
        } else if let proc = child {
            if proc.isRunning { proc.terminate() }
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
