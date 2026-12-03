import SwiftUI
import AVKit
import AppKit
import OpenIPTVCore

@main
struct OpenIPTVSwiftApp: App {
    @StateObject private var model = LibraryModel(resumePlayback: false)
    @AppStorage("swift.useLegacyNativeUI") private var useLegacyNativeUI = false
    @AppStorage("swift.uiStyle") private var legacyStyleRaw = "current"
    // Capture the actual content view of this running application only on disposable CI.
    @MainActor private func captureWindowForCI() async {
        guard ProcessInfo.processInfo.environment["CI"] == "true",
              let destination = ProcessInfo.processInfo.environment["SWIFT_CI_WINDOW_PNG"],
              !destination.isEmpty else { return }
        _ = NSApp.setActivationPolicy(.regular)
        NSApp.activate(ignoringOtherApps: true)
        for _ in 0..<20 {
            try? await Task.sleep(nanoseconds: 1_000_000_000)
            if Task.isCancelled { return }
            guard let window = NSApp.windows.first(where: { $0.contentView != nil && $0.frame.width >= 700 && $0.frame.height >= 450 }),
                  let view = window.contentView,
                  view.bounds.width >= 700, view.bounds.height >= 450 else { continue }
            window.makeKeyAndOrderFront(nil)
            view.layoutSubtreeIfNeeded()
            view.displayIfNeeded()
            guard let bitmap = view.bitmapImageRepForCachingDisplay(in: view.bounds) else { continue }
            view.cacheDisplay(in: view.bounds, to: bitmap)
            guard let png = bitmap.representation(using: .png, properties: [:]) else { continue }
            do { try png.write(to: URL(fileURLWithPath: destination), options: .atomic); return }
            catch { continue }
        }
    }
    var body: some Scene {
        WindowGroup("Open IPTV Pro · Swift Lab") {
            Group {
                if !useLegacyNativeUI, HybridRendererView.root != nil {
                    HybridRendererView(model: model)
                } else {
                    ContentView(model: model)
                        .preferredColorScheme(legacyStyleRaw == "softgray" ? .dark : (model.appearance == .auto ? nil : (model.appearance == .light ? .light : .dark)))
                        .onAppear { if model.resumeOnLaunch { model.resumeLast() } }
                        .task { await captureWindowForCI() }
                }
            }.frame(minWidth: 720, minHeight: 640)
                .onChange(of: useLegacyNativeUI) { _ in model.player.stop() }
        }
        .windowStyle(.titleBar)
        .defaultSize(width: 1360, height: 850)
        .commands {
            CommandMenu("IPTV") {
                Toggle("Legacy SwiftUI", isOn: $useLegacyNativeUI)
                Divider()
                if useLegacyNativeUI || HybridRendererView.root == nil {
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
}

struct ContentView: View {
    @ObservedObject var model: LibraryModel
    @StateObject private var recordings = RecordingCenter()
    @State private var showRecordings = false
    @State private var showImportRights = false
    @State private var showEPG = false
    @State private var showGuide = false
    @State private var showSources = false
    @State private var showDiscovery = false
    @State private var showMultiView = false
    @State private var showSettings = false
    @State private var showImportURL = false
    @State private var confirmedRights = false
    @State private var browserPage = 0
    @AppStorage("swift.browserTab") private var browserTab = "all"
    @AppStorage("swift.browserSort") private var browserSort = "name-asc"
    @State private var browserGroup = "Tất cả"
    @State private var browserQuery = ""
    @State private var browserExpanded = false
    @Environment(\.colorScheme) private var colorScheme
    @AppStorage("swift.browserListMode") private var browserListMode = false
    @AppStorage("swift.navigationCollapsed") private var navigationCollapsed = false
    @AppStorage("swift.channelsCollapsed") private var channelsCollapsed = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @AppStorage("swift.accentCustom") private var accentCustom = false
    @AppStorage("swift.accentHex") private var accentHex = "#bc7cff"
    @AppStorage("swift.uiDensity") private var densityRaw = "comfort"
    @AppStorage("swift.uiStyle") private var styleRaw = "current"
    private var preset: RustStylePreset { RustStylePreset(saved: styleRaw) }
    private var cardRadius: CGFloat { CGFloat(preset.cardRadius) }
    private var controlRadius: CGFloat { CGFloat(preset.controlRadius) }
    @State private var accentDraft = "#bc7cff"
    private var compactDensity: Bool { RustDensity(saved: densityRaw) == .compact }

    private var palette: [UInt32] { preset.palette(appearance: model.appearance.resolved(systemDark: colorScheme == .dark)) }
    private func rgb(_ hex: UInt32) -> Color {
        Color(red: Double((hex >> 16) & 255) / 255, green: Double((hex >> 8) & 255) / 255, blue: Double(hex & 255) / 255)
    }
    private var canvas: Color { rgb(palette[0]) }
    private var surface: Color { rgb(palette[1]) }
    private var control: Color { rgb(palette[2]) }
    private var edge: Color { rgb(palette[3]) }

    private func togglePanel(_ navigation: Bool) {
        withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.24)) {
            if navigation { navigationCollapsed.toggle() } else { channelsCollapsed.toggle() }
        }
    }

    private var accent: Color { rgb(preset.primary(appearance: model.appearance.resolved(systemDark: colorScheme == .dark), custom: accentCustom, value: accentHex)) }
    var body: some View {
        HStack(spacing: 0) {
            navigationRail.frame(width: navigationCollapsed ? 72 : 210)
            Rectangle().fill(edge).frame(width: 1)
            if !channelsCollapsed {
                sidebar.frame(width: 250)
                Rectangle().fill(edge).frame(width: 1)
            }
            main.frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .background(canvas)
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

    private func navGlyph(_ icon: String) -> String {
        switch icon {
        case "tv": return "nav-tv"
        case "star": return "nav-fav"
        case "calendar": return "nav-epg"
        case "square.grid.2x2": return "nav-multiview"
        case "globe": return "nav-discovery"
        case "rectangle.stack": return "nav-sources"
        case "waveform.path.ecg": return "nav-health"
        case "record.circle": return "record"
        case "square.and.arrow.up": return "nav-export"
        default: return "nav-settings"
        }
    }
    private func navColor(_ icon: String) -> Color {
        switch icon {
        case "tv": return Color(red: 130/255, green: 181/255, blue: 250/255)
        case "star": return Color(red: 250/255, green: 192/255, blue: 81/255)
        case "calendar": return Color(red: 130/255, green: 193/255, blue: 245/255)
        case "square.grid.2x2", "globe": return rgb(0x82b5fa)
        case "rectangle.stack": return Color(red: 148/255, green: 175/255, blue: 251/255)
        case "waveform.path.ecg": return Color(red: 105/255, green: 220/255, blue: 172/255)
        case "record.circle": return Color(red: 236/255, green: 102/255, blue: 117/255)
        case "square.and.arrow.up": return Color(red: 140/255, green: 201/255, blue: 234/255)
        default: return Color(red: 179/255, green: 187/255, blue: 209/255)
        }
    }

    private func navItem(_ title: String, icon: String, count: Int? = nil, active: Bool = false, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 9) {
                RustVectorIcon(name: navGlyph(icon), size: 21, ink: navColor(icon))
                    .frame(width: 32, height: 32)
                    .background(navColor(icon).opacity(0.13), in: RoundedRectangle(cornerRadius: controlRadius))
                if !navigationCollapsed {
                    Text(title).font(.system(size: 12, weight: .medium)).lineLimit(1)
                    Spacer(minLength: 0)
                    if let count = count { Text("\(count)").font(.system(size: 10, weight: .semibold)).monospacedDigit() }
                }
            }.frame(maxWidth: .infinity, alignment: navigationCollapsed ? .center : .leading)
                .padding(.horizontal, navigationCollapsed ? 0 : 8).frame(height: compactDensity ? 36 : 42)
                .foregroundStyle(active ? accent : Color.primary)
                .background(active ? accent.opacity(0.16) : .clear, in: RoundedRectangle(cornerRadius: controlRadius))
                .overlay(RoundedRectangle(cornerRadius: controlRadius).strokeBorder(active ? accent.opacity(0.5) : .clear))
                .contentShape(Rectangle())
        }.buttonStyle(.plain).help(title).accessibilityLabel(title)
    }

    private var navigationRail: some View {
        VStack(spacing: compactDensity ? 4 : 7) {
            HStack(spacing: 8) {
                if !navigationCollapsed {
                    Image(systemName: "tv.inset.filled").foregroundStyle(.white)
                        .frame(width: 32, height: 32)
                        .background(accent.gradient, in: RoundedRectangle(cornerRadius: controlRadius))
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Open IPTV Pro").font(.system(size: 12, weight: .bold)).lineLimit(1)
                        Text("SWIFT LAB").font(.system(size: 9)).foregroundStyle(.secondary)
                    }
                    Spacer(minLength: 0)
                }
                Button { togglePanel(true) } label: {
                    Image(systemName: "sidebar.left").frame(width: 26, height: 30)
                }.buttonStyle(.plain).help("Thu gọn / mở điều hướng").accessibilityLabel("Thu gọn / mở điều hướng")
            }.padding(.vertical, 8)
            if !navigationCollapsed { Text("THƯ VIỆN").font(.system(size: 10, weight: .semibold)).foregroundStyle(.secondary).frame(maxWidth: .infinity, alignment: .leading).padding(.leading, 8) }
            navItem("Xem truyền hình", icon: "tv", count: model.channels.count, active: !model.favoritesOnly) { model.favoritesOnly = false; channelsCollapsed = false }
            navItem("Kênh yêu thích", icon: "star", count: model.favoritesCount, active: model.favoritesOnly) { model.favoritesOnly = true; channelsCollapsed = false }
            navItem("Lịch phát sóng EPG", icon: "calendar") { showGuide = true }
            navItem("MultiView · 4 kênh", icon: "square.grid.2x2") { showMultiView = true }
            if !navigationCollapsed { Text("CÔNG CỤ").font(.system(size: 10, weight: .semibold)).foregroundStyle(.secondary).frame(maxWidth: .infinity, alignment: .leading).padding(.leading, 8).padding(.top, 10) }
            navItem("Quản lý nguồn", icon: "rectangle.stack", count: model.sources.count) { showSources = true }
            navItem("Khám phá nguồn", icon: "globe") { showDiscovery = true }
            navItem("Kiểm tra luồng", icon: "waveform.path.ecg") { if !model.checkingLinks { model.checkVisibleLinks() } else { model.cancelLinkCheck() } }
            navItem("Ghi hình DVR", icon: "record.circle") { showRecordings = true }
            navItem("Xuất M3U", icon: "square.and.arrow.up") { model.exportPlaylist() }
            navItem("Cài đặt", icon: "gearshape") { showSettings = true }
            Spacer(minLength: 0)
            if !navigationCollapsed {
                HStack(spacing: 6) {
                    Circle().fill(.green).frame(width: 7, height: 7)
                    Text("Swift native · macOS").font(.caption2).foregroundStyle(.secondary).lineLimit(1)
                    Spacer(minLength: 0)
                }.padding(8)
            }
        }.padding(7).background(surface)
    }

    private var sidebar: some View {
        VStack(spacing: 0) {
            HStack(spacing: 8) {
                VStack(alignment: .leading, spacing: 3) {
                    Text("Danh sách kênh").font(.system(size: 15, weight: .bold))
                    Text("\(model.filteredChannels.count) / \(model.channels.count) kênh")
                        .font(.caption.monospacedDigit()).foregroundStyle(.secondary)
                }
                Spacer()
                Button { togglePanel(false) } label: {
                    Image(systemName: "chevron.left").frame(width: 28, height: 30)
                }.buttonStyle(.plain).help("Thu gọn danh sách kênh").accessibilityLabel("Thu gọn danh sách kênh")
            }.padding(12)
            HStack(spacing: 7) {
                Image(systemName: "magnifyingglass").foregroundStyle(.secondary)
                TextField("Tìm kênh, nhóm...", text: $model.search).textFieldStyle(.plain)
                if !model.search.isEmpty {
                    Button { model.search = "" } label: { Image(systemName: "xmark.circle.fill") }
                        .buttonStyle(.plain).accessibilityLabel("Xóa tìm kiếm")
                }
            }.padding(9).background(control, in: RoundedRectangle(cornerRadius: controlRadius))
                .overlay(RoundedRectangle(cornerRadius: controlRadius).strokeBorder(edge))
                .padding(.horizontal, 12)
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
            SoftNativeScroll {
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
        .background(surface)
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
            .padding(.horizontal, 9).padding(.vertical, compactDensity ? 3 : 7)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(selected ? accent.opacity(0.18) : control.opacity(0.52), in: RoundedRectangle(cornerRadius: controlRadius))
            .overlay(RoundedRectangle(cornerRadius: controlRadius).strokeBorder(selected ? accent.opacity(0.8) : .clear))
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
            HStack(spacing: 9) {
                if channelsCollapsed {
                    Button { togglePanel(false) } label: { Image(systemName: "sidebar.right").frame(width: 28, height: 30) }
                        .buttonStyle(.plain).help("Mở danh sách kênh").accessibilityLabel("Mở danh sách kênh")
                }
                Text(model.favoritesOnly ? "Kênh yêu thích" : "Xem truyền hình").font(.system(size: 16, weight: .bold))
                Spacer()
                Button { showSettings = true } label: { Image(systemName: "gearshape").frame(width: 28, height: 30) }
                    .buttonStyle(.plain).help("Cài đặt")
            }.padding(.horizontal, 12).padding(.vertical, 6)
            GeometryReader { geometry in
                SoftNativeScroll {
                VStack(spacing: 8) {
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
                    .frame(height: max(200, min(geometry.size.height * 0.62, geometry.size.width * 9 / 16)))
                    .clipShape(RoundedRectangle(cornerRadius: 13))
                    playerControlCard
                    PlaybackToolbar(controller: model.player, openDVR: { showRecordings = true })
                        .padding(8).background(surface, in: RoundedRectangle(cornerRadius: 10))
                        .overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(edge))
                    quickTools
                    channelBrowser
                }.padding(.horizontal, 12).padding(.bottom, 8)
                }
            }
            HStack {
                Image(systemName: "bolt.horizontal.circle").foregroundStyle(accent)
                Text(model.message.isEmpty ? "Swift native · IPTV · EPG · sao lưu · chống sleep" : model.message)
                    .font(.caption2).foregroundStyle(.secondary)
                Spacer()
                if model.working { ProgressView().controlSize(.small) }
                Text("Swift Lab 0.15 · Thử nghiệm").font(.caption2).foregroundStyle(.secondary)
            }.padding(.horizontal, 22).padding(.vertical, 12)
        }
        .sheet(isPresented: $showEPG) { epgSheet }
        .sheet(isPresented: $showGuide) { EPGGuidePanel(model:model,recordings:recordings) }
        .sheet(isPresented: $showSources) { sourcesSheet }
        .sheet(isPresented: $showDiscovery) { SmartDiscoveryPanel(model:model) }
        .sheet(isPresented: $showMultiView) { MultiViewPanel(model:model) }
        .sheet(isPresented: $showSettings) { settingsSheet }
        .sheet(isPresented: $showRecordings) { RecordingsPanel(center: recordings, channel: model.selectedChannel) }
    }
    private func transportButton(_ symbol: String, title: String, prominent: Bool = false, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            RustVectorIcon(name: symbol, size: prominent ? 26 : 22, ink: prominent ? .white : .primary)
                .frame(width: prominent ? 51 : 35, height: prominent ? 51 : 35)
                .background(prominent ? accent : Color.clear, in: RoundedRectangle(cornerRadius: prominent ? 25.5 : 9))
                .contentShape(Rectangle())
        }.buttonStyle(.plain).help(title).accessibilityLabel(title)
    }

