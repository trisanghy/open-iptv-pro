# Phát triển IPTV Studio trong Open IPTV Pro

Mã nguồn chính thức: [nhánh iptv-studio](https://github.com/trisanghy/open-iptv-pro/tree/iptv-studio). Repository độc lập đã ngừng phát triển. Không tạo repo mới, không push vào main.

```bash
git clone --branch iptv-studio --single-branch https://github.com/trisanghy/open-iptv-pro.git IPTV-Studio
cd IPTV-Studio
# After reviewing changes and excluding private data:
bash tools/update_github.sh
```

Đây là lệnh dành cho nhà phát triển, không phải trình cài người dùng. Giữ token, playlist, Gist và log riêng tư ngoài Git. Không force-push. Stable chỉ phát hành theo chính sách repo chính.
