# Open IPTV Pro — คู่มือภาษาไทย

## 🌐 เลือกภาษา

[**🇻🇳 Tiếng Việt**](../../README.md)　·　[**🇬🇧 English**](README.en.md)　·　[**🇨🇳 简体中文**](README.zh.md)　·　[**🇯🇵 日本語**](README.ja.md)  
[**🇰🇷 한국어**](README.ko.md)　·　[**🇫🇷 Français**](README.fr.md)　·　[**🇩🇪 Deutsch**](README.de.md)　·　[**🇪🇸 Español**](README.es.md)  
[**🇧🇷 Português**](README.pt.md)　·　**🇹🇭 ไทย**　·　[**🇮🇩 Bahasa Indonesia**](README.id.md)　·　[**🇷🇺 Русский**](README.ru.md)


> International quick-start summary. The Vietnamese README is the complete technical reference; check current GitHub Releases for exact versions and capabilities.

> **Mobile Beta (Android/iOS):** รุ่น Capacitor พัฒนาแยกจาก Electron และ Rust/Tauri Desktop จึงไม่มีฟีเจอร์เหมือนกันทั้งหมด APK Android ลงลายเซ็นแบบ debug เพื่อทดสอบ ส่วน IPA ของ iOS ยังไม่ลงลายเซ็น ต้องมีใบรับรองและ provisioning ของ Apple ที่ถูกต้องก่อนติดตั้ง

## ติดตั้งหรืออัปเดตด้วยคำสั่งเดียว

ปิดแอปก่อนอัปเดต ไม่ต้องใช้เครื่องมือเพิ่ม ดาวน์โหลด Stable ตรวจสอบ SHA-256 ติดตั้ง สร้างทางลัดและเปิดแอป ยืนยัน UAC และสิทธิ์ macOS เอง Rust ต้องมีไฟล์ Stable ที่เผยแพร่แล้ว ลายเซ็นไม่ถูกต้องจะหยุดติดตั้ง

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


## ภาพรวม

Open IPTV Pro เป็นเครื่องเล่น IPTV และตัวจัดการรายการ M3U แบบโอเพนซอร์สสำหรับเว็บ Windows และ macOS ซึ่งพัฒนาเป็นโครงการส่วนบุคคล ผู้ใช้ต้องจัดหาแหล่ง M3U/EPG ที่มีสิทธิ์ใช้งานเอง แอปไม่มีช่องหรือแพ็กเกจทีวีให้

Open IPTV Pro มีรุ่นแยกสำหรับ Web, Windows/macOS และ Android/iOS โดยไม่มีช่องทีวีหรือแพ็กเกจสมัครสมาชิกให้

## รุ่นและแพลตฟอร์ม

Rust/Tauri Desktop และ Electron Desktop เป็นรุ่นเดสก์ท็อปหลักที่เท่าเทียมกัน Rust ใช้ WebView ของระบบ ส่วน Electron ใช้ Chromium ซอร์สปัจจุบันคือ Rust/Tauri 23.8.154 และ Electron 4.23.77 ตรวจสอบตัวติดตั้ง Stable ที่เผยแพร่แล้วจาก Releases Latest เวอร์ชันซอร์สไม่ได้หมายความว่าเป็น Stable

เดสก์ท็อป: Whisper/PhoWhisper และ ONNX Qwen3-ASR การแบ่งช่วงเสียงแบบปรับได้ แปลออฟไลน์ TTS ต้นฉบับและคำแปลแยกกัน ป้องกันพักเครื่องระหว่างเล่น ค้นหาและแนะนำช่อง แสดงความคืบหน้า EPG และ UI 17 ภาษา Web: โหลดโลโก้เบื้องหลัง จับคู่ TV ด้วยรหัส 6 หลัก และ PiP/Cast/AirPlay ตามเบราว์เซอร์

[Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Release manifest](../DUAL_STABLE_V4_23_77.md)

