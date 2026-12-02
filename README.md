# Open IPTV Pro — Rust/Tauri Desktop

## Cài hoặc cập nhật bằng một lệnh

Thoát ứng dụng trước khi cập nhật. Không cần Homebrew, Node.js, Git, Python hay công cụ phụ. Tự tải Stable mới nhất, xác minh SHA-256, cài vào máy, tạo shortcut Desktop và mở ứng dụng. Windows có thể cần xác nhận trình cài/UAC. macOS mở Privacy & Security; quyền riêng tư cần xác nhận thủ công. Rust chỉ cài được khi có asset Stable tương ứng. Chữ ký macOS không hợp lệ sẽ dừng cài.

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


**23.8.154 (4.23.17-tauri.23.8.154) · IPTV mã nguồn mở**

Rust + Tauri 2 + WebView hệ thống (WKWebView/WebView2). Phiên bản Desktop chính ngang hàng Electron; hướng tới bộ cài gọn và backend native. Không công bố benchmark chưa đo.

[README dự án](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Tải Stable](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Web Online](https://trisanghy.github.io/open-iptv-pro/) · [So sánh Desktop](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## Phiên bản và phát hành

Mã nguồn trên nhánh này không đồng nghĩa bộ cài đã được phát hành Stable. Đợt desktop chung v4.23.77 gồm Electron 4.23.77 và Rust/Tauri 23.8.154; chỉ tải asset đã công bố tại [Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest), xác minh SHA-256 và đúng edition/kiến trúc. [CI của nhánh](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2).

## Chức năng hiện tại

- Phát M3U/HLS/DASH, FFmpeg fallback H.264/AAC, link dự phòng, PiP, fullscreen, DVR, timeshift, multiview và snapshot tùy nguồn.
- Danh sách kênh thống nhất, tìm kiếm không dấu, yêu thích, vừa xem, gợi ý kênh, bộ lọc; EPG tiêu đề/mô tả/thanh tiến trình.
- Whisper/PhoWhisper, Qwen3-ASR qua ONNX, lựa chọn model và engine thực tế; Silero VAD, fallback thu âm; tái sử dụng worker.
- Dịch ngoại tuyến Argos/MLX tùy phần cứng, CC và TTS gốc/dịch, giọng/tốc độ/ducking, đọc câu tự nhiên; giữ màn hình trong phiên phát.
- WatchFlow: mô hình, gợi ý và khám phá theo build đang phát triển. Supabase, sao lưu, 17 ngôn ngữ, giao diện Light/Dark/AMOLED, Cast/AirPlay theo môi trường.

## Bắt đầu

Mở ứng dụng hoặc [Web](https://trisanghy.github.io/open-iptv-pro/), xác nhận quyền sử dụng, nhập nguồn M3U hợp pháp, chọn kênh. Thêm XMLTV, chỉnh giao diện và ngôn ngữ; sao lưu cấu hình trước khi chuyển nền tảng. Khả năng codec, Cast, đồng bộ, AI và chạy nền khác nhau tùy môi trường.

## Phát triển và kiểm thử

Node.js 22+, Rust stable, Tauri 2 và toolchain hệ điều hành. Tại thư mục nhánh này:

```bash
npm install
npm test
npm run test:quick
npm run check:rust
npm run dev
npm run build
```

Windows: MSVC/WebView2; macOS: Xcode Command Line Tools và target phù hợp. Bộ cài mục tiêu Universal DMG, Windows Setup EXE/Portable ZIP. [Script build Mac](scripts/BUILD_RUSTLAB_MAC_ONE_ZIP_FAST.sh) · [Release notes](RELEASE_NOTES_RUST_LAB_V23_8_154.md).

[Nhật ký thay đổi](CHANGELOG.md) · [Báo lỗi](https://github.com/trisanghy/open-iptv-pro/issues) · [Ảnh Web tham khảo (19/11/2026)](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery). Không dùng ảnh lịch sử làm bằng chứng build hiện tại.

## Bản quyền và bảo mật

Ứng dụng không cung cấp kênh, thuê bao hoặc quyền phát lại. Chỉ sử dụng nguồn hợp pháp; không công khai playlist chứa thông tin riêng, token, backup hay bản ghi. Xác minh bộ cài trước khi mở; không tắt bảo mật toàn hệ thống. Model AI và thư viện bên thứ ba có giấy phép riêng.

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Thông báo bản quyền](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md).
