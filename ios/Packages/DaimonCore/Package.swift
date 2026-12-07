// swift-tools-version: 6.2
import PackageDescription

let package = Package(
    name: "DaimonCore",
    platforms: [
        .iOS(.v17),
        .macOS(.v14),
    ],
    products: [
        .library(
            name: "DaimonCore",
            targets: ["DaimonCore"]
        ),
    ],
    targets: [
        .target(
            name: "DaimonCore"
        ),
        .testTarget(
            name: "DaimonCoreTests",
            dependencies: ["DaimonCore"]
        ),
    ]
)