    private var playingInfo: some View {
        HStack(spacing: 9) {
            AsyncImage(url: URL(string: model.selectedChannel?.logo ?? "")) { image in
                image.resizable().scaledToFit()
            } placeholder: { RustVectorIcon(name: "nav-tv", ink: .secondary) }
                .frame(width: 44, height: 44).background(control, in: RoundedRectangle(cornerRadius: 10))
            VStack(alignment: .leading, spacing: 3) {
                Text(model.selectedChannel?.name ?? "Chưa chọn kênh").font(.system(size: 14, weight: .bold)).lineLimit(1)
                Text(model.player.status).font(.system(size: 11)).foregroundStyle(.secondary).lineLimit(1)
            }
            Spacer(minLength: 0)
        }.frame(minWidth: 110)
    }
    private var transportControls: some View {
        HStack(spacing: 4) {
            transportButton("prev", title: "Kênh trước") { model.cycleChannel(step: -1) }
            transportButton(model.player.isPlaying ? "pause" : "play", title: "Phát / tạm dừng", prominent: true) { model.player.toggle() }
            transportButton("stop", title: "Dừng") { model.player.stop() }
            transportButton("next", title: "Kênh tiếp theo") { model.cycleChannel(step: 1) }
        }.fixedSize()
    }
    private var outputControls: some View {
        HStack(spacing: 5) {
            transportButton(model.player.muted || model.player.volume == 0 ? "muted" : "volume", title: "Bật / tắt tiếng") { model.player.muted.toggle() }
            Slider(value: Binding(get: { model.player.volume }, set: { model.player.volume = $0 }), in: 0...1).frame(minWidth: 40, idealWidth: 76, maxWidth: 100)
            transportButton("expand", title: "Toàn màn hình cửa sổ") { NSApp.keyWindow?.toggleFullScreen(nil) }
        }
    }
    private var playerControlCard: some View {
        VStack(spacing: 0) {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 8) {
                    playingInfo
                    Divider().frame(height: 45)
                    transportControls
                    Divider().frame(height: 45)
                    outputControls
                }
                VStack(spacing: 4) {
                    HStack { playingInfo; transportControls }
                    HStack { Spacer(); outputControls }
                }
            }.padding(.horizontal, 10).padding(.vertical, 4).frame(minHeight: 65)
            Rectangle().fill(edge).frame(height: 1)
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 9) { compactPrograms; Divider().frame(height: 45); playerOptions }
                VStack(alignment: .leading, spacing: 6) { compactPrograms; playerOptions }
            }.padding(9).frame(minHeight: 59)
        }.background(surface, in: RoundedRectangle(cornerRadius: cardRadius))
            .overlay(RoundedRectangle(cornerRadius: cardRadius).strokeBorder(edge))
    }
    private var compactPrograms: some View {
        HStack(spacing: 6) {
            TimelineView(.periodic(from: .now, by: 30)) { context in
                let info = model.selectedChannel.map { model.currentProgram($0, now: context.date) }
                VStack(alignment: .leading, spacing: 3) {
                    programLine(info?.0, empty: "Chưa có chương trình", strong: true)
                    programLine(info?.1, empty: "Chương trình tiếp theo", strong: false)
                    if let now = info?.0 {
                        let value = context.date.timeIntervalSince(now.start) / max(1, now.stop.timeIntervalSince(now.start))
                        ProgressView(value: min(1, max(0, value))).tint(accent)
                    }
                }
            }
            transportButton("calendar", title: "Lịch phát sóng") { showGuide = true }
        }.frame(minWidth: 160)
    }
    private func programLine(_ program: IPTVProgram?, empty: String, strong: Bool) -> some View {
        Button { showGuide = true } label: {
            HStack(spacing: 6) {
                Text(program?.title ?? empty).font(.system(size: 11, weight: strong ? .semibold : .regular)).lineLimit(1)
                Spacer(minLength: 3)
                if let program = program {
                    Text(program.start.formatted(date: .omitted, time: .shortened)).font(.system(size: 10)).foregroundStyle(.secondary)
                }
            }
        }.buttonStyle(.plain)
    }
    private var playerOptions: some View {
        HStack(spacing: 7) {
            Picker("Khung hình", selection: Binding(get: { model.player.fit }, set: { model.player.fit = $0 })) {
                Text("Vừa khung").tag("contain")
                Text("Lấp đầy").tag("fill")
                Text("Kéo giãn").tag("stretch")
            }.labelsHidden().frame(width: 102).help("Khung hình")
            if let channel = model.selectedChannel {
                Picker("Link phát", selection: Binding(get: { model.player.selectedLinkIndex }, set: { model.player.selectLink($0) })) {
                    Text("Link chính").tag(0)
                    ForEach(channel.alternates.indices, id: \.self) { idx in Text("Dự phòng \(idx + 1)").tag(idx + 1) }
                }.labelsHidden().frame(width: 112).help("Chọn link chính hoặc dự phòng")
            }
            transportButton(model.isFavorite ? "starfill" : "star", title: "Yêu thích") { model.toggleFavorite() }
        }
    }

    private var quickTools: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Công cụ nhanh").font(.system(size: 13, weight: .semibold))
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 118), spacing: 7)], spacing: 7) {
                quickAction("Thêm nguồn", icon: "plus.circle") { showImportRights = true }
                quickAction("Quản lý nguồn", icon: "rectangle.stack") { showSources = true }
                quickAction("Khám phá nguồn", icon: "globe") { showDiscovery = true }
                quickAction("MultiView", icon: "square.grid.2x2") { showMultiView = true }
                quickAction("Nguồn XMLTV", icon: "calendar.badge.plus") { showEPG = true }
                quickAction(model.checkingLinks ? "Hủy kiểm tra" : "Kiểm tra luồng", icon: "waveform.path.ecg") { if model.checkingLinks { model.cancelLinkCheck() } else { model.checkVisibleLinks() } }
                quickAction("Sao lưu", icon: "externaldrive") { model.saveBackup() }
                quickAction("Khôi phục", icon: "arrow.counterclockwise") { model.restoreBackup() }
            }
        }.padding(10).frame(maxWidth: .infinity, alignment: .leading)
            .background(surface, in: RoundedRectangle(cornerRadius: cardRadius))
            .overlay(RoundedRectangle(cornerRadius: cardRadius).strokeBorder(edge))
    }
    private func quickAction(_ title: String, icon: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Label(title, systemImage: icon).font(.system(size: 11, weight: .medium)).lineLimit(1)
                .frame(maxWidth: .infinity, minHeight: 34)
                .background(control, in: RoundedRectangle(cornerRadius: 8))
                .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(edge))
        }.buttonStyle(.plain)
    }

    // Native translation of Rust renderer/rust-channel-browser-v23-8-60.css.
    // One shared LibraryModel is used for filtering, sorting, favorites and playback.
    private func changeBrowserTab(_ tab: String) {
        browserTab = tab; browserGroup = "Tất cả"; browserSort = tab == "recent" ? "recent" : "name-asc"; browserPage = 0
    }
    private var browserChannels: [IPTVChannel] {
        let base = browserTab == "favorite" ? model.favoriteChannels : browserTab == "recent" ? model.recentChannels : model.enabledChannels
        let term = IPTVParser.folded(browserQuery)
        let matched = base.filter { (browserGroup == "Tất cả" || $0.group == browserGroup) && ChannelSearch.matches(term, channel: $0) }
        switch browserSort {
        case "recent": return matched
        case "name-desc": return matched.sorted { $0.name.localizedStandardCompare($1.name) == .orderedDescending }
        case "group": return matched.sorted { $0.group == $1.group ? $0.name.localizedStandardCompare($1.name) == .orderedAscending : $0.group.localizedStandardCompare($1.group) == .orderedAscending }
        default: return matched.sorted { $0.name.localizedStandardCompare($1.name) == .orderedAscending }
        }
    }
    private var channelBrowser: some View {
        let channels = browserChannels
        let groups = ["Tất cả"] + Set(model.enabledChannels.map(\.group)).sorted()
        let pageSize = 10
        let total = max(1, (channels.count + pageSize - 1) / pageSize)
        let page = min(max(0, browserPage), total - 1)
        let visible = Array(channels.dropFirst(page * pageSize).prefix(pageSize))
        return VStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 9) {
                HStack(spacing: 7) {
                    browserTabButton("Chọn kênh", key: "all", symbol: "tv")
                    browserTabButton("Yêu thích", key: "favorite", symbol: "star")
                    browserTabButton("Xem gần đây", key: "recent", symbol: "clock")
                    Spacer(minLength: 0)
                }.padding(.horizontal, 15)
                Divider()
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 7) {
                        ForEach(Array(groups.prefix(browserExpanded ? groups.count : 9)), id: \.self) { group in
                            Button { browserGroup = group; browserPage = 0 } label: {
                                Text(group).font(.system(size: 11, weight: .semibold)).lineLimit(1)
                                    .padding(.horizontal, 13).padding(.vertical, 8)
                                    .background(browserGroup == group ? accent.opacity(0.25) : control, in: Capsule())
                                    .overlay(Capsule().strokeBorder(browserGroup == group ? accent : edge))
                            }.buttonStyle(.plain)
                        }
                        if groups.count > 9 { Button(browserExpanded ? "Thu gọn" : "•••") { browserExpanded.toggle() }.buttonStyle(.borderless) }
                    }.padding(.horizontal, 16)
                }
                HStack(spacing: 9) {
                    TextField("Tìm kênh…", text: $browserQuery).textFieldStyle(.roundedBorder)
                    Picker("Nhóm", selection: $browserGroup) {
                        ForEach(groups, id: \.self) { Text($0).tag($0) }
                    }.labelsHidden().frame(maxWidth: 140)
                    Picker("Sắp xếp", selection: $browserSort) {
                        Text("A–Z").tag("name-asc"); Text("Z–A").tag("name-desc"); Text("Theo nhóm").tag("group"); Text("Gần đây").tag("recent")
                    }.labelsHidden().frame(maxWidth: 110)
                    HStack(spacing: 0) {
                        browserModeButton(false, symbol: "square.grid.2x2")
                        browserModeButton(true, symbol: "list.bullet")
                    }.overlay(RoundedRectangle(cornerRadius: controlRadius).strokeBorder(edge))
                }.padding(.horizontal, 16)
                if visible.isEmpty {
                    Text("Không có kênh phù hợp.").font(.caption).foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity, minHeight: 98)
                } else if browserListMode {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 210), spacing: 6)], spacing: 6) {
                        ForEach(visible) { channel in channelRow(channel) }
                    }.padding(.horizontal, 15)
                } else {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 82), spacing: 8)], spacing: 8) {
                        ForEach(visible) { channel in browserCard(channel) }
                    }.padding(.horizontal, 15)
                }
                HStack {
                    Text(channels.isEmpty ? "0 kênh" : "\(page * pageSize + 1)–\(min((page + 1) * pageSize, channels.count)) / \(channels.count) kênh")
                        .font(.caption.monospacedDigit()).foregroundStyle(.secondary)
                    Spacer()
                    Button { browserPage = max(0, page - 1) } label: { Image(systemName: "chevron.left") }.disabled(page == 0)
                    Text("\(page + 1)/\(total)").font(.caption.monospacedDigit())
                    Button { browserPage = min(total - 1, page + 1) } label: { Image(systemName: "chevron.right") }.disabled(page + 1 >= total)
                }.buttonStyle(.bordered).padding(.horizontal, 16)
            }.padding(.vertical, 8).background(surface, in: RoundedRectangle(cornerRadius: cardRadius))
                .overlay(RoundedRectangle(cornerRadius: cardRadius).strokeBorder(edge))
            HStack(alignment: .top, spacing: 12) {
                browserSide("Yêu thích", channels: model.favoriteChannels, tab: "favorite")
                browserSide("Xem gần đây", channels: model.recentChannels, tab: "recent")
            }
        }
        .onChange(of: browserQuery) { _ in browserPage = 0 }
        .onChange(of: browserGroup) { _ in browserPage = 0 }
        .onChange(of: browserSort) { _ in browserPage = 0 }
        .onChange(of: groups) { values in if !values.contains(browserGroup) { browserGroup = "Tất cả" } }
    }
    private func browserTabButton(_ label: String, key: String, symbol: String) -> some View {
        Button { changeBrowserTab(key) } label: {
            VStack(spacing: 0) {
                Label(label, systemImage: symbol).font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(browserTab == key ? accent : Color.primary).frame(height: 45)
                Rectangle().fill(browserTab == key ? accent : Color.clear).frame(height: 3)
            }.fixedSize(horizontal: true, vertical: false)
        }.buttonStyle(.plain)
    }
    private func browserModeButton(_ list: Bool, symbol: String) -> some View {
        Button { browserListMode = list } label: {
            Image(systemName: symbol).frame(width: 35, height: 34)
                .background(browserListMode == list ? accent.opacity(0.3) : control)
        }.buttonStyle(.plain)
    }
    private func browserSide(_ title: String, channels: [IPTVChannel], tab: String) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text(title + " · " + String(channels.count)).font(.system(size: 12, weight: .semibold))
                Spacer()
                Button("Xem tất cả") { changeBrowserTab(tab) }.buttonStyle(.plain).font(.caption).foregroundStyle(accent)
            }
            if channels.isEmpty { Text("Chưa có kênh.").font(.caption).foregroundStyle(.secondary).frame(maxWidth: .infinity, minHeight: 76) }
            else {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 52), spacing: 7)], spacing: 7) {
                    ForEach(Array(channels.prefix(5))) { channel in browserCard(channel, compact: true) }
                }
            }
        }.padding(12).frame(maxWidth: .infinity).background(surface, in: RoundedRectangle(cornerRadius: cardRadius))
            .overlay(RoundedRectangle(cornerRadius: cardRadius).strokeBorder(edge))
    }
    private func browserCard(_ channel: IPTVChannel, compact: Bool = false) -> some View {
        let selected = model.selectedChannel?.id == channel.id
        let favorite = model.library.favoriteIDs.contains(channel.id)
        return Button { model.select(channel) } label: {
            VStack(spacing: compact ? 5 : 8) {
                AsyncImage(url: URL(string: channel.logo)) { image in image.resizable().scaledToFit() }
                    placeholder: { Text(String(channel.name.prefix(2)).uppercased()).font(.system(size: 12, weight: .bold)).foregroundStyle(accent) }
                    .frame(width: compact ? 34 : 46, height: compact ? 29 : 40)
                    .background(surface, in: RoundedRectangle(cornerRadius: 8))
                Text(channel.name).font(.system(size: compact ? 10 : 11, weight: .semibold)).lineLimit(1)
            }.padding(5).frame(maxWidth: .infinity, minHeight: (compact || compactDensity) ? 76 : 98)
                .background(selected ? accent.opacity(0.18) : control, in: RoundedRectangle(cornerRadius: cardRadius))
                .overlay(RoundedRectangle(cornerRadius: cardRadius).strokeBorder(selected ? accent : edge))
                .overlay(alignment: .bottomTrailing) {
                    if selected { Image(systemName: "play.fill").font(.system(size: 10)).foregroundStyle(accent).padding(5) }
                }
        }.buttonStyle(.plain).help(channel.name)
            .contextMenu { Button(favorite ? "Bỏ yêu thích" : "Thêm yêu thích") { model.toggleFavorite(channel) } }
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
        }.frame(maxWidth: .infinity, alignment: .leading)
            .padding(12).background(surface, in: RoundedRectangle(cornerRadius: cardRadius))
            .overlay(RoundedRectangle(cornerRadius: cardRadius).strokeBorder(edge))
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
            Picker("Giao diện", selection: $model.appearance) {
                ForEach(RustAppearance.allCases, id: \.rawValue) { mode in Text(mode.label).tag(mode) }
            }.onChange(of: model.appearance) { _ in model.persist() }
            Picker("Phong cách giao diện", selection: $styleRaw) {
                ForEach(RustStylePreset.allCases, id: \.rawValue) { style in Text(style.label).tag(style.rawValue) }
            }
            Button("Khôi phục phong cách hiện tại") { styleRaw = "current" }
            Picker("Mật độ giao diện", selection: $densityRaw) {
                ForEach(RustDensity.allCases, id: \.rawValue) { density in Text(density.label).tag(density.rawValue) }
            }
            Toggle("Màu nhấn tùy chỉnh", isOn: $accentCustom)
            HStack {
                RoundedRectangle(cornerRadius: 6).fill(accent).frame(width: 28, height: 28)
                TextField("#RRGGBB", text: $accentDraft).textFieldStyle(.roundedBorder).frame(width: 110)
                Button("Áp dụng") { accentHex = accentDraft.lowercased(); accentCustom = true }
                    .disabled(RustAccent.parse(accentDraft) == nil)
                Button("Mặc định") { accentCustom = false; accentHex = "#bc7cff"; accentDraft = accentHex }
            }
            Text("Màu dạng #RRGGBB; lựa chọn được lưu khi khởi động lại.").font(.caption).foregroundStyle(.secondary)
            Toggle("Tự phát lại kênh gần nhất", isOn: $model.resumeOnLaunch).onChange(of: model.resumeOnLaunch) { _ in model.persist() }
            Toggle("Tự bật Timeshift khi phát LIVE", isOn: Binding(get: { model.player.automaticTimeshift }, set: { model.player.automaticTimeshift = $0 }))
            Text("Mặc định tắt. Chỉ áp dụng cho kênh chính, không áp dụng MultiView; cần FFmpeg.").font(.caption).foregroundStyle(.secondary)
            HStack { Button("Sao lưu Swift") { model.saveBackup() }; Button("Khôi phục Rust / Swift") { model.restoreBackup() } }
            Text("Ứng dụng dùng AVPlayer trên macOS. HLS/MP4 thông dụng phát native. Codec tương thích và Timeshift sử dụng FFmpeg nếu đã cài. DRM, Cast và AI live chưa hoàn chỉnh.")
                .font(.callout).foregroundStyle(.secondary)
            Text("Không khóa màn hình khi video thực sự phát. Khi dừng/tạm dừng, máy quay lại cài đặt sleep bình thường.")
                .font(.caption).foregroundStyle(.secondary)
            HStack { Spacer(); Button("Đóng") { showSettings = false } }
        }.padding(25).frame(width: 520).onAppear { accentDraft = accentHex }
    }
}

