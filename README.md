# Open IPTV Pro — Web Online

**Web Online (cập nhật liên tục) · IPTV mã nguồn mở**

Phiên bản trình duyệt, không cần cài Desktop; không dùng số phiên bản Electron cũ làm version Web.

[README dự án](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Tải Stable](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Web Online](https://trisanghy.github.io/open-iptv-pro/) · [So sánh Desktop](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## Phiên bản và phát hành

Mã nguồn trên nhánh này không đồng nghĩa bộ cài đã được phát hành Stable. Đợt desktop chung v4.23.77 gồm Electron 4.23.77 và Rust/Tauri 23.8.154; chỉ tải asset đã công bố tại [Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest), xác minh SHA-256 và đúng edition/kiến trúc. [CI của nhánh](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aweb%2Fonline).

## Chức năng hiện tại

- M3U, HLS/DASH theo trình duyệt, danh sách kênh, tìm kiếm không dấu/sửa lỗi gõ, gợi ý, yêu thích, vừa xem, thư mục, sắp xếp.
- EPG/XMLTV, chi tiết chương trình và thanh tiến trình, link dự phòng và điều khiển video.
- Giao diện desktop/mobile, điều hướng bàn phím, chuyển tab, ưu tiên phát kênh khi mở, tải logo nền và nguồn thay thế.
- Supabase login và đồng bộ trong phạm vi được hỗ trợ; PiP, nghe nền, Cast/AirPlay theo trình duyệt.
- Ghép TV với mã 6 số, điều khiển từ thiết bị hỗ trợ; [trình nhận TV](https://trisanghy.github.io/open-iptv-pro/tv.html).

## Bắt đầu

Mở ứng dụng hoặc [Web](https://trisanghy.github.io/open-iptv-pro/), xác nhận quyền sử dụng, nhập nguồn M3U hợp pháp, chọn kênh. Thêm XMLTV, chỉnh giao diện và ngôn ngữ; sao lưu cấu hình trước khi chuyển nền tảng. Khả năng codec, Cast, đồng bộ, AI và chạy nền khác nhau tùy môi trường.

## Phát triển và kiểm thử

Mã web tại gốc nhánh (`index.html`, `app.js`, `tv.html` và các module `web-*.js`). Phục vụ qua HTTP(S) local để phát triển; dùng GitHub Actions của nhánh để kiểm thử và deploy. Không dùng package Electron lịch sử trong nhánh để xác định phiên bản Web. [Startup diagnostics](https://trisanghy.github.io/open-iptv-pro/?startupdiag=1). Web không có FFmpeg/ASR native; CORS, DRM, mixed content, PiP và autoplay phụ thuộc trình duyệt.

[Nhật ký thay đổi](CHANGELOG.md) · [Báo lỗi](https://github.com/trisanghy/open-iptv-pro/issues) · [Ảnh Web tham khảo (19/11/2026)](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery). Không dùng ảnh lịch sử làm bằng chứng build hiện tại.

## Bản quyền và bảo mật

Ứng dụng không cung cấp kênh, thuê bao hoặc quyền phát lại. Chỉ sử dụng nguồn hợp pháp; không công khai playlist chứa thông tin riêng, token, backup hay bản ghi. Xác minh bộ cài trước khi mở; không tắt bảo mật toàn hệ thống. Model AI và thư viện bên thứ ba có giấy phép riêng.

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Thông báo bản quyền](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md).
