# Open IPTV Pro — Two primary desktop editions

Rust/Tauri Desktop và Electron Desktop là hai phiên bản chính ngang hàng cho Windows/macOS, với kênh phát hành độc lập.

## Rust/Tauri Desktop

Rust + Tauri 2, backend native, WebView hệ thống (WKWebView / WebView2). Không cần đóng gói Chromium riêng; hướng tới bộ cài nhỏ và overhead thấp. Không có số benchmark đối chứng. M3U, EPG, quản lý kênh, FFmpeg, DVR/timeshift, AI caption/translate/TTS và đồng bộ theo khả năng từng build; Cast, codec, DRM cần kiểm thử riêng.

- Kênh hiện tại: Preview. [Mã nguồn](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [GitHub Actions / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2). Chọn run thành công và đúng kiến trúc; artifact có thể hết hạn.
- Chọn DMG hoặc Windows setup/portable đúng kiến trúc nếu artifact đã xác minh. Kiểm tra SHA-256 và chữ ký; không tắt Gatekeeper toàn hệ thống. Không dùng bộ cài Electron cho Rust.
- Build: clone nhánh Rust, đọc README và package.json; cần Node, Rust stable, Tauri 2 và toolchain hệ điều hành. [Script build Mac](https://github.com/trisanghy/open-iptv-pro/blob/experiment/rust-tauri-v2/scripts/BUILD_RUSTLAB_MAC_ONE_ZIP_FAST.sh).

## Electron Desktop

Chromium tích hợp và Node/Electron IPC; môi trường render nhất quán và hệ sinh thái media phong phú. Chi phí tài nguyên có thể cao hơn tùy tác vụ. Stable v4.23.76: [Windows/macOS installers, SHA256](https://github.com/trisanghy/open-iptv-pro/releases/tag/v4.23.76) · [mã nguồn](https://github.com/trisanghy/open-iptv-pro/tree/build-sources/electron-desktop). [Build](BUILD.md) · [README](../README.md).

| Tiêu chí | Rust/Tauri | Electron |
|---|---|---|
| Vai trò | Desktop chính | Desktop chính |
| Runtime | Rust + system WebView | Electron + Chromium |
| Ưu tiên | Gọn nhẹ, native | Tương thích, render nhất quán |
| Kênh hiện tại | Preview | Stable |

Sao lưu trước khi chuyển edition; dữ liệu tách biệt, không ghi đè. Stable chỉ công bố sau build/kiểm thử theo [chính sách](../AGENTS.md). Giữ nguyên tag, snapshot và ghi chú lịch sử. Web, Mobile, Swift và Positron có tiến trình riêng. Chỉ sử dụng nguồn IPTV hợp pháp.
