#!/bin/bash
# Fetch newest GitHub Rust Lab Apple Silicon DMG, extract .app to an isolated
# temporary directory, run it once, and delete only that temporary copy on exit.
# Never touches /Applications, playlists, user settings or installed AI models.
set -Eeuo pipefail
REPO="trisanghy/open-iptv-pro"
DMG="OpenIPTVPro-RustLab-mac-arm64.dmg"
SUMS="SHA256SUMS-MAC.txt"
if [[ "$(uname -s)" != "Darwin" || "$(uname -m)" != "arm64" ]]; then
  echo "Yêu cầu Mac Apple Silicon (M1 trở lên)." >&2; exit 1
fi
TMP="$(mktemp -d "${TMPDIR:-/tmp}/openiptv-rustlab-once.XXXXXX")"
ATTACHED=0
cleanup() {
  if [[ "$ATTACHED" == 1 ]]; then hdiutil detach "$TMP/mount" -quiet >/dev/null 2>&1 || true; fi
  if [[ "$TMP" == *"/openiptv-rustlab-once."* && -d "$TMP" && ! -L "$TMP" ]]; then rm -rf -- "$TMP"; fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
echo "Đang tìm bản Rust Lab DMG Apple Silicon mới nhất trên GitHub..."
# Pin every download to one immutable branch commit, without a GitHub API token.
REV="$(git ls-remote "https://github.com/$REPO.git" refs/heads/updates/iptv-rustlab-mac | awk 'NR==1{print $1}')"
[[ "$REV" =~ ^[a-f0-9]{40}$ ]] || { echo "Chưa có DMG đã xác minh trên nhánh cập nhật." >&2; exit 1; }
BASE="https://raw.githubusercontent.com/$REPO/$REV/macos"
curl -fLsS --retry 3 "$BASE/latest.json" -o "$TMP/latest.json"
INFO="$(/usr/bin/osascript -l JavaScript -e '
function run(argv) {
  ObjC.import("Foundation");
  var raw=$.NSString.stringWithContentsOfFileEncodingError($(argv[0]),4,null);
  if(!raw)throw new Error("Cannot read catalog");
  var p=JSON.parse(ObjC.unwrap(raw));
  if(p.schema!==1 || !/^[a-f0-9]{64}$/.test(p.sha256) ||
     !/^[a-f0-9]{40}$/.test(p.source_sha) ||
     !Number.isSafeInteger(p.size) || p.size<1000000 ||
     !Array.isArray(p.parts) || p.parts.length<1 || p.parts.length>64 ||
     p.parts.some(function(x){return !/^part-[a-z]{3}$/.test(x);}) ||
     new Set(p.parts).size!==p.parts.length ||
     p.parts.join(",")!==p.parts.slice().sort().join(","))throw new Error("Invalid catalog");
  return [p.sha256,p.size,p.parts.join(" ")].join("|");
}
' "$TMP/latest.json")"
IFS='|' read -r EXPECTED EXPECTED_SIZE PARTS <<< "$INFO"
[[ "$EXPECTED" =~ ^[a-f0-9]{64}$ && "$EXPECTED_SIZE" =~ ^[0-9]+$ ]] || exit 1
echo "Tải DMG đã xác minh ($REV)..."
for part in $PARTS; do
  [[ "$part" =~ ^part-[a-z]{3}$ ]] || exit 1
  curl -fLsS --retry 3 "$BASE/$part" -o "$TMP/$part"
  cat "$TMP/$part" >> "$TMP/$DMG"
  rm -f "$TMP/$part"
done
[[ "$(stat -f %z "$TMP/$DMG")" == "$EXPECTED_SIZE" ]] || { echo "DMG thiếu dữ liệu." >&2; exit 1; }
ACTUAL="$(shasum -a 256 "$TMP/$DMG" | awk '{print $1}')"
[[ "$ACTUAL" == "$EXPECTED" ]] || { echo "Tệp DMG sai SHA-256, từ chối chạy." >&2; exit 1; }
mkdir -p "$TMP/mount" "$TMP/app"
hdiutil attach -readonly -nobrowse -quiet -mountpoint "$TMP/mount" "$TMP/$DMG"
ATTACHED=1
SOURCE_APP="$(find "$TMP/mount" -maxdepth 1 -type d -name '*.app' -print -quit)"
[[ -n "$SOURCE_APP" && -f "$SOURCE_APP/Contents/Info.plist" ]] || {
  echo "DMG không chứa .app hợp lệ" >&2; exit 1;
}
APP="$TMP/app/$(basename "$SOURCE_APP")"
ditto "$SOURCE_APP" "$APP"
hdiutil detach "$TMP/mount" -quiet
ATTACHED=0
EXECUTABLE="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleExecutable' "$APP/Contents/Info.plist")"
[[ -n "$EXECUTABLE" && -x "$APP/Contents/MacOS/$EXECUTABLE" ]] || {
  echo "Ứng dụng thiếu tệp chạy" >&2; exit 1;
}
lipo -archs "$APP/Contents/MacOS/$EXECUTABLE" | grep -q 'arm64' || {
  echo "Ứng dụng không hỗ trợ Apple Silicon" >&2; exit 1;
}
echo "Đã kiểm SHA-256, mở ứng dụng từ thư mục tạm. Giữ Terminal mở."
echo "Thoát hoàn toàn ứng dụng để tự xóa .app và .dmg tạm."
open -n -W -a "$APP"
echo "Đã thoát app. Tự dọn tệp tạm, dữ liệu cá nhân giữ nguyên."
