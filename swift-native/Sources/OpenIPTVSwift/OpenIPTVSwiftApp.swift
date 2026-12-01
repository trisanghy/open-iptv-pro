import SwiftUI
import AVKit
import OpenIPTVCore

@main
struct OpenIPTVSwiftApp: App {
    @StateObject private var model = LibraryModel()
    var body: some Scene {
        WindowGroup("Open IPTV Pro · Swift Lab") {
            ContentView(model: model)
                .preferredColorScheme(model.darkMode ? .dark : .light)
                .frame(minWidth: 920, minHeight: 600)
        }
        .windowStyle(.titleBar)
        .defaultSize(width: 1380, height: 850)
        .commands {
            CommandMenu("IPTV") {
                Button("Kênh tiếp theo") { model.cycleChannel(step: 1) }
                    .keyboardShortcut(.downArrow, modifiers: [.command])
                Button("Kênh trước đó") { model.cycleChannel(step: -1) }
                    .keyboardShortcut(.upArrow, modifiers: [.command])
                Button("Phát / Tạm dừng") { model.player.toggle() }
                    .keyboardShortcut(.space, modifiers: [.command])
                Button("Xuất M3U") { model.exportPlaylist() }
                    .keyboardShortcut("e", modifiers: [.command])
            }
        }
    }
}

struct ContentView: View {
    @ObservedObject var model: LibraryModel
    @StateObject private var recordings = RecordingCenter()
    @State private var showRecordings = false
    @State private var showImportRights = false
    @State private var showEPG = false
    @State private var showGuide = false
    @State private var showSources = false
    @State private var showSettings = false
    @State private var showImportURL = false
    @State private var confirmedRights = false

    private var accent: Color { Color(red: 0.58, green: 0.45, blue: 1) }
    var body: some View {
        HStack(spacing: 0) {
            sidebar.frame(width: 318)
            Rectangle().fill(.white.opacity(0.08)).frame(width: 1)
            main
        }
        .background(Color(nsColor: .windowBackgroundColor))
        .tint(accent)
        .onChange(of:model.channelSort) { _ in model.persist() }
        .alert("Thông báo", isPresented: $model.showError) {
            Button("Đóng", role: .cancel) {}
        } message: { Text(model.message) }
        .confirmationDialog("Chỉ thêm nguồn IPTV mà bạn có quyền sử dụng", isPresented: $showImportRights, titleVisibility: .visible) {
            Button("Tôi xác nhận · chọn file M3U") { model.importFile() }
            Button("Tôi xác nhận · nhập URL M3U") { showImportURL = true }
        } message: {
            Text("Ứng dụng không cung cấp kênh truyền hình hay luồng phát. Người dùng tự chịu trách nhiệm về nguồn nhập.")
        }
        .sheet(isPresented: $showImportURL) {
            VStack(alignment: .leading, spacing: 15) {
                Text("Nhập nguồn M3U").font(.title2.bold())
                Text("Chỉ nhập playlist HTTPS/HTTP mà bạn được phép sử dụng.").foregroundStyle(.secondary)
                TextField("https://example.com/list.m3u", text: $model.sourceURL)
                    .textFieldStyle(.roundedBorder)
                HStack {
                    Button("Hủy") { showImportURL = false }
                    Spacer()
                    Button("Thêm nguồn") { showImportURL = false; model.importRemote() }
                        .buttonStyle(.borderedProminent)
                }
            }
            .padding(25).frame(width: 490)
        }
    }