struct PlaybackToolbar: View {
    @ObservedObject var controller: PlayerController
    let openDVR: () -> Void
    var body: some View {
        VStack(alignment:.leading,spacing:6) {
        HStack(spacing: 8) {
            RustVectorIcon(name: "rewind", size: 18)
            Text("Tua trực tiếp").font(.system(size: 11, weight: .semibold))
            Spacer(minLength: 0)
            Button { controller.seekBack(10) } label: { Label("−10s", systemImage: "gobackward.10") }
                .disabled(controller.seekableDuration < 2)
            Button { controller.seekBack(30) } label: { Label("−30s", systemImage: "gobackward.30") }
                .disabled(controller.seekableDuration < 2)
            Button { controller.jumpLive() } label: {
                HStack(spacing: 4) { RustVectorIcon(name: "live", size: 17); Text("LIVE") }
            }.disabled(!controller.canJumpLive)
            Button { openDVR() } label: {
                HStack(spacing: 4) { RustVectorIcon(name: "record", size: 16, ink: .red); Text("DVR") }
            }.help("Ghi hình DVR")
        }.buttonStyle(.bordered)
        HStack(spacing:8) {
            Button("Tương thích codec") { controller.startRelay(.compatibility) }
                .disabled(!controller.hasFFmpeg || controller.activeChannel == nil || controller.relayPreparing || !controller.relayLabel.isEmpty)
            Picker("Timeshift",selection:$controller.timeshiftMinutes) {
                ForEach(1...32,id:\.self) { Text("\($0) phút").tag($0) }
            }.labelsHidden().frame(width:95)
            Button("Bật Timeshift") { controller.startRelay(.timeshift(AutoTimeshiftPolicy.minutes(controller.timeshiftMinutes))) }
                .disabled(!controller.hasFFmpeg || controller.activeChannel == nil || controller.relayPreparing || !controller.relayLabel.isEmpty)
            if controller.relayPreparing || !controller.relayLabel.isEmpty {
                Button("Về nguồn gốc") { controller.returnOriginal() }
            }
            Spacer(minLength:0)
            if controller.relayPreparing { ProgressView().controlSize(.small) }
            else if !controller.relayLabel.isEmpty { Text(controller.relayLabel).font(.caption) }
        }.buttonStyle(.bordered)
        if !controller.hasFFmpeg { Text("Timeshift và tương thích codec cần FFmpeg.").font(.caption).foregroundStyle(.secondary) }
        if !controller.relayError.isEmpty { Text(controller.relayError).font(.caption).foregroundStyle(.red) }
        }
    }
}

