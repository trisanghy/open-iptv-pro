# Open IPTV Pro — 中文使用指南

## 🌐 选择语言

[**🇻🇳 Tiếng Việt**](../../README.md)　·　[**🇬🇧 English**](README.en.md)　·　**🇨🇳 简体中文**　·　[**🇯🇵 日本語**](README.ja.md)  
[**🇰🇷 한국어**](README.ko.md)　·　[**🇫🇷 Français**](README.fr.md)　·　[**🇩🇪 Deutsch**](README.de.md)　·　[**🇪🇸 Español**](README.es.md)  
[**🇧🇷 Português**](README.pt.md)　·　[**🇹🇭 ไทย**](README.th.md)　·　[**🇮🇩 Bahasa Indonesia**](README.id.md)　·　[**🇷🇺 Русский**](README.ru.md)


> International quick-start summary. The Vietnamese README is the complete technical reference; check current GitHub Releases for exact versions and capabilities.

> **移动端测试版（Android/iOS）：** Capacitor 版本独立开发，功能不等同于 Electron 或 Rust/Tauri Desktop。Android 提供仅用于测试的调试签名 APK。iOS 提供未签名 IPA，必须使用有效 Apple 证书和 provisioning 配置才能安装。

## 一条命令安装或更新

更新前退出应用。无需额外工具。下载 Stable、验证 SHA-256、安装、创建桌面快捷方式并打开应用。Windows/UAC 和 macOS 权限需要手动确认。Rust 需要已发布的 Stable 安装包；签名无效时停止。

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


## 项目简介

Open IPTV Pro 是适用于网页、Windows 和 macOS 的个人开源 IPTV 播放器及播放列表管理工具。频道与 M3U/EPG 数据须由用户自行提供并确认拥有合法使用权；本项目不提供电视套餐或频道。

Open IPTV Pro 分别提供 Web、Windows/macOS 和 Android/iOS 版本；不附带电视频道或订阅服务。

## 版本与平台

Rust/Tauri Desktop 与 Electron Desktop 是地位平等的两个主要桌面版本。Rust 使用系统 WebView，Electron 内置 Chromium。当前源码版本：Rust/Tauri 23.8.154、Electron 4.23.77。已发布的 Stable 安装包以 Releases Latest 为准，源码版本并不自动等于 Stable。

桌面端：Whisper/PhoWhisper 与 ONNX Qwen3-ASR、自适应语音分段、离线翻译、原文与译文独立 TTS、播放时防休眠、频道搜索与推荐、EPG 进度、17 种界面语言。Web：后台加载台标、六位码电视配对，以及取决于浏览器的 PiP/Cast/AirPlay。

[Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Release manifest](../DUAL_STABLE_V4_23_77.md)

- **Web Online — 浏览器：** [打开播放器](https://trisanghy.github.io/open-iptv-pro/)，无需安装，但受 CORS、编解码器和 DRM 限制。
- **Electron Desktop — Windows/macOS：** [官方安装包](https://github.com/trisanghy/open-iptv-pro/releases/latest)。
- **Rust/Tauri Desktop — Windows/macOS:** [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) · [Desktop editions](../DESKTOP_EDITIONS.md).
- **Mobile Capacitor 测试版 — Android/iOS：** [Android 调试 APK / iOS 未签名 IPA](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fmobile-capacitor-4211)、[移动端源码](../../mobile/)及[安装指南](../MOBILE_ANDROID_IOS.md)。


### macOS：通过 Terminal 安装或更新 Electron Stable

[Latest Stable / SHA-256](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Desktop editions](../DESKTOP_EDITIONS.md) · [Installation details](../../README.md)

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; chmod u+x "$p"; /bin/bash "$p"'
```

## 主要功能

- 导入 M3U 文件或授权的 URL，管理分组、搜索频道及收藏。
- 合并重复频道，保留真实且不同的备用播放地址。
- 支持匹配 XMLTV 数据时显示当前及后续 EPG 节目。
- 支持音量、全屏、画中画等操作；AirPlay/Cast 取决于设备兼容性。
- 部分桌面版本提供录制、时移、字幕、翻译及 TTS 等扩展功能。
- 支持本地设置和备份；配置云服务后网页版本可同步数据。

## 快速入门

1. 选择网页播放器或与电脑系统和处理器匹配的安装程序。
2. 阅读版权提示，导入您拥有使用权的 M3U 文件或链接。
3. 使用分组、搜索、收藏或最近观看选择频道。
4. 按需设置 EPG、外观和备用线路。
5. 更新或换机前请备份播放列表和设置。

## 软件下载

- [Open IPTV Pro Web](https://trisanghy.github.io/open-iptv-pro/)
- [Windows/macOS installers and checksums](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Current project homepage in 简体中文](https://trisanghy.github.io/?lang=zh)
- [Desktop editions guide](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## 界面截图

2026 年 11 月 19 日的 Web 图库为 Chromium 桌面和模拟移动端截图，并非当前桌面候选版或真机截图。

[Web gallery](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery)

## 兼容性与排错

若无法播放，请检查 CORS、服务器鉴权、HTTPS、DRM、编解码器和网络策略；浏览器错误并不一定表示流已经失效。iOS/Android 截图来自浏览器设备模拟，并非真机测试。

## 从源码运行

Electron 源码需要 Node.js 22+；可运行 `npm install --no-audit --no-fund`、`npm test` 和 `npm start`。详情请参阅越南语完整版及构建文档。

- [Electron source / README](https://github.com/trisanghy/open-iptv-pro)
- [Web Online branch](https://github.com/trisanghy/open-iptv-pro/tree/web/online)
- [Rust/Tauri Desktop source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)

## 版权和免责声明

软件作者仅提供播放工具，不提供内容、版权授权或订阅。用户须自行确保所有播放列表、频道、节目单和录制行为合法，并管理好账号和备份。软件按“现状”提供，责任限制以适用法律允许范围为准。

**[Original copyright notice](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md) · [MIT License](https://github.com/trisanghy/open-iptv-pro/blob/main/LICENSE) · [Third-party notices](https://github.com/trisanghy/open-iptv-pro/blob/main/THIRD_PARTY_NOTICES.md)**

## 支持与源代码

[GitHub Issues](https://github.com/trisanghy/open-iptv-pro/issues) · [Full Vietnamese README](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Project homepage](https://trisanghy.github.io/?lang=zh)

*This translated guide is informational; applicable law, the license, and the original copyright notice take precedence.*
