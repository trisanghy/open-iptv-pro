# Bản đồ nhánh Open IPTV Pro

- `main`: tài liệu tổng hợp và phát hành Stable.
- `build-sources/electron-desktop`: Electron.
- `experiment/rust-tauri-v2`: Rust/Tauri.
- `web/online`: trình phát trình duyệt.
- `experiment/mobile-capacitor-4211`: Mobile.
- `tizen-wgt-installer`: Samsung TV native WGT; không thay nhánh module TizenBrew khác.
- `iptv-studio`: IPTV Studio GUI và Lite.

Tizen và Studio hiện được phát triển chung trong Open IPTV Pro. Mã nguồn Tizen và lịch sử các nhánh được giữ nguyên. Khi chuyển Studio, 64 tệp đã được đối chiếu SHA và quyền tệp; lịch sử commit ban đầu vẫn có thể tra cứu tại repository cũ. [Studio migration](https://github.com/trisanghy/open-iptv-pro/blob/iptv-studio/MIGRATION.md).

Các repository cũ được giữ lại cùng trang hướng dẫn chuyển sang dự án mới, giúp người dùng tìm đúng mã nguồn. Bạn có thể tải Desktop Stable từ [Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest). Bộ cài WGT chưa ký chưa được phát hành Stable. IPTV Studio cũng cần đóng gói môi trường chạy trước khi có bộ cài dành cho người dùng cuối.
