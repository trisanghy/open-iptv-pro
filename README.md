# Open IPTV Pro — Samsung TV / Tizen

**Nhánh chính thức: `tizen-wgt-installer` · Source 0.1.52**

[README dự án](https://github.com/trisanghy/open-iptv-pro) · [Tizen Native WGT](tizen-native/README.md) · [TizenBrew](tizenbrew/README.md) · [CI](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Atizen-wgt-installer)

Ứng dụng TV độc lập sử dụng remote, EPG và chi tiết chương trình, HLS/DASH/MPEG-TS, Samsung AVPlay dự phòng, quản lý nguồn qua QR và các giao diện TV. TizenBrew và WGT native là hai hình thức khác nhau; dữ liệu riêng.

## Trạng thái cài đặt

Chưa có WGT Stable đã ký và kiểm thử trên TV thật. Mã nguồn và mọi phát triển mới tập trung trong repository này. Bản dựng WGT chưa ký chỉ là artifact, không phải bộ cài hợp lệ. [Build WGT](https://github.com/trisanghy/open-iptv-pro/actions/workflows/verify-tizen-wgt-installer.yml).

TizenBrew Installer chọn asset WGT từ Releases Latest; trang Latest của repo chính dành cho Stable Desktop. Không nhập repo chính vào TizenBrew Installer khi chưa có cơ chế phân phối WGT tương thích. Không thay Latest Desktop bằng WGT riêng. Chỉ công bố WGT sau xác minh chữ ký, thử trên TV thật và duyệt chính sách Stable từ main. Chưa thực hiện phát hành hoặc cài đặt.

## Phát triển

```bash
python3 tizen-native/build.py
```

Cần các thư viện media theo workflow, Python 3 cho build, Tizen Studio và chứng chỉ Samsung TV có DUID của TV khi ký. Không gửi chứng chỉ, khóa riêng, token hay playlist riêng lên GitHub. [Hướng dẫn ký/cài qua Wi-Fi](tizen-native/README.md).

Mã nguồn cũ và lịch sử không bị xóa. Repo Tizen độc lập chỉ còn là đường dẫn di trú. [Chính sách release](AGENTS.md).
