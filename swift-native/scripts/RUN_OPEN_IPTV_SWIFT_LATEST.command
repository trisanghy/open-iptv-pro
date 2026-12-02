#!/bin/bash
# Open IPTV Pro Swift Lab: download latest archived successful CI DMG, run once,
# remove ONLY the temporary app and DMG when the app exits.
# Does not require Xcode, Homebrew, gh, or local builds.
set -Eeuo pipefail
LOG="$HOME/Library/Logs/OpenIPTVSwift-preview.log"
/bin/mkdir -p "$(/usr/bin/dirname "$LOG")"
exec > >(/usr/bin/tee "$LOG") 2>&1

REPO='trisanghy/open-iptv-pro'
BRANCH='experiment/swift-native-macos'
DMG='OpenIPTVPro-SwiftLab-mac-arm64.dmg'
SUM='SHA256SUMS-SWIFT.txt'
BASE=""

fail() { printf '\nLỖI: %s\n' "$*" >&2; exit 1; }
[[ "$(uname -s)" == Darwin && "$(uname -m)" == arm64 ]] || fail 'Cần Mac Apple Silicon (M1/M2/M3/M4...).'

TMP="$(mktemp -d "${TMPDIR:-/tmp}/openiptv-swift-once.XXXXXXXX")"
[[ -n "$TMP" && -d "$TMP" ]] || fail 'Không tạo được thư mục tạm.'
MOUNTED=0
cleanup() {
  rc=$?
  trap - EXIT
  if [[ "$MOUNTED" == 1 ]]; then
    /usr/bin/hdiutil detach "$TMP/mount" -quiet >/dev/null 2>&1 || { printf 'Không tháo được DMG: %s\n' "$TMP/mount"; exit 1; }
  fi
  if [[ "$TMP" == *'/openiptv-swift-once.'* && -d "$TMP" && ! -L "$TMP" ]]; then
    /bin/rm -rf -- "$TMP"
  fi
  if [[ "$rc" != 0 ]]; then printf '\nNhật ký lỗi: %s\n' "$LOG"; /usr/bin/open -a TextEdit "$LOG" || true; fi
  exit "$rc"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

if /usr/bin/pgrep -x OpenIPTVSwift >/dev/null; then fail 'Hãy thoát Swift Lab đang chạy rồi mở lại.'; fi

# Pin catalog, checksum and DMG to the same immutable branch snapshot.
/usr/bin/curl -fsSL --connect-timeout 10 --max-time 30 "https://api.github.com/repos/$REPO/git/ref/heads/$BRANCH" -o "$TMP/ref.json" || fail 'Không đọc được HEAD GitHub.'
TIP=$(/usr/bin/osascript -l JavaScript - "$TMP/ref.json" <<'JXA'
ObjC.import('Foundation');
function run(a){return JSON.parse(ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(a[0],$.NSUTF8StringEncoding,null))).object.sha;}
JXA
) || fail 'Không đọc được SHA nhánh.'
[[ "$TIP" =~ ^[a-f0-9]{40}$ ]] || fail 'SHA nhánh không hợp lệ.'
ROOT="https://raw.githubusercontent.com/$REPO/$TIP/docs/swift-changelog"
/usr/bin/curl -fsSL --retry 3 "$ROOT/catalog.json" -o "$TMP/catalog.json" || fail 'Không tải được danh mục build.'
SELECTION=$(/usr/bin/osascript -l JavaScript - "$TMP/catalog.json" <<'JXA'
ObjC.import('Foundation');
function run(a){
 const rows=JSON.parse(ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(a[0],$.NSUTF8StringEncoding,null)));
 const builds=rows.filter(x=>x.kind==='build' && /^Build success/.test(x.status||'') && /^[a-f0-9]{64}$/.test(x.dmgSha256||'') && /\/artifacts\/[0-9]+-[0-9]+\/OpenIPTVPro-SwiftLab-mac-arm64\.dmg$/.test(x.dmg||'') && x.complete===true && x.qa && x.checksum).map(x=>({run:x.dmg.match(/\/artifacts\/([0-9]+-[0-9]+)\//)[1],hash:x.dmgSha256}));
 builds.sort((a,b)=>{const x=a.run.split('-').map(Number),y=b.run.split('-').map(Number);return y[0]-x[0]||y[1]-x[1]});
 return builds.length?builds[0].run+' '+builds[0].hash:'';
}
JXA
) || fail 'Không đọc được danh mục CI.'
read -r RUN CATALOG_HASH <<< "$SELECTION"
[[ "$RUN" =~ ^[0-9]+-[0-9]+$ && "$CATALOG_HASH" =~ ^[a-f0-9]{64}$ ]] || fail 'Không có build CI thành công đã lưu đủ DMG và checksum.'
BASE="$ROOT/artifacts/$RUN"
printf 'Đang tải build CI %s (không cần Release)...\n' "$RUN"
# Cache-bust to avoid reusing an old DMG with a newly updated checksum.
STAMP="$(date +%s)"
/usr/bin/curl -fLsS --retry 3 --connect-timeout 15 --max-time 300 \
  "$BASE/$SUM?check=$STAMP" -o "$TMP/$SUM" || fail 'Chưa tải được checksum bản Swift mới nhất.'
/usr/bin/curl -fLsS --retry 3 --connect-timeout 15 --max-time 1200 \
  "$BASE/$DMG?build=$STAMP" -o "$TMP/$DMG" || fail 'Chưa tải được DMG bản Swift mới nhất.'

EXPECTED="$(/usr/bin/awk -v f="$DMG" '$2==f {print $1; exit}' "$TMP/$SUM")"
[[ "$EXPECTED" =~ ^[0-9a-fA-F]{64}$ ]] || fail 'Bản phát hành không có SHA-256 hợp lệ.'
[[ "$EXPECTED" == "$CATALOG_HASH" ]] || fail 'Checksum không khớp catalog CI.'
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
/usr/bin/codesign --verify --deep --strict "$APP" || fail 'Chữ ký ứng dụng không hợp lệ.'
VERSION="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$APP/Contents/Info.plist")"
BUILD="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleVersion' "$APP/Contents/Info.plist")"
printf '\nSwift Lab v%s · build %s\n' "$VERSION" "$BUILD"

printf '\nĐã xác minh SHA-256. Đang mở ứng dụng từ thư mục tạm...\n'
printf 'Hãy thoát hoàn toàn ứng dụng để tự xóa .app và .dmg tạm.\n'
/usr/bin/open -n -W -a "$APP" || fail 'macOS không mở được ứng dụng.'
printf '\nĐã thoát app. Thư mục tạm sẽ được dọn sạch; playlist/cài đặt cá nhân không bị xóa.\n'
