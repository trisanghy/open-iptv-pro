#!/bin/bash
# Capture a real window from the exact built native app on a disposable macOS CI runner.
# Never generate mock screenshots or capture an unrelated desktop.
set -uo pipefail
OUT="${1:?output directory}"
APP="${2:?application bundle}"
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"
PID=""
write_status(){
  printf '%s\n' "$1" > "$OUT/status.txt"
  printf '%s\n' "${GITHUB_SHA:-unknown}" > "$OUT/source-sha.txt"
  /bin/date -u +%Y-%m-%dT%H:%M:%SZ > "$OUT/captured-at.txt"
}
cleanup(){ if [[ -n "$PID" ]]; then kill "$PID" 2>/dev/null || true; fi; }
trap cleanup EXIT
write_status 'Chưa chụp được cửa sổ ứng dụng macOS thật.'
if [[ "$(uname -s)" != Darwin || ! -x "$APP/Contents/MacOS/OpenIPTVSwift" ]]; then exit 1; fi
WORK="$(mktemp -d)"
trap 'cleanup; rm -rf -- "$WORK"' EXIT
cat > "$WORK/Window.swift" <<'SWIFT'
import AppKit
import CoreGraphics
let pid = pid_t(CommandLine.arguments[1])!
if let app = NSRunningApplication(processIdentifier: pid) { _ = app.activate(options: [.activateAllWindows]) }
let windows = CGWindowListCopyWindowInfo([.optionOnScreenOnly,.excludeDesktopElements], kCGNullWindowID) as? [[String:Any]] ?? []
for w in windows {
    guard (w[kCGWindowOwnerPID as String] as? NSNumber)?.int32Value == pid,
          (w[kCGWindowLayer as String] as? NSNumber)?.intValue == 0,
          let bounds=w[kCGWindowBounds as String] as? [String:Any],
          (bounds["Width"] as? NSNumber)?.doubleValue ?? 0 >= 700,
          (bounds["Height"] as? NSNumber)?.doubleValue ?? 0 >= 450,
          let id=w[kCGWindowNumber as String] as? NSNumber else { continue }
    print(id); exit(0)
}
exit(1)
SWIFT
# Do not use user accounts, sources or credentials; CI runs in a fresh disposable account.
/usr/bin/xcrun swiftc "$WORK/Window.swift" -o "$WORK/window" || { write_status 'Không biên dịch được công cụ tìm cửa sổ.'; exit 1; }
"$APP/Contents/MacOS/OpenIPTVSwift" >"$OUT/app-launch.log" 2>&1 &
PID=$!
ID=""
for i in $(seq 1 15); do
  kill -0 "$PID" 2>/dev/null || break
  ID="$("$WORK/window" "$PID" 2>/dev/null)" && [[ "$ID" =~ ^[0-9]+$ ]] && break
  ID=""
  sleep 2
done
if [[ -z "$ID" ]]; then write_status 'Runner không có cửa sổ ứng dụng hiển thị hoặc app không mở được; chưa xác minh GUI.'; exit 1; fi
sleep 2
if ! /usr/sbin/screencapture -x -l "$ID" "$OUT/home-real.png"; then
  rm -f "$OUT/home-real.png"; write_status 'macOS runner không cho chụp cửa sổ (GUI/TCC).'; exit 1
fi
if ! /usr/bin/sips -g pixelWidth -g pixelHeight "$OUT/home-real.png" > "$OUT/dimensions.txt" 2>&1 || [[ ! -s "$OUT/home-real.png" ]]; then
  rm -f "$OUT/home-real.png"; write_status 'Ảnh cửa sổ không hợp lệ.'; exit 1
fi
# Decode and reject blank/near-uniform output (typical when capture permission is absent).
cat > "$WORK/Verify.swift" <<'SWIFT'
import AppKit
guard let image=NSBitmapImageRep(contentsOfFile:CommandLine.arguments[1]), image.pixelsWide>=700, image.pixelsHigh>=450 else { exit(1) }
var lo=1.0, hi=0.0
for y in stride(from:0,to:image.pixelsHigh,by:13) {
    for x in stride(from:0,to:image.pixelsWide,by:13) {
        guard let c=image.colorAt(x:x,y:y)?.usingColorSpace(.deviceRGB) else {continue}
        let v=Double((c.redComponent+c.greenComponent+c.blueComponent)/3)
        lo=min(lo,v); hi=max(hi,v)
    }
}
exit(hi-lo>0.12 ? 0 : 1)
SWIFT
if ! /usr/bin/xcrun swift "$WORK/Verify.swift" "$OUT/home-real.png"; then
  rm -f "$OUT/home-real.png"; write_status 'Ảnh trống/không đủ nội dung; chưa xác minh GUI.'; exit 1
fi
write_status 'Đã chụp cửa sổ chính từ binary macOS CI đúng revision; chưa kiểm chứng các màn hình chức năng khác.'
