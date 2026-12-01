import Foundation
// Port of Rust src-tauri/src/primary_store.rs @ bc3ff4ab.
public struct DurableLibraryStore {
    public let target: URL
    public var previous: URL { target.deletingLastPathComponent().appendingPathComponent("library-v1.previous.json") }
    public init(target:URL) { self.target = target }
    public static let limit = 64*1024*1024
    private func read(_ file:URL) throws -> IPTVLibraryData {
        let attributes = try FileManager.default.attributesOfItem(atPath:file.path)
        guard let n = attributes[.size] as? NSNumber,n.intValue <= Self.limit else { throw IPTVParseError.tooLarge }
        let bytes = try Data(contentsOf:file)
        guard bytes.count <= Self.limit else { throw IPTVParseError.tooLarge }
        return try JSONDecoder().decode(IPTVLibraryData.self,from:bytes)
    }
    public func load() throws -> (library:IPTVLibraryData,recovered:Bool) {
        let fm = FileManager.default
        if !fm.fileExists(atPath:target.path) && !fm.fileExists(atPath:previous.path) { return (IPTVLibraryData(),false) }
        if let valid = try? read(target) { return (valid,false) }
        return (try read(previous),true)
    }
    public func save(_ library:IPTVLibraryData) throws {
        let bytes = try JSONEncoder().encode(library)
        guard bytes.count <= Self.limit else { throw IPTVParseError.tooLarge }
        let fm = FileManager.default
        try fm.createDirectory(at:target.deletingLastPathComponent(),withIntermediateDirectories:true)
        if fm.fileExists(atPath:target.path) {
            if (try? read(target)) != nil {
                let old = try Data(contentsOf:target); try old.write(to:previous,options:.atomic)
            } else if (try? read(previous)) == nil {
                // Preserve damaged original rather than silently destroying it.
                try fm.copyItem(at:target,to:target.deletingLastPathComponent().appendingPathComponent("library-corrupt-"+UUID().uuidString+".json"))
            }
        }
        try bytes.write(to:target,options:.atomic)
    }
}
