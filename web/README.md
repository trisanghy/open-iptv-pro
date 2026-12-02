# Open IPTV Pro — Web Online

**Các lệnh này dành riêng cho bản Desktop Windows/macOS.** Web không cần cài; Mobile sử dụng [hướng dẫn riêng](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/MOBILE_ANDROID_IOS.md).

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


**Phiên bản Web đang được triển khai:** https://trisanghy.github.io/open-iptv-pro/

Nguồn web trong thư mục này đồng bộ từ nhánh `web/online` tại commit `713509deab7bb4a7851f4db416949f67c7fb9f9f`. Website hỗ trợ nhập M3U, tìm kênh, yêu thích, EPG, hiển thị video, điều khiển trình phát và đồng bộ Supabase tùy cấu hình. Hạn chế CORS, codec, autoplay, fullscreen và PiP phụ thuộc trình duyệt; Web không có FFmpeg native, Whisper/TTS offline và tua lại native như Desktop.

Trước khi nhập file/link M3U hoặc sử dụng Smart Discovery, người dùng phải chủ động xác nhận quyền sử dụng nội dung theo hộp thoại trong ứng dụng. Nguồn công khai hoặc phát được không có nghĩa đã có giấy phép bản quyền. Trong phạm vi pháp luật cho phép, người dùng chịu trách nhiệm với dữ liệu và nội dung mình tự thêm/xem; điều này không thay thế trách nhiệm pháp luật bắt buộc của tác giả.

**Nhánh mã nguồn độc lập:** https://github.com/trisanghy/open-iptv-pro/tree/web/online

**Hướng dẫn web:** https://trisanghy.github.io/open-iptv-pro/huong-dan.html
