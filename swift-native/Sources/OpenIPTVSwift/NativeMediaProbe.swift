import Foundation
import OpenIPTVCore
enum NativeMediaProbe {
    static func fetch(_ url:URL) async throws -> MediaProbe {
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = 9; config.timeoutIntervalForResource = 15
        config.urlCache = nil; config.httpCookieStorage = nil; config.urlCredentialStorage = nil
        let session = URLSession(configuration:config)
        defer { session.invalidateAndCancel() }
        var request = URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:9)
        request.setValue("Mozilla/5.0",forHTTPHeaderField:"User-Agent")
        let (stream,response) = try await session.bytes(for:request)
        guard let http = response as? HTTPURLResponse else { throw URLError(.badServerResponse) }
        let final = http.url ?? url
        guard IPTVParser.allowedStream(final.absoluteString),final.user == nil,final.password == nil else { throw URLError(.unsupportedURL) }
        var data = Data()
        if (200..<300).contains(http.statusCode) {
            let deadline = ProcessInfo.processInfo.systemUptime + 6
            do {
                for try await byte in stream {
                    try Task.checkCancellation()
                    data.append(byte)
                    if data.count >= 98304 || ProcessInfo.processInfo.systemUptime >= deadline { break }
                }
            } catch is CancellationError { throw CancellationError() }
            catch { if data.isEmpty { throw error } }
        }
        return MediaProbe(http.statusCode,final,http.value(forHTTPHeaderField:"Content-Type") ?? "",data)
    }
}
