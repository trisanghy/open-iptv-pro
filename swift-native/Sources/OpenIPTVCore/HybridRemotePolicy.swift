import Foundation
#if canImport(Darwin)
import Darwin
#else
import Glibc
#endif

public enum HybridRemotePolicy {
    public static func publicIP(_ address: String) -> Bool {
        var v4 = in_addr()
        if address.withCString({ inet_pton(AF_INET, $0, &v4) }) == 1 {
            let bytes = withUnsafeBytes(of: &v4) { Array($0) }
            let a = Int(bytes[0]), b = Int(bytes[1]), c = Int(bytes[2])
            return !(a == 0 || a == 10 || a == 127 || a >= 224 ||
                (a == 100 && (64...127).contains(b)) || (a == 169 && b == 254) ||
                (a == 172 && (16...31).contains(b)) ||
                (a == 192 && (b == 0 || b == 168 || (b == 88 && c == 99))) ||
                (a == 198 && (b == 18 || b == 19 || (b == 51 && c == 100))) ||
                (a == 203 && b == 0 && c == 113))
        }
        var v6 = in6_addr()
        guard address.withCString({ inet_pton(AF_INET6, $0, &v6) }) == 1 else { return false }
        let bytes = withUnsafeBytes(of: &v6) { Array($0) }
        let first = Int(bytes[0]) * 256 + Int(bytes[1]), second = Int(bytes[2]) * 256 + Int(bytes[3])
        return (0x2000..<0x4000).contains(first) && first != 0x2002 &&
            !(first == 0x2001 && (second == 0 || second == 0x0db8))
    }
    public static func host(_ url: URL) -> String? {
        guard let value = url.host?.lowercased() else { return nil }
        return value.hasPrefix("[") && value.hasSuffix("]") ? String(value.dropFirst().dropLast()) : value
    }
    public static func valid(_ url: URL, httpsOnly: Bool = false) -> Bool {
        guard let scheme = url.scheme?.lowercased(), (httpsOnly ? scheme == "https" : ["http","https"].contains(scheme)),
              url.user == nil, url.password == nil, let name = host(url), !name.isEmpty,
              (1...65535).contains(url.port ?? (scheme == "https" ? 443 : 80)),
              !url.absoluteString.contains("\\"), !name.contains("%") else { return false }
        if name.contains(":") { return publicIP(name) }
        var literal = in_addr()
        if name.withCString({ inet_pton(AF_INET, $0, &literal) }) == 1 { return publicIP(name) }
        let normalized = name.hasSuffix(".") ? String(name.dropLast()) : name
        guard normalized.contains("."), normalized.utf8.allSatisfy({ (97...122).contains($0) || (48...57).contains($0) || $0 == 45 || $0 == 46 }),
              normalized != "localhost", ![".localhost",".local",".internal",".home.arpa",".onion",".test",".invalid"].contains(where: { normalized.hasSuffix($0) }) else { return false }
        // Reject ambiguous all-numeric/octal dotted spellings; canonical IPv4 was checked above.
        return normalized.contains(where: { $0.isLetter })
    }
    public static func redirect(from base: URL, location: String, httpsOnly: Bool = false) -> URL? {
        guard let next = URL(string: location, relativeTo: base)?.absoluteURL, valid(next, httpsOnly: httpsOnly) else { return nil }
        return next
    }
    public static func approvedDNS(_ addresses: [String]) -> Bool { !addresses.isEmpty && addresses.allSatisfy(publicIP) }
}
