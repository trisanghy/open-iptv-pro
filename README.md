# Open IPTV Pro

**Xem IPTV theo cách của bạn — trên Windows, macOS và trình duyệt.**

[![Stable](https://img.shields.io/github/v/release/trisanghy/open-iptv-pro?label=Stable)](https://github.com/trisanghy/open-iptv-pro/releases/latest) [![License](https://img.shields.io/github/license/trisanghy/open-iptv-pro)](LICENSE)

[**Xem TV trên Web**](https://trisanghy.github.io/open-iptv-pro/) · [**Tải Desktop Stable**](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [So sánh phiên bản](docs/DESKTOP_EDITIONS.md) · [Báo lỗi](https://github.com/trisanghy/open-iptv-pro/issues)

## 🌐 Chọn ngôn ngữ / Choose language

**🇻🇳 Tiếng Việt**　·　[**🇬🇧 English**](docs/i18n/README.en.md)　·　[**🇨🇳 简体中文**](docs/i18n/README.zh.md)　·　[**🇯🇵 日本語**](docs/i18n/README.ja.md)  
[**🇰🇷 한국어**](docs/i18n/README.ko.md)　·　[**🇫🇷 Français**](docs/i18n/README.fr.md)　·　[**🇩🇪 Deutsch**](docs/i18n/README.de.md)　·　[**🇪🇸 Español**](docs/i18n/README.es.md)  
[**🇧🇷 Português**](docs/i18n/README.pt.md)　·　[**🇹🇭 ไทย**](docs/i18n/README.th.md)　·　[**🇮🇩 Bahasa Indonesia**](docs/i18n/README.id.md)　·　[**🇷🇺 Русский**](docs/i18n/README.ru.md)


Open IPTV Pro là trình phát IPTV mã nguồn mở mình xây dựng để bạn có thể xem và sắp xếp các kênh từ những nguồn IPTV được phép sử dụng. Bạn có thể chọn một trong hai phiên bản dành cho máy tính: **Rust/Tauri hoặc Electron**. Cả hai đều là phiên bản chính, không phân chia thành bản Lite và Full. Nếu không muốn cài đặt, bạn có thể sử dụng bản Web ngay trong trình duyệt. Bản Mobile và các phiên bản thử nghiệm được phát triển riêng.

## Phiên bản và bộ cài

| Phiên bản | Mã nguồn Desktop hiện tại | Ưu điểm | Tải hoặc kiểm tra |
|---|---|---|---|
| **Rust/Tauri Desktop** | **23.8.154** (package 4.23.17-tauri.23.8.154) | Sử dụng Rust, Tauri 2 và WebView của hệ điều hành, hướng tới bộ cài gọn nhẹ và ít tốn tài nguyên | [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) |
| **Electron Desktop** | **4.23.77** | Tích hợp Chromium để giao diện hiển thị nhất quán, tận dụng hệ sinh thái Node.js và Electron | [Source](https://github.com/trisanghy/open-iptv-pro/tree/build-sources/electron-desktop) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Abuild-sources%2Felectron-desktop) |
| **Web Online** | Cập nhật liên tục, không đồng bộ số phiên bản Desktop | Không cần cài; dùng trên máy tính, điện thoại và trình duyệt TV tương thích | [Mở Web](https://trisanghy.github.io/open-iptv-pro/) · [Source](https://github.com/trisanghy/open-iptv-pro/tree/web/online) |
| Mobile Capacitor | Beta riêng | Android/iOS; không mặc định đầy đủ chức năng Desktop | [Hướng dẫn](docs/MOBILE_ANDROID_IOS.md) |

**Stable đang phát hành:** [v4.23.76 — Electron Desktop](https://github.com/trisanghy/open-iptv-pro/releases/tag/v4.23.76), gồm Windows x64 Setup/Portable, macOS Apple Silicon/Intel, ZIP mã nguồn và SHA256SUMS. Release này không có bộ cài Rust/Tauri Stable. Đợt v4.23.77 chỉ là ứng viên phát hành; CI xanh không cấp quyền phát hành. Chỉ công bố Stable mới khi chủ repository yêu cầu trực tiếp cho đúng phiên bản. Xem [Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) để xác nhận trạng thái hiện hành. [Manifest phát hành](docs/DUAL_STABLE_V4_23_77.md) · [Tiến trình CI](https://github.com/trisanghy/open-iptv-pro/actions/workflows/publish-dual-desktop-v42377.yml).

| Nền tảng | Electron | Rust/Tauri |
|---|---|---|
| Windows x64 | Setup EXE / Portable EXE | Setup EXE / Portable ZIP |
| macOS Apple Silicon | ARM64 DMG | Universal DMG |
| macOS Intel | x64 DMG | Universal DMG |

Bảng trên liệt kê các định dạng bộ cài dự kiến cho từng phiên bản. Bạn chỉ nên tải những tệp đã xuất hiện trên trang Release và chọn đúng Rust/Tauri hoặc Electron.

## Các phiên bản chuyên biệt trong cùng repository

| Nhánh | Chức năng | Trạng thái |
|---|---|---|
| [Samsung TV / Tizen](https://github.com/trisanghy/open-iptv-pro/tree/tizen-wgt-installer) | WGT native, AVPlay, HLS/DASH/MPEG-TS, EPG, remote, QR | Source 0.1.52; chưa có WGT Stable đã ký |
| [IPTV Studio + Lite](https://github.com/trisanghy/open-iptv-pro/tree/iptv-studio) | Quản lý, gộp, kiểm tra M3U nhiều vòng, lịch chạy nền, xuất playlist | Source 5.2; chưa có bộ cài Stable độc lập |

Hai dự án hiện được phát triển chung trong Open IPTV Pro. Các repository cũ chỉ được giữ lại để tra cứu lịch sử và chuyển hướng. Bản thử nghiệm của hai dự án không được đưa vào Desktop Stable. [Bản đồ nhánh](docs/PROJECT_BRANCHES.md).

## Chức năng hiện tại

| Nhóm chức năng | Nội dung |
|---|---|
| Phát IPTV | M3U/M3U8 từ file hoặc URL, HLS/DASH theo codec hỗ trợ, phát/tạm dừng/dừng, tỷ lệ video, fullscreen, PiP, tự mở lại kênh gần nhất, link chính và dự phòng |
| Quản lý kênh | Nhiều playlist, nhóm/thư mục, tìm kiếm không dấu và sửa lỗi gõ, yêu thích, vừa xem, chọn nhiều và sắp xếp, gợi ý kênh từ lịch sử, bộ lọc và chế độ lưới/danh sách |
| EPG/XMLTV | Chương trình đang phát và tiếp theo, tiêu đề và mô tả/phụ đề chương trình, thanh tiến trình, tìm lịch, ghép kênh và cập nhật nhiều nguồn |
| Công cụ Desktop | FFmpeg/FFprobe, kiểm tra luồng, snapshot, Smart IPTV Doctor, gộp trùng có kiểm tra, DVR/ghi hình hẹn giờ, timeshift, multiview tùy nguồn và tài nguyên |
| Đồng bộ và dữ liệu | Tài khoản Supabase ở các build hỗ trợ, dữ liệu playlist/yêu thích/cấu hình theo phạm vi đồng bộ; sao lưu/khôi phục, dữ liệu riêng theo edition |
| Xem trên TV | Ghép TV Web bằng mã 6 số, điều khiển từ thiết bị hỗ trợ; Cast/AirPlay tùy trình duyệt, OS, mạng và receiver |
| Giao diện | Sáng/Tối/AMOLED/tự động, màu nhấn, thanh bên thu gọn, điều khiển SVG, điều hướng bàn phím, lựa chọn ngôn ngữ; Desktop có 17 ngôn ngữ UI |

Một số tính năng chỉ có trên những nền tảng nhất định. Chẳng hạn, bản Web không tích hợp FFmpeg native hoặc nhận diện và đọc phụ đề ngoại tuyến như bản Desktop. Khả năng phát video, DRM, CORS, tự động phát và Cast cũng phụ thuộc vào trình duyệt hoặc WebView bạn đang sử dụng.

### Desktop: nhận diện giọng nói, dịch và đọc phụ đề

- **Live Caption:** Whisper, PhoWhisper và các model ONNX được hỗ trợ, gồm Qwen3-ASR; chọn model theo cấu hình/dung lượng, chuyển model và xem engine đang chạy thực tế.
- **Live Translate:** dịch văn bản ngoại tuyến bằng Argos và MLX khi tương thích; chọn ngôn ngữ đích, giữ chế độ phụ đề gốc và chế độ dịch riêng.
- **TTS:** đọc nguyên văn khi dùng Caption + TTS với giọng phù hợp, hoặc đọc bản dịch khi bật Translate; chọn giọng, tốc độ, âm lượng gốc. Tách câu tự nhiên và giữ thứ tự câu hoàn chỉnh trong hàng đợi hữu hạn.
- **CC trên video:** cấu hình cỡ chữ, màu, vị trí và hiển thị phụ đề gốc/dịch; không mở transcript thừa dưới trình phát.
- **Tối ưu ASR liên tục:** tái sử dụng ONNX model, cắt âm thanh theo khoảng ngắt giọng; có fallback 10 giây. Electron dùng adaptive audio energy, Rust dùng Silero VAD; không gọi hai thuật toán là một.
- **Giữ màn hình khi phát:** hạn chế sleep/idle khi IPTV đang phát; nhả khi dừng/tạm dừng/thoát, không vượt khóa thủ công hoặc đóng nắp.
- **WatchFlow (Rust/Tauri):** các công cụ gợi ý, khám phá và mô hình cục bộ đang phát triển; khả năng phụ thuộc model, cấu hình và kết quả kiểm thử từng build.

Các mô hình AI cần được tải riêng, có yêu cầu phần cứng và giấy phép tương ứng. Bản dịch tự động có thể chưa chính xác trong mọi tình huống. Tính năng nâng độ phân giải bằng AI lên 4K hiện chưa được cung cấp.

### Web Online

**Cập nhật Web 06/12/2026 — Borderless:** giao diện mặc định không viền, gradient tối và các khối nền phân biệt rõ; khoảng cách desktop gọn 6 px, ô kênh có nền nhẹ, kênh yêu thích ghim đầu tab Chọn kênh và luôn hiện sao vàng. Sao chưa chọn xuất hiện khi rê chuột hoặc focus bàn phím, vẫn hiện trên cảm ứng. Không thay đổi thứ tự nguồn hay bộ cài Desktop.

[Nhật ký cập nhật Web](https://trisanghy.github.io/open-iptv-pro/cap-nhat-web.html) · [Ghi chú Markdown](https://github.com/trisanghy/open-iptv-pro/blob/web/online/WEB_UPDATE_2026-12-06.md) · [So sánh giao diện cũ](https://trisanghy.github.io/open-iptv-pro/?borderless=0).

- Giao diện desktop/mobile riêng, chuyển tab, tìm kiếm kênh và lọc nhóm; ghi nhớ tab/thư mục, kéo thả kênh.
- Khởi động ưu tiên phát kênh, tải logo nền và nguồn logo dự phòng; trang chẩn đoán khởi động có thông tin tài nguyên chậm.
- EPG, yêu thích, danh sách gần đây, gợi ý kênh; lưu cấu hình và đăng nhập đồng bộ ở nơi được hỗ trợ.
- PiP, nghe nền, Cast/AirPlay và ghép TV bằng mã; khả năng chạy nền và autoplay phụ thuộc trình duyệt.

[Mở Web Online](https://trisanghy.github.io/open-iptv-pro/) · [Mở trình nhận TV](https://trisanghy.github.io/open-iptv-pro/tv.html).

## Cài đặt và cập nhật

**Desktop:** mở [Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest), chọn đúng edition, kiến trúc và hệ điều hành. Kiểm tra SHA256SUMS trước khi mở. Windows dùng Setup hoặc Portable; macOS mở DMG và kéo ứng dụng vào Applications nếu bộ cài yêu cầu. Bản chưa ký/notarize có thể bị cảnh báo; chỉ dùng tùy chọn mở ứng dụng tin cậy của hệ điều hành sau khi xác minh file. Không tắt Gatekeeper toàn hệ thống.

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


## Bắt đầu sử dụng

1. Mở Web hoặc Desktop, đọc và xác nhận quyền sử dụng nguồn.
2. Nhập file M3U hoặc URL được phép truy cập; chọn kênh, thêm yêu thích, tổ chức thư mục.
3. Thêm XMLTV EPG nếu có, đặt link dự phòng, chọn giao diện và ngôn ngữ.
4. Trên Desktop, mở mục AI để kiểm tra/tải model nhận diện, dịch và TTS khi cần.
5. Sao lưu dữ liệu; báo lỗi kèm edition, version, OS, log đã loại bỏ URL/token riêng.

## Ảnh giao diện

[Gallery Web trong repository](docs/images/web-gallery/) · [Web đang hoạt động](https://trisanghy.github.io/open-iptv-pro/).

Gallery hiện lưu ảnh Chromium của Web từ 19/11/2026, gồm viewport desktop và mô phỏng iOS/Android. Đây là ảnh tham khảo, **không phải ảnh mới của hai Desktop candidate hay ảnh chụp điện thoại thật**. Không dùng ảnh cũ để chứng minh kết quả build mới.

## Phát triển từ mã nguồn

Để phát triển ứng dụng, hãy clone đúng nhánh của phiên bản bạn muốn làm việc. Nhánh `main` chủ yếu chứa tài liệu tổng hợp và thông tin phát hành, không nhất thiết có mã nguồn mới nhất của cả hai phiên bản Desktop.

```bash
git clone -b build-sources/electron-desktop https://github.com/trisanghy/open-iptv-pro.git open-iptv-electron
cd open-iptv-electron
npm install
npm test
npm start
```

Electron: Node.js 22+, npm; build `npm run dist:mac:arm64`, `npm run dist:mac:x64` hoặc `npm run dist:win`.

```bash
git clone -b experiment/rust-tauri-v2 https://github.com/trisanghy/open-iptv-pro.git open-iptv-rust
cd open-iptv-rust
npm install
npm test
npm run test:quick
npm run dev
```

Rust: Node.js 22+, Rust stable, Tauri 2 và công cụ build của OS. Build bằng `npm run build`; kiểm tra `npm run check:rust`. [Hướng dẫn build](docs/BUILD.md) · [Chính sách phát hành](AGENTS.md) · [Nhật ký thay đổi](CHANGELOG.md).

## Quyền sử dụng, bảo mật và đóng góp

Open IPTV Pro **không cung cấp kênh TV, tài khoản thuê bao, nguồn lậu hoặc quyền phát lại nội dung**. Chỉ thêm, xem, ghi và chia sẻ nội dung khi có quyền. Smart Discovery yêu cầu xác nhận quyền nguồn trước khi tìm/kiểm tra và trước khi nhập. URL công khai hoặc phát được không đồng nghĩa được cấp phép. Dữ liệu, token, backup, EPG và bản ghi của người dùng cần được bảo vệ; không công khai playlist riêng. Phần mềm cung cấp theo hiện trạng trong phạm vi luật cho phép.

[MIT License](LICENSE) · [Thông báo bản quyền](COPYRIGHT_NOTICE_V4_23_70.md) · [Giấy phép bên thứ ba](THIRD_PARTY_NOTICES.md) · [Đóng góp](CONTRIBUTING.md) · [Bảo mật](SECURITY.md) · [Hỗ trợ dự án](https://trisanghy.github.io/)

## Cài đặt Stable mới nhất — macOS / Windows

Chỉ cài bản phát hành Stable công khai; không chọn Lab, Preview hoặc artifact CI. Các trình cài kiểm tra SHA-256 trước khi thay thế ứng dụng. Thoát ứng dụng trước khi cài.

**macOS · Apple Silicon / Intel**

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; /bin/bash "$p" electron'
```

**Windows · x64 (CMD / PowerShell)**

```powershell
powershell.exe -NoProfile -Command "& ([scriptblock]::Create((Invoke-WebRequest -UseBasicParsing 'https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-windows-stable.ps1').Content)) -Edition electron"
```

[GitHub Releases](https://github.com/trisanghy/open-iptv-pro/releases)

## Hệ sinh thái Trisanghy

- [Open Media Player](https://github.com/trisanghy/open-media-player) — Trình phát nhạc và quản lý thư viện
- [Open IPTV Pro](https://github.com/trisanghy/open-iptv-pro) — Xem truyền hình trực tuyến
- [Keep Screen On](https://github.com/trisanghy/keep-screen-on-apps-schedule) — Quản lý màn hình và lịch trình
- [UE BOOM Control](https://github.com/trisanghy/ue-boom-control) — Quản lý và điều khiển loa
- [Open Clipboard Pro](https://github.com/trisanghy/open-clipboard-pro) — Lịch sử và đồng bộ clipboard

[Danh mục lệnh cài Stable dùng chung](https://github.com/trisanghy/open-clipboard-pro/blob/main/docs/ecosystem-credits.json)
