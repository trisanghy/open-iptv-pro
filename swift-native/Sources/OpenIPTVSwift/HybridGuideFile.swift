import Foundation
import OpenIPTVCore

enum HybridGuideFile {
    static func decode(_ file: URL) throws -> String {
        let attrs = try FileManager.default.attributesOfItem(atPath: file.path)
        guard attrs[.type] as? FileAttributeType == .typeRegular,
              let size = attrs[.size] as? NSNumber, size.int64Value <= 35 * 1024 * 1024 else { throw IPTVParseError.tooLarge }
        let raw = try Data(contentsOf: file)
        guard raw.count <= 35 * 1024 * 1024 else { throw IPTVParseError.tooLarge }
        guard raw.starts(with: [0x1f, 0x8b]) else { return try HybridMediaPolicy.guideXML(raw) }
        guard raw.count <= 12 * 1024 * 1024 else { throw IPTVParseError.tooLarge }
        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: "/usr/bin/gunzip")
        // Use a private temporary copy, not a user-controlled command or path.
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: false, attributes: [.posixPermissions: 0o700])
        defer { try? FileManager.default.removeItem(at: folder) }
        let compressed = folder.appendingPathComponent("guide.gz")
        try raw.write(to: compressed, options: .atomic)
        proc.arguments = ["-c", compressed.path]
        let pipe = Pipe(); proc.standardOutput = pipe; proc.standardError = FileHandle.nullDevice
        try proc.run()
        defer {
            if proc.isRunning { proc.terminate() }
            try? pipe.fileHandleForReading.close()
            proc.waitUntilExit()
        }
        var data = Data()
        while let chunk = try pipe.fileHandleForReading.read(upToCount: 65536), !chunk.isEmpty {
            guard chunk.count <= 35 * 1024 * 1024 - data.count else { throw IPTVParseError.tooLarge }
            data.append(chunk)
        }
        proc.waitUntilExit()
        guard proc.terminationStatus == 0 else { throw IPTVParseError.invalidText }
        return try HybridMediaPolicy.guideXML(data)
    }
}
