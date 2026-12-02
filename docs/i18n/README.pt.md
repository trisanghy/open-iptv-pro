# Open IPTV Pro — Guia em português

## 🌐 Escolher idioma

[**🇻🇳 Tiếng Việt**](../../README.md)　·　[**🇬🇧 English**](README.en.md)　·　[**🇨🇳 简体中文**](README.zh.md)　·　[**🇯🇵 日本語**](README.ja.md)  
[**🇰🇷 한국어**](README.ko.md)　·　[**🇫🇷 Français**](README.fr.md)　·　[**🇩🇪 Deutsch**](README.de.md)　·　[**🇪🇸 Español**](README.es.md)  
**🇧🇷 Português**　·　[**🇹🇭 ไทย**](README.th.md)　·　[**🇮🇩 Bahasa Indonesia**](README.id.md)　·　[**🇷🇺 Русский**](README.ru.md)


> International quick-start summary. The Vietnamese README is the complete technical reference; check current GitHub Releases for exact versions and capabilities.

> **Mobile Beta (Android/iOS):** a edição Capacitor é desenvolvida separadamente de Electron e Rust/Tauri Desktop e não oferece os mesmos recursos. O APK Android tem assinatura de depuração para testes. O IPA para iOS não está assinado e exige certificados Apple e provisionamento válidos para instalar.

## Instalar ou atualizar com um comando

Feche o aplicativo. Sem ferramentas adicionais: baixa Stable, verifica SHA-256, instala, cria atalho e abre o aplicativo. Windows/UAC e permissões macOS exigem confirmação. Rust requer instalador Stable publicado; assinatura inválida interrompe a instalação.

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


## Visão geral

Open IPTV Pro é um player IPTV e gerenciador de listas M3U de código aberto, desenvolvido como projeto pessoal para Web, Windows e macOS. O usuário fornece suas fontes M3U/EPG com os devidos direitos; o aplicativo não inclui canais ou assinaturas.

Open IPTV Pro oferece versões separadas para Web, Windows/macOS e Android/iOS e não inclui canais nem assinaturas.

## Edições e plataformas

Rust/Tauri Desktop e Electron Desktop são duas edições principais equivalentes. Rust usa WebView do sistema; Electron inclui Chromium. Código atual: Rust/Tauri 23.8.154 e Electron 4.23.77. Consulte Releases Latest para os instaladores Stable publicados; a versão do código não significa Stable.

Desktop: Whisper/PhoWhisper e ONNX Qwen3-ASR, segmentação adaptativa, tradução offline, TTS original ou traduzido, impedir suspensão durante reprodução, busca e recomendações, progresso EPG e 17 idiomas. Web: logos em segundo plano, pareamento TV por código de seis dígitos, PiP/Cast/AirPlay conforme navegador.

[Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Release manifest](../DUAL_STABLE_V4_23_77.md)

- **Web Online — Navegador:** [Abrir player](https://trisanghy.github.io/open-iptv-pro/), sem instalação; há limites de CORS, codecs e DRM.
- **Electron Desktop — Windows/macOS:** [Instaladores oficiais](https://github.com/trisanghy/open-iptv-pro/releases/latest).
- **Rust/Tauri Desktop — Windows/macOS:** [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) · [Desktop editions](../DESKTOP_EDITIONS.md).
- **Mobile Capacitor Beta — Android/iOS:** [APK debug / IPA sem assinatura](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fmobile-capacitor-4211), [código-fonte móvel](../../mobile/) e [guia de instalação](../MOBILE_ANDROID_IOS.md).


### macOS: instalar ou atualizar Electron Stable pelo Terminal

[Latest Stable / SHA-256](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Desktop editions](../DESKTOP_EDITIONS.md) · [Installation details](../../README.md)

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; chmod u+x "$p"; /bin/bash "$p"'
```

## Recursos

- Importe arquivos M3U ou URLs autorizadas, organize grupos, pesquise e salve favoritos.
- Combine canais duplicados e mantenha links alternativos reais e distintos.
- Consulte a programação EPG quando os dados XMLTV correspondem aos canais.
- Controle volume, tela cheia e PiP; AirPlay/Cast dependem dos dispositivos.
- Algumas versões desktop oferecem gravação, timeshift, legendas, tradução e TTS.
- Salve configurações locais, faça backup e sincronize Web quando a nuvem estiver configurada.

## Primeiros passos

1. Abra o player Web ou baixe o instalador compatível com seu sistema e processador.
2. Leia o aviso de direitos e importe apenas listas M3U que você tenha autorização para usar.
3. Encontre canais por grupo, busca, favoritos ou histórico.
4. Configure EPG, tema e links alternativos quando necessário.
5. Faça backup antes de atualizar ou trocar de dispositivo.

## Downloads

- [Open IPTV Pro Web](https://trisanghy.github.io/open-iptv-pro/)
- [Windows/macOS installers and checksums](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Current project homepage in Português](https://trisanghy.github.io/?lang=pt)
- [Desktop editions guide](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## Capturas de tela

Galeria Web de 19/11/2026: Chromium e dispositivos móveis simulados; não são capturas atuais de desktop ou celulares físicos.

[Web gallery](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery)

## Compatibilidade e problemas

Falhas de reprodução podem resultar de CORS, autenticação, HTTPS, DRM, codecs ou políticas do servidor. Erro no navegador não significa necessariamente que o canal esteja offline. Imagens iOS/Android são de emulação de navegador.

## Executar do código-fonte

Para executar Electron do código-fonte (Node.js 22+): `npm install --no-audit --no-fund`, `npm test`, `npm start`. Veja o README vietnamita completo para detalhes.

- [Electron source / README](https://github.com/trisanghy/open-iptv-pro)
- [Web Online branch](https://github.com/trisanghy/open-iptv-pro/tree/web/online)
- [Rust/Tauri Desktop source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)

## Direitos e isenção

O autor fornece apenas software, não canais, assinaturas ou direitos de exibição. O usuário deve verificar a legalidade das fontes, dos guias, das gravações e manter seus dados protegidos. O software é fornecido 'NO ESTADO EM QUE SE ENCONTRA', conforme a lei aplicável.

**[Original copyright notice](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md) · [MIT License](https://github.com/trisanghy/open-iptv-pro/blob/main/LICENSE) · [Third-party notices](https://github.com/trisanghy/open-iptv-pro/blob/main/THIRD_PARTY_NOTICES.md)**

## Suporte e código-fonte

[GitHub Issues](https://github.com/trisanghy/open-iptv-pro/issues) · [Full Vietnamese README](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Project homepage](https://trisanghy.github.io/?lang=pt)

*This translated guide is informational; applicable law, the license, and the original copyright notice take precedence.*
