# Open IPTV Pro · Swift Lab (native macOS M1+)

Swift Lab is an experimental native macOS edition of Open IPTV Pro, developed in the `experiment/swift-native-macos` branch from Rust Lab v23.8.149. The goal is to bring the existing Rust edition's features to macOS through Swift. It is not yet a complete replacement for Rust Lab; the [20-area parity report](docs/PARITY_20_AREAS.md) tracks what is still missing.

## Features in this first build

Native AVKit player, legal-use confirmation for M3U imports, import M3U file or URL, grouping, Vietnamese no-accent search, favorite list, channel next/previous, alternative source URLs, channel logo, M3U export, XMLTV current/next programme, local XMLTV.gz import, persistent playlist + settings, native TTS for program title, adaptive dark/light styling and temporary display-sleep protection while TV plays.

Bring your own IPTV sources. The app does not include channels, so please add only streams you have permission to watch.

## One Terminal command on Apple Silicon

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/swift-native/scripts/get-swift-mac.sh)
```

The helper prefers the verified latest GitHub Actions `.dmg` when GitHub CLI (`gh`) is installed and signed in. Otherwise it fetches Swift source, builds locally on your Mac using Xcode Command Line Tools and puts a verified DMG in `~/Downloads/OpenIPTVPro-SwiftLab-mac-arm64.dmg`.

Or build locally after checkout:

```bash
git clone --depth 1 -b experiment/swift-native-macos https://github.com/trisanghy/open-iptv-pro.git
cd open-iptv-pro
bash swift-native/scripts/build-mac.sh
```

Build output: `swift-native/dist/OpenIPTVPro-SwiftLab-mac-arm64.dmg` and `SHA256SUMS-SWIFT.txt`. DMG only. No ZIP release.

## Notes

- Requires macOS 13+ and Apple Silicon M1/M2/M3/M4.
- App has a separate identifier and data store; it won't automatically import your Rust Lab playlists.
- Core tests: `cd swift-native && swift test` on a Mac.
- Source is Swift; legacy Rust/JS files inherited from the base branch are kept **for parity reference only** and not linked into this app.
- SwiftUI and AVPlayer cannot natively handle some DASH/MPD or DRM streams. Check the feature audit before considering migration complete.
