# Open IPTV Pro — International guide

## 🌐 Choose language

[**🇻🇳 Tiếng Việt**](../../README.md)　·　**🇬🇧 English**　·　[**🇨🇳 简体中文**](README.zh.md)　·　[**🇯🇵 日本語**](README.ja.md)  
[**🇰🇷 한국어**](README.ko.md)　·　[**🇫🇷 Français**](README.fr.md)　·　[**🇩🇪 Deutsch**](README.de.md)　·　[**🇪🇸 Español**](README.es.md)  
[**🇧🇷 Português**](README.pt.md)　·　[**🇹🇭 ไทย**](README.th.md)　·　[**🇮🇩 Bahasa Indonesia**](README.id.md)　·　[**🇷🇺 Русский**](README.ru.md)


> This is the international quick-start guide. The Vietnamese README remains the complete technical reference; version numbers and features should always be confirmed against current Releases.

> **Mobile Beta (Android/iOS):** This independent Capacitor edition is not feature-identical to Electron or Rust/Tauri Desktop. The Android package is a debug-signed APK for testing. The iOS IPA is unsigned and cannot be installed until it has valid Apple signing and provisioning.

## Install or update with one command

Quit the app first. No extra tools required. Downloads and verifies the latest Stable, installs, creates a desktop shortcut and launches. Windows setup/UAC and macOS privacy permissions require manual approval. Rust requires a published Stable asset; invalid macOS signatures stop installation.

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


## Overview

Open IPTV Pro is a personal, open-source IPTV player and playlist manager for Web, Windows, and macOS. You provide your own lawfully accessible M3U playlists and EPG sources; the app does not bundle channels or subscriptions.

Open IPTV Pro offers separate Web, Windows/macOS and Android/iOS editions. The project does not bundle television channels or subscriptions.

## Editions and supported platforms

Rust/Tauri Desktop and Electron Desktop are equal primary editions. Rust uses the system WebView; Electron bundles Chromium. Current source: Rust/Tauri 23.8.154 and Electron 4.23.77. For published Stable installers, check Releases Latest; a source version is not automatically Stable.

Desktop updates: Whisper/PhoWhisper and ONNX Qwen3-ASR, adaptive speech segmentation, offline translation, separate original/translated TTS, playback awake, unified channel recommendations and search, detailed EPG progress, 17 UI languages. Web supports background logo loading, TV pairing by six-digit code and browser-dependent PiP/Cast/AirPlay.

[Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Release manifest](../DUAL_STABLE_V4_23_77.md)

- **Web Online — Browser:** [Open player](https://trisanghy.github.io/open-iptv-pro/), no installation; browser CORS/codec/DRM restrictions apply.
- **Electron Desktop — Windows/macOS:** [Official installers](https://github.com/trisanghy/open-iptv-pro/releases/latest).
- **Rust/Tauri Desktop — Windows/macOS:** [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) · [Desktop editions](../DESKTOP_EDITIONS.md).
- **Mobile Capacitor Beta — Android/iOS:** [APK debug / unsigned IPA release](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fmobile-capacitor-4211); [Mobile source](../../mobile/) and [installation guide](../MOBILE_ANDROID_IOS.md).


### macOS: install or update Electron Stable from Terminal

[Latest Stable / SHA-256](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Desktop editions](../DESKTOP_EDITIONS.md) · [Installation details](../../README.md)

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; chmod u+x "$p"; /bin/bash "$p"'
```

## Main features

- Import local M3U files or authorized M3U URLs, organize groups, search channels, and mark favorites.
- Merge matching channels carefully and retain distinct, genuine fallback stream URLs.
- Browse EPG/XMLTV schedules when your source supplies matching program information.
- Switch streams, control volume, fullscreen, and PiP; AirPlay/Cast depend on your browser and devices.
- Electron/Rust/Tauri Desktop may offer FFmpeg, recording, timeshift, caption, translation, or TTS workflows depending on edition and available models.
- Save local settings, back up playlists, and use account sync on the Web when cloud service is configured.

## Getting started

1. Choose the browser player or an installer matching your CPU and operating system.
2. Read and confirm the content-rights notice; import an M3U file or URL you are authorized to use.
3. Browse channels by group, search, favorites, or recently watched items.
4. Optionally add XMLTV EPG, customize the theme and player, and configure supported backup streams.
5. Back up your playlists and settings before updates or moving to another device.

## Downloads

- [Open IPTV Pro Web](https://trisanghy.github.io/open-iptv-pro/)
- [Windows/macOS installers and checksums](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Current project homepage in English](https://trisanghy.github.io/?lang=en)
- [Desktop editions guide](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## Screenshots

Archived Web gallery (19 Nov 2026): Chromium desktop and simulated mobile views; not screenshots of the current desktop candidates or physical phones.

[Web gallery](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery)

## Compatibility and troubleshooting

Streams may fail because of network restrictions, authentication, server policy, CORS, incompatible codecs, mixed HTTP/HTTPS, DRM, or autoplay limitations. A browser playback failure alone does not prove a stream is offline. iOS/Android screenshot samples are browser-device emulations, not proof of Safari or native-app support.

## Build from source

To run the Electron desktop source (Node.js 22+), use `npm install --no-audit --no-fund`, `npm test`, then `npm start`. Consult the Vietnamese master README and build documentation for the current build scripts and release safeguards.

- [Electron source / README](https://github.com/trisanghy/open-iptv-pro)
- [Web Online branch](https://github.com/trisanghy/open-iptv-pro/tree/web/online)
- [Rust/Tauri Desktop source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)

## Content rights and disclaimer

The author provides software tools, not television channels, subscriptions, streaming rights, or guarantees. You must have permission to access, play, record, or redistribute every source you add. You are responsible for playlists, EPG, credentials, recordings, account information, and backups. Software is provided “AS IS”; exclusions apply only to the extent allowed by law. See the MIT license and copyright notice.

**[Original copyright notice](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md) · [MIT License](https://github.com/trisanghy/open-iptv-pro/blob/main/LICENSE) · [Third-party notices](https://github.com/trisanghy/open-iptv-pro/blob/main/THIRD_PARTY_NOTICES.md)**

## Support and source code

[GitHub Issues](https://github.com/trisanghy/open-iptv-pro/issues) · [Full Vietnamese README](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Project homepage](https://trisanghy.github.io/?lang=en)

*This translated guide is informational; applicable law, the license, and the original copyright notice take precedence.*
