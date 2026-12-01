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
    @Published var volume: Double = 0.8 {
        didSet { player.volume = Float(volume) }
    }
    private var observation: NSKeyValueObservation?
    private var itemObservation: NSKeyValueObservation?
    private var currentCandidateIndex = 0
    private let awake = PlaybackAwakeAssertion()

    init() {
        player.volume = Float(volume)
        player.automaticallyWaitsToMinimizeStalling = true
        observation = player.observe(\.timeControlStatus, options: [.initial, .new]) { [weak self] player, _ in
            DispatchQueue.main.async {
                self?.isPlaying = player.timeControlStatus == .playing
                self?.awake.active(player.timeControlStatus == .playing)
                if player.timeControlStatus == .playing { self?.status = "Đang phát" }
                else if player.timeControlStatus == .waitingToPlayAtSpecifiedRate { self?.status = "Đang kết nối..." }
                else if self?.activeChannel != nil { self?.status = "Đã tạm dừng" }
            }
        }
    }

    func play(_ channel: IPTVChannel) {
        activeChannel = channel
        currentCandidateIndex = 0
        openCandidate()
    }
    private func openCandidate() {
        guard let channel = activeChannel else { return }
        let candidates = [channel.url] + channel.alternates
        guard candidates.indices.contains(currentCandidateIndex),
              let url = URL(string: candidates[currentCandidateIndex]),
              IPTVParser.allowedStream(candidates[currentCandidateIndex]) else {
            status = "Không có đường dẫn video hợp lệ"; awake.active(false); return
        }
        activeURL = url.absoluteString
        status = "Đang tải luồng \(currentCandidateIndex + 1)/\(candidates.count)..."
        itemObservation = nil
        let item = AVPlayerItem(url: url)
        itemObservation = item.observe(\.status, options: [.new]) { [weak self] item, _ in
            DispatchQueue.main.async {
                guard let self else { return }
                if item.status == .failed { self.nextAlternate() }
            }
        }
        player.replaceCurrentItem(with: item)
        player.play()
    }
    func nextAlternate() {
        guard let channel = activeChannel else { return }
        if currentCandidateIndex < channel.alternates.count {
            currentCandidateIndex += 1
            openCandidate()
        } else {
            status = "Luồng này không phát được bằng AVPlayer (có thể thiếu codec hoặc DASH)."
            player.pause(); awake.active(false)
        }
    }
    func toggle() { isPlaying ? player.pause() : player.play() }
    func stop() {
        player.pause(); player.replaceCurrentItem(with: nil)
        activeChannel = nil; activeURL = ""; status = "Đã dừng"
        awake.active(false)
    }
    deinit { awake.active(false) }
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
    }
}
