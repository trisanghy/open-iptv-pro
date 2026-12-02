# Bản đồ nhánh Open IPTV Pro

- `main`: tài liệu tổng hợp và phát hành Stable.
- `build-sources/electron-desktop`: Electron.
- `experiment/rust-tauri-v2`: Rust/Tauri.
- `web/online`: trình phát trình duyệt.
- `experiment/mobile-capacitor-4211`: Mobile.
- `tizen-wgt-installer`: Samsung TV native WGT; không thay nhánh module TizenBrew khác.
- `iptv-studio`: IPTV Studio GUI và Lite.

Tizen và Studio không còn phát triển trong repository riêng. Tizen source và lịch sử nhánh hiện có được giữ nguyên. Studio nhập 64 tệp khớp SHA và mode; lịch sử commit gốc lưu ở repo cũ. [Studio migration](https://github.com/trisanghy/open-iptv-pro/blob/iptv-studio/MIGRATION.md).

Không xóa repo cũ bằng công cụ không hỗ trợ. Giữ các trang chỉ dẫn cũ để người dùng tìm đúng nguồn. Stable Desktop vẫn lấy từ [Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest). WGT chưa ký không được phát hành Stable; Studio cần runtime đóng gói trước khi phát hành cho người dùng cuối.
