# Open IPTV Pro — Guía en español

## 🌐 Elegir idioma

[**🇻🇳 Tiếng Việt**](../../README.md)　·　[**🇬🇧 English**](README.en.md)　·　[**🇨🇳 简体中文**](README.zh.md)　·　[**🇯🇵 日本語**](README.ja.md)  
[**🇰🇷 한국어**](README.ko.md)　·　[**🇫🇷 Français**](README.fr.md)　·　[**🇩🇪 Deutsch**](README.de.md)　·　**🇪🇸 Español**  
[**🇧🇷 Português**](README.pt.md)　·　[**🇹🇭 ไทย**](README.th.md)　·　[**🇮🇩 Bahasa Indonesia**](README.id.md)　·　[**🇷🇺 Русский**](README.ru.md)


> International quick-start summary. The Vietnamese README is the complete technical reference; check current GitHub Releases for exact versions and capabilities.

> **Beta móvil (Android/iOS):** la edición Capacitor se desarrolla por separado de Electron y Rust/Tauri Desktop y no tiene las mismas funciones. El APK de Android está firmado para depuración y pruebas. La IPA de iOS está sin firmar y requiere certificados y aprovisionamiento válidos de Apple para instalarse.

## Instalar o actualizar con un comando

Cierre la aplicación. Sin herramientas adicionales: descarga Stable, verifica SHA-256, instala, crea acceso directo y abre la aplicación. Windows/UAC y permisos macOS requieren confirmación. Rust necesita un instalador Stable publicado; firmas inválidas detienen la instalación.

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


## Descripción general

Open IPTV Pro es un reproductor IPTV y gestor de listas M3U de código abierto, desarrollado como proyecto personal para Web, Windows y macOS. El usuario aporta sus propias fuentes legales M3U/EPG; no se incluyen canales ni suscripciones.

Open IPTV Pro ofrece ediciones independientes para Web, Windows/macOS y Android/iOS, sin canales ni suscripciones incluidos.

## Ediciones y plataformas

Rust/Tauri Desktop y Electron Desktop son dos ediciones principales equivalentes. Rust usa WebView del sistema; Electron integra Chromium. Código actual: Rust/Tauri 23.8.154 y Electron 4.23.77. Consulte Releases Latest para los instaladores Stable publicados; el código fuente no implica una versión Stable.

Escritorio: Whisper/PhoWhisper y ONNX Qwen3-ASR, segmentación adaptativa, traducción sin conexión, TTS original o traducido, prevención de suspensión durante la reproducción, búsqueda y recomendaciones de canales, progreso EPG y 17 idiomas. Web: carga de logotipos en segundo plano, emparejamiento TV con seis dígitos y PiP/Cast/AirPlay según navegador.

[Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Release manifest](../DUAL_STABLE_V4_23_77.md)

- **Web Online — Navegador:** [Abrir reproductor](https://trisanghy.github.io/open-iptv-pro/), sin instalación; se aplican límites de CORS, códecs y DRM.
- **Electron Desktop — Windows/macOS:** [Instaladores oficiales](https://github.com/trisanghy/open-iptv-pro/releases/latest).
- **Rust/Tauri Desktop — Windows/macOS:** [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) · [Desktop editions](../DESKTOP_EDITIONS.md).
- **Mobile Capacitor Beta — Android/iOS:** [APK de prueba / IPA sin firmar](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fmobile-capacitor-4211), [código móvil](../../mobile/) y [guía de instalación](../MOBILE_ANDROID_IOS.md).


### macOS: instalar o actualizar Electron Stable desde Terminal

[Latest Stable / SHA-256](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Desktop editions](../DESKTOP_EDITIONS.md) · [Installation details](../../README.md)

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; chmod u+x "$p"; /bin/bash "$p"'
```

## Funciones principales

- Importa archivos M3U o URL autorizadas; organiza grupos, busca y guarda favoritos.
- Fusiona canales duplicados y conserva enlaces alternativos reales y distintos.
- Consulta la guía EPG cuando hay datos XMLTV que coinciden con los canales.
- Controla volumen, pantalla completa y PiP; AirPlay/Cast requieren dispositivos compatibles.
- Algunas ediciones de escritorio incorporan grabación, timeshift, subtítulos, traducción y TTS.
- Guarda ajustes locales, realiza copias y sincroniza datos Web cuando la nube está configurada.

## Primeros pasos

1. Abre el reproductor Web o descarga el instalador adecuado para tu sistema y procesador.
2. Lee el aviso de derechos y carga solo listas M3U que puedas utilizar legalmente.
3. Elige canales por grupo, búsqueda, favoritos o historial.
4. Configura EPG, aspecto y fuentes alternativas si lo necesitas.
5. Haz una copia de seguridad antes de actualizar o cambiar de dispositivo.

## Descargas

- [Open IPTV Pro Web](https://trisanghy.github.io/open-iptv-pro/)
- [Windows/macOS installers and checksums](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Current project homepage in Español](https://trisanghy.github.io/?lang=es)
- [Desktop editions guide](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## Capturas de pantalla

Galería Web del 19/11/2026: Chromium y dispositivos móviles simulados; no muestra las versiones de escritorio actuales ni teléfonos físicos.

[Web gallery](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery)

## Compatibilidad y problemas

Los fallos pueden deberse a CORS, autenticación, HTTPS, DRM, códecs o políticas del servidor. Un error de navegador no indica necesariamente que el canal esté inactivo. Las capturas de iOS/Android son emulaciones de navegador.

## Ejecutar desde el código

Para ejecutar Electron desde el código (Node.js 22+), usa `npm install --no-audit --no-fund`, `npm test` y `npm start`. Consulta la documentación vietnamita completa para más detalles.

- [Electron source / README](https://github.com/trisanghy/open-iptv-pro)
- [Web Online branch](https://github.com/trisanghy/open-iptv-pro/tree/web/online)
- [Rust/Tauri Desktop source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)

## Derechos y exención

El autor solo proporciona una herramienta, no canales, contenidos, suscripciones ni permisos de transmisión. Debes garantizar los derechos de cada fuente y proteger listas, cuentas y grabaciones. El software se ofrece «TAL CUAL» dentro de lo permitido por la ley.

**[Original copyright notice](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md) · [MIT License](https://github.com/trisanghy/open-iptv-pro/blob/main/LICENSE) · [Third-party notices](https://github.com/trisanghy/open-iptv-pro/blob/main/THIRD_PARTY_NOTICES.md)**

## Ayuda y código fuente

[GitHub Issues](https://github.com/trisanghy/open-iptv-pro/issues) · [Full Vietnamese README](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Project homepage](https://trisanghy.github.io/?lang=es)

*This translated guide is informational; applicable law, the license, and the original copyright notice take precedence.*