    private var sidebar: some View {
        VStack(spacing: 0) {
            HStack(spacing: 12) {
                Image(systemName: "tv.inset.filled").font(.system(size: 23))
                    .foregroundStyle(.white).frame(width: 40, height: 40)
                    .background(accent.gradient, in: RoundedRectangle(cornerRadius: 12))
                VStack(alignment: .leading, spacing: 2) {
                    Text("OPEN IPTV PRO").font(.system(size: 15, weight: .bold, design: .rounded))
                    Text("SWIFT LAB · Native macOS").font(.caption2).foregroundStyle(.secondary)
                }
                Spacer()
            }
            .padding(.horizontal, 17).padding(.top, 19).padding(.bottom, 20)
            HStack {
                Label("Kênh truyền hình", systemImage: "play.rectangle.fill")
                    .font(.subheadline.weight(.semibold))
                Spacer()
                Text("\(model.channels.count)")
                    .font(.caption.monospacedDigit()).foregroundStyle(.secondary)
            }.padding(.horizontal, 18).padding(.bottom, 12)
            TextField("Tìm kênh không dấu...", text: $model.search)
                .textFieldStyle(.roundedBorder)
                .padding(.horizontal, 15)
            HStack(spacing: 6) {
                Button { model.favoritesOnly = false } label: {
                    Label("Tất cả", systemImage: "square.grid.2x2")
                        .frame(maxWidth: .infinity)
                }.buttonStyle(.bordered)
                    .foregroundStyle(model.favoritesOnly ? .secondary : accent)
                Button { model.favoritesOnly = true } label: {
                    Label("Thích \(model.favoritesCount)", systemImage: "star.fill")
                        .frame(maxWidth: .infinity)
                }.buttonStyle(.bordered)
                    .foregroundStyle(model.favoritesOnly ? accent : .secondary)
            }.font(.caption).padding(.horizontal, 15).padding(.top, 10)
            HStack {
                Picker("Nhóm", selection: $model.selectedGroup) {
                    ForEach(model.groups, id: \.self) { Text($0).tag($0) }
                }.labelsHidden().frame(maxWidth: .infinity)
                Menu {
                    Button("Thêm file hoặc URL M3U", systemImage: "plus") { showImportRights = true }
                    Button("Quản lý nguồn", systemImage: "rectangle.stack") { showSources.toggle() }
                    Picker("Sắp xếp kênh", selection:$model.channelSort) {
                        Text("Thủ công").tag("manual")
                        Text("Theo tên A–Z").tag("name")
                        Text("Theo nhóm").tag("group")
                    }
                    Button("Xuất M3U", systemImage: "square.and.arrow.up") { model.exportPlaylist() }
                    Button("Kiểm tra luồng · GET/HLS") { model.checkVisibleLinks() }.disabled(model.checkingLinks)
                    Button("Hủy kiểm tra luồng") { model.cancelLinkCheck() }.disabled(!model.checkingLinks)
                    Button("Sao lưu dữ liệu") { model.saveBackup() }
                    Button("Khôi phục Swift / Rust") { model.restoreBackup() }
                } label: { Image(systemName: "ellipsis.circle") }.menuStyle(.borderlessButton).frame(width: 35)
            }.padding(.horizontal, 15).padding(.vertical, 9)
            Divider()
            ScrollView {
                LazyVStack(spacing: 4) {
                    ForEach(model.filteredChannels) { channel in
                        channelRow(channel)
                    }
                    if model.filteredChannels.isEmpty {
                        VStack(spacing: 9) {
                            Image(systemName: "tv.slash").font(.largeTitle).foregroundStyle(.secondary)
                            Text(model.channels.isEmpty ? "Chưa có danh sách M3U" : "Không tìm thấy kênh")
                                .font(.subheadline).foregroundStyle(.secondary)
                            if model.channels.isEmpty {
                                Button("Nhập nguồn IPTV") { showImportRights = true }
                                    .buttonStyle(.borderedProminent)
                            }
                        }.frame(maxWidth: .infinity).padding(.top, 75)
                    }
                }.padding(.horizontal, 8).padding(.vertical, 9)
            }
            Divider()
            HStack(spacing: 12) {
                Button { showSources.toggle() } label: { Label("Nguồn", systemImage: "folder") }
                Button { showGuide = true } label: { Label("EPG", systemImage: "calendar") }
                Button { showSettings.toggle() } label: { Image(systemName: "gearshape") }
            }.buttonStyle(.borderless).font(.caption).padding(13)
        }
        .background(Color(nsColor: .controlBackgroundColor).opacity(0.54))
    }

