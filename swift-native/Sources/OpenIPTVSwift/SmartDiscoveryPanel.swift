import Foundation
import SwiftUI
import OpenIPTVCore

private final class DiscoveryNoRedirect: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) { completionHandler(nil) }
}

private enum CatalogTransport {
    static func read(_ endpoint: SmartCatalog.Endpoint) async throws -> Data {
        guard SmartCatalog.trustedEndpoint(endpoint.url) else { throw IPTVParseError.unsupportedURL }
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = 15; config.timeoutIntervalForResource = 25
        config.httpShouldSetCookies = false; config.urlCredentialStorage = nil
        config.connectionProxyDictionary = [:]
        let session = URLSession(configuration:config,delegate:DiscoveryNoRedirect(),delegateQueue:nil)
        defer { session.invalidateAndCancel() }
        var request = URLRequest(url:endpoint.url)
        request.setValue("Mozilla/5.0 (compatible; OpenIPTVPro-SwiftLab)",forHTTPHeaderField:"User-Agent")
        let (stream,response) = try await session.bytes(for:request)
        guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else { throw URLError(.badServerResponse) }
        guard response.expectedContentLength <= Int64(endpoint.limit) else { throw IPTVParseError.tooLarge }
        var data = Data()
        for try await byte in stream {
            try Task.checkCancellation()
            guard data.count < endpoint.limit else { throw IPTVParseError.tooLarge }
            data.append(byte)
        }
        return data
    }
}

struct SmartDiscoveryPanel: View {
    @ObservedObject var model: LibraryModel
    @Environment(\.dismiss) private var dismiss
    @AppStorage("swift.smartKind") private var savedKind = "country"
    @AppStorage("swift.smartCode") private var code = "VN"
    @State private var options: [SmartCatalog.Option] = []
    @State private var query = ""
    @State private var preview: Data?
    @State private var stats: SmartCatalog.Stats?
    @State private var address = ""
    @State private var accepted = false
    @State private var message = ""
    @State private var busy = false
    @State private var task: Task<Void,Never>?
    @State private var generation = UUID()
    private var kind: SmartCatalog.Kind { SmartCatalog.Kind(rawValue:savedKind) ?? .country }
    private var filtered: [SmartCatalog.Option] {
        let term = IPTVParser.folded(query)
        return options.filter { term.isEmpty || IPTVParser.folded($0.name + " " + $0.code).contains(term) }
    }
    var body: some View {
        VStack(alignment:.leading,spacing:12) {
            HStack { Label("Khám phá nguồn IPTV",systemImage:"globe").font(.title2.bold()); Spacer(); Button("Đóng") { dismiss() } }
            Text("Chỉ tải danh mục khi bạn yêu cầu. Không tự phát kênh; chỉ nhập nguồn bạn có quyền sử dụng.").font(.caption).foregroundStyle(.secondary)
            Picker("Loại danh mục",selection:$savedKind) {
                ForEach(SmartCatalog.Kind.allCases) { Text($0.label).tag($0.rawValue) }
            }.pickerStyle(.segmented).onChange(of:savedKind) { _ in reset(); code = ""; options = [] }
            if kind.hasOptions {
                HStack {
                    TextField("Mã (VN, vie, news…)",text:$code).textFieldStyle(.roundedBorder)
                        .onChange(of:code) { _ in clearPreview() }
                    Button("Tải danh mục") { loadOptions() }.disabled(busy)
                }
                TextField("Tìm quốc gia, danh mục hoặc ngôn ngữ",text:$query).textFieldStyle(.roundedBorder)
                List(filtered) { item in
                    Button { code = item.code } label: {
                        HStack { Text(item.flag + " " + item.name); Spacer(); Text(item.code).foregroundStyle(.secondary) }
                    }.buttonStyle(.plain)
                }.frame(height:180)
            }
            HStack {
                Button("Xem trước playlist") { loadPlaylist() }.disabled(busy || !SmartCatalog.validCode(code,kind:kind))
                if busy { ProgressView().controlSize(.small); Button("Hủy") { reset() } }
            }
            if let stats {
                HStack {
                    Text("\(stats.channels) URL khác nhau").bold()
                    Spacer(); Text("\(stats.declared) mục · \(stats.duplicateURLs) trùng ước tính").foregroundStyle(.secondary)
                }.padding(8)
                Text(address).font(.caption).lineLimit(2).textSelection(.enabled)
                Toggle("Tôi có quyền sử dụng nguồn này",isOn:$accepted)
                Button("Nhập vào thư viện") {
                    guard accepted, let preview else { return }
                    model.addPlaylist(preview,name:"iptv-org / " + kind.label + " " + code,address:address)
                    dismiss()
                }.buttonStyle(.borderedProminent).disabled(!accepted)
            }
            if !message.isEmpty { Text(message).font(.caption).foregroundStyle(.secondary) }
            Spacer(minLength:0)
        }.padding(22).frame(width:680,height:540).onDisappear { task?.cancel() }
    }
    private func clearPreview() { preview = nil; stats = nil; address = ""; accepted = false }
    private func reset() { generation = UUID(); task?.cancel(); task = nil; busy = false; clearPreview(); message = "" }
    private func loadOptions() {
        guard let endpoint = SmartCatalog.optionsEndpoint(kind) else { return }
        reset(); busy = true; let id = generation; let selected = kind
        task = Task { @MainActor in
            do {
                let bytes = try await CatalogTransport.read(endpoint)
                guard id == generation, !Task.isCancelled else { return }
                options = try SmartCatalog.decodeOptions(bytes,kind:selected)
                message = "Đã tải \(options.count) danh mục."
            } catch { if id == generation { message = error.localizedDescription } }
            if id == generation { busy = false }
        }
    }
    private func loadPlaylist() {
        reset(); let selected = kind; let requested = code
        busy = true; let id = generation
        task = Task { @MainActor in
            do {
                let endpoint = try SmartCatalog.playlistEndpoint(selected,code:requested)
                let bytes = try await CatalogTransport.read(endpoint)
                guard id == generation, !Task.isCancelled, requested == code else { if id == generation { busy = false }; return }
                stats = try SmartCatalog.stats(bytes); preview = bytes; address = endpoint.url.absoluteString
            } catch { if id == generation { message = error.localizedDescription } }
            if id == generation { busy = false }
        }
    }
}
