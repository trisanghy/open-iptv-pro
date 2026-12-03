# Open IPTV Pro — Electron Desktop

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


**4.23.77 · IPTV mã nguồn mở**

Phiên bản Electron tích hợp Chromium và Node.js để mang đến giao diện và môi trường phát video nhất quán trên Windows và macOS. Đây là một trong hai phiên bản Desktop chính của Open IPTV Pro, bên cạnh Rust/Tauri.

[README dự án](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Tải Stable](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Web Online](https://trisanghy.github.io/open-iptv-pro/) · [So sánh Desktop](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## Phiên bản và phát hành

Mã nguồn trên nhánh này không đồng nghĩa bộ cài đã được phát hành Stable. Đợt desktop chung v4.23.77 gồm Electron 4.23.77 và Rust/Tauri 23.8.154; chỉ tải asset đã công bố tại [Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest), xác minh SHA-256 và đúng edition/kiến trúc. [CI của nhánh](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Abuild-sources%2Felectron-desktop).

## Chức năng hiện tại

- Trình phát HLS/DASH theo hỗ trợ codec, FFmpeg, link chính/dự phòng, PiP, fullscreen, DVR, timeshift, multiview, snapshot và kiểm tra luồng.
- Danh sách kênh thống nhất: tìm không dấu, gợi ý, yêu thích, vừa xem, nhóm/thư mục và sắp xếp; EPG có tiêu đề chi tiết và thanh tiến trình.
- Whisper/PhoWhisper và ONNX Qwen3-ASR: chuyển model, hiển thị model/engine đang chạy, tái sử dụng session; phân đoạn theo adaptive audio energy, fallback 10 giây.
- Live Caption/Translate/TTS: phụ đề gốc hoặc dịch riêng, giọng đọc đúng ngôn ngữ, FIFO 12 câu với giới hạn 60 giây, đọc trọn câu và prefetch WAV; giữ màn hình khi phát.
- 17 ngôn ngữ giao diện, Sáng/Tối/AMOLED, Supabase, sao lưu/khôi phục; Cast/AirPlay và ghép TV Web tùy thiết bị.

## Bắt đầu

Mở ứng dụng, xác nhận quyền sử dụng nguồn rồi nhập danh sách M3U mà bạn được phép truy cập. Chọn kênh muốn xem, thêm nguồn XMLTV nếu cần lịch phát sóng và tùy chỉnh giao diện, ngôn ngữ theo sở thích. Bạn nên sao lưu cấu hình trước khi chuyển sang nền tảng khác. Khả năng hỗ trợ codec, Cast, đồng bộ, AI và chạy nền tùy thuộc thiết bị và phiên bản. Nếu muốn dùng ngay mà không cài đặt, hãy mở [Web Online](https://trisanghy.github.io/open-iptv-pro/).

## Phát triển và kiểm thử

Node.js 22+, npm. Tại thư mục nhánh này:

```bash
npm install
npm test
npm start
# Build:
npm run dist:mac:arm64  # Apple Silicon
npm run dist:mac:x64    # Intel
npm run dist:win        # Windows x64 setup/portable
```

File build nằm trong `dist/`. macOS có DMG riêng từng kiến trúc; Windows có Setup và Portable EXE. [Release notes](RELEASE_NOTES_ELECTRON_V4_23_77.md).

[Nhật ký thay đổi](CHANGELOG.md) · [Báo lỗi](https://github.com/trisanghy/open-iptv-pro/issues) · [Ảnh Web tham khảo (19/11/2026)](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery). Không dùng ảnh lịch sử làm bằng chứng build hiện tại.

## Bản quyền và bảo mật

Ứng dụng không cung cấp kênh, thuê bao hoặc quyền phát lại. Chỉ sử dụng nguồn hợp pháp; không công khai playlist chứa thông tin riêng, token, backup hay bản ghi. Xác minh bộ cài trước khi mở; không tắt bảo mật toàn hệ thống. Model AI và thư viện bên thứ ba có giấy phép riêng.

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Thông báo bản quyền](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md).
