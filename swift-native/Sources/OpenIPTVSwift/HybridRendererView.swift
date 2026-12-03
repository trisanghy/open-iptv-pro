import SwiftUI
import AppKit
import WebKit
import OpenIPTVCore
import UserNotifications

struct HybridRendererView: NSViewRepresentable {
    let model: LibraryModel
    static var root: URL? {
        guard let path = Bundle.main.resourceURL?.appendingPathComponent("rust-renderer", isDirectory: true),
              FileManager.default.fileExists(atPath: path.appendingPathComponent("index.html").path) else { return nil }
        return path
    }
    func makeCoordinator() -> Coordinator { Coordinator(model: model) }
    func makeNSView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.mediaTypesRequiringUserActionForPlayback = []
        config.allowsAirPlayForMediaPlayback = true
        let controller = config.userContentController
        controller.addScriptMessageHandler(context.coordinator, contentWorld: .page, name: "swiftBridge")
        controller.addUserScript(WKUserScript(source: Coordinator.bootstrap, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        let view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = context.coordinator
        view.uiDelegate = context.coordinator
        context.coordinator.view = view
        if let root = Self.root { view.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root) }
        return view
    }
    func updateNSView(_ nsView: WKWebView, context: Context) {}
    static func dismantleNSView(_ nsView: WKWebView, coordinator: Coordinator) {
        nsView.configuration.userContentController.removeScriptMessageHandler(forName: "swiftBridge", contentWorld: .page)
        nsView.stopLoading()
        coordinator.shutdown()
    }
    @MainActor final class Coordinator: NSObject, WKScriptMessageHandlerWithReply, WKNavigationDelegate, WKUIDelegate {
        weak var view: WKWebView?
        private let model: LibraryModel
        private let timeshift = LocalHLSRelay()
        private let compatibility = LocalHLSRelay()
        private var timeshiftID = ""
        private var timeshiftMinutes = 10
        private var timeshiftStarted: Date?
        private var timeshiftError = ""
        private var awake: Process?
        private var lastPower = Date.distantPast
        private var powerWatchdog: Timer?
        private var ready = false
        private var store: URL {
            FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
                .appendingPathComponent("OpenIPTVSwiftNative", isDirectory: true)
                .appendingPathComponent("hybrid-primary-v1.json")
        }
        init(model: LibraryModel) {
            self.model = model
            super.init()
            powerWatchdog = Timer.scheduledTimer(withTimeInterval: 5, repeats: true) { [weak self] _ in
                Task { @MainActor [weak self] in
                    guard let self, Date().timeIntervalSince(self.lastPower) > 10 else { return }
                    self.setAwake(false)
                }
            }
        }
        static let bootstrap = """
        (() => {
          const send = (op,args=[]) => window.webkit.messageHandlers.swiftBridge.postMessage({op,args});
          const invoke = (command,payload) => command === 'bridge' && payload && Array.isArray(payload.args)
            ? send(payload.op,payload.args) : Promise.reject(new Error('Unsupported native command'));
          Object.defineProperty(window,'__TAURI__',{value:Object.freeze({core:Object.freeze({invoke})}),configurable:false});
          document.addEventListener('openiptv:renderer-ready', () => { send('swift:rendererReady').catch(console.error); }, {once:true});
          setInterval(() => { const v=document.getElementById('video'); if(v) send('power:playback',[!v.paused&&!v.ended&&v.readyState>=2&&!!(v.currentSrc||v.src||v.srcObject)]).catch(()=>{}); }, 3000);
        })();
        """
        private func error(_ text: String) -> NSError { NSError(domain: "SwiftRenderer", code: 1, userInfo: [NSLocalizedDescriptionKey: text]) }
        private func trusted(_ url: URL?) -> Bool {
            guard let url, url.isFileURL, let root = HybridRendererView.root else { return false }
            return url.standardizedFileURL.path == root.appendingPathComponent("index.html").standardizedFileURL.path
        }
        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if trusted(navigationAction.request.url), navigationAction.targetFrame?.isMainFrame == true { decisionHandler(.allow); return }
            if navigationAction.navigationType == .linkActivated, let url = navigationAction.request.url,
               ["http","https"].contains(url.scheme?.lowercased() ?? "") { NSWorkspace.shared.open(url) }
            decisionHandler(.cancel)
        }
        func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
            if trusted(frame.request.url) { let alert = NSAlert(); alert.messageText = message; alert.runModal() }
            completionHandler()
        }
        func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            guard trusted(frame.request.url) else { completionHandler(false); return }
            let alert = NSAlert(); alert.messageText = message; alert.addButton(withTitle: "OK"); alert.addButton(withTitle: "Cancel")
            completionHandler(alert.runModal() == .alertFirstButtonReturn)
        }
        func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
            guard trusted(frame.request.url) else { completionHandler(nil); return }
            let alert = NSAlert(); alert.messageText = prompt
            let field = NSTextField(string: defaultText ?? ""); field.frame = NSRect(x:0,y:0,width:280,height:24)
            alert.accessoryView = field; alert.addButton(withTitle:"OK"); alert.addButton(withTitle:"Cancel")
            completionHandler(alert.runModal() == .alertFirstButtonReturn ? field.stringValue : nil)
        }
        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
            guard message.frameInfo.isMainFrame, trusted(message.frameInfo.request.url),
                  let body = message.body as? [String: Any], let op = body["op"] as? String,
                  let args = body["args"] as? [Any], args.count <= 8 else { replyHandler(nil, "Untrusted bridge request"); return }
            Task { @MainActor [weak self] in
                guard let self else { replyHandler(nil, "Window closed"); return }
                do { replyHandler(try await self.invoke(op,args), nil) }
                catch { replyHandler(nil, error.localizedDescription) }
            }
        }
        private func text(_ args: [Any], _ index: Int) throws -> String {
            guard args.indices.contains(index), let value = args[index] as? String else { throw error("Thiếu tham số") }
            return value
        }
        private func http(_ raw: String) throws -> URL {
            guard RelayPolicy.validSource(raw), let url = URL(string: raw) else { throw error("URL HTTP(S) không hợp lệ") }
            return url
        }
        private func readFile(_ url: URL, limit: Int) throws -> String {
            let attrs = try FileManager.default.attributesOfItem(atPath: url.path)
            guard attrs[.type] as? FileAttributeType == .typeRegular,
                  let size = attrs[.size] as? NSNumber, size.int64Value <= Int64(limit) else { throw error("Tệp không hợp lệ hoặc vượt giới hạn") }
            let data = try Data(contentsOf: url)
            guard data.count <= limit, let raw = String(data: data, encoding: .utf8) else { throw error("Tệp không phải UTF-8 hoặc vượt giới hạn") }
            return raw.hasPrefix("\u{feff}") ? String(raw.dropFirst()) : raw
        }
        private func writeStore(_ raw: String) throws -> [String: Any] {
            let data = try HybridRendererStore.validated(raw)
            try FileManager.default.createDirectory(at: store.deletingLastPathComponent(), withIntermediateDirectories: true)
            if FileManager.default.fileExists(atPath: store.path) {
                let prior = try readFile(store, limit: HybridRendererStore.limit)
                let previous = try HybridRendererStore.validated(prior)
                try previous.write(to: store.appendingPathExtension("previous"), options: .atomic)
            }
            try data.write(to: store, options: .atomic)
            return ["saved": true, "bytes": data.count]
        }
        private func readStore() throws -> Any {
            if FileManager.default.fileExists(atPath: store.path) {
                let raw = try readFile(store, limit: HybridRendererStore.limit); _ = try HybridRendererStore.validated(raw); return raw
            }
            if let raw = try HybridRendererStore.migrate(model.library) { _ = try writeStore(raw); return raw }
            return NSNull()
        }
        private func setAwake(_ enabled: Bool) {
            if enabled {
                lastPower = Date()
                if awake?.isRunning == true { return }
                let p = Process(); p.executableURL = URL(fileURLWithPath: "/usr/bin/caffeinate")
                p.arguments = ["-d","-i","-w",String(ProcessInfo.processInfo.processIdentifier)]
                p.standardOutput = FileHandle.nullDevice; p.standardError = FileHandle.nullDevice
                if (try? p.run()) != nil { awake = p }
            } else {
                if awake?.isRunning == true { awake?.terminate() }; awake = nil
            }
        }
        func shutdown() { powerWatchdog?.invalidate(); powerWatchdog = nil; setAwake(false); timeshift.stop(); compatibility.stop() }
        private func snapshot(_ view: WKWebView, path: String) async {
            let config = WKSnapshotConfiguration(); config.afterScreenUpdates = true
            await withCheckedContinuation { (continuation: CheckedContinuation<Void, Never>) in
                view.takeSnapshot(with: config) { image, _ in
                    if let tiff = image?.tiffRepresentation, let bitmap = NSBitmapImageRep(data: tiff),
                       let png = bitmap.representation(using: .png, properties: [:]) {
                        try? png.write(to: URL(fileURLWithPath: path), options: .atomic)
                    }
                    continuation.resume()
                }
            }
        }
        private func invoke(_ op: String, _ args: [Any]) async throws -> Any {
            switch op {
            case "swift:rendererReady":
                ready = true
                if ProcessInfo.processInfo.environment["CI"] == "true",
                   let dest = ProcessInfo.processInfo.environment["SWIFT_CI_RENDERER_READY"] {
                    if let path = ProcessInfo.processInfo.environment["SWIFT_CI_WINDOW_PNG"], let view {
                        try? await Task.sleep(nanoseconds: 1_000_000_000)
                        await snapshot(view, path: path)
                        let settings = URL(fileURLWithPath: path).deletingLastPathComponent().appendingPathComponent("settings-real.png")
                        // Only on the disposable CI runner, navigate with the actual renderer API.
                        do {
                            let shown = try await view.evaluateJavaScript("window.IPTVState.setPage('settings'); document.getElementById('page-settings').classList.contains('active-page')")
                            if shown as? Bool == true {
                                try? await Task.sleep(nanoseconds: 1_000_000_000)
                                await snapshot(view, path: settings.path)
                            }
                        } catch {}
                        _ = try? await view.evaluateJavaScript("window.IPTVState.setPage('tv')")
                    }
                    try Data("ready".utf8).write(to: URL(fileURLWithPath: dest), options: .atomic)
                }
                return true
            case "app:capabilities":
                return ["native": true, "platform": "darwin", "ffmpegExists": LocalHLSRelay.ffmpeg != nil, "snapshotBase": "", "version": "0.20.0", "runtime": "swift-wkwebview"]
            case "storage:read": return try readStore()
            case "storage:write": return try writeStore(text(args,0))
            case "power:playback":
                setAwake(args.first as? Bool == true); return ["active": awake?.isRunning == true]
            case "source:readFile":
                let panel = NSOpenPanel(); panel.allowedFileTypes = ["m3u","m3u8","txt"]; panel.allowsMultipleSelection = false
                guard panel.runModal() == .OK, let file = panel.url else { return NSNull() }
                return ["name": file.lastPathComponent, "content": try readFile(file, limit: 25*1024*1024)]
            case "file:export":
                let name = try text(args,0); let raw = try text(args,1); let data = Data(raw.utf8)
                guard data.count <= 25*1024*1024 else { throw error("M3U vượt 25 MB") }
                let panel = NSSavePanel(); panel.nameFieldStringValue = URL(fileURLWithPath: name).lastPathComponent
                guard panel.runModal() == .OK, let file = panel.url else { return NSNull() }
                try data.write(to: file, options: .atomic); return file.path
            case "source:readUrl":
                let raw = try text(args,0)
                let content = try await Task.detached(priority: .userInitiated) { try HybridRemoteFetch.playlist(raw) }.value
                return ["content": content]
            case "epg:fetch":
                let raw = try text(args,0)
                let xml = try await Task.detached(priority: .userInitiated) { try HybridRemoteFetch.guide(raw) }.value
                return ["xml": xml, "bytes": xml.utf8.count, "downloadedAt": ISO8601DateFormatter().string(from: Date())] as [String: Any]
            case "epg:importFile":
                let panel = NSOpenPanel(); panel.allowedFileTypes = ["xml","xmltv","gz"]; panel.allowsMultipleSelection = false
                guard panel.runModal() == .OK, let file = panel.url else { return NSNull() }
                let xml = try await Task.detached(priority: .userInitiated) { try HybridGuideFile.decode(file) }.value
                return ["xml": xml, "bytes": xml.utf8.count, "name": file.lastPathComponent, "importedAt": ISO8601DateFormatter().string(from: Date())] as [String: Any]
            case "smart:countries", "smart:catalog-options":
                let raw = op == "smart:countries" ? "country" : try text(args,0)
                guard let kind = SmartCatalog.Kind(rawValue:raw), let endpoint = SmartCatalog.optionsEndpoint(kind) else { return [] as [[String:String]] }
                return try await Task.detached(priority:.userInitiated) {
                    let data = try HybridRemoteFetch.read(endpoint.url.absoluteString,limit:endpoint.limit,httpsOnly:true)
                    return try SmartCatalog.bridgeOptions(data,kind:kind)
                }.value
            case "smart:country", "smart:load":
                let request = args.first as? [String:Any] ?? [:]
                let rawKind = op == "smart:country" ? "country" : (request["kind"] as? String ?? "country")
                let code = op == "smart:country" ? try text(args,0) : (request["code"] as? String ?? "")
                guard let kind = SmartCatalog.Kind(rawValue:rawKind) else { throw error("Loại danh mục không được hỗ trợ") }
                return try await Task.detached(priority:.userInitiated) {
                    let endpoint = try SmartCatalog.playlistEndpoint(kind,code:code)
                    let data = try HybridRemoteFetch.read(endpoint.url.absoluteString,limit:endpoint.limit,httpsOnly:true)
                    return try SmartCatalog.bridgePlaylist(data,kind:kind,code:code,fetchedAt:ISO8601DateFormatter().string(from:Date()))
                }.value
            case "media:kind":
                let url = try http(text(args,0))
                let probe = try await NativeMediaProbe.fetch(url)
                guard (200..<300).contains(probe.code) else { throw error("HTTP " + String(probe.code)) }
                let kind = HybridMediaPolicy.classify(url: probe.url.absoluteString, contentType: probe.kind, data: probe.data)
                return ["hls": kind.hls, "dash": kind.dash, "vod": kind.vod, "event": kind.event,
                    "seekable": kind.seekable, "format": kind.format, "mode": kind.mode, "durationSeconds": NSNull()] as [String: Any]
            case "link:check":
                let raw = try text(args,0)
                _ = try http(raw)
                let result = await MediaLinkChecker.check(raw, fetch: { try await NativeMediaProbe.fetch($0) })
                return ["status": result.status.rawValue, "positiveEvidence": result.status == .alive,
                        "confirmedDead": result.status == .dead, "reason": result.reason] as [String: Any]
            case "update:check", "update:status":
                return ["phase":"disabled","message":"Swift Lab độc lập; không cập nhật từ Stable.","mode":"manual","progress":0] as [String: Any]
            case "media:proxy":
                // Direct WebKit playback only. Do not claim Rust's network proxy is ported.
                return try http(text(args,0)).absoluteString
            case "media:compatStart":
                let url = try await compatibility.start(source: text(args,0), mode: .compatibility)
                return ["url": url.absoluteString]
            case "media:compatStop": compatibility.stop(); return true
            case "timeshift:start":
                let minutes = args.count > 1 ? (args[1] as? NSNumber)?.intValue ?? 10 : 10
                guard (1...32).contains(minutes) else { throw error("Timeshift từ 1 đến 32 phút") }
                let source = try text(args,0)
                let id = UUID().uuidString; timeshiftID = id; timeshiftMinutes = minutes
                timeshiftStarted = Date(); timeshiftError = ""
                do {
                    let url = try await timeshift.start(source:source, mode:.timeshift(minutes))
                    guard timeshiftID == id else { throw CancellationError() }
                    return ["id":id,"url":url.absoluteString]
                } catch {
                    if timeshiftID == id {
                        timeshiftID = ""; timeshiftStarted = nil; timeshiftError = error.localizedDescription
                    }
                    throw error
                }
            case "timeshift:stop":
                timeshiftID = ""; timeshiftStarted = nil; timeshiftError = ""; timeshift.stop(); return true
            case "timeshift:status":
                if timeshiftID.isEmpty { return ["active":false,"error":timeshiftError] as [String:Any] }
                let active = timeshift.running
                return ["active":active,"id":timeshiftID,"minutes":timeshiftMinutes,
                        "uptimeSec":max(0,Int(Date().timeIntervalSince(timeshiftStarted ?? Date()))),
                        "error":active ? "" : "FFmpeg đã dừng"] as [String:Any]
            default: throw error("Swift Lab: API chưa port: " + op)
            }
        }
    }
}
