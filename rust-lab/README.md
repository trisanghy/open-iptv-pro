# Rust/Tauri Desktop — tài liệu hiện hành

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


Rust/Tauri Desktop **23.8.154** (package 4.23.17-tauri.23.8.154) là một trong hai edition chính ngang hàng của Open IPTV Pro. Thư mục này là điểm điều hướng, không phải bản snapshot mới nhất của mã nguồn Rust.

- [README và mã nguồn Rust hiện hành](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)
- [Bộ cài Stable đã công bố](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Build / CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2)
- [So sánh Desktop](../docs/DESKTOP_EDITIONS.md)
- [Chức năng và hướng dẫn chung](../README.md)

Tải đúng edition, xác minh checksum, không gọi bản thử nghiệm là Stable.
