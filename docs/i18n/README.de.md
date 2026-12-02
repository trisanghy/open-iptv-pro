# Open IPTV Pro — Deutsche Anleitung

## 🌐 Sprache auswählen

[**🇻🇳 Tiếng Việt**](../../README.md)　·　[**🇬🇧 English**](README.en.md)　·　[**🇨🇳 简体中文**](README.zh.md)　·　[**🇯🇵 日本語**](README.ja.md)  
[**🇰🇷 한국어**](README.ko.md)　·　[**🇫🇷 Français**](README.fr.md)　·　**🇩🇪 Deutsch**　·　[**🇪🇸 Español**](README.es.md)  
[**🇧🇷 Português**](README.pt.md)　·　[**🇹🇭 ไทย**](README.th.md)　·　[**🇮🇩 Bahasa Indonesia**](README.id.md)　·　[**🇷🇺 Русский**](README.ru.md)


> International quick-start summary. The Vietnamese README is the complete technical reference; check current GitHub Releases for exact versions and capabilities.

> **Mobile-Beta (Android/iOS):** Die Capacitor-Ausgabe wird unabhängig von Electron und Rust/Tauri Desktop entwickelt und bietet nicht denselben Funktionsumfang. Die Android-APK ist zum Testen mit einem Debug-Schlüssel signiert. Die iOS-IPA ist unsigniert und benötigt gültige Apple-Zertifikate und Provisioning.

## Installation oder Update mit einem Befehl

App vorher beenden. Keine zusätzlichen Werkzeuge. Stable herunterladen, SHA-256 prüfen, installieren, Desktop-Verknüpfung erstellen und öffnen. Windows/UAC und macOS-Berechtigungen manuell bestätigen. Rust benötigt ein Stable-Paket; ungültige Signaturen stoppen die Installation.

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


## Überblick

Open IPTV Pro ist ein privat entwickelter Open-Source-IPTV-Player und Playlist-Manager für Web, Windows und macOS. M3U-Listen und EPG-Daten müssen Benutzer selbst mit entsprechenden Nutzungsrechten bereitstellen. Sender oder Abonnements sind nicht enthalten.

Open IPTV Pro bietet getrennte Ausgaben für Web, Windows/macOS und Android/iOS. Sender oder Abonnements sind nicht enthalten.

## Editionen und Plattformen

Rust/Tauri Desktop und Electron Desktop sind gleichrangige Haupteditionen. Rust nutzt das System-WebView, Electron integriert Chromium. Aktueller Quellcode: Rust/Tauri 23.8.154 und Electron 4.23.77. Veröffentlichte Stable-Installationsdateien stehen unter Releases Latest; der Quellcode allein ist keine Stable-Freigabe.

Desktop: Whisper/PhoWhisper und ONNX Qwen3-ASR, sprachabhängige Segmentierung, Offline-Übersetzung, getrennte Original-/Übersetzungs-TTS, Wachhalten während der Wiedergabe, Kanalsuche und Empfehlungen, EPG-Fortschritt, 17 UI-Sprachen. Web: Logo-Hintergrundladen, TV-Kopplung per sechsstelligen Code, PiP/Cast/AirPlay je nach Browser.

[Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Release manifest](../DUAL_STABLE_V4_23_77.md)

- **Web Online — Browser:** [Player öffnen](https://trisanghy.github.io/open-iptv-pro/), ohne Installation; CORS-, Codec- und DRM-Grenzen gelten.
- **Electron Desktop — Windows/macOS:** [Offizielle Installer](https://github.com/trisanghy/open-iptv-pro/releases/latest).
- **Rust/Tauri Desktop — Windows/macOS:** [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) · [Desktop editions](../DESKTOP_EDITIONS.md).
- **Mobile Capacitor Beta — Android/iOS:** [Debug-APK / unsignierte IPA](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fmobile-capacitor-4211), [Mobile-Quellcode](../../mobile/) und [Installationsanleitung](../MOBILE_ANDROID_IOS.md).


### macOS: Electron Stable über Terminal installieren oder aktualisieren

[Latest Stable / SHA-256](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Desktop editions](../DESKTOP_EDITIONS.md) · [Installation details](../../README.md)

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; chmod u+x "$p"; /bin/bash "$p"'
```

## Funktionen

- M3U-Dateien und berechtigte URLs importieren, Gruppen ordnen, suchen und Favoriten speichern.
- Doppelte Sender zusammenführen und echte alternative Stream-URLs erhalten.
- EPG-Programme anzeigen, wenn XMLTV-Daten zu den Sendern passen.
- Lautstärke, Vollbild und PiP nutzen; AirPlay/Cast erfordern kompatible Geräte.
- Einige Desktop-Versionen bieten Aufnahme, Timeshift, Untertitel, Übersetzung und TTS.
- Lokale Einstellungen sichern; Web-Kontosynchronisation ist bei eingerichteter Cloud möglich.

## Erste Schritte

1. Webplayer öffnen oder Installer passend zu Betriebssystem und Prozessor auswählen.
2. Rechtehinweise lesen und nur berechtigte M3U-Listen importieren.
3. Sender über Gruppen, Suche, Favoriten oder Verlauf auswählen.
4. Bei Bedarf EPG, Darstellung und Ersatzstreams einstellen.
5. Vor Updates oder Gerätewechsel Daten sichern.

## Downloads

- [Open IPTV Pro Web](https://trisanghy.github.io/open-iptv-pro/)
- [Windows/macOS installers and checksums](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Current project homepage in Deutsch](https://trisanghy.github.io/?lang=de)
- [Desktop editions guide](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## Screenshots

Web-Galerie vom 19.11.2026: Chromium-Desktop und simulierte Mobilgeräte; keine aktuellen Desktop- oder echten Smartphone-Aufnahmen.

[Web gallery](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery)

## Kompatibilität und Fehlerbehebung

Wiedergabeprobleme können an CORS, Authentifizierung, HTTPS, DRM, Codecs oder Serverrichtlinien liegen. Ein Browserfehler beweist nicht, dass der Stream offline ist. iOS/Android-Abbildungen stammen aus Browser-Emulationen.

## Aus dem Quellcode starten

Electron aus dem Quellcode starten (Node.js 22+): `npm install --no-audit --no-fund`, `npm test`, `npm start`. Weitere Details stehen in der vietnamesischen Hauptdokumentation.

- [Electron source / README](https://github.com/trisanghy/open-iptv-pro)
- [Web Online branch](https://github.com/trisanghy/open-iptv-pro/tree/web/online)
- [Rust/Tauri Desktop source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)

## Nutzungsrechte und Haftung

Der Autor stellt nur die Player-Software bereit, keine Inhalte, Abonnements oder Wiedergaberechte. Nutzer tragen die Verantwortung für rechtmäßige Quellen, Wiedergabe, Aufnahmen, Zugangsdaten und Backups. Die Software wird im gesetzlich zulässigen Umfang OHNE GEWÄHR bereitgestellt.

**[Original copyright notice](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md) · [MIT License](https://github.com/trisanghy/open-iptv-pro/blob/main/LICENSE) · [Third-party notices](https://github.com/trisanghy/open-iptv-pro/blob/main/THIRD_PARTY_NOTICES.md)**

## Support und Quellcode

[GitHub Issues](https://github.com/trisanghy/open-iptv-pro/issues) · [Full Vietnamese README](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Project homepage](https://trisanghy.github.io/?lang=de)

*This translated guide is informational; applicable law, the license, and the original copyright notice take precedence.*
