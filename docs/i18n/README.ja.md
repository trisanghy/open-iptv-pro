# Open IPTV Pro — 日本語ガイド

## 🌐 言語を選択

[**🇻🇳 Tiếng Việt**](../../README.md)　·　[**🇬🇧 English**](README.en.md)　·　[**🇨🇳 简体中文**](README.zh.md)　·　**🇯🇵 日本語**  
[**🇰🇷 한국어**](README.ko.md)　·　[**🇫🇷 Français**](README.fr.md)　·　[**🇩🇪 Deutsch**](README.de.md)　·　[**🇪🇸 Español**](README.es.md)  
[**🇧🇷 Português**](README.pt.md)　·　[**🇹🇭 ไทย**](README.th.md)　·　[**🇮🇩 Bahasa Indonesia**](README.id.md)　·　[**🇷🇺 Русский**](README.ru.md)


> International quick-start summary. The Vietnamese README is the complete technical reference; check current GitHub Releases for exact versions and capabilities.

> **モバイル・ベータ版（Android/iOS）：** Capacitor 版は Electron／Rust/Tauri Desktop と別の製品で、機能は同一ではありません。Android の APK はテスト用デバッグ署名版です。iOS の IPA は未署名のため、有効な Apple 証明書とプロビジョニングがないとインストールできません。

## 1 コマンドでインストール・更新

更新前に終了してください。追加ツール不要。Stable の取得、SHA-256 検証、インストール、ショートカット作成、起動。Windows/UAC と macOS の権限は手動承認。Rust の Stable 未公開時や署名が無効な場合は停止。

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


## 概要

Open IPTV Pro は Web、Windows、macOS 向けの個人開発オープンソース IPTV プレーヤーです。M3U や EPG は利用権を持つユーザー自身が用意します。チャンネルや有料サービスは付属しません。

Open IPTV Pro には Web、Windows/macOS、Android/iOS の別々のエディションがあります。テレビチャンネルや契約は付属しません。

## エディションとプラットフォーム

Rust/Tauri Desktop と Electron Desktop は同格の主要デスクトップ版です。Rust は OS の WebView、Electron は Chromium を使用します。現在のソースは Rust/Tauri 23.8.154 と Electron 4.23.77 です。公開済み Stable インストーラーは Releases Latest で確認してください。ソースの版番号だけでは Stable を意味しません。

デスクトップ：Whisper/PhoWhisper と ONNX Qwen3-ASR、適応型音声分割、オフライン翻訳、原文・翻訳別の TTS、再生中のスリープ抑制、チャンネル検索と推薦、EPG 進行表示、17 言語 UI。Web：ロゴのバックグラウンド読み込み、6 桁コードで TV 接続、ブラウザーに応じた PiP/Cast/AirPlay。

[Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Release manifest](../DUAL_STABLE_V4_23_77.md)

- **Web Online — ブラウザー：** [プレーヤーを開く](https://trisanghy.github.io/open-iptv-pro/)。インストール不要ですが CORS・コーデック・DRM の制限があります。
- **Electron Desktop — Windows/macOS：** [公式インストーラー](https://github.com/trisanghy/open-iptv-pro/releases/latest)。
- **Rust/Tauri Desktop — Windows/macOS:** [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) · [Desktop editions](../DESKTOP_EDITIONS.md).
- **Mobile Capacitor ベータ版 — Android/iOS：** [テスト用 APK / 未署名 IPA](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fmobile-capacitor-4211)、[ソースコード](../../mobile/)、[インストールガイド](../MOBILE_ANDROID_IOS.md)。


### macOS：Terminal から Electron Stable をインストール・更新

[Latest Stable / SHA-256](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Desktop editions](../DESKTOP_EDITIONS.md) · [Installation details](../../README.md)

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; chmod u+x "$p"; /bin/bash "$p"'
```

## 主な機能

- M3U ファイルや許可された URL を読み込み、グループ・検索・お気に入りを管理。
- 重複チャンネルの統合と実際に異なる予備ストリーム URL の保持。
- 一致する XMLTV データがあれば EPG 番組情報を表示。
- 音量、フルスクリーン、PiP を操作。AirPlay/Cast は対応機器が必要。
- デスクトップ版の一部で録画、タイムシフト、字幕、翻訳、TTS に対応。
- ローカル設定・バックアップ、環境に応じた Web クラウド同期。

## 使い始める

1. Web プレーヤーを開くか、OS と CPU に合うインストーラーを選択。
2. 権利に関する注意を確認し、利用許可のある M3U を追加。
3. グループ、検索、お気に入り、最近見たチャンネルから選択。
4. 必要に応じて EPG、テーマ、予備リンクを設定。
5. 更新や端末変更の前にデータをバックアップ。

## ダウンロード

- [Open IPTV Pro Web](https://trisanghy.github.io/open-iptv-pro/)
- [Windows/macOS installers and checksums](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Current project homepage in 日本語](https://trisanghy.github.io/?lang=ja)
- [Desktop editions guide](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## 画面一覧

2026年11月19日の Web ギャラリーです。Chromium とモバイル端末のエミュレーションであり、最新デスクトップ版や実機の画像ではありません。

[Web gallery](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery)

## 互換性と問題解決

再生不可は CORS、認証、HTTPS、DRM、コーデック、サーバー制限などが原因の場合があります。Web で再生できなくても配信終了とは限りません。iOS/Android 画像はブラウザ上の端末エミュレーションです。

## ソースから実行

Electron の実行には Node.js 22+ が必要です。`npm install --no-audit --no-fund`、`npm test`、`npm start` を実行。詳細はベトナム語の完全版を参照してください。

- [Electron source / README](https://github.com/trisanghy/open-iptv-pro)
- [Web Online branch](https://github.com/trisanghy/open-iptv-pro/tree/web/online)
- [Rust/Tauri Desktop source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)

## 著作権と免責

本プロジェクトはプレーヤーのみを提供し、コンテンツや視聴権を提供しません。プレイリスト、番組表、録画、認証情報の合法性と管理は利用者の責任です。ソフトウェアは適用法が許す範囲で現状のまま提供されます。

**[Original copyright notice](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md) · [MIT License](https://github.com/trisanghy/open-iptv-pro/blob/main/LICENSE) · [Third-party notices](https://github.com/trisanghy/open-iptv-pro/blob/main/THIRD_PARTY_NOTICES.md)**

## サポートとソースコード

[GitHub Issues](https://github.com/trisanghy/open-iptv-pro/issues) · [Full Vietnamese README](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Project homepage](https://trisanghy.github.io/?lang=ja)

*This translated guide is informational; applicable law, the license, and the original copyright notice take precedence.*
