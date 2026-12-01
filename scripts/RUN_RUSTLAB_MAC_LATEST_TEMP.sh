#!/bin/bash
# Download the newest verified Rust Lab macOS Apple Silicon prerelease,
# run it ONCE from a private temporary directory, and remove only that copy after exit.
# This never touches /Applications, user settings, accounts, playlists or downloaded AI models.
set -Eeuo pipefail
REPO="trisanghy/open-iptv-pro"
ZIP="OpenIPTVPro-RustLab-mac-arm64.app.zip"
SUMS="SHA256SUMS-MAC.txt"
PREFIX="rust-lab-mac-portable-"
if [[ "$(uname -s)" != "Darwin" || "$(uname -m)" != "arm64" ]]; then
  echo "Yêu cầu macOS Apple Silicon (M1/M2/M3/M4 hoặc mới hơn)." >&2
  exit 1
fi
TMP="$(mktemp -d "${TMPDIR:-/tmp}/openiptv-rustlab-once.XXXXXX")"
cleanup(){ if [[ -n "$TMP" && -d "$TMP" && "$TMP" == *"/openiptv-rustlab-once."* ]]; then rm -rf -- "$TMP"; fi; }
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
echo "Đang tìm bản Rust Lab Mac ARM64 mới nhất đã phát hành trên GitHub..."
find_release() {
  local file="$1"
  /usr/bin/osascript -l JavaScript -e '
function run(argv) {
  ObjC.import("Foundation");
  var data = $.NSString.stringWithContentsOfFileEncodingError($(argv[0]), 4, null);
  if (!data) throw new Error("Cannot read GitHub release metadata");
  var releases = JSON.parse(ObjC.unwrap(data));
  for (var i=0; i<releases.length; i++) {
    var r=releases[i];
    if (!/^rust-lab-mac-portable-[0-9]+-[0-9]+$/.test(r.tag_name || "") || r.draft) continue;
    var zip=null, sums=null;
    for (var j=0; j<(r.assets || []).length; j++) {
      var a=r.assets[j];
      if (a.name === "OpenIPTVPro-RustLab-mac-arm64.app.zip" && a.size > 1000000) zip=a;
      if (a.name === "SHA256SUMS-MAC.txt") sums=a;
    }
    if (zip && sums) return [r.tag_name,zip.browser_download_url,sums.browser_download_url].join("|");
  }
  return "";
}
' "$file"
}
INFO=""
for PAGE in 1 2 3; do
  curl --fail --silent --show-error --location --retry 2 \
    -H "Accept: application/vnd.github+json" \
    -H "User-Agent: OpenIPTV-RustLab-Run-Once" \
    "https://api.github.com/repos/$REPO/releases?per_page=100&page=$PAGE" \
    -o "$TMP/releases.json"
  INFO="$(find_release "$TMP/releases.json")"
  [[ -n "$INFO" ]] && break
done
if [[ -z "$INFO" ]]; then
  echo "Chưa có bản Rust Lab Apple Silicon phát hành thành công; không tải nhầm bản Electron hoặc bản cũ." >&2
  echo "Theo dõi: https://github.com/$REPO/actions/workflows/rustlab-mac-arm64-portable.yml" >&2
  exit 1
fi
IFS='|' read -r TAG ZIP_URL SUMS_URL <<< "$INFO"
[[ "$TAG" == "$PREFIX"* && "$ZIP_URL" == "https://github.com/$REPO/releases/download/"* ]] || { echo "Release không hợp lệ" >&2; exit 1; }
echo "Đã tìm thấy: $TAG"
curl --fail --show-error --location --retry 3 "$ZIP_URL" -o "$TMP/$ZIP"
curl --fail --show-error --location --retry 3 "$SUMS_URL" -o "$TMP/$SUMS"
EXPECTED="$(awk -v file="$ZIP" '$2==file {print $1}' "$TMP/$SUMS" | head -n1)"
[[ "$EXPECTED" =~ ^[a-fA-F0-9]{64}$ ]] || { echo "Không tìm thấy SHA-256 hợp lệ của ứng dụng" >&2; exit 1; }
ACTUAL="$(shasum -a 256 "$TMP/$ZIP" | awk '{print $1}')"
[[ "$ACTUAL" == "$EXPECTED" ]] || { echo "SHA-256 không khớp. Hủy chạy bản tải về." >&2; exit 1; }
mkdir -p "$TMP/extracted"
ditto -x -k "$TMP/$ZIP" "$TMP/extracted"
APP="$(find "$TMP/extracted" -maxdepth 1 -type d -name '*.app' -print -quit)"
[[ -n "$APP" && -f "$APP/Contents/Info.plist" ]] || { echo "ZIP không có ứng dụng macOS hợp lệ" >&2; exit 1; }
EXE="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleExecutable' "$APP/Contents/Info.plist")"
[[ -n "$EXE" && -x "$APP/Contents/MacOS/$EXE" ]] || { echo "Thiếu tệp chạy của .app" >&2; exit 1; }
lipo -archs "$APP/Contents/MacOS/$EXE" | grep -q 'arm64' || { echo "Không phải bản Apple Silicon" >&2; exit 1; }
echo "Đã xác minh SHA-256. Đang mở bản tạm, hãy thoát ứng dụng để tự xóa..."
echo "Lưu ý: Giữ cửa sổ Terminal này mở trong lúc sử dụng."
open -n -W -a "$APP"
echo "Đã đóng ứng dụng. Đang xóa bản app tải tạm; dữ liệu người dùng vẫn giữ nguyên."
