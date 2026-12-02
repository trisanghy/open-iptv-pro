# Open IPTV Pro — Panduan Bahasa Indonesia

## 🌐 Pilih bahasa

[**🇻🇳 Tiếng Việt**](../../README.md)　·　[**🇬🇧 English**](README.en.md)　·　[**🇨🇳 简体中文**](README.zh.md)　·　[**🇯🇵 日本語**](README.ja.md)  
[**🇰🇷 한국어**](README.ko.md)　·　[**🇫🇷 Français**](README.fr.md)　·　[**🇩🇪 Deutsch**](README.de.md)　·　[**🇪🇸 Español**](README.es.md)  
[**🇧🇷 Português**](README.pt.md)　·　[**🇹🇭 ไทย**](README.th.md)　·　**🇮🇩 Bahasa Indonesia**　·　[**🇷🇺 Русский**](README.ru.md)


> International quick-start summary. The Vietnamese README is the complete technical reference; check current GitHub Releases for exact versions and capabilities.

> **Mobile Beta (Android/iOS):** edisi Capacitor dikembangkan secara terpisah dari Electron dan Rust/Tauri Desktop sehingga fiturnya tidak sama. APK Android bertanda tangan debug hanya untuk pengujian. IPA iOS belum ditandatangani dan memerlukan sertifikat serta provisioning Apple yang sah agar dapat dipasang.

## Instal atau perbarui dengan satu perintah

Tutup aplikasi dahulu. Tanpa alat tambahan: unduh Stable, verifikasi SHA-256, instal, buat pintasan desktop dan buka aplikasi. Konfirmasi Windows/UAC dan izin macOS manual. Rust memerlukan paket Stable terbit; tanda tangan tidak valid menghentikan instalasi.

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


## Ringkasan

Open IPTV Pro adalah pemutar IPTV dan pengelola playlist M3U sumber terbuka untuk Web, Windows, dan macOS. Ini proyek pribadi; pengguna menyediakan sumber M3U/EPG yang memiliki hak akses. Aplikasi tidak menyediakan kanal atau langganan.

Open IPTV Pro memiliki edisi terpisah untuk Web, Windows/macOS, serta Android/iOS dan tidak menyertakan kanal atau langganan.

## Edisi dan platform

Rust/Tauri Desktop dan Electron Desktop adalah dua edisi utama yang setara. Rust memakai WebView sistem; Electron menyertakan Chromium. Kode saat ini: Rust/Tauri 23.8.154 dan Electron 4.23.77. Lihat Releases Latest untuk pemasang Stable yang sudah diterbitkan; versi sumber bukan otomatis Stable.

Desktop: Whisper/PhoWhisper dan ONNX Qwen3-ASR, segmentasi suara adaptif, terjemahan offline, TTS asli/terjemahan terpisah, menjaga layar aktif saat video diputar, pencarian/rekomendasi kanal, progres EPG dan 17 bahasa UI. Web: pemuatan logo di latar, kode TV enam digit, PiP/Cast/AirPlay sesuai peramban.

[Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Release manifest](../DUAL_STABLE_V4_23_77.md)

- **Web Online — Peramban:** [Buka pemutar](https://trisanghy.github.io/open-iptv-pro/), tanpa instalasi; batas CORS, codec, dan DRM tetap berlaku.
- **Electron Desktop — Windows/macOS:** [Installer resmi](https://github.com/trisanghy/open-iptv-pro/releases/latest).
- **Rust/Tauri Desktop — Windows/macOS:** [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) · [Desktop editions](../DESKTOP_EDITIONS.md).
- **Mobile Capacitor Beta — Android/iOS:** [APK debug / IPA belum ditandatangani](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fmobile-capacitor-4211), [kode sumber Mobile](../../mobile/) dan [panduan instalasi](../MOBILE_ANDROID_IOS.md).


### macOS: pasang atau perbarui Electron Stable melalui Terminal

[Latest Stable / SHA-256](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Desktop editions](../DESKTOP_EDITIONS.md) · [Installation details](../../README.md)

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; chmod u+x "$p"; /bin/bash "$p"'
```

## Fitur utama

- Impor file M3U atau URL yang diizinkan, kelola grup, cari kanal, dan simpan favorit.
- Gabungkan kanal yang sama sambil mempertahankan tautan cadangan yang benar-benar berbeda.
- Lihat jadwal EPG jika data XMLTV cocok dengan kanal.
- Atur volume, layar penuh, dan PiP; AirPlay/Cast bergantung pada perangkat.
- Sebagian edisi desktop menyediakan perekaman, timeshift, subtitle, terjemahan, dan TTS.
- Simpan pengaturan lokal, cadangkan data, serta sinkronkan Web bila cloud dikonfigurasi.

## Memulai

1. Buka pemutar Web atau unduh installer yang sesuai dengan OS dan CPU.
2. Baca pemberitahuan hak cipta lalu impor hanya playlist M3U yang berhak Anda gunakan.
3. Pilih kanal melalui grup, pencarian, favorit, atau riwayat.
4. Atur EPG, tema, dan tautan alternatif jika perlu.
5. Cadangkan data sebelum pembaruan atau pindah perangkat.

## Unduhan

- [Open IPTV Pro Web](https://trisanghy.github.io/open-iptv-pro/)
- [Windows/macOS installers and checksums](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Current project homepage in Bahasa Indonesia](https://trisanghy.github.io/?lang=id)
- [Desktop editions guide](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## Tangkapan layar

Galeri Web 19/11/2026: Chromium dan perangkat seluler simulasi, bukan tangkapan layar desktop terbaru atau ponsel nyata.

[Web gallery](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery)

## Kompatibilitas dan masalah

Pemutaran dapat gagal akibat CORS, autentikasi, HTTPS, DRM, codec, atau aturan server. Kegagalan browser belum tentu berarti stream mati. Gambar iOS/Android berasal dari emulasi perangkat browser, bukan ponsel asli.

## Menjalankan sumber

Untuk menjalankan sumber Electron diperlukan Node.js 22+: `npm install --no-audit --no-fund`, `npm test`, `npm start`. Lihat README bahasa Vietnam untuk informasi lengkap.

- [Electron source / README](https://github.com/trisanghy/open-iptv-pro)
- [Web Online branch](https://github.com/trisanghy/open-iptv-pro/tree/web/online)
- [Rust/Tauri Desktop source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)

## Hak konten dan penafian

Pengembang hanya menyediakan perangkat lunak, bukan kanal, konten, langganan, atau hak siar. Pengguna bertanggung jawab atas sumber legal, rekaman, akun, dan pencadangan. Perangkat lunak disediakan APA ADANYA sejauh diizinkan hukum.

**[Original copyright notice](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md) · [MIT License](https://github.com/trisanghy/open-iptv-pro/blob/main/LICENSE) · [Third-party notices](https://github.com/trisanghy/open-iptv-pro/blob/main/THIRD_PARTY_NOTICES.md)**

## Bantuan dan kode sumber

[GitHub Issues](https://github.com/trisanghy/open-iptv-pro/issues) · [Full Vietnamese README](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Project homepage](https://trisanghy.github.io/?lang=id)

*This translated guide is informational; applicable law, the license, and the original copyright notice take precedence.*
