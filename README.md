# Open IPTV Pro — Web Online

**Bạn có thể dùng bản Web ngay trong trình duyệt, không cần cài đặt.** Các lệnh dưới đây chỉ dành cho phiên bản Desktop.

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


**Web Online (cập nhật liên tục) · IPTV mã nguồn mở**

Web Online là phiên bản chạy trực tiếp trong trình duyệt và được cập nhật độc lập với Electron. Bạn không cần tải ứng dụng Desktop để sử dụng.

[README dự án](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Tải Stable](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Web Online](https://trisanghy.github.io/open-iptv-pro/) · [So sánh Desktop](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## Phiên bản và phát hành

Mã nguồn trên nhánh này không đồng nghĩa bộ cài đã được phát hành Stable. Đợt desktop chung v4.23.77 gồm Electron 4.23.77 và Rust/Tauri 23.8.154; chỉ tải asset đã công bố tại [Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest), xác minh SHA-256 và đúng edition/kiến trúc. [CI của nhánh](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aweb%2Fonline).

## Mới trên Web · 06/12/2026

**Borderless (V10)** trở thành giao diện mặc định: nền gradient tối, các khối không viền vẫn phân biệt bằng sắc độ, khoảng cách desktop 6 px, ô kênh có nền nhẹ. Kênh yêu thích ghim đầu tab Chọn kênh và luôn hiện sao vàng; sao chưa đánh dấu chỉ hiện khi rê chuột hoặc focus, vẫn hiện trên màn hình cảm ứng. Không thay đổi thứ tự M3U, dữ liệu hay engine phát.

[Thông báo cập nhật](https://trisanghy.github.io/open-iptv-pro/cap-nhat-web.html) · [Ghi chú chi tiết](WEB_UPDATE_2026-12-06.md) · [So sánh giao diện cũ](https://trisanghy.github.io/open-iptv-pro/?borderless=0).

## Chức năng hiện tại

- M3U, HLS/DASH theo trình duyệt, danh sách kênh, tìm kiếm không dấu/sửa lỗi gõ, gợi ý, yêu thích, vừa xem, thư mục, sắp xếp.
- EPG/XMLTV, chi tiết chương trình và thanh tiến trình, link dự phòng và điều khiển video.
- Giao diện desktop/mobile, điều hướng bàn phím, chuyển tab, ưu tiên phát kênh khi mở, tải logo nền và nguồn thay thế.
- Supabase login và đồng bộ trong phạm vi được hỗ trợ; PiP, nghe nền, Cast/AirPlay theo trình duyệt.
- Ghép TV với mã 6 số, điều khiển từ thiết bị hỗ trợ; [trình nhận TV](https://trisanghy.github.io/open-iptv-pro/tv.html).

## Bắt đầu

Mở [Web Online](https://trisanghy.github.io/open-iptv-pro/), xác nhận quyền sử dụng nguồn, thêm danh sách M3U hợp pháp rồi chọn kênh bạn muốn xem. Nếu cần, hãy thêm nguồn XMLTV để xem lịch phát sóng, chọn giao diện và ngôn ngữ yêu thích. Bạn nên sao lưu cấu hình trước khi chuyển thiết bị. Khả năng hỗ trợ codec, Cast, đồng bộ, AI và chạy nền phụ thuộc vào môi trường sử dụng.

## Phát triển và kiểm thử

Mã web tại gốc nhánh (`index.html`, `app.js`, `tv.html` và các module `web-*.js`). Phục vụ qua HTTP(S) local để phát triển; dùng GitHub Actions của nhánh để kiểm thử và deploy. Không dùng package Electron lịch sử trong nhánh để xác định phiên bản Web. [Startup diagnostics](https://trisanghy.github.io/open-iptv-pro/?startupdiag=1). Web không có FFmpeg/ASR native; CORS, DRM, mixed content, PiP và autoplay phụ thuộc trình duyệt.

[Nhật ký thay đổi](CHANGELOG.md) · [Báo lỗi](https://github.com/trisanghy/open-iptv-pro/issues) · [Ảnh Web tham khảo (19/11/2026)](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery). Không dùng ảnh lịch sử làm bằng chứng build hiện tại.

## Bản quyền và bảo mật

Ứng dụng không cung cấp kênh, thuê bao hoặc quyền phát lại. Chỉ sử dụng nguồn hợp pháp; không công khai playlist chứa thông tin riêng, token, backup hay bản ghi. Xác minh bộ cài trước khi mở; không tắt bảo mật toàn hệ thống. Model AI và thư viện bên thứ ba có giấy phép riêng.

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Thông báo bản quyền](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md).
