# Nên chọn Rust/Tauri hay Electron?

## Cài hoặc cập nhật bằng một lệnh

Trước khi cập nhật, hãy thoát ứng dụng. Bạn không cần cài thêm Homebrew, Node.js, Git, Python hay công cụ nào khác. Lệnh bên dưới sẽ tải bản Stable mới nhất, kiểm tra SHA-256, cài đặt, tạo lối tắt trên Desktop và mở ứng dụng. Trên Windows, bạn có thể cần xác nhận trình cài đặt hoặc hộp thoại UAC. Trên macOS, hãy xác nhận các quyền cần thiết trong Privacy & Security. Lệnh cài Rust/Tauri chỉ hoạt động khi bộ cài Stable tương ứng đã được phát hành; quá trình cài trên macOS sẽ dừng nếu chữ ký không hợp lệ.

**Electron · macOS Terminal**

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; /bin/bash "$p" electron'
```

**Electron · Windows CMD / PowerShell**

```bat
powershell.exe -NoProfile -Command "& ([scriptblock]::Create((Invoke-WebRequest -UseBasicParsing 'https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-windows-stable.ps1').Content)) -Edition electron"
```

**Rust/Tauri · macOS Terminal**

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; /bin/bash "$p" rust'
```

**Rust/Tauri · Windows CMD / PowerShell**

```bat
powershell.exe -NoProfile -Command "& ([scriptblock]::Create((Invoke-WebRequest -UseBasicParsing 'https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-windows-stable.ps1').Content)) -Edition rust"
```

[Stable Releases](https://github.com/trisanghy/open-iptv-pro/releases/latest)


Open IPTV Pro có hai phiên bản chính dành cho Windows và macOS: Rust/Tauri và Electron. Bạn không cần cài cả hai; hãy chọn phiên bản phù hợp với máy tính và nhu cầu sử dụng của mình.

| Tiêu chí | Rust/Tauri Desktop | Electron Desktop |
|---|---|---|
| Mã nguồn hiện tại | 23.8.154 (4.23.17-tauri.23.8.154) | 4.23.77 |
| Runtime | Rust + Tauri 2 + WKWebView/WebView2 | Electron + Chromium/Node |
| Ưu điểm | Hướng tới bộ cài nhẹ, sử dụng WebView hệ thống và phần xử lý native | Môi trường Chromium nhất quán, hệ sinh thái Electron |
| Windows | Setup EXE, Portable ZIP | Setup EXE, Portable EXE |
| macOS | Universal DMG (ARM64 + Intel) | DMG ARM64 hoặc x64 |
| Mã nguồn | [Rust](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) | [Electron](https://github.com/trisanghy/open-iptv-pro/tree/build-sources/electron-desktop) |

[**Stable hiện hành và SHA256SUMS**](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [CI phát hành chung](https://github.com/trisanghy/open-iptv-pro/actions/workflows/publish-dual-desktop-v42377.yml) · [Manifest](DUAL_STABLE_V4_23_77.md).

Khi tải ứng dụng, hãy chọn bộ cài thực sự có trên trang Release Stable. Các phiên bản mã nguồn trong bảng không đồng nghĩa với phiên bản đã phát hành. Hiện chưa có phép đo đối chiếu mức sử dụng tài nguyên giữa hai bản. Khả năng hỗ trợ codec, DRM, Cast, AI và hiệu năng thực tế còn phụ thuộc cấu hình máy.

## Rust/Tauri Desktop

FFmpeg compatibility playback, EPG, danh sách kênh thống nhất, DVR/timeshift, ASR Whisper/PhoWhisper/Qwen3-ASR, Silero VAD, dịch/TTS theo model, giữ màn hình khi phát. WatchFlow là tính năng riêng đang phát triển. [README Rust](https://github.com/trisanghy/open-iptv-pro/blob/experiment/rust-tauri-v2/README.md) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2).

Build: Node 22+, Rust stable, Tauri 2 và toolchain hệ điều hành; clone đúng nhánh, `npm install`, `npm test`, `npm run test:quick`, `npm run build`.

## Electron Desktop

FFmpeg bundled, HLS/DASH theo môi trường, DVR/timeshift, kênh gợi ý, EPG, adaptive speech segmentation, Qwen3-ASR/Whisper/PhoWhisper, TTS FIFO, giữ màn hình khi phát. [README Electron](https://github.com/trisanghy/open-iptv-pro/blob/build-sources/electron-desktop/README.md) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Abuild-sources%2Felectron-desktop).

Build: Node 22+, npm; clone đúng nhánh, `npm install`, `npm test`, `npm run dist:mac:arm64` / `npm run dist:mac:x64` / `npm run dist:win`.

## Cài đặt an toàn

Hãy chọn bộ cài phù hợp với kiến trúc máy tính và kiểm tra SHA256SUMS cùng chữ ký trước khi mở. Không bỏ qua cảnh báo mã độc hoặc tắt Gatekeeper trên toàn hệ thống. Sao lưu dữ liệu trước khi cập nhật hoặc chuyển phiên bản; hai bản Desktop không nên dùng chung thư mục dữ liệu. Chỉ thêm những nguồn IPTV mà bạn có quyền sử dụng. [README chính](../README.md).
