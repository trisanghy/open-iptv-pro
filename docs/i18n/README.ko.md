# Open IPTV Pro — 한국어 안내

## 🌐 언어 선택

[**🇻🇳 Tiếng Việt**](../../README.md)　·　[**🇬🇧 English**](README.en.md)　·　[**🇨🇳 简体中文**](README.zh.md)　·　[**🇯🇵 日本語**](README.ja.md)  
**🇰🇷 한국어**　·　[**🇫🇷 Français**](README.fr.md)　·　[**🇩🇪 Deutsch**](README.de.md)　·　[**🇪🇸 Español**](README.es.md)  
[**🇧🇷 Português**](README.pt.md)　·　[**🇹🇭 ไทย**](README.th.md)　·　[**🇮🇩 Bahasa Indonesia**](README.id.md)　·　[**🇷🇺 Русский**](README.ru.md)


> International quick-start summary. The Vietnamese README is the complete technical reference; check current GitHub Releases for exact versions and capabilities.

> **모바일 베타(Android/iOS):** Capacitor 버전은 Electron 및 Rust/Tauri Desktop과 별도로 개발되며 기능이 동일하지 않습니다. Android APK는 테스트용 디버그 서명 파일입니다. iOS IPA는 서명되지 않았으므로 유효한 Apple 인증서와 프로비저닝 없이는 설치할 수 없습니다.

## 한 명령으로 설치 또는 업데이트

업데이트 전 앱을 종료하세요. 추가 도구 없이 Stable 다운로드, SHA-256 확인, 설치, 바탕 화면 바로가기 생성 및 실행. Windows/UAC와 macOS 권한은 수동 승인 필요. Rust Stable 파일이 없거나 서명이 잘못되면 중단합니다.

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


## 개요

Open IPTV Pro는 Web, Windows, macOS에서 사용하는 개인 오픈 소스 IPTV 플레이어 및 재생 목록 관리자입니다. M3U/EPG와 콘텐츠 이용 권한은 사용자가 직접 준비해야 하며 채널이나 구독 서비스는 제공하지 않습니다.

Open IPTV Pro는 Web, Windows/macOS, Android/iOS용 별도 버전을 제공합니다. TV 채널이나 구독은 포함되지 않습니다.

## 버전 및 플랫폼

Rust/Tauri Desktop과 Electron Desktop은 동등한 주요 데스크톱 에디션입니다. Rust는 시스템 WebView, Electron은 Chromium을 사용합니다. 현재 소스는 Rust/Tauri 23.8.154 및 Electron 4.23.77입니다. 공개된 Stable 설치 파일은 Releases Latest에서 확인하세요. 소스 버전만으로 Stable이 되는 것은 아닙니다.

데스크톱: Whisper/PhoWhisper 및 ONNX Qwen3-ASR, 적응형 음성 분할, 오프라인 번역, 원문·번역 TTS 분리, 재생 중 절전 방지, 채널 검색·추천, EPG 진행률, 17개 UI 언어. Web: 백그라운드 로고 로딩, 6자리 TV 연결, 브라우저별 PiP/Cast/AirPlay.

[Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Release manifest](../DUAL_STABLE_V4_23_77.md)

- **Web Online — 브라우저:** [플레이어 열기](https://trisanghy.github.io/open-iptv-pro/). 설치는 필요 없지만 CORS·코덱·DRM 제한이 있습니다.
- **Electron Desktop — Windows/macOS:** [공식 설치 파일](https://github.com/trisanghy/open-iptv-pro/releases/latest).
- **Rust/Tauri Desktop — Windows/macOS:** [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) · [Desktop editions](../DESKTOP_EDITIONS.md).
- **Mobile Capacitor 베타 — Android/iOS:** [디버그 APK / 미서명 IPA](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fmobile-capacitor-4211), [모바일 소스](../../mobile/), [설치 안내](../MOBILE_ANDROID_IOS.md).


### macOS: Terminal에서 Electron Stable 설치 및 업데이트

[Latest Stable / SHA-256](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Desktop editions](../DESKTOP_EDITIONS.md) · [Installation details](../../README.md)

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; chmod u+x "$p"; /bin/bash "$p"'
```

## 주요 기능

- M3U 파일 또는 허가된 URL 가져오기, 그룹·검색·즐겨찾기 관리.
- 중복 채널 병합과 실제로 다른 예비 스트림 주소 보관.
- 일치하는 XMLTV 데이터가 있을 때 EPG 편성표 표시.
- 음량, 전체 화면, PiP 지원. AirPlay/Cast는 기기 호환성에 따라 달라집니다.
- 일부 데스크톱 버전에는 녹화, 타임시프트, 자막, 번역, TTS 기능이 있습니다.
- 로컬 설정과 백업, 설정된 경우 Web 계정 동기화를 지원합니다.

## 시작하기

1. Web 플레이어를 열거나 운영체제와 CPU에 맞는 설치 파일을 선택합니다.
2. 콘텐츠 이용 권한을 확인한 뒤 합법적인 M3U 목록을 가져옵니다.
3. 그룹, 검색, 즐겨찾기 또는 최근 시청에서 채널을 고릅니다.
4. 필요하면 EPG, 테마, 예비 링크를 설정합니다.
5. 업데이트나 기기 변경 전 데이터를 백업합니다.

## 다운로드

- [Open IPTV Pro Web](https://trisanghy.github.io/open-iptv-pro/)
- [Windows/macOS installers and checksums](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Current project homepage in 한국어](https://trisanghy.github.io/?lang=ko)
- [Desktop editions guide](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## 화면 캡처

2026년 11월 19일 Web 갤러리: Chromium 및 모바일 에뮬레이션 화면으로, 최신 데스크톱이나 실제 휴대폰 화면이 아닙니다.

[Web gallery](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery)

## 호환성과 문제 해결

재생 문제는 CORS, 인증, HTTPS, DRM, 코덱, 서버 정책이 원인일 수 있습니다. 브라우저에서 실패했다고 스트림이 오프라인인 것은 아닙니다. iOS/Android 이미지는 실제 휴대폰이 아닌 브라우저 에뮬레이션입니다.

## 소스에서 실행

Electron 소스 실행에는 Node.js 22+가 필요합니다: `npm install --no-audit --no-fund`, `npm test`, `npm start`. 세부 사항은 베트남어 원문을 참조하세요.

- [Electron source / README](https://github.com/trisanghy/open-iptv-pro)
- [Web Online branch](https://github.com/trisanghy/open-iptv-pro/tree/web/online)
- [Rust/Tauri Desktop source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)

## 저작권 및 책임

개발자는 플레이어 도구만 제공하며 채널, 구독 또는 콘텐츠 이용 권한을 제공하지 않습니다. 사용자는 목록, EPG, 계정 정보, 녹화와 백업을 적법하게 관리할 책임이 있습니다. 소프트웨어는 법률이 허용하는 범위에서 '있는 그대로' 제공됩니다.

**[Original copyright notice](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md) · [MIT License](https://github.com/trisanghy/open-iptv-pro/blob/main/LICENSE) · [Third-party notices](https://github.com/trisanghy/open-iptv-pro/blob/main/THIRD_PARTY_NOTICES.md)**

## 지원 및 소스 코드

[GitHub Issues](https://github.com/trisanghy/open-iptv-pro/issues) · [Full Vietnamese README](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Project homepage](https://trisanghy.github.io/?lang=ko)

*This translated guide is informational; applicable law, the license, and the original copyright notice take precedence.*
