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
  { uname -a; /usr/bin/sw_vers; printf "Runner: %s\\n" "${RUNNER_NAME:-local}"; /usr/sbin/system_profiler SPDisplaysDataType; } > "$OUT/runner.txt" 2>&1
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
CI=true SWIFT_CI_RENDERER_READY="$OUT/renderer-ready.txt" SWIFT_CI_WINDOW_PNG="$OUT/window-content.png" "$APP/Contents/MacOS/OpenIPTVSwift" >"$OUT/app-launch.log" 2>&1 &
PID=$!
ID=""
for i in $(seq 1 20); do
  kill -0 "$PID" 2>/dev/null || break
  ID="$("$WORK/window" "$PID" 2>/dev/null)" && [[ "$ID" =~ ^[0-9]+$ ]] && break
  ID=""
  sleep 2
done
if [[ -d "$APP/Contents/Resources/rust-renderer" ]]; then
  for i in $(seq 1 45); do
    [[ -s "$OUT/renderer-ready.txt" ]] && break
    kill -0 "$PID" 2>/dev/null || break
    sleep 1
  done
  if [[ ! -s "$OUT/renderer-ready.txt" ]]; then write_status 'Renderer Rust chưa phát sự kiện ready; không công nhận ảnh hybrid.'; exit 1; fi
fi
# Try WindowServer capture first; if absent or blank, use actual rendered
# NSWindow content saved by the running binary, never a synthetic UI.
sleep 2
if [[ -n "$ID" ]]; then
  /usr/sbin/screencapture -x -l "$ID" "$OUT/home-real.png" || rm -f "$OUT/home-real.png"
fi
# Decode and reject blank/near-uniform output (typical when capture permission is absent).
cat > "$WORK/Verify.swift" <<'SWIFT'
import AppKit
import Foundation
guard CommandLine.arguments.count > 1,
      let data = try? Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])),
      let image = NSBitmapImageRep(data: data),
      image.pixelsWide >= 700, image.pixelsHigh >= 450 else { exit(1) }
var lo=1.0, hi=0.0
for y in stride(from:0,to:image.pixelsHigh,by:13) {
    for x in stride(from:0,to:image.pixelsWide,by:13) {
        guard let c=image.colorAt(x:x,y:y)?.usingColorSpace(NSColorSpace.deviceRGB) else {continue}
        let v=Double((c.redComponent+c.greenComponent+c.blueComponent)/3)
        lo=min(lo,v); hi=max(hi,v)
    }
}
exit(hi-lo>0.12 ? 0 : 1)
SWIFT
/usr/bin/xcrun swiftc "$WORK/Verify.swift" -o "$WORK/verify" >"$OUT/verifier-build.log" 2>&1 || { write_status "Công cụ kiểm tra PNG không biên dịch được; giữ nguyên ảnh gốc để kiểm tra thủ công."; exit 1; }
METHOD="WindowServer"
if ! "$WORK/verify" "$OUT/home-real.png"; then
  rm -f "$OUT/home-real.png"
  for i in $(seq 1 12); do
    [[ -s "$OUT/window-content.png" ]] && break
    sleep 1
  done
  if ! "$WORK/verify" "$OUT/window-content.png"; then
    write_status 'Không có ảnh cửa sổ thật hợp lệ (WindowServer và nội dung NSWindow đều thất bại).'; exit 1
  fi
  cp "$OUT/window-content.png" "$OUT/home-real.png"
  METHOD="NSWindow content view"
fi
if [[ -f "$OUT/settings-real.png" ]] && ! "$WORK/verify" "$OUT/settings-real.png"; then rm -f "$OUT/settings-real.png"; fi
/usr/bin/sips -g pixelWidth -g pixelHeight "$OUT/home-real.png" > "$OUT/dimensions.txt" 2>&1 || exit 1
printf '%s\n' "$METHOD" > "$OUT/method.txt"
write_status "Đã chụp giao diện thật đúng revision bằng $METHOD; chưa kiểm chứng từng chức năng."
