// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "OpenIPTVSwift",
    platforms: [.macOS(.v13)],
    products: [
        .executable(name: "OpenIPTVSwift", targets: ["OpenIPTVSwift"]),
        .library(name: "OpenIPTVCore", targets: ["OpenIPTVCore"])
    ],
    targets: [
        .target(name: "OpenIPTVCore", path: "Sources/OpenIPTVCore"),
        .executableTarget(name: "OpenIPTVSwift", dependencies: ["OpenIPTVCore"], path: "Sources/OpenIPTVSwift"),
        .testTarget(name: "OpenIPTVCoreTests", dependencies: ["OpenIPTVCore"], path: "Tests")
    ]
)
