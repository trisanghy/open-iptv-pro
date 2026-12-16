# Swift Lab · Nhật ký phát triển

[Trang HTML tương tác](index.html) · [Đối chiếu Rust](../../swift-native/docs/PARITY_20_AREAS.md) · [DMG công bố mới nhất](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/swift-native/releases/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

Mỗi bản ghi giữ nguyên revision. Build thành công không đồng nghĩa tương đương Rust 100%. Thiếu ảnh = chưa xác minh GUI.

## CI 49735559901 — Build native và bằng chứng giao diện

2026-12-16T06:43:45.005208+00:00 · **Build success · công bố skipped · thiếu bằng chứng**

[Commit c111ac1b](https://github.com/trisanghy/open-iptv-pro/commit/c111ac1b280467ce0cad705bfcdade0696b9b619) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/49735559901)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Không lưu DMG phiên bản: 
- Không đánh dấu vòng hoàn tất nếu thiếu ảnh thật hoặc DMG đúng commit.

*Không có ảnh đúng revision: build thất bại hoặc chưa có GUI trên runner.*

## CI 49732445153 — Build native và bằng chứng giao diện

2026-12-16T06:15:28.378340+00:00 · **Build success · công bố skipped · thiếu bằng chứng**

[Commit 269a4cc8](https://github.com/trisanghy/open-iptv-pro/commit/269a4cc856adc4fa71658ee4a281fb5f9c24298e) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/49732445153) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/49732445153-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Không đánh dấu vòng hoàn tất nếu thiếu ảnh thật hoặc DMG đúng commit.

*Không có ảnh đúng revision: build thất bại hoặc chưa có GUI trên runner.*

## CI 47139664456 — Build native và bằng chứng giao diện

2026-12-03T15:47:35.583697+00:00 · **Build success · công bố skipped**

[Commit b193d1e3](https://github.com/trisanghy/open-iptv-pro/commit/b193d1e325c48f9583ccbe0dfc64de282605d397) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/47139664456) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/47139664456-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.
- Swift bundle identity: sidebar and title: PASS
- Smart Discovery: native catalog and preview: PASS
- Timeshift: failed start clears state: PASS
- Timeshift: real FFmpeg relay and HLS segments: PASS
- Timeshift: original renderer button and LIVE return: PASS
- Timeshift: LIVE button stops relay: PASS
- PiP: actual WebKit mode on playing video: FAIL

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Kiểm thử Discovery/Timeshift native chưa đạt; xem functional-smoke.json.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · b193d1e325c4 · 2026-12-03T15:46:52Z](screenshots/47139664456-1/home-real.png)

![Cài đặt · WKWebView snapshot · macOS Apple Silicon CI · b193d1e325c4](screenshots/47139664456-1/settings-real.png)

![Smart Discovery · WKWebView snapshot · macOS CI · b193d1e325c4 (kết quả trong smoke log)](screenshots/47139664456-1/discovery-real.png)

![Timeshift · WKWebView snapshot · macOS CI · b193d1e325c4 (kết quả trong smoke log)](screenshots/47139664456-1/timeshift-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## CI 47059988867 — Build native và bằng chứng giao diện

2026-12-03T07:50:12.227961+00:00 · **Build failure · công bố skipped · thiếu bằng chứng**

[Commit f0f2b474](https://github.com/trisanghy/open-iptv-pro/commit/f0f2b474a22960fc9b822393f36362adf81aca8b) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/47059988867)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: failure; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Không đánh dấu vòng hoàn tất nếu thiếu ảnh thật hoặc DMG đúng commit.

*Không có ảnh đúng revision: build thất bại hoặc chưa có GUI trên runner.*

## CI 47060530052 — Build native và bằng chứng giao diện

2026-12-03T07:48:35.481184+00:00 · **Build success · công bố skipped**

[Commit d280fcf2](https://github.com/trisanghy/open-iptv-pro/commit/d280fcf2e23e7b0cf6e82383f2d79b448b5775dd) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/47060530052) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/47060530052-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.
- Swift bundle identity: sidebar and title: PASS
- Smart Discovery: native catalog and preview: PASS
- Timeshift: failed start clears state: PASS
- Timeshift: real FFmpeg relay and HLS segments: PASS
- Timeshift: original renderer button and LIVE return: PASS
- Timeshift: LIVE button stops relay: PASS
- PiP: actual WebKit mode on playing video: FAIL

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Kiểm thử Discovery/Timeshift native chưa đạt; xem functional-smoke.json.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · d280fcf2e23e · 2026-12-03T07:48:06Z](screenshots/47060530052-1/home-real.png)

![Cài đặt · WKWebView snapshot · macOS Apple Silicon CI · d280fcf2e23e](screenshots/47060530052-1/settings-real.png)

![Smart Discovery · WKWebView snapshot · macOS CI · d280fcf2e23e (kết quả trong smoke log)](screenshots/47060530052-1/discovery-real.png)

![Timeshift · WKWebView snapshot · macOS CI · d280fcf2e23e (kết quả trong smoke log)](screenshots/47060530052-1/timeshift-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## CI 47052424196 — Build native và bằng chứng giao diện

2026-12-03T06:49:37.868900+00:00 · **Build success · công bố skipped**

[Commit 93cda01e](https://github.com/trisanghy/open-iptv-pro/commit/93cda01ea4a0daf3af309566ba88acd2f1cdc215) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/47052424196) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/47052424196-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.
- Smart Discovery: native catalog and preview: PASS
- Timeshift: failed start clears state: PASS
- Timeshift: real FFmpeg relay and HLS segments: PASS
- Timeshift: original renderer button and LIVE return: PASS
- Timeshift: LIVE button stops relay: PASS

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · 93cda01ea4a0 · 2026-12-03T06:48:58Z](screenshots/47052424196-1/home-real.png)

![Cài đặt · WKWebView snapshot · macOS Apple Silicon CI · 93cda01ea4a0](screenshots/47052424196-1/settings-real.png)

![Smart Discovery · WKWebView snapshot · macOS CI · 93cda01ea4a0 (kết quả trong smoke log)](screenshots/47052424196-1/discovery-real.png)

![Timeshift · WKWebView snapshot · macOS CI · 93cda01ea4a0 (kết quả trong smoke log)](screenshots/47052424196-1/timeshift-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## CI 47051606050 — Build native và bằng chứng giao diện

2026-12-03T06:43:37.059360+00:00 · **Build success · công bố skipped**

[Commit b688e50e](https://github.com/trisanghy/open-iptv-pro/commit/b688e50ed12d7a34560f77431d8373e3008fad2d) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/47051606050) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/47051606050-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · b688e50ed12d · 2026-12-03T06:43:07Z](screenshots/47051606050-1/home-real.png)

![Cài đặt · WKWebView snapshot · macOS Apple Silicon CI · b688e50ed12d](screenshots/47051606050-1/settings-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## CI 47048961713 — Build native và bằng chứng giao diện

2026-12-03T06:21:38.305467+00:00 · **Build success · công bố skipped**

[Commit fd1d0785](https://github.com/trisanghy/open-iptv-pro/commit/fd1d078549460203e65a138f60bb65232a5defdb) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/47048961713) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/47048961713-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · fd1d07854946 · 2026-12-03T06:21:14Z](screenshots/47048961713-1/home-real.png)

![Cài đặt · WKWebView snapshot · macOS Apple Silicon CI · fd1d07854946](screenshots/47048961713-1/settings-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## CI 46919692584 — Build native và bằng chứng giao diện

2026-12-02T16:06:14.034413+00:00 · **Build success · công bố skipped**

[Commit b99954ca](https://github.com/trisanghy/open-iptv-pro/commit/b99954cac97b65af15b726c03035867f91289f9d) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46919692584) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46919692584-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · b99954cac97b · 2026-12-02T16:05:43Z](screenshots/46919692584-1/home-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## CI 46921654297 — Build native và bằng chứng giao diện

2026-12-02T16:05:47.370026+00:00 · **Build success · công bố skipped**

[Commit 997b5658](https://github.com/trisanghy/open-iptv-pro/commit/997b56580b51b080d4574b996e151bd60f087159) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46921654297) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46921654297-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · 997b56580b51 · 2026-12-02T16:05:10Z](screenshots/46921654297-1/home-real.png)

![Cài đặt · WKWebView snapshot · macOS Apple Silicon CI · 997b56580b51](screenshots/46921654297-1/settings-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## 0.20 — Port tải M3U/EPG trực tuyến và sửa chụp Settings

2026-12-02T16:01:20Z · **Commit nguồn · native QA chưa đạt**

[Commit 997b5658](https://github.com/trisanghy/open-iptv-pro/commit/997b56580b51b080d4574b996e151bd60f087159) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fswift-native-macos)

**Thay đổi**

- Port source:readUrl và epg:fetch từ Rust safe_network.rs/bridge.rs tại df0ff54191276143bf55eb0244bd670f6a22b3ac: pin DNS công khai, chặn IP nội bộ, redirect tối đa 4, giới hạn M3U 25MiB/EPG HTTPS 12MiB, giải nén tối đa 35MiB.
- Sửa selector chụp Settings từ active sang active-page đúng renderer/app.js setPage.
- Giữ SwiftUI host và nguyên renderer WKWebView; bổ sung 3 XCTest (79 cấu hình).

**Kiểm thử**

- 36/36 assertion Swift chính sách URL/IP/redirect/DNS chạy trên Linux; blob Git khớp e5ba464cfe54e792b3f1232d222a522f5812a865. Chưa test mạng thật hoặc native macOS.

**Còn thiếu**

- Chưa có CI/DMG/ảnh Hybrid đã xác minh; không có 20 vòng E2E.
- Resolver chưa có deadline DNS 6 giây như Rust; EPG HTTP loopback bị chặn có chủ đích; full proxy, AI và bridge khác chưa hoàn tất.

*Chưa có ảnh đúng revision Hybrid 0.20.*

## 0.19 — Nối API EPG/media vào Hybrid và chụp màn Cài đặt

2026-12-02T15:56:42.674Z · **Commit nguồn · native QA chưa xác minh**

[Commit 907dc074](https://github.com/trisanghy/open-iptv-pro/commit/907dc0745a5eb430e61e5a962c984fbbf64ec170) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46920742451)

**Thay đổi**

- SwiftUI giữ nguyên khung ứng dụng, WKWebView hiển thị renderer Rust gốc.
- Port EPG XMLTV/gzip local, nhận diện HLS/DASH/MP4 LIVE/VOD/event, kiểm tra link thực và trạng thái updater tắt.
- Thêm chụp ảnh TV và Cài đặt thật từ WKWebView trên CI; kiểm tra và lưu ảnh theo SHA.

**Kiểm thử**

- 8/8 assertions Swift standalone trên Linux, 76 XCTest cấu hình, native chưa xác minh.

**Còn thiếu**

- Chưa xác minh native build/DMG/ảnh thật, remote M3U/EPG, proxy đầy đủ, AI và các bridge khác.

*Chưa có ảnh thật đúng revision.*

## CI 46917798811 — Build native và bằng chứng giao diện

2026-12-02T15:56:11.757626+00:00 · **Build success · công bố skipped**

[Commit 19da0f5e](https://github.com/trisanghy/open-iptv-pro/commit/19da0f5e8f535397e5914c9d84a9593113950c53) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46917798811) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46917798811-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · 19da0f5e8f53 · 2026-12-02T15:55:46Z](screenshots/46917798811-1/home-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## 0.18 — Hybrid WKWebView nguyên renderer Rust, đóng gói player và FFmpeg

2026-12-02T15:51:25Z · **Commit nguồn · CI đang chờ native QA**

[Commit b99954ca](https://github.com/trisanghy/open-iptv-pro/commit/b99954cac97b65af15b726c03035867f91289f9d) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46919692584)

**Thay đổi**

- Dùng nguyên renderer Rust df0ff54191276143bf55eb0244bd670f6a22b3ac qua WKWebView mặc định, giữ SwiftUI cũ qua menu dự phòng.
- Đóng gói HLS.js, DASH.js, FFmpeg và các runtime vendor của Rust qua script chuẩn bị pin SHA; bridge Swift cho dữ liệu, local M3U, FFmpeg Timeshift/codec, chống sleep.
- Giữ thư viện native cũ, chuyển nguồn/kênh/yêu thích sang store hybrid riêng và không phát lại nguồn đã tắt; chặn bridge từ frame không tin cậy.
- Đồng nhất kích thước cửa sổ Rust và đợi tín hiệu renderer-ready trước khi công nhận ảnh thật.

**Kiểm thử**

- 8/8 assertion Swift standalone cho migration/validation (kiểu dữ liệu stub, không phải native app). 73 ca XCTest cấu hình; chưa có kết quả macOS.

**Còn thiếu**

- CI 46919692584 đang queued; chưa xác minh renderer load, đóng gói thực tế, player, DMG/SHA-256 hoặc ảnh hybrid.
- Proxy HTTP thật, nhập URL an toàn, EPG native, AI, cloud, Cast và các bridge chưa port vẫn chưa đạt; API chưa triển khai trả lỗi rõ ràng.
- Chưa có 20 vòng QA end-to-end. Không phát hành Stable.

*Chưa có ảnh thật của ứng dụng Hybrid đúng revision.*

## CI 46915993327 — Build native và bằng chứng giao diện

2026-12-02T15:46:49.491904+00:00 · **Build success · công bố skipped**

[Commit 6174f7a7](https://github.com/trisanghy/open-iptv-pro/commit/6174f7a721e643a3db35be981a3008f16265eaf3) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46915993327) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46915993327-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · 6174f7a721e6 · 2026-12-02T15:46:22Z](screenshots/46915993327-1/home-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## 0.17 — Port nhắc lịch EPG và sửa phát kênh từ nguồn đã tắt

2026-12-02T15:42:23Z · **Commit nguồn · CI chờ nghiệm thu**

[Commit 19da0f5e](https://github.com/trisanghy/open-iptv-pro/commit/19da0f5e8f535397e5914c9d84a9593113950c53) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46917798811)

**Thay đổi**

- Port remind/checkReminders từ Rust df0ff54191276143bf55eb0244bd670f6a22b3ac: lưu lịch, nhắc trước 10 phút, chống lặp, kiểm tra 30 giây, hết hạn và nút thêm/bỏ nhắc trên EPG.
- Sửa danh sách EPG và chặn phát qua model nếu mọi nguồn của kênh đã tắt; giữ kênh dùng chung nếu còn nguồn bật.
- Thêm XCTest 68–70, cập nhật bộ kiểm tra native 70 ca và tài liệu parity.

**Kiểm thử**

- 11/11 assertion Swift thực chạy trên Linux; Git blob policy thử nghiệm khớp 08f77f4546f3e43eeafee66c251c4957b21f9c4c.
- 70 XCTest native được cấu hình, chưa có kết quả.

**Còn thiếu**

- CI đang xếp hàng; chưa có DMG/SHA-256, ảnh thật, kiểm chứng notification macOS, E2E.
- Không tự phát hành Stable; chưa đạt 100% parity.

*Chưa có ảnh đúng revision.*

## 0.16 — Sửa build 0.15 và port giới hạn tua/LIVE

2026-12-02T15:30:00Z · **Commit nguồn · native QA chưa đạt**

[Commit 6174f7a7](https://github.com/trisanghy/open-iptv-pro/commit/6174f7a721e643a3db35be981a3008f16265eaf3) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fswift-native-macos)

**Thay đổi**

- Sửa lỗi binding qua player let tại OpenIPTVSwiftApp.swift:798 theo log CI 46895297178.
- Port seekRange và bufferLive từ Rust df0ff54191276143bf55eb0244bd670f6a22b3ac renderer/advanced-core.js, advanced.js và tests/advanced.test.cjs; giới hạn tua, quay về nguồn gốc trong lúc chuẩn bị/đang Timeshift, ngăn tự bật lại.
- Thêm XCTest 66–67 và cập nhật cổng CI 67 ca, build 0.16.

**Kiểm thử**

- 8/8 assertion Swift standalone trên Linux đã chạy đạt; 67 ca XCTest cấu hình, chưa xác minh chạy native.

**Còn thiếu**

- Chưa có bằng chứng CI xanh, DMG SHA-256, ảnh GUI đúng SHA hoặc 20 vòng E2E.
- Chưa đủ parity AI/cloud/Cast và các mục khác; không phát hành Stable.

*Chưa có ảnh thật 0.16.*

## CI 46895297178 — Build native và bằng chứng giao diện

2026-12-02T13:57:03.368206+00:00 · **Build failure · công bố skipped · thiếu bằng chứng**

[Commit 7ee5124a](https://github.com/trisanghy/open-iptv-pro/commit/7ee5124af9a14ddb696fec944fa7ad4376a94929) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46895297178)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: failure; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Không đánh dấu vòng hoàn tất nếu thiếu ảnh thật hoặc DMG đúng commit.

*Không có ảnh đúng revision: build thất bại hoặc chưa có GUI trên runner.*

## 0.15 — Làm lại vòng: port Timeshift tự động và sửa gián đoạn LIVE

2026-12-02T13:46:56Z · **Commit nguồn · chờ native CI**

[Commit 252206f5](https://github.com/trisanghy/open-iptv-pro/commit/252206f5a8f00467267d5a7841a441617c77cd5f) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fswift-native-macos)

**Thay đổi**

- Port từ Rust df0ff54191276143bf55eb0244bd670f6a22b3ac renderer/advanced.js: tùy chọn tự bật Timeshift mặc định tắt, lưu 1–32 phút (mặc định 10), chỉ thử một lần mỗi lần vào kênh, tắt tự động khi người dùng quay về LIVE.
- Tích hợp tùy chọn vào Settings và thanh phát; thêm tua −10 giây, cho phép tua −30 giây khi có ít nhất 2 giây dữ liệu.
- Sửa gián đoạn LIVE khi FFmpeg chuẩn bị Timeshift hoặc thất bại; ngăn chạy relay chồng nhau, hủy chuẩn bị khi pause/kết thúc, khôi phục ý định phát khi về nguồn gốc.

**Kiểm thử**

- Kiểm tra tĩnh 65 hàm XCTest, thêm 3 ca chính sách auto Timeshift. Chưa chạy native 0.15. CI 0.14 thành công; vòng chỉ kiểm tra CI trước đó không tính tiến độ.

**Còn thiếu**

- Chưa xác minh luồng FFmpeg thực tế, UI và 20 vòng E2E; chưa có ảnh/DMG 0.15.
- AI, cloud, Cast và các nhóm parity khác còn thiếu.

*Chưa có ảnh đúng revision 0.15.*

## CI 46888029384 — Build native và bằng chứng giao diện

2026-12-02T13:10:53.698617+00:00 · **Build success · công bố skipped**

[Commit b2df58a8](https://github.com/trisanghy/open-iptv-pro/commit/b2df58a839cadf3352d0e9122fc99f4a0d0235fe) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46888029384) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46888029384-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · b2df58a839ca · 2026-12-02T13:10:24Z](screenshots/46888029384-1/home-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## 0.14 — Port vòng đời chống sleep và sửa lỗi phát luồng / checksum

2026-12-02T13:06:09Z · **Commit nguồn · chờ native CI**

[Commit f27fc2fe](https://github.com/trisanghy/open-iptv-pro/commit/f27fc2febdbc6bf9224b94a8972c1a0a2c982802) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fswift-native-macos)

**Thay đổi**

- Đối chiếu Rust 11eccd2ae6d1bb588d168c6b6e665d7f627a6519: kiểm tra nguồn, trạng thái sẵn sàng, ý định phát, kết thúc và trạng thái phát thực; đồng bộ chống idle sleep mỗi giây.
- Giải phóng caffeinate khi pause, đổi nguồn, kết thúc, dừng, chuyển relay; xử lý callback kết thúc đúng AVPlayerItem.
- Sửa link không hợp lệ còn phát video cũ; loại bỏ ý định phát bị ghi đè bởi callback đệm; xử lý phát lại video đã kết thúc.
- Launcher chỉ lấy build CI đủ bằng chứng, kiểm tra checksum catalog khớp file SHA256 trước khi mở DMG.

**Kiểm thử**

- Kiểm tra tĩnh số ca XCTest: 62, gồm 2 ca mới. Chưa chạy native 0.14; CI 0.13 thành công.

**Còn thiếu**

- Chưa xác minh caffeinate bằng pmset và màn hình Mac thật; chưa có ảnh hoặc DMG 0.14.
- AI, cloud, Cast, GUI và QA end-to-end còn thiếu.

*Chưa có ảnh đúng revision 0.14; không dùng ảnh 0.13 thay thế.*

## CI 46827047120 — Build native và bằng chứng giao diện

2026-12-02T06:49:03.687728+00:00 · **Build success · công bố skipped**

[Commit c0186d1d](https://github.com/trisanghy/open-iptv-pro/commit/c0186d1de9fc6a8ab1b2102de46c01c972dcf291) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46827047120) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46827047120-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · c0186d1de9fc · 2026-12-02T06:48:33Z](screenshots/46827047120-1/home-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## 0.13 — Port bốn preset giao diện và sửa launcher lấy CI mới nhất

2026-12-02T06:44:02Z · **Commit nguồn · CI native chưa xác minh**

[Commit f7dcfa80](https://github.com/trisanghy/open-iptv-pro/commit/f7dcfa8027131f37ccc14b1a16221be1d6b7a0bf) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fswift-native-macos)

**Thay đổi**

- Port token bo góc và màu chính từ renderer/ui-styles.css, thêm Minimalism, Material 3, Apple HIG, Liquid Glass; lưu lựa chọn và reset.
- Launcher chính trong repo chọn build CI thành công đã lưu đủ DMG/checksum/QA từ catalog cùng SHA nhánh; không đợi Release. Giữ cơ chế dọn file tạm.
- Giữ nguyên artifact và ảnh 0.12 do CI vừa ghi; tăng bundle 0.13.

**Kiểm thử**

- Kiểm tra tĩnh 60 hàm XCTest, thêm 2 ca; chưa chạy native 0.13. CI 0.12 đã thành công.

**Còn thiếu**

- Chưa kiểm thử preset trên Mac hoặc chạy launcher mới; chỉ port token bán kính và màu, chưa đủ CSS/pixel parity.
- Sáu preset khác, AI, cloud, Cast và 20 vòng QA E2E còn thiếu.

*Chưa có ảnh đúng revision 0.13.*

## CI 46826110543 — Build native và bằng chứng giao diện

2026-12-02T06:42:35.909427+00:00 · **Build success · công bố skipped**

[Commit 6c508272](https://github.com/trisanghy/open-iptv-pro/commit/6c50827269272c14f8b69a89724ed8b25ae79b85) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46826110543) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46826110543-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · 6c5082726927 · 2026-12-02T06:40:50Z](screenshots/46826110543-1/home-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## 0.12 — Port màu nhấn, mật độ và sửa SVG điều hướng từ Rust

2026-12-02T06:34:00Z · **Đã chuẩn bị commit nguồn · CI native chưa xác minh**

[Commit 351a1282](https://github.com/trisanghy/open-iptv-pro/commit/351a12829e746aa7fc7b94bc7ff483db4e3f38f2) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fswift-native-macos)

**Thay đổi**

- Đọc Rust hiện hành 47ac5129: theme-boot.js, ui-style.js; port kiểm tra #RRGGBB, màu tùy chọn và reset mặc định.
- Mật độ Compact/Comfort lưu qua AppStorage, thay đổi hàng điều hướng, danh sách và lưới kênh thật.
- Sửa ánh xạ SVG MultiView và Khám phá nguồn; tăng phiên bản bundle 0.12.

**Kiểm thử**

- Kiểm tra tĩnh số hàm XCTest: 58, gồm 4 ca mới. Chưa chạy XCTest native tại thời điểm ghi.

**Còn thiếu**

- Chưa xác minh build ARM64, ảnh đúng revision, trạng thái lưu sau restart hoặc parity hình ảnh.
- Khoảng cách native là xấp xỉ; các preset khác, AI, cloud, Cast và QA E2E còn thiếu.

*Chưa có ảnh đúng revision 0.12; CI sẽ thử chụp cửa sổ thật.*

## CI 46803211302 — Build native và bằng chứng giao diện

2026-12-02T03:49:54.646804+00:00 · **Build success · công bố skipped**

[Commit 4fcd0377](https://github.com/trisanghy/open-iptv-pro/commit/4fcd037780beca75d0b46d89de0a74bc8da038b6) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46803211302) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46803211302-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · 4fcd037780be · 2026-12-02T03:49:31Z](screenshots/46803211302-1/home-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## CI 46804833669 — Build native và bằng chứng giao diện

2026-12-02T03:48:49.390375+00:00 · **Build success · công bố skipped**

[Commit 5cf37bce](https://github.com/trisanghy/open-iptv-pro/commit/5cf37bce7ca58ad5e0254d30b69b3dc1227d8137) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46804833669) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46804833669-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · 5cf37bce7ca5 · 2026-12-02T03:48:23Z](screenshots/46804833669-1/home-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## CI 46804641387 — Build native và bằng chứng giao diện

2026-12-02T03:46:49.799832+00:00 · **Build success · công bố skipped**

[Commit 83d2eeba](https://github.com/trisanghy/open-iptv-pro/commit/83d2eeba78475bc53dc1bcab231b52e35f6076a6) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46804641387) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46804641387-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · 83d2eeba7847 · 2026-12-02T03:46:26Z](screenshots/46804641387-1/home-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## CI 46804095091 — Build native và bằng chứng giao diện

2026-12-02T03:46:34.366371+00:00 · **Build success · công bố skipped**

[Commit 2a72c2d3](https://github.com/trisanghy/open-iptv-pro/commit/2a72c2d3b1d8611d483fcd2071528c491b7284f9) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46804095091) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46804095091-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · 2a72c2d3b1d8 · 2026-12-02T03:46:10Z](screenshots/46804095091-1/home-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## 0.11 — Port rolling Timeshift, codec tương thích và MultiView

2026-12-02T03:44:56Z · **Đã push mã nguồn · chưa xác minh build tích hợp**

[Commit 5cf37bce](https://github.com/trisanghy/open-iptv-pro/commit/5cf37bce7ca58ad5e0254d30b69b3dc1227d8137) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46804833669)

**Thay đổi**

- Port recordings.rs, compat.rs và stream.rs: FFmpeg rolling HLS 1–32 phút, H.264/AAC, token loopback, kiểm soát phiên.
- Tích hợp vào player gốc, trả về nguồn gốc khi có lỗi, lưu số phút Timeshift.
- Port MultiView 4 kênh từ renderer/advanced.js; âm thanh chỉ ô đang hover, dừng khi đóng.
- 54 ca XCTest đã cấu hình; thêm 3 ca kiểm tra chính sách relay.

**Kiểm thử**

- Chưa xác minh build cuối 0.11, playback FFmpeg hoặc 4 luồng thật.

**Còn thiếu**

- FFmpeg ngoài, chưa có generic proxy, byte range, AI, Supabase, Google Cast, parity UI đầy đủ.
- Chưa có ảnh mới đúng SHA này.

*CI sẽ ghi ảnh đúng revision nếu chụp thành công.*

## CI 46802669027 — Build native và bằng chứng giao diện

2026-12-02T03:40:59.589089+00:00 · **Build success · công bố skipped**

[Commit 6f7935e2](https://github.com/trisanghy/open-iptv-pro/commit/6f7935e285ebedd7568aff00a258b5cad966a1ba) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46802669027) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46802669027-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

![Cửa sổ chính · WindowServer · macOS Apple Silicon CI · 6f7935e285eb · 2026-12-02T03:40:28Z](screenshots/46802669027-1/home-real.png)

*Đã chụp giao diện thật đúng revision bằng WindowServer; chưa kiểm chứng từng chức năng.*

## 0.10 — Port Smart Discovery danh mục Rust

2026-12-02T03:38:51Z · **Đã push mã nguồn · CI chưa xác minh**

[Commit 2a72c2d3](https://github.com/trisanghy/open-iptv-pro/commit/2a72c2d3b1d8611d483fcd2071528c491b7284f9) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46804095091)

**Thay đổi**

- Danh mục quốc gia, thể loại, ngôn ngữ, toàn cầu và Free-TV; kiểm tra mã, thống kê URL, xem trước.
- Tải có giới hạn dung lượng, HTTPS host cố định, không redirect, xác nhận quyền sử dụng trước khi nhập.
- Lưu loại/mã lựa chọn; thêm 4 ca XCTest, tổng 51.
- Tách nhóm concurrency theo SHA, giữ các build đã xếp hàng.

**Kiểm thử**

- Chưa có kết quả CI 0.10.

**Còn thiếu**

- Chưa port GitHub repo discovery hoặc DNS pinning đầy đủ; chưa xác minh tải mạng, GUI và ảnh thực tế.

*Chưa có ảnh đúng SHA 0.10.*

## 0.9 — Port DVR Rust và sao lưu lịch ghi

2026-12-02T03:00:00Z · **Đã push mã nguồn · chưa xác minh CI**

[Commit 4fcd0377](https://github.com/trisanghy/open-iptv-pro/commit/4fcd037780beca75d0b46d89de0a74bc8da038b6) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46803211302)

**Thay đổi**

- Port quy tắc recordings.rs: giới hạn 1 phút–8 giờ, chặn lịch chồng lấn, lưu lịch tương lai.
- Ghi MP4 stream-copy với file tạm, tên an toàn, tiêu đề EPG, độ trễ và dung lượng.
- Nhập/xuất JSON lịch chờ Rust v1, bỏ qua lịch hết hạn/trùng lặp; giữ lịch cũ.
- Thêm 4 XCTest, tổng 47 ca.

**Kiểm thử**

- Chưa có kết quả native CI cho 0.9.

**Còn thiếu**

- FFmpeg cần được cung cấp trên máy; chưa kiểm thử ghi hình thực tế.
- Rolling Timeshift, AI, Cast, Supabase, extended codec và QA GUI chưa hoàn thành.

*Chưa có ảnh đúng SHA 0.9.*

## CI 46797471261 — Build native và bằng chứng giao diện

2026-12-02T02:48:15.468330+00:00 · **Build success · công bố skipped · thiếu bằng chứng**

[Commit de41396d](https://github.com/trisanghy/open-iptv-pro/commit/de41396d7d8ef84705c7c3cae23c78e7fa385e52) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46797471261) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46797471261-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Không đánh dấu vòng hoàn tất nếu thiếu ảnh thật hoặc DMG đúng commit.

*Không có ảnh cửa sổ thật hợp lệ (WindowServer và nội dung NSWindow đều thất bại).*

## 0.8 — Port giao diện chọn kênh và chế độ hiển thị Rust

2026-12-02T02:48:00Z · **Đã push mã nguồn · chưa xác minh build**

[Commit de41396d](https://github.com/trisanghy/open-iptv-pro/commit/de41396d7d8ef84705c7c3cae23c78e7fa385e52) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fswift-native-macos)

**Thay đổi**

- Bốn chế độ hiển thị Light/Dark/AMOLED/Auto theo Rust; lưu lựa chọn.
- Trình duyệt kênh: tab Chọn kênh/Yêu thích/Xem gần đây, chip nhóm, phân trang 10, sắp xếp, lưới/danh sách, hai thẻ tổng hợp.
- Lưu lịch sử kênh, lọc nguồn tắt; thêm 3 XCTest (43 ca).
- Bổ sung metadata runner và kiểm tra file trước khi giải mã PNG; chặn cập nhật latest nếu chưa duyệt QA thực tế.

**Kiểm thử**

- Đã xác minh 43 hàm test trong mã nguồn; chưa chạy XCTest native hoặc QA GUI cho 0.8.

**Còn thiếu**

- Ảnh 0.7 attempt 2 không hợp lệ. Chưa có ảnh/DMG 0.8.
- Chưa đạt 20 vòng QA thực tế, pixel parity, AI, Cast, Supabase và các backend nâng cao.

*Chưa có ảnh thật đúng revision 0.8.*

## CI 46713492157 — Build native và bằng chứng giao diện

2026-12-02T02:41:12.875604+00:00 · **Build success · công bố skipped · thiếu bằng chứng**

[Commit 4e6954b2](https://github.com/trisanghy/open-iptv-pro/commit/4e6954b26cd986a70f82de59c31e82254bd1883d) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46713492157) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46713492157-2/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Không đánh dấu vòng hoàn tất nếu thiếu ảnh thật hoặc DMG đúng commit.

*Không có ảnh cửa sổ thật hợp lệ (WindowServer và nội dung NSWindow đều thất bại).*

## CI 46713492157 — Build native và bằng chứng giao diện

2026-12-01T18:38:48.702362+00:00 · **Build success · công bố skipped · thiếu bằng chứng**

[Commit 4e6954b2](https://github.com/trisanghy/open-iptv-pro/commit/4e6954b26cd986a70f82de59c31e82254bd1883d) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46713492157) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46713492157-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Không đánh dấu vòng hoàn tất nếu thiếu ảnh thật hoặc DMG đúng commit.

*Không có ảnh cửa sổ thật hợp lệ (WindowServer và nội dung NSWindow đều thất bại).*

## CI 46713445524 — Build native và bằng chứng giao diện

2026-12-01T18:35:12.174897+00:00 · **Build abandoned · công bố skipped · thiếu bằng chứng**

[Commit 5acce4ed](https://github.com/trisanghy/open-iptv-pro/commit/5acce4ed82aeeeba09db7672e4792d45307d1c9e) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46713445524)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: abandoned; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Không đánh dấu vòng hoàn tất nếu thiếu ảnh thật hoặc DMG đúng commit.

*Không có ảnh đúng revision: build thất bại hoặc chưa có GUI trên runner.*

## 0.7 · binding fix — Sửa binding âm lượng và tỷ lệ khung hình

2026-12-01T18:20:02Z · **Đã commit · CI đang chờ**

[Commit 4e6954b2](https://github.com/trisanghy/open-iptv-pro/commit/4e6954b26cd986a70f82de59c31e82254bd1883d) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46713492157)

**Thay đổi**

- Dùng Binding trực tiếp vào PlayerController thay vì writable key path qua LibraryModel.

**Kiểm thử**

- Chờ build SwiftUI và 40 ca × 20 lượt.

**Còn thiếu**

- Chưa có ảnh và DMG đúng commit.

*Chờ ảnh thật đúng revision.*

## 0.7 — Dịch SVG và bố cục player Rust sang Swift native

2026-12-01T18:19:45Z · **Đã commit · CI đang chờ**

[Commit 5acce4ed](https://github.com/trisanghy/open-iptv-pro/commit/5acce4ed82aeeeba09db7672e4792d45307d1c9e) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46713445524)

**Thay đổi**

- Dịch 41 glyph SVG gốc thành Path/Canvas Swift; gắn vào sidebar và cụm điều khiển hiện có.
- Sidebar thu gọn 72, hàng 42, logo kênh 44, play 51; cụm player 65/59, EPG hai dòng, âm lượng, chọn nguồn chính/dự phòng.
- Kích hoạt NSWindow đúng tiến trình trước khi chụp CI.

**Kiểm thử**

- Chưa xác minh compile và ảnh.

**Còn thiếu**

- Cast/PiP và Live AI chưa port. Không xác nhận parity khi thiếu ảnh.

*Chờ ảnh thật đúng revision.*

## CI 46702902955 — Build native và bằng chứng giao diện

2026-12-01T17:39:26.478341+00:00 · **Build success · công bố skipped · thiếu bằng chứng**

[Commit 400c33b2](https://github.com/trisanghy/open-iptv-pro/commit/400c33b2d2a7e360eb33efced1e45fe35e2a4814) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46702902955) · [DMG](https://raw.githubusercontent.com/trisanghy/open-iptv-pro/experiment/swift-native-macos/docs/swift-changelog/artifacts/46702902955-1/OpenIPTVPro-SwiftLab-mac-arm64.dmg)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: success; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Không đánh dấu vòng hoàn tất nếu thiếu ảnh thật hoặc DMG đúng commit.

*Không có ảnh cửa sổ thật hợp lệ (WindowServer và nội dung NSWindow đều thất bại).*

## CI 46700106213 — Build native và bằng chứng giao diện

2026-12-01T17:26:21.689700+00:00 · **Build abandoned · công bố skipped · thiếu bằng chứng**

[Commit 8882d282](https://github.com/trisanghy/open-iptv-pro/commit/8882d28261da1db320defdf53962954c6d8b5a78) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46700106213)

**Thay đổi**

- Bản ghi bất biến theo workflow run và attempt.

**Kiểm thử**

- Native job: abandoned; bước công bố: skipped.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.
- Không đánh dấu vòng hoàn tất nếu thiếu ảnh thật hoặc DMG đúng commit.

*Không có ảnh đúng revision: build thất bại hoặc chưa có GUI trên runner.*

## 0.6 — Lưới kênh native và lưu bằng chứng từng phiên bản

2026-12-01T17:25:05Z · **Đã commit · chưa có kết quả CI**

[Commit 400c33b2](https://github.com/trisanghy/open-iptv-pro/commit/400c33b2d2a7e360eb33efced1e45fe35e2a4814) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46702902955)

**Thay đổi**

- Port browser dạng lưới/danh sách từ Rust: logo, nhóm, yêu thích, phân trang 20 kênh, lọc chung, sắp xếp và phát thật bằng LibraryModel.
- Lưu DMG, SHA-256, QA 20 vòng và ảnh PNG theo run/attempt, kiểm tra SHA nguồn, không ghi đè hồ sơ cũ.
- Chặn công bố DMG latest khi ảnh thật không hợp lệ; thêm phương pháp dự phòng lấy nội dung NSWindow từ ứng dụng chạy thật.
- Trang changelog lấy catalog mới từ nhánh Swift và ghép ảnh, DMG theo đúng commit.

**Kiểm thử**

- CI 46702902955 chưa hoàn thành.

**Còn thiếu**

- Chưa có bằng chứng ảnh thực tế hoặc DMG 0.6. Chưa xác nhận compile native; MultiView, Cast, Live AI vẫn thiếu.

*Chờ ảnh của đúng revision 0.6; không dùng ảnh cũ.*

## 0.5 — Port giao diện Rust: sidebar độc lập, transport và công cụ nhanh

2026-12-01T17:18:00Z · **Đã commit · CI chưa hoàn thành**

[Commit 22d0b8f0](https://github.com/trisanghy/open-iptv-pro/commit/22d0b8f0c426f326e273da73002e2a31add84ecc) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46701884833)

**Thay đổi**

- Đối chiếu renderer/index.html và các CSS Rust v23.8.149: tách thanh điều hướng khỏi danh sách kênh, lưu trạng thái thu gọn, tôn trọng Reduce Motion.
- Port bảng màu semantic, ô tìm kiếm, viền kênh chọn, cụm transport dưới video với Play 51 px, toolbar thích ứng độ rộng.
- Thu gọn EPG, thêm công cụ nhanh dùng các hành động hiện có, tăng phiên bản bundle 0.5.0.

**Kiểm thử**

- CI 46701884833 đã được tạo; 40 ca × 20 lượt theo workflow hiện hành, chưa có kết quả.

**Còn thiếu**

- Chưa có ảnh thật của 0.5; chưa xác nhận compile SwiftUI hoặc đánh giá tỷ lệ giao diện.
- Chưa port đầy đủ browser lưới, MultiView, Cast/PiP, Live AI và các màn hình còn thiếu.

*Chỉ chấp nhận ảnh cửa sổ thực tế từ build đúng commit, không dùng ảnh bản cũ.*

## 0.4 — Port trực tiếp module Rust: kiểm tra luồng, dữ liệu và bộ lọc ASR

2026-12-01T17:10:58Z · **Đã commit · CI đang chờ**

[Commit 8882d282](https://github.com/trisanghy/open-iptv-pro/commit/8882d28261da1db320defdf53962954c6d8b5a78) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46700106213)

**Thay đổi**

- Dịch link_checker.rs sang Swift: GET, master/media HLS, segment mới nhất, phân biệt 404/410 với 403, 4 luồng và hủy kiểm tra.
- Dịch primary_store.rs: giới hạn 64 MiB, lưu nguyên tử, giữ bản trước và phục hồi thư viện.
- Dịch bộ lọc ASR asr_quality.rs; chưa nối Live Caption. Ẩn thanh AVPlayer khi chưa chọn kênh.
- Thêm bảng ánh xạ 18 tệp Rust backend và 170 tệp renderer.

**Kiểm thử**

- Bổ sung 7 bài test, cấu hình 40 × 20 lượt. Kết quả CI chưa có.

**Còn thiếu**

- Chưa port strict DNS pinning của safe_network.rs, toàn bộ AI, Timeshift, Cast và giao diện tương đương. HLS mã hóa chưa có bằng chứng media được đánh dấu chưa rõ.

*Chờ ảnh thật đúng commit 0.4 trên macOS CI; không dùng ảnh cũ thay thế.*

## CI 46697194422 — Build native và bằng chứng giao diện

2026-12-01T17:07:01.904032+00:00 · **Build success · công bố success**

[Commit ace93ecc](https://github.com/trisanghy/open-iptv-pro/commit/ace93ecc078b3dcdf77aafdf461ad34ecf425184) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46697194422)

**Thay đổi**

- Bản ghi kết quả pipeline; xem vòng phát triển tương ứng theo commit.

**Kiểm thử**

- Native job: success; bước công bố: success. Xem log CI để biết chi tiết số test.

**Còn thiếu**

- Ảnh cửa sổ chính không thay thế QA từng chức năng hoặc kiểm thử trên máy người dùng.

*Ảnh trống/không đủ nội dung; chưa xác minh GUI.*

## 0.3 — EPG nâng cao, sắp xếp kênh và lịch ghi hình

2026-12-01T16:48:45Z · **CI đang chờ tại thời điểm ghi**

[Commit 654248ce](https://github.com/trisanghy/open-iptv-pro/commit/654248ce369c5b75de41a96cd22591cde32c938e) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46695693117)

**Thay đổi**

- Lịch theo kênh/ngày, cache EPG, ánh xạ XMLTV tự động/thủ công, thông tin phim/số tập.
- Hẹn ghi từ lịch, kéo thả kênh, sắp xếp và yêu thích từng kênh.

**Kiểm thử**

- 33 ca × 20 lượt được cấu hình; chưa có kết quả CI.

**Còn thiếu**

- Cần port AI trực tiếp, Cast, Supabase, Timeshift, proxy/codec và giao diện Rust.

*Chưa có ảnh của revision 0.3.*

## 0.2 · QA — Sửa chuyển link khi đứng hình

2026-12-01T16:42:29Z · **CI đang chờ tại thời điểm ghi**

[Commit 94de58a4](https://github.com/trisanghy/open-iptv-pro/commit/94de58a4288bddf903bfc8c7f0bdf08cd1d47445) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46694440543)

**Thay đổi**

- Watchdog theo đồng hồ độc lập, cập nhật trạng thái player và không tự phát nguồn đã tắt.

**Kiểm thử**

- 26 ca mỗi lượt được cấu hình; kết quả CI chưa xác nhận.

**Còn thiếu**

- Chưa xác minh video thực tế.

*Đang chờ bản build tương ứng.*

## 0.2 — Quản lý thư viện, sao lưu và DVR

2026-12-01T16:36:16Z · **CI thành công**

[Commit 959d0f20](https://github.com/trisanghy/open-iptv-pro/commit/959d0f2009eb491d993d9b9f4243246d6a7e6270) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46693181910)

**Thay đổi**

- Nhập dữ liệu Rust .iptvbackup; bật/tắt nguồn, làm mới playlist, tìm gần đúng và theo EPG, XMLTV gzip.
- DVR Swift sử dụng FFmpeg ngoài; chỉnh tỷ lệ khung hình, chuyển link và tua trong cửa sổ HLS.

**Kiểm thử**

- Build 46693181910 thành công; 23 × 20 kiểm thử lõi.

**Còn thiếu**

- DVR thực tế cần FFmpeg; chưa có Timeshift bộ đệm đầy đủ hoặc kiểm thử GUI.

*Chưa lưu ảnh chụp CI của bản 0.2.*

## 0.1 — Bản SwiftUI native đầu tiên

2026-12-01T16:05:25Z · **Đã build native**

[Commit 2c89f7f4](https://github.com/trisanghy/open-iptv-pro/commit/2c89f7f499673fc6944d6eec168ff6da0866020f) · [CI](https://github.com/trisanghy/open-iptv-pro/actions/runs/46686946929)

**Thay đổi**

- SwiftUI/AVKit độc lập, nhập M3U, yêu thích, XMLTV, tìm không dấu, chống sleep.

**Kiểm thử**

- Native build thành công, 20 × 20 kiểm thử lõi; bước phát hành ban đầu bị lỗi.

**Còn thiếu**

- Chưa đạt toàn bộ giao diện, AI, DVR, Timeshift, Cast và Supabase.

*Không có ảnh CI lưu trữ đúng commit này.*

---

### Quy trình cập nhật

Thêm một JSON mới vào rounds/ theo ví dụ có sẵn (kind, version, date ISO UTC, sha, title, status, changes, tests, gaps, images, imageNote, ci, dmg tùy chọn). CI tự thêm builds/; không sửa/xóa vòng cũ. Mỗi ảnh phải là PNG thật, đúng revision, đặt trong screenshots/; ghi nguồn chụp, màn hình và thời điểm vào caption. Chạy `python3 scripts/build-swift-changelog.py` từ gốc repo.
