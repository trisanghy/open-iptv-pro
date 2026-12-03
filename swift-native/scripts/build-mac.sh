#!/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
if [[ "$(uname -s)" != Darwin ]]; then echo "Bản macOS phải build trên Mac, không phải $(uname -s)" >&2; exit 1; fi
if [[ "$(uname -m)" != arm64 ]]; then echo 'Yêu cầu Mac Apple Silicon để build native arm64' >&2; exit 1; fi
SWIFT="$(xcrun -f swift)"
echo '[1/4] Swift native core + GUI compilation'
"$SWIFT" build --configuration release --jobs 2
BIN="$ROOT/.build/release/OpenIPTVSwift"
test -x "$BIN"
APP="$ROOT/dist/Open IPTV Pro Swift Lab.app"
DMG="$ROOT/dist/OpenIPTVPro-SwiftLab-mac-arm64.dmg"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
VERSION=0.20.1
bash "$ROOT/scripts/prepare-hybrid-renderer.sh" "$APP/Contents/Resources/rust-renderer" "$VERSION"
cp "$BIN" "$APP/Contents/MacOS/OpenIPTVSwift"
chmod +x "$APP/Contents/MacOS/OpenIPTVSwift"
cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Open IPTV Pro Swift Lab</string>
<key>CFBundleDisplayName</key><string>Open IPTV Pro Swift Lab</string>
<key>CFBundleExecutable</key><string>OpenIPTVSwift</string>
<key>CFBundleIdentifier</key><string>org.openiptvpro.experiments.swiftlab</string>
<key>CFBundleVersion</key><string>17</string>
<key>CFBundleShortVersionString</key><string>$VERSION</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>LSMinimumSystemVersion</key><string>13.0</string>
<key>LSApplicationCategoryType</key><string>public.app-category.video</string>
<key>NSLocalNetworkUsageDescription</key><string>Kết nối đến thiết bị và luồng IPTV trong mạng nội bộ.</string>
<key>NSAppTransportSecurity</key><dict><key>NSAllowsArbitraryLoads</key><true/></dict>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST
echo '[2/4] Ad-hoc code signing (NOT notarized)'
codesign --force --deep --sign - "$APP"
echo '[3/4] Create DMG only'
rm -f "$DMG"
hdiutil create -volname 'Open IPTV Pro Swift Lab' -srcfolder "$APP" -ov -format UDZO "$DMG" >/dev/null
test -s "$DMG"
echo '[4/4] Verify and fingerprint DMG'
(cd "$ROOT/dist" && shasum -a 256 "$(basename "$DMG")" > SHA256SUMS-SWIFT.txt)
file "$DMG"
echo "DMG: $DMG"
