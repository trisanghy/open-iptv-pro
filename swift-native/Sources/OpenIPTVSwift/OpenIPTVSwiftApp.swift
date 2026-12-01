import SwiftUI
import AVKit
import AppKit
import OpenIPTVCore

@main
struct OpenIPTVSwiftApp: App {
    @StateObject private var model = LibraryModel()
    // Capture the actual content view of this running application only on disposable CI.
    @MainActor private func captureWindowForCI() async {
        guard ProcessInfo.processInfo.environment["CI"] == "true",
              let destination = ProcessInfo.processInfo.environment["SWIFT_CI_WINDOW_PNG"],
              !destination.isEmpty else { return }
        for _ in 0..<12 {
            try? await Task.sleep(nanoseconds: 1_000_000_000)
            if Task.isCancelled { return }
            guard let window = NSApp.windows.first(where: { $0.isVisible && $0.contentView != nil }),
                  let view = window.contentView,
                  view.bounds.width >= 700, view.bounds.height >= 450 else { continue }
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
            ContentView(model: model)
                .preferredColorScheme(model.darkMode ? .dark : .light)
                .frame(minWidth: 920, minHeight: 600)
                .task { await captureWindowForCI() }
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
    @State private var browserPage = 0
    @AppStorage("swift.browserListMode") private var browserListMode = false
    @AppStorage("swift.navigationCollapsed") private var navigationCollapsed = false
    @AppStorage("swift.channelsCollapsed") private var channelsCollapsed = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private var canvas: Color { model.darkMode ? Color(red: 8/255, green: 14/255, blue: 21/255) : Color(red: 240/255, green: 244/255, blue: 249/255) }
    private var surface: Color { model.darkMode ? Color(red: 16/255, green: 25/255, blue: 35/255) : .white }
    private var control: Color { model.darkMode ? Color(red: 21/255, green: 34/255, blue: 48/255) : Color(red: 234/255, green: 240/255, blue: 247/255) }
    private var edge: Color { model.darkMode ? Color(red: 52/255, green: 68/255, blue: 85/255) : Color.gray.opacity(0.24) }

    private func togglePanel(_ navigation: Bool) {
        withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.24)) {
            if navigation { navigationCollapsed.toggle() } else { channelsCollapsed.toggle() }
        }
    }

    private var accent: Color { Color(red: 0.58, green: 0.45, blue: 1) }
    var body: some View {
        HStack(spacing: 0) {
            navigationRail.frame(width: navigationCollapsed ? 54 : 184)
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

    private func navItem(_ title: String, icon: String, count: Int? = nil, active: Bool = false, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 9) {
                Image(systemName: icon).font(.system(size: 16, weight: .medium))
                    .frame(width: 24)
                if !navigationCollapsed {
                    Text(title).font(.system(size: 12, weight: .medium)).lineLimit(1)
                    Spacer(minLength: 0)
                    if let count = count { Text("\(count)").font(.system(size: 10, weight: .semibold)).monospacedDigit() }
                }
            }.frame(maxWidth: .infinity, alignment: navigationCollapsed ? .center : .leading)
                .padding(.horizontal, 8).frame(height: 40)
                .foregroundStyle(active ? accent : Color.primary)
                .background(active ? accent.opacity(0.16) : .clear, in: RoundedRectangle(cornerRadius: 9))
                .overlay(RoundedRectangle(cornerRadius: 9).strokeBorder(active ? accent.opacity(0.5) : .clear))
                .contentShape(Rectangle())
        }.buttonStyle(.plain).help(title).accessibilityLabel(title)
    }

