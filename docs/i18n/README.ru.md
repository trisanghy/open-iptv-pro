# Open IPTV Pro — Руководство на русском

## 🌐 Выберите язык

[**🇻🇳 Tiếng Việt**](../../README.md)　·　[**🇬🇧 English**](README.en.md)　·　[**🇨🇳 简体中文**](README.zh.md)　·　[**🇯🇵 日本語**](README.ja.md)  
[**🇰🇷 한국어**](README.ko.md)　·　[**🇫🇷 Français**](README.fr.md)　·　[**🇩🇪 Deutsch**](README.de.md)　·　[**🇪🇸 Español**](README.es.md)  
[**🇧🇷 Português**](README.pt.md)　·　[**🇹🇭 ไทย**](README.th.md)　·　[**🇮🇩 Bahasa Indonesia**](README.id.md)　·　**🇷🇺 Русский**


> International quick-start summary. The Vietnamese README is the complete technical reference; check current GitHub Releases for exact versions and capabilities.

> **Мобильная бета (Android/iOS):** версия Capacitor разрабатывается отдельно от Electron и Rust/Tauri Desktop и отличается по функциям. Android APK подписан отладочным ключом для тестирования. iOS IPA не подписан; для установки нужны действительные сертификаты Apple и provisioning.

## Установка или обновление одной командой

Закройте приложение. Без дополнительных инструментов: Stable, SHA-256, установка, ярлык и запуск. UAC и разрешения macOS подтверждаются вручную. Rust требует опубликованного Stable-пакета; недействительная подпись останавливает установку.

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


## Обзор

Open IPTV Pro — личный проект с открытым исходным кодом: IPTV-плеер и менеджер M3U-плейлистов для Web, Windows и macOS. Пользователь сам добавляет законные источники M3U/EPG. Каналы и подписки не предоставляются.

Open IPTV Pro включает отдельные версии для Web, Windows/macOS и Android/iOS. Каналы и подписки в комплект не входят.

## Версии и платформы

Rust/Tauri Desktop и Electron Desktop — две равноправные основные редакции. Rust использует системный WebView, Electron включает Chromium. Текущий код: Rust/Tauri 23.8.154 и Electron 4.23.77. Опубликованные Stable-установщики доступны в Releases Latest; версия исходников сама по себе не означает Stable.

Desktop: Whisper/PhoWhisper и ONNX Qwen3-ASR, адаптивная сегментация речи, офлайн-перевод, отдельное озвучивание оригинала и перевода, предотвращение сна во время воспроизведения, поиск и рекомендации каналов, прогресс EPG, 17 языков интерфейса. Web: фоновая загрузка логотипов, подключение TV по шестизначному коду, PiP/Cast/AirPlay в зависимости от браузера.

[Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Release manifest](../DUAL_STABLE_V4_23_77.md)

- **Web Online — браузер:** [Открыть плеер](https://trisanghy.github.io/open-iptv-pro/), без установки, с ограничениями CORS, кодеков и DRM.
- **Electron Desktop — Windows/macOS:** [Официальные установщики](https://github.com/trisanghy/open-iptv-pro/releases/latest).
- **Rust/Tauri Desktop — Windows/macOS:** [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) · [Desktop editions](../DESKTOP_EDITIONS.md).
- **Mobile Capacitor Beta — Android/iOS:** [Отладочный APK / неподписанный IPA](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fmobile-capacitor-4211), [исходники Mobile](../../mobile/) и [инструкция](../MOBILE_ANDROID_IOS.md).


### macOS: установка или обновление Electron Stable через Terminal

[Latest Stable / SHA-256](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Desktop editions](../DESKTOP_EDITIONS.md) · [Installation details](../../README.md)

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; chmod u+x "$p"; /bin/bash "$p"'
```

## Основные функции

- Импортировать M3U-файлы и разрешённые URL, управлять группами, поиском и избранным.
- Объединять дубли каналов и сохранять реальные альтернативные ссылки.
- Просматривать EPG при наличии подходящих данных XMLTV.
- Управлять громкостью, полноэкранным режимом и PiP; AirPlay/Cast требуют совместимых устройств.
- В некоторых настольных версиях доступны запись, таймшифт, субтитры, перевод и TTS.
- Хранить настройки локально, создавать резервные копии и синхронизировать Web при наличии облака.

## Начало работы

1. Откройте Web-плеер или скачайте установщик под свою ОС и процессор.
2. Ознакомьтесь с условиями и импортируйте только разрешённый M3U-плейлист.
3. Выберите канал через группы, поиск, избранное или историю.
4. Настройте EPG, тему и запасные ссылки при необходимости.
5. Сохраните резервную копию перед обновлением или переносом.

## Загрузки

- [Open IPTV Pro Web](https://trisanghy.github.io/open-iptv-pro/)
- [Windows/macOS installers and checksums](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Current project homepage in Русский](https://trisanghy.github.io/?lang=ru)
- [Desktop editions guide](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## Скриншоты

Галерея Web от 19.11.2026: Chromium и эмуляция мобильных устройств, не снимки текущих Desktop-версий или реальных телефонов.

[Web gallery](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery)

## Совместимость и ошибки

Ошибка воспроизведения может быть связана с CORS, авторизацией, HTTPS, DRM, кодеками или правилами сервера. Сбой в браузере не обязательно означает, что поток недоступен. Скриншоты iOS/Android сделаны в эмуляции браузера.

## Запуск из исходников

Для запуска Electron из исходников нужен Node.js 22+: `npm install --no-audit --no-fund`, `npm test`, `npm start`. Подробная инструкция содержится в основном вьетнамском README.

- [Electron source / README](https://github.com/trisanghy/open-iptv-pro)
- [Web Online branch](https://github.com/trisanghy/open-iptv-pro/tree/web/online)
- [Rust/Tauri Desktop source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)

## Права и отказ от ответственности

Автор предоставляет только программный инструмент, но не контент, подписки или права на трансляции. Пользователь отвечает за законность источников, записи, учётные данные и резервные копии. Программа поставляется «КАК ЕСТЬ» в пределах действующего законодательства.

**[Original copyright notice](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md) · [MIT License](https://github.com/trisanghy/open-iptv-pro/blob/main/LICENSE) · [Third-party notices](https://github.com/trisanghy/open-iptv-pro/blob/main/THIRD_PARTY_NOTICES.md)**

## Поддержка и исходный код

[GitHub Issues](https://github.com/trisanghy/open-iptv-pro/issues) · [Full Vietnamese README](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Project homepage](https://trisanghy.github.io/?lang=ru)

*This translated guide is informational; applicable law, the license, and the original copyright notice take precedence.*