// Paint-only 1pt indicator; the native scroll view keeps normal wheel and trackpad behavior.
private struct SoftNativeScrollBounds: PreferenceKey {
    static let defaultValue: CGRect = .zero
    static func reduce(value: inout CGRect, nextValue: () -> CGRect) { value = nextValue() }
}
private struct SoftNativeScroll<Content: View>: View {
    @State private var space = UUID()
    @State private var bounds = CGRect.zero
    @ViewBuilder var content: () -> Content
    var body: some View {
        GeometryReader { viewport in
            ScrollView(.vertical, showsIndicators: false) {
                content().background(GeometryReader { inner in
                    Color.clear.preference(key: SoftNativeScrollBounds.self, value: inner.frame(in: .named(space)))
                })
            }
            .coordinateSpace(name: space)
            .onPreferenceChange(SoftNativeScrollBounds.self) { bounds = $0 }
            .overlay(alignment: .topTrailing) {
                let height = viewport.size.height
                let total = bounds.height
                if height > 16 && total > height + 1 {
                    let thumb = min(height, max(16, height * height / total))
                    let offset = max(0, min(1, -bounds.minY / (total - height))) * (height - thumb)
                    RoundedRectangle(cornerRadius: 1).fill(Color.primary.opacity(0.35))
                        .frame(width: 1, height: thumb).offset(x: -2, y: offset)
                        .allowsHitTesting(false).accessibilityHidden(true)
                }
            }
        }
    }
}