    private var navigationRail: some View {
        VStack(spacing: 7) {
            HStack(spacing: 8) {
                if !navigationCollapsed {
                    Image(systemName: "tv.inset.filled").foregroundStyle(.white)
                        .frame(width: 32, height: 32)
                        .background(accent.gradient, in: RoundedRectangle(cornerRadius: 9))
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
            if !navigationCollapsed { Text("CÔNG CỤ").font(.system(size: 10, weight: .semibold)).foregroundStyle(.secondary).frame(maxWidth: .infinity, alignment: .leading).padding(.leading, 8).padding(.top, 10) }
            navItem("Quản lý nguồn", icon: "rectangle.stack", count: model.sources.count) { showSources = true }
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
            }.padding(9).background(control, in: RoundedRectangle(cornerRadius: 9))
                .overlay(RoundedRectangle(cornerRadius: 9).strokeBorder(edge))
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
            .padding(.horizontal, 9).padding(.vertical, 7)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(selected ? accent.opacity(0.18) : control.opacity(0.52), in: RoundedRectangle(cornerRadius: 9))
            .overlay(RoundedRectangle(cornerRadius: 9).strokeBorder(selected ? accent.opacity(0.8) : .clear))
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
                ScrollView {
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
                    playerTransport
                    PlaybackToolbar(controller: model.player, openDVR: { showRecordings = true })
                        .padding(8).background(surface, in: RoundedRectangle(cornerRadius: 10))
                        .overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(edge))
                    epgPanel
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
                Text("Swift Lab 0.6 · Thử nghiệm").font(.caption2).foregroundStyle(.secondary)
            }.padding(.horizontal, 22).padding(.vertical, 12)
        }
        .sheet(isPresented: $showEPG) { epgSheet }
        .sheet(isPresented: $showGuide) { EPGGuidePanel(model:model,recordings:recordings) }
        .sheet(isPresented: $showSources) { sourcesSheet }
        .sheet(isPresented: $showSettings) { settingsSheet }
        .sheet(isPresented: $showRecordings) { RecordingsPanel(center: recordings, channel: model.selectedChannel) }
    }
    private func transportButton(_ symbol: String, title: String, prominent: Bool = false, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: symbol).font(.system(size: prominent ? 20 : 15, weight: .semibold))
                .frame(width: prominent ? 51 : 36, height: prominent ? 51 : 36)
                .foregroundStyle(prominent ? Color.white : Color.primary)
                .background(prominent ? accent : control, in: RoundedRectangle(cornerRadius: prominent ? 25.5 : 9))
                .overlay(RoundedRectangle(cornerRadius: prominent ? 25.5 : 9).strokeBorder(prominent ? .clear : edge))
        }.buttonStyle(.plain).help(title).accessibilityLabel(title)
    }

    private var playerTransport: some View {
        HStack(spacing: 8) {
            AsyncImage(url: URL(string: model.selectedChannel?.logo ?? "")) { image in
                image.resizable().scaledToFit()
            } placeholder: {
                Image(systemName: "tv").foregroundStyle(.secondary)
            }.frame(width: 44, height: 40).background(control, in: RoundedRectangle(cornerRadius: 8))
            VStack(alignment: .leading, spacing: 3) {
                Text(model.selectedChannel?.name ?? "Chưa chọn kênh").font(.system(size: 13, weight: .bold)).lineLimit(1)
                Text(model.player.status).font(.caption).foregroundStyle(.secondary).lineLimit(1)
            }
            Spacer(minLength: 2)
            transportButton("backward.end.fill", title: "Kênh trước") { model.cycleChannel(step: -1) }
            transportButton(model.player.isPlaying ? "pause.fill" : "play.fill", title: "Phát / tạm dừng", prominent: true) { model.player.toggle() }
            transportButton("stop.fill", title: "Dừng") { model.player.stop() }
            transportButton("forward.end.fill", title: "Kênh tiếp theo") { model.cycleChannel(step: 1) }
            transportButton(model.isFavorite ? "star.fill" : "star", title: "Yêu thích") { model.toggleFavorite() }
        }.padding(8).frame(minHeight: 65)
            .background(surface, in: RoundedRectangle(cornerRadius: 12))
            .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(edge))
    }

    private var quickTools: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Công cụ nhanh").font(.system(size: 13, weight: .semibold))
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 118), spacing: 7)], spacing: 7) {
                quickAction("Thêm nguồn", icon: "plus.circle") { showImportRights = true }
                quickAction("Quản lý nguồn", icon: "rectangle.stack") { showSources = true }
                quickAction("Nguồn XMLTV", icon: "calendar.badge.plus") { showEPG = true }
                quickAction(model.checkingLinks ? "Hủy kiểm tra" : "Kiểm tra luồng", icon: "waveform.path.ecg") { if model.checkingLinks { model.cancelLinkCheck() } else { model.checkVisibleLinks() } }
                quickAction("Sao lưu", icon: "externaldrive") { model.saveBackup() }
                quickAction("Khôi phục", icon: "arrow.counterclockwise") { model.restoreBackup() }
            }
        }.padding(10).frame(maxWidth: .infinity, alignment: .leading)
            .background(surface, in: RoundedRectangle(cornerRadius: 12))
            .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(edge))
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
    private var channelBrowser: some View {
        let channels = model.filteredChannels
        let pageSize = 20
        let total = max(1, (channels.count + pageSize - 1) / pageSize)
        let page = min(max(0, browserPage), total - 1)
        let visible = Array(channels.dropFirst(page * pageSize).prefix(pageSize))
        return VStack(alignment: .leading, spacing: 9) {
            HStack {
                Text("Danh sách kênh").font(.system(size: 13, weight: .bold))
                Spacer()
                Button { model.favoritesOnly = false; browserPage = 0 } label: {
                    Text("Tất cả").foregroundStyle(!model.favoritesOnly ? accent : Color.secondary)
                }.buttonStyle(.plain)
                Button { model.favoritesOnly = true; browserPage = 0 } label: {
                    Label("Yêu thích", systemImage: "star").foregroundStyle(model.favoritesOnly ? accent : Color.secondary)
                }.buttonStyle(.plain)
                Button { browserListMode.toggle() } label: {
                    Image(systemName: browserListMode ? "square.grid.2x2" : "list.bullet")
                        .frame(width: 30, height: 30)
                }.buttonStyle(.bordered).help(browserListMode ? "Hiện dạng lưới" : "Hiện dạng danh sách")
            }
            HStack(spacing: 7) {
                TextField("Tìm kênh, nhóm, chương trình…", text: $model.search).textFieldStyle(.roundedBorder)
                Picker("Nhóm", selection: $model.selectedGroup) {
                    ForEach(model.groups, id: \.self) { Text($0).tag($0) }
                }.labelsHidden().frame(maxWidth: 150)
                Picker("Sắp xếp", selection: $model.channelSort) {
                    Text("Thủ công").tag("manual")
                    Text("A–Z").tag("name")
                    Text("Theo nhóm").tag("group")
                }.labelsHidden().frame(maxWidth: 105)
            }
            if visible.isEmpty {
                Text("Không có kênh phù hợp.").font(.caption).foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, minHeight: 60)
            } else if browserListMode {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 210), spacing: 6)], spacing: 6) {
                    ForEach(visible) { channel in channelRow(channel) }
                }
            } else {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 88, maximum: 128), spacing: 7)], spacing: 7) {
                    ForEach(visible) { channel in browserCard(channel) }
                }
            }
            HStack {
                Text(channels.isEmpty ? "0 kênh" : "\(page * pageSize + 1)–\(min((page + 1) * pageSize, channels.count)) / \(channels.count) kênh")
                    .font(.caption.monospacedDigit()).foregroundStyle(.secondary)
                Spacer()
                Button { browserPage = max(0, page - 1) } label: { Image(systemName: "chevron.left") }
                    .disabled(page == 0).help("Trang trước")
                Text("\(page + 1)/\(total)").font(.caption.monospacedDigit())
                Button { browserPage = min(total - 1, page + 1) } label: { Image(systemName: "chevron.right") }
                    .disabled(page + 1 >= total).help("Trang sau")
            }.buttonStyle(.bordered)
        }
        .padding(10).background(surface, in: RoundedRectangle(cornerRadius: 12))
        .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(edge))
        .onChange(of: model.search) { _ in browserPage = 0 }
        .onChange(of: model.selectedGroup) { _ in browserPage = 0 }
        .onChange(of: model.favoritesOnly) { _ in browserPage = 0 }
        .onChange(of: model.channelSort) { _ in browserPage = 0 }
        .onChange(of: model.selectedSource) { _ in browserPage = 0 }
    }

    private func browserCard(_ channel: IPTVChannel) -> some View {
        let selected = model.selectedChannel?.id == channel.id
        let favorite = model.library.favoriteIDs.contains(channel.id)
        return Button { model.select(channel) } label: {
            VStack(spacing: 6) {
                AsyncImage(url: URL(string: channel.logo)) { image in image.resizable().scaledToFit() }
                    placeholder: { Image(systemName: "tv").foregroundStyle(.secondary) }
                    .frame(width: 46, height: 40)
                    .background(surface, in: RoundedRectangle(cornerRadius: 8))
                Text(channel.name).font(.system(size: 11, weight: .semibold)).lineLimit(1)
                Text(channel.group).font(.system(size: 10)).foregroundStyle(.secondary).lineLimit(1)
            }.padding(6).frame(maxWidth: .infinity, minHeight: 92)
                .background(selected ? accent.opacity(0.18) : control, in: RoundedRectangle(cornerRadius: 10))
                .overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(selected ? accent : edge))
                .overlay(alignment: .topTrailing) {
                    if favorite { Image(systemName: "star.fill").font(.system(size: 9)).foregroundStyle(.yellow).padding(5) }
                }
        }.buttonStyle(.plain).help(channel.name)
            .contextMenu {
                Button(favorite ? "Bỏ yêu thích" : "Thêm yêu thích") { model.toggleFavorite(channel) }
            }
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
            .padding(12).background(surface, in: RoundedRectangle(cornerRadius: 12))
            .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(edge))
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
        ViewThatFits(in: .horizontal) {
            HStack(spacing: 8) { audioControls; playbackOptions }
            VStack(alignment: .leading, spacing: 8) { HStack { audioControls; Spacer() }; HStack { playbackOptions } }
        }.buttonStyle(.bordered)
    }
    private var audioControls: some View {
        HStack(spacing: 8) {
            Button { controller.muted.toggle() } label: { Image(systemName:controller.muted ? "speaker.slash.fill" : "speaker.wave.2.fill") }
            Slider(value:$controller.volume,in:0...1).frame(width:78)
        }
    }
    private var playbackOptions: some View {
        HStack(spacing: 6) {
            Picker("Khung hình",selection:$controller.fit) {
                Text("Vừa khung").tag("contain")
                Text("Lấp đầy").tag("fill")
                Text("Kéo giãn").tag("stretch")
            }.labelsHidden().frame(width:105).help("Khung hình")
            Button("Link tiếp") { controller.nextAlternate() }.disabled(controller.activeChannel == nil)
            Button("−30s") { controller.seekBack(30) }.disabled(controller.seekableDuration < 30)
            Button("LIVE") { controller.jumpLive() }.disabled(controller.seekableDuration <= 0)
            Button { openDVR() } label: { Label("DVR",systemImage:"record.circle") }.help("Ghi hình DVR")
        }
    }
}
