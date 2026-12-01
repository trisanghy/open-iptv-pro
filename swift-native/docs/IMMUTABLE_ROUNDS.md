# Swift Lab: quy tắc bất biến theo vòng sửa

- Chỉ thay đổi nhánh experiment/swift-native-macos; không force-push, không sửa Rust/main.
- Mỗi vòng có version bundle riêng, commit mới và JSON rounds riêng. Không ghi đè JSON, ảnh, DMG hoặc kết quả kiểm thử cũ.
- Chụp ảnh thật từ binary macOS đúng commit. Không dùng ảnh minh họa, ảnh build cũ hay ảnh desktop không liên quan.
- CI lưu DMG, SHA-256, QA 20 vòng và ảnh PNG theo run ID + attempt, xác minh QA SHA đúng mã nguồn. File archive là write-once.
- Không quảng bá DMG mới qua launcher khi thiếu ảnh thật hoặc kiểm thử thất bại. Vòng thiếu bằng chứng phải được đánh dấu chưa hoàn tất; không tuyên bố parity.
- Trang https://trisanghy.github.io/swift/ hiển thị catalog nguồn và liên kết ảnh, DMG theo phiên bản, không chỉ đường dẫn latest.
- Nếu ảnh lỗi, ghi nguyên nhân và sửa capture hoặc chạy lại CI thành attempt mới. Không thay thế lịch sử cũ.
