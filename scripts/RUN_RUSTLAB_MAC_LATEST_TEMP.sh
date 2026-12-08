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
find_release() {
  /usr/bin/osascript -l JavaScript -e '
function run(argv) {
  ObjC.import("Foundation");
  var data=$.NSString.stringWithContentsOfFileEncodingError($(argv[0]),4,null);
  if (!data) throw new Error("Cannot read GitHub releases");
  var releases=JSON.parse(ObjC.unwrap(data));
  for(var i=0;i<releases.length;i++) {
    var r=releases[i];
    if(!/^rust-lab-mac-portable-[0-9]+-[0-9]+$/.test(r.tag_name || "") || r.draft) continue;
    var dmg=null, sums=null;
    for(var j=0;j<(r.assets || []).length;j++) {
      var a=r.assets[j];
      if(a.name==="OpenIPTVPro-RustLab-mac-arm64.dmg" && a.size>1000000) dmg=a;
      if(a.name==="SHA256SUMS-MAC.txt") sums=a;
    }
    if(dmg&&sums)return [r.tag_name,dmg.browser_download_url,sums.browser_download_url].join("|");
  }
  return "";
}
' "$1"
}
echo "Đang tìm bản Rust Lab DMG Apple Silicon mới nhất trên GitHub..."
INFO=""
for PAGE in 1 2 3; do
  curl -fsSL --retry 2 -H "Accept: application/vnd.github+json" \
    -H "User-Agent: OpenIPTV-RustLab-DMG-Run-Once" \
    "https://api.github.com/repos/$REPO/releases?per_page=100&page=$PAGE" \
    -o "$TMP/releases.json"
  INFO="$(find_release "$TMP/releases.json")"
  [[ -n "$INFO" ]] && break
done
if [[ -z "$INFO" ]]; then
  echo "Chưa có DMG Apple Silicon mới được build thành công. Không dùng bản cũ thay thế." >&2
  echo "Kiểm tra: https://github.com/$REPO/actions/workflows/rustlab-mac-arm64-portable.yml" >&2
  exit 1
fi
IFS='|' read -r TAG DMG_URL SUMS_URL <<< "$INFO"
[[ "$TAG" == rust-lab-mac-portable-* && "$DMG_URL" == "https://github.com/$REPO/releases/download/"* ]] || {
  echo "Release không hợp lệ" >&2; exit 1;
}
echo "Tải $TAG ..."
curl -fLsS --retry 3 "$DMG_URL" -o "$TMP/$DMG"
curl -fLsS --retry 3 "$SUMS_URL" -o "$TMP/$SUMS"
EXPECTED="$(awk -v file="$DMG" '$2==file {print $1}' "$TMP/$SUMS" | head -n 1)"
[[ "$EXPECTED" =~ ^[a-fA-F0-9]{64}$ ]] || { echo "SHA-256 không hợp lệ" >&2; exit 1; }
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
