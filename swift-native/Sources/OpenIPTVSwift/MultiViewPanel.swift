import SwiftUI
import AVKit
import OpenIPTVCore

// Direct native translation of renderer/advanced.js, MultiView four-tile section.
@MainActor
private final class MultiViewSession: ObservableObject {
    let players = (0..<4).map { _ in PlayerController() }
    @Published var audible: Int? = nil
    func quiet(_ index: Int?, volume: Double) {
        audible = index
        for i in players.indices {
            players[i].muted = i != index
            if i == index { players[i].volume = min(1,max(0.05,volume)) }
        }
    }
    func stopAll() {
        for player in players { player.stop(); player.muted = true }
        audible = nil
    }
}

private struct SilentNativeVideo: NSViewRepresentable {
    let player: AVPlayer
    func makeNSView(context: Context) -> AVPlayerView {
        let view = AVPlayerView()
        view.player = player; view.controlsStyle = .none; view.videoGravity = .resizeAspect
        return view
    }
    func updateNSView(_ view: AVPlayerView,context: Context) { if view.player !== player { view.player = player } }
}

private struct MultiTile: View {
    @ObservedObject var controller: PlayerController
    let index: Int
    let channels: [IPTVChannel]
    let audible: Bool
    let hover: (Bool) -> Void
    @State private var selected = ""
    var body: some View {
        VStack(alignment:.leading,spacing:8) {
            HStack {
                Text("Ô \(index+1)").bold()
                Picker("Kênh",selection:$selected) {
                    Text("Chọn kênh…").tag("")
                    ForEach(channels) { Text($0.name + " (" + $0.group + ")").tag($0.id) }
                }.labelsHidden()
            }
            ZStack {
                Color.black
                if controller.activeChannel != nil { SilentNativeVideo(player:controller.player) }
                else { Image(systemName:"tv").font(.system(size:32)).foregroundStyle(.gray) }
            }.aspectRatio(16/9,contentMode:.fit).clipShape(RoundedRectangle(cornerRadius:8))
            HStack {
                Text(controller.status).font(.caption).lineLimit(1)
                Spacer(minLength:4)
                if audible { Image(systemName:"speaker.wave.2.fill").foregroundStyle(.green) }
                Button { if !controller.isPlaying { controller.toggle() } } label: { Image(systemName:"play.fill") }.disabled(controller.activeChannel == nil)
                Button { selected = ""; controller.stop() } label: { Image(systemName:"stop.fill") }.disabled(controller.activeChannel == nil)
            }.buttonStyle(.bordered)
        }.padding(10)
            .background(.quaternary.opacity(0.35),in:RoundedRectangle(cornerRadius:12))
            .overlay(RoundedRectangle(cornerRadius:12).strokeBorder(audible ? Color.green : Color.secondary.opacity(0.3)))
            .onHover(perform:hover)
            .onChange(of:selected) { value in
                guard let channel = channels.first(where:{$0.id == value}) else { controller.stop(); return }
                controller.muted = !audible
                controller.play(channel)
            }
            .onChange(of:controller.activeChannel?.id) { value in if value == nil { selected = "" } }
    }
}

struct MultiViewPanel: View {
    @ObservedObject var model: LibraryModel
    @Environment(\.dismiss) private var dismiss
    @Environment(\.scenePhase) private var phase
    @StateObject private var session = MultiViewSession()
    @State private var mainMuted = false
    var body: some View {
        VStack(alignment:.leading,spacing:10) {
            HStack {
                Text("MultiView · 4 kênh").font(.title2.bold())
                Spacer()
                Button("Dừng 4 kênh") { session.stopAll() }
                Button("Đóng") { dismiss() }
            }
            Text("Di chuột lên ô nào, ô đó phát tiếng. Rời chuột: tất cả im lặng.").font(.caption).foregroundStyle(.secondary)
            if model.enabledChannels.isEmpty { Text("Nhập playlist trước rồi chọn kênh cho từng ô.").foregroundStyle(.secondary) }
            LazyVGrid(columns:[GridItem(.flexible(),spacing:12),GridItem(.flexible(),spacing:12)],spacing:12) {
                ForEach(0..<4,id:\.self) { index in
                    MultiTile(controller:session.players[index],index:index,channels:model.enabledChannels,audible:session.audible == index) { inside in
                        if inside { session.quiet(index,volume:model.player.volume) }
                        else if session.audible == index { session.quiet(nil,volume:model.player.volume) }
                    }
                }
            }
            Text("Mỗi ô phát một luồng riêng; có thể tăng RAM, CPU và băng thông trên Mac M1.").font(.caption).foregroundStyle(.secondary)
        }.padding(20).frame(width:900,height:650)
            .onAppear { mainMuted = model.player.muted; model.player.muted = true; session.quiet(nil,volume:model.player.volume) }
            .onDisappear { session.stopAll(); model.player.muted = mainMuted }
            .onChange(of:phase) { value in if value != .active { session.stopAll() } }
    }
}
