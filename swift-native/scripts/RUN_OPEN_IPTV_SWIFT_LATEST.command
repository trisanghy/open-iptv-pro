#!/bin/bash
# Open IPTV Pro Swift Lab: download latest published branch DMG, run once,
# remove ONLY the temporary app and DMG when the app exits.
# Does not require Xcode, Homebrew, gh, or local builds.
set -Eeuo pipefail

REPO='trisanghy/open-iptv-pro'
BRANCH='experiment/swift-native-macos'
DMG='OpenIPTVPro-SwiftLab-mac-arm64.dmg'
SUM='SHA256SUMS-SWIFT.txt'
BASE="https://raw.githubusercontent.com/$REPO/$BRANCH/swift-native/releases"

fail() { printf '\nLỖI: %s\n' "$*" >&2; exit 1; }
[[ "$(uname -s)" == Darwin && "$(uname -m)" == arm64 ]] || fail 'Cần Mac Apple Silicon (M1/M2/M3/M4...).'

TMP="$(mktemp -d "${TMPDIR:-/tmp}/openiptv-swift-once.XXXXXXXX")"
[[ -n "$TMP" && -d "$TMP" ]] || fail 'Không tạo được thư mục tạm.'
MOUNTED=0
cleanup() {
  if [[ "$MOUNTED" == 1 ]]; then
    /usr/bin/hdiutil detach "$TMP/mount" -quiet >/dev/null 2>&1 || true
  fi
  if [[ "$TMP" == *'/openiptv-swift-once.'* && -d "$TMP" && ! -L "$TMP" ]]; then
    /bin/rm -rf -- "$TMP"
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

printf 'Đang tải bản Swift Lab mới nhất đã đóng gói trên nhánh GitHub...\n'
# Cache-bust to avoid reusing an old DMG with a newly updated checksum.
STAMP="$(date +%s)"
/usr/bin/curl -fLsS --retry 3 --connect-timeout 15 --max-time 300 \
  "$BASE/$SUM?check=$STAMP" -o "$TMP/$SUM" || fail 'Chưa tải được checksum bản Swift mới nhất.'
/usr/bin/curl -fLsS --retry 3 --connect-timeout 15 --max-time 1200 \
  "$BASE/$DMG?build=$STAMP" -o "$TMP/$DMG" || fail 'Chưa tải được DMG bản Swift mới nhất.'

EXPECTED="$(/usr/bin/awk -v f="$DMG" '$2==f {print $1; exit}' "$TMP/$SUM")"
[[ "$EXPECTED" =~ ^[0-9a-fA-F]{64}$ ]] || fail 'Bản phát hành không có SHA-256 hợp lệ.'
ACTUAL="$(/usr/bin/shasum -a 256 "$TMP/$DMG" | /usr/bin/awk '{print $1}')"
[[ "$ACTUAL" == "$EXPECTED" ]] || fail 'DMG sai SHA-256; từ chối chạy bản cũ hoặc chưa tải đủ.'

/bin/mkdir -p "$TMP/mount" "$TMP/run"
/usr/bin/hdiutil attach -readonly -nobrowse -quiet -mountpoint "$TMP/mount" "$TMP/$DMG" || fail 'Không mở được DMG.'
MOUNTED=1
APP_SRC="$(/usr/bin/find "$TMP/mount" -maxdepth 2 -type d -name '*.app' -print -quit)"
[[ -n "$APP_SRC" && -f "$APP_SRC/Contents/Info.plist" ]] || fail 'DMG không chứa ứng dụng .app hợp lệ.'
APP="$TMP/run/$(/usr/bin/basename "$APP_SRC")"
/usr/bin/ditto "$APP_SRC" "$APP" || fail 'Không thể sao chép ứng dụng vào thư mục tạm.'
/usr/bin/hdiutil detach "$TMP/mount" -quiet || fail 'Không thể tháo DMG.'
MOUNTED=0
EXEC="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleExecutable' "$APP/Contents/Info.plist")"
[[ -n "$EXEC" && -x "$APP/Contents/MacOS/$EXEC" ]] || fail 'Ứng dụng thiếu file thực thi.'
/usr/bin/lipo -archs "$APP/Contents/MacOS/$EXEC" | /usr/bin/grep -q arm64 || fail 'Ứng dụng không hỗ trợ Mac Apple Silicon.'

printf '\nĐã xác minh SHA-256. Đang mở ứng dụng từ thư mục tạm...\n'
printf 'Hãy thoát hoàn toàn ứng dụng để tự xóa .app và .dmg tạm.\n'
/usr/bin/open -n -W -a "$APP" || fail 'macOS không mở được ứng dụng.'
printf '\nĐã thoát app. Thư mục tạm sẽ được dọn sạch; playlist/cài đặt cá nhân không bị xóa.\n'