    private func channelRow(_ channel: IPTVChannel) -> some View {
        let selected = model.selectedChannel?.id == channel.id
        return Button { model.select(channel) } label: {
            HStack(spacing: 9) {
                AsyncImage(url: URL(string: channel.logo)) { image in
                    image.resizable().scaledToFit()
                } placeholder: {
                    Image(systemName: "tv").resizable().scaledToFit().foregroundStyle(.secondary).padding(8)
                }.frame(width: 43, height: 32)
                    .background(Color.black.opacity(0.12), in: RoundedRectangle(cornerRadius: 7))
                VStack(alignment: .leading, spacing: 3) {
                    Text(channel.name).font(.system(size: 12, weight: selected ? .bold : .medium))
                        .lineLimit(1)
                    HStack(spacing: 4) {
                        Text(channel.group).lineLimit(1)
                        if let result = model.linkResults[channel.id] { Text(result).lineLimit(1) }
                        if !channel.alternates.isEmpty { Text("· +\(channel.alternates.count) link") }
                    }.font(.system(size: 10)).foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
                if model.library.favoriteIDs.contains(channel.id) {
                    Image(systemName: "star.fill").font(.caption2).foregroundStyle(.yellow)
                }
                if selected { Image(systemName: "waveform").foregroundStyle(accent).font(.caption) }
            }
            .padding(.horizontal, 9).padding(.vertical, 7)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(selected ? accent.opacity(0.16) : .clear, in: RoundedRectangle(cornerRadius: 9))
            .contentShape(Rectangle())
        }.buttonStyle(.plain)
            .contextMenu {
                Button(model.library.favoriteIDs.contains(channel.id) ? "Bỏ yêu thích" : "Thêm yêu thích") { model.toggleFavorite(channel) }
                Button("Đưa kênh lên") { model.moveChannel(channel,by:-1) }.disabled(model.channelSort != "manual")
                Button("Đưa kênh xuống") { model.moveChannel(channel,by:1) }.disabled(model.channelSort != "manual")
            }
            .draggable(channel.id)
            .dropDestination(for:String.self) { items, _ in
                guard let source = items.first else { return false }
                return model.moveChannel(source,to:channel.id)
            }
    }

    private var main: some View {
        VStack(spacing: 0) {
            HStack(spacing: 11) {
                VStack(alignment: .leading, spacing: 3) {
                    Text(model.selectedChannel?.name ?? "Chọn kênh để bắt đầu").font(.title3.bold())
                    Text(model.player.status).font(.caption).foregroundStyle(.secondary)
                }
                Spacer()
                Button { model.cycleChannel(step: -1) } label: { Image(systemName: "backward.end.fill") }
                    .help("Kênh trước · Cmd+↑")
                Button { model.player.toggle() } label: {
                    Image(systemName: model.player.isPlaying ? "pause.fill" : "play.fill")
                }.help("Phát / tạm dừng · Cmd+Space")
                Button { model.cycleChannel(step: 1) } label: { Image(systemName: "forward.end.fill") }
                    .help("Kênh tiếp theo · Cmd+↓")
                Button { model.toggleFavorite() } label: {
                    Image(systemName: model.isFavorite ? "star.fill" : "star")
                        .foregroundStyle(model.isFavorite ? .yellow : .primary)
                }.help("Yêu thích")
                Button { model.player.stop() } label: { Image(systemName: "stop.fill") }.help("Dừng")
            }.buttonStyle(.borderless).padding(.horizontal, 22).padding(.vertical, 15)
            GeometryReader { geometry in
                VStack(spacing: 0) {
                    ZStack {
                        Color.black
                        if model.selectedChannel != nil { NativeVideoPlayer(controller:model.player).padding(0) }
                        if model.selectedChannel == nil {
                            VStack(spacing: 12) {
                                Image(systemName: "tv.and.hifispeaker.fill")
                                    .font(.system(size: 68)).foregroundStyle(accent)
                                Text("Chọn một kênh để xem TV")
                                    .font(.headline).foregroundStyle(.white)
                                Text("Native SwiftUI · AVKit · macOS")
                                    .font(.caption).foregroundStyle(.white.opacity(0.6))
                                Button("Phát lại kênh gần nhất") { model.resumeLast() }
                                    .buttonStyle(.borderedProminent)
                            }.padding(30)
                        }
                    }
                    .frame(height: max(260, geometry.size.height * 0.65))
                    .clipShape(RoundedRectangle(cornerRadius: 15))
                    .padding(.horizontal, 20)
                    .padding(.bottom, 13)
                    PlaybackToolbar(controller: model.player, openDVR: { showRecordings = true })
                        .padding(.horizontal, 22).padding(.bottom, 10)
                    epgPanel
                }
            }
            HStack {
                Image(systemName: "bolt.horizontal.circle").foregroundStyle(accent)
                Text(model.message.isEmpty ? "Swift native · IPTV · EPG · sao lưu · chống sleep" : model.message)
                    .font(.caption2).foregroundStyle(.secondary)
                Spacer()
                if model.working { ProgressView().controlSize(.small) }
                Text("Swift Lab 0.4 · Thử nghiệm").font(.caption2).foregroundStyle(.secondary)
            }.padding(.horizontal, 22).padding(.vertical, 12)
        }
        .sheet(isPresented: $showEPG) { epgSheet }
        .sheet(isPresented: $showGuide) { EPGGuidePanel(model:model,recordings:recordings) }
        .sheet(isPresented: $showSources) { sourcesSheet }
        .sheet(isPresented: $showSettings) { settingsSheet }
        .sheet(isPresented: $showRecordings) { RecordingsPanel(center: recordings, channel: model.selectedChannel) }
    }
    private var epgPanel: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Label("Lịch phát sóng", systemImage: "calendar.badge.clock").font(.subheadline.bold())
                Spacer()
                Button("Lịch đầy đủ") { showGuide = true }.buttonStyle(.bordered)
                Button("Nhập XMLTV") { model.importEPGFile() }.buttonStyle(.bordered)
                Button { model.speakProgramTitle() } label: { Label("Đọc tiêu đề", systemImage: "waveform") }
                    .buttonStyle(.bordered).disabled(model.selectedChannel == nil)
            }
            if let channel = model.selectedChannel {
                TimelineView(.periodic(from: .now, by: 30)) { context in
                    let info = model.currentProgram(channel, now: context.date)
                    if let p = info.0 {
                        VStack(alignment: .leading, spacing: 9) {
                            HStack {
                                Text(p.title).font(.subheadline.weight(.semibold)).lineLimit(1)
                                Spacer()
                                Text("\(p.start.formatted(date: .omitted, time: .shortened)) – \(p.stop.formatted(date: .omitted, time: .shortened))")
                                    .font(.caption).foregroundStyle(.secondary)
                            }
                            let fraction = context.date.timeIntervalSince(p.start) / max(1, p.stop.timeIntervalSince(p.start))
                            ProgressView(value: min(1, max(0, fraction))).tint(accent)
                            if !p.description.isEmpty { Text(p.description).font(.caption).foregroundStyle(.secondary).lineLimit(2) }
                            if let next = info.1 { Text("Tiếp theo: \(next.title)").font(.caption).foregroundStyle(.secondary).lineLimit(1) }
                        }
                    } else {
                        Text("Chưa có EPG cho \(channel.name). Nhập nguồn XMLTV để xem lịch phát sóng.")
                            .font(.caption).foregroundStyle(.secondary)
                    }
                }
            } else {
                Text("Thông tin chương trình hiện tại xuất hiện ở đây sau khi chọn kênh.")
                    .font(.caption).foregroundStyle(.secondary)
            }
            Spacer(minLength: 0)
        }.frame(maxWidth: .infinity, alignment: .leading)
            .padding(18).background(Color(nsColor: .controlBackgroundColor).opacity(0.55), in: RoundedRectangle(cornerRadius: 13))
            .padding(.horizontal, 20)
    }
    private var epgSheet: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Nguồn EPG XMLTV").font(.title2.bold())
            Text("Import XMLTV để hiển thị chương trình hiện tại và tiếp theo.").foregroundStyle(.secondary)
            TextField("https://example.com/epg.xml", text: $model.epgURL).textFieldStyle(.roundedBorder)
            HStack {
                Button("Chọn file XML / GZ") { model.importEPGFile() }
                Button("Tải từ URL") { model.importEPGURL() }
                    .buttonStyle(.borderedProminent)
                Spacer()
                Button("Đóng") { showEPG = false }
            }
            Stepper("Lệch giờ: \(model.epgOffset) phút", value:$model.epgOffset, in:-720...720, step:15)
                .onChange(of:model.epgOffset) { _ in model.persist() }
            if let time = model.epgLoadedAt { Text("Cập nhật lần cuối: " + time.formatted()).font(.caption) }
            Text("Đã nhận \(model.programs.count) chương trình. Hỗ trợ XMLTV và gzip; lưu EPG qua lần mở app.")
                .font(.caption).foregroundStyle(.secondary)
        }.padding(24).frame(width: 560)
    }
    private var sourcesSheet: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Quản lý nguồn M3U").font(.title2.bold())
            Picker("Nguồn", selection: $model.selectedSource) {
                Text("Tất cả các nguồn").tag(nil as UUID?)
                ForEach(model.sources) { source in
                    Text("\(source.name) · \(source.count) kênh").tag(Optional(source.id))
                }
            }
            ScrollView {
                VStack(alignment: .leading) {
                    ForEach(model.sources) { source in
                        Toggle(source.name + " · \(source.count) kênh", isOn: Binding(get: { model.sourceEnabled(source) }, set: { _ in model.toggleSource(source) }))
                    }
                }
            }.frame(maxHeight: 200)
            Button("Làm mới nguồn URL") { model.refreshSelectedSource() }.disabled(model.selectedSource == nil || model.working)
            Text("Nguồn: \(model.sources.count) · Kênh: \(model.channels.count)")
                .font(.caption).foregroundStyle(.secondary)
            HStack {
                Button("Thêm M3U") { showSources = false; showImportRights = true }
                Button("Xóa nguồn đã chọn", role: .destructive) { model.deleteSelectedSource() }
                    .disabled(model.selectedSource == nil)
                Spacer()
                Button("Đóng") { showSources = false }
            }
        }.padding(25).frame(width: 560)
    }
    private var settingsSheet: some View {
        VStack(alignment: .leading, spacing: 15) {
            Text("Thiết lập Swift Lab").font(.title2.bold())
            Toggle("Giao diện tối", isOn: $model.darkMode).onChange(of: model.darkMode) { _ in model.persist() }
            Toggle("Tự phát lại kênh gần nhất", isOn: $model.resumeOnLaunch).onChange(of: model.resumeOnLaunch) { _ in model.persist() }
            HStack { Button("Sao lưu Swift") { model.saveBackup() }; Button("Khôi phục Rust / Swift") { model.restoreBackup() } }
            Text("Ứng dụng dùng AVPlayer trên macOS. HLS/MP4 thông dụng hoạt động native; MPEG-TS/MPD, nguồn DRM, Cast, DVR, AI live vẫn cần chuyển tiếp.")
                .font(.callout).foregroundStyle(.secondary)
            Text("Không khóa màn hình khi video thực sự phát. Khi dừng/tạm dừng, máy quay lại cài đặt sleep bình thường.")
                .font(.caption).foregroundStyle(.secondary)
            HStack { Spacer(); Button("Đóng") { showSettings = false } }
        }.padding(25).frame(width: 520)
    }
}

struct PlaybackToolbar: View {
    @ObservedObject var controller: PlayerController
    let openDVR: () -> Void
    var body: some View {
        HStack(spacing:12) {
            Button { controller.muted.toggle() } label: { Image(systemName:controller.muted ? "speaker.slash.fill" : "speaker.wave.2.fill") }
            Slider(value:$controller.volume,in:0...1).frame(width:95)
            Picker("Khung hình",selection:$controller.fit) {
                Text("Vừa khung").tag("contain")
                Text("Lấp đầy").tag("fill")
                Text("Kéo giãn").tag("stretch")
            }.frame(width:160)
            Button("Link tiếp") { controller.nextAlternate() }.disabled(controller.activeChannel == nil)
            Button("−30s") { controller.seekBack(30) }.disabled(controller.seekableDuration < 30)
            Button("LIVE") { controller.jumpLive() }.disabled(controller.seekableDuration <= 0)
            Spacer()
            Button { openDVR() } label: { Label("Ghi hình · DVR",systemImage:"record.circle") }
        }.buttonStyle(.bordered)
    }
}
