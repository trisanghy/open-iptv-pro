# Open IPTV Pro Web Online — 06/12/2026

## Borderless (từ bản demo V10)

Bản cập nhật giao diện Web Online, độc lập với số phiên bản và phát hành Desktop Stable. Không cần thêm tham số demo để bật giao diện mới.

- **Giao diện Borderless:** Nền gradient tối hơn, các khối sidebar, danh sách kênh, điều khiển, EPG và công cụ vẫn có sắc độ riêng; bỏ viền cứng, không blur ở điểm giao.
- **Bố cục desktop gọn hơn:** Khoảng hở giữa các khối chính và trình phát/điều khiển đặt ở 6 px; bo góc khối chính 10 px. Giữ nút mở lại danh sách kênh khi thu gọn.
- **Lưới kênh:** Mỗi ô kênh có nền nhẹ, không viền; kênh đang phát nổi bật hơn, logo và tỷ lệ video giữ nguyên.
- **Yêu thích:** Kênh đã đánh dấu hiện sao vàng và được đưa lên đầu tab Chọn kênh trước khi chia trang. Giữ thứ tự tương đối trong mỗi nhóm; không ghi đè thứ tự M3U, lịch sử xem hay xếp hạng gợi ý.
- **Thao tác sao:** Kênh chưa đánh dấu chỉ hiện sao khi rê chuột hoặc focus bàn phím; thiết bị cảm ứng vẫn hiện sao để thao tác.
- **Màu sắc và dữ liệu:** Tiếp tục dùng bảng màu, màu nhấn và bố cục theme đã chọn; không thay đổi playlist, EPG, tài khoản, PiP, Cast/AirPlay hoặc engine phát.

## Sử dụng

- [Mở Web Online](https://trisanghy.github.io/open-iptv-pro/).
- [So sánh giao diện trước đây](https://trisanghy.github.io/open-iptv-pro/?borderless=0) (chỉ cho lần truy cập này, không lưu cài đặt).
- URL demo cũ `?demoboderless` vẫn tương thích.
- Nếu trình duyệt còn giữ tài nguyên cũ, tải lại trang. Không cần xóa dữ liệu ứng dụng.
- [Thông báo trên Web](https://trisanghy.github.io/open-iptv-pro/cap-nhat-web.html) · [Hướng dẫn](https://trisanghy.github.io/open-iptv-pro/huong-dan.html) · [CI Web](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aweb%2Fonline).

## Phạm vi

Chỉ áp dụng cho Web Online. Không tạo GitHub Release, không nâng version Desktop, không thay bộ cài hay tag Stable. Trạng thái triển khai và kiểm thử theo GitHub Actions, không suy diễn từ commit.