- **Web Online — เบราว์เซอร์:** [เปิดเครื่องเล่น](https://trisanghy.github.io/open-iptv-pro/) ไม่ต้องติดตั้ง แต่มีข้อจำกัด CORS โคเดกและ DRM
- **Electron Desktop — Windows/macOS:** [ตัวติดตั้งอย่างเป็นทางการ](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- **Rust/Tauri Desktop — Windows/macOS:** [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) · [Desktop editions](../DESKTOP_EDITIONS.md).
- **Mobile Capacitor Beta — Android/iOS:** [APK debug / IPA ไม่ได้ลงลายเซ็น](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fmobile-capacitor-4211), [ซอร์สโค้ด](../../mobile/) และ[คู่มือติดตั้ง](../MOBILE_ANDROID_IOS.md)


### macOS: ติดตั้งหรืออัปเดต Electron Stable ผ่าน Terminal

[Latest Stable / SHA-256](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Desktop editions](../DESKTOP_EDITIONS.md) · [Installation details](../../README.md)

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; chmod u+x "$p"; /bin/bash "$p"'
```

## ฟีเจอร์หลัก

- นำเข้าไฟล์ M3U หรือ URL ที่ได้รับอนุญาต จัดกลุ่ม ค้นหาและบันทึกรายการโปรด
- รวมช่องที่ซ้ำกันและเก็บลิงก์สำรองที่แตกต่างกันจริง
- ดูผังรายการ EPG เมื่อข้อมูล XMLTV ตรงกับช่อง
- ปรับเสียง เต็มจอและ PiP; AirPlay/Cast ขึ้นกับอุปกรณ์ที่รองรับ
- เดสก์ท็อปบางรุ่นมีบันทึกวิดีโอ ย้อนเวลา คำบรรยาย แปลภาษา และ TTS
- บันทึกการตั้งค่าในเครื่อง สำรองข้อมูล และซิงค์บนเว็บเมื่อกำหนดค่าคลาวด์

## เริ่มต้นใช้งาน

1. เปิดเครื่องเล่นเว็บหรือดาวน์โหลดตัวติดตั้งที่ตรงกับระบบและ CPU
2. อ่านคำเตือนเรื่องสิทธิ์และเพิ่ม M3U ที่คุณมีสิทธิ์ใช้งาน
3. เลือกช่องจากกลุ่ม ค้นหา รายการโปรด หรือประวัติ
4. ตั้งค่า EPG ธีม และลิงก์สำรองตามต้องการ
5. สำรองข้อมูลก่อนอัปเดตหรือเปลี่ยนอุปกรณ์

## ดาวน์โหลด

- [Open IPTV Pro Web](https://trisanghy.github.io/open-iptv-pro/)
- [Windows/macOS installers and checksums](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Current project homepage in ไทย](https://trisanghy.github.io/?lang=th)
- [Desktop editions guide](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## ภาพหน้าจอ

แกลเลอรี Web วันที่ 19/11/2026 จาก Chromium และการจำลองมือถือ ไม่ใช่ภาพรุ่นเดสก์ท็อปล่าสุดหรือโทรศัพท์จริง

[Web gallery](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery)

## ความเข้ากันได้และปัญหา

การเล่นอาจล้มเหลวจาก CORS การยืนยันตัวตน HTTPS DRM โคเดก หรือข้อกำหนดเซิร์ฟเวอร์ ข้อผิดพลาดบนเว็บไม่ได้หมายความว่าสตรีมเสียเสมอไป ภาพ iOS/Android เป็นการจำลองอุปกรณ์ในเบราว์เซอร์

## รันจากซอร์ส

หากเรียกใช้ Electron จากซอร์สต้องใช้ Node.js 22+ และคำสั่ง `npm install --no-audit --no-fund`, `npm test`, `npm start` ดูรายละเอียดใน README ฉบับเวียดนาม

- [Electron source / README](https://github.com/trisanghy/open-iptv-pro)
- [Web Online branch](https://github.com/trisanghy/open-iptv-pro/tree/web/online)
- [Rust/Tauri Desktop source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)

## สิทธิ์และข้อจำกัดความรับผิด

ผู้พัฒนาจัดหาเฉพาะเครื่องมือ ไม่ได้จัดหาช่อง เนื้อหา แพ็กเกจ หรือสิทธิ์การรับชม ผู้ใช้รับผิดชอบการตรวจสอบสิทธิ์ของแหล่งข้อมูลและดูแลบัญชี การบันทึก และการสำรองข้อมูล ซอฟต์แวร์ให้ใช้งานตามสภาพภายใต้กฎหมายที่เกี่ยวข้อง

**[Original copyright notice](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md) · [MIT License](https://github.com/trisanghy/open-iptv-pro/blob/main/LICENSE) · [Third-party notices](https://github.com/trisanghy/open-iptv-pro/blob/main/THIRD_PARTY_NOTICES.md)**

## ความช่วยเหลือและซอร์สโค้ด

[GitHub Issues](https://github.com/trisanghy/open-iptv-pro/issues) · [Full Vietnamese README](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Project homepage](https://trisanghy.github.io/?lang=th)

*This translated guide is informational; applicable law, the license, and the original copyright notice take precedence.*
