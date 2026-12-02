# Open IPTV Pro — Guide en français

## 🌐 Choisir la langue

[**🇻🇳 Tiếng Việt**](../../README.md)　·　[**🇬🇧 English**](README.en.md)　·　[**🇨🇳 简体中文**](README.zh.md)　·　[**🇯🇵 日本語**](README.ja.md)  
[**🇰🇷 한국어**](README.ko.md)　·　**🇫🇷 Français**　·　[**🇩🇪 Deutsch**](README.de.md)　·　[**🇪🇸 Español**](README.es.md)  
[**🇧🇷 Português**](README.pt.md)　·　[**🇹🇭 ไทย**](README.th.md)　·　[**🇮🇩 Bahasa Indonesia**](README.id.md)　·　[**🇷🇺 Русский**](README.ru.md)


> International quick-start summary. The Vietnamese README is the complete technical reference; check current GitHub Releases for exact versions and capabilities.

> **Bêta Mobile (Android/iOS) :** l’édition Capacitor est indépendante d’Electron et Rust/Tauri Desktop et n’offre pas les mêmes fonctions. L’APK Android est signé en mode debug pour les essais. L’IPA iOS n’est pas signée : certificat Apple et provisioning valides sont indispensables pour l’installation.

## Installer ou mettre à jour en une commande

Fermez l’application. Aucun outil supplémentaire. Téléchargement Stable, SHA-256, installation, raccourci Bureau et lancement. Windows/UAC et autorisations macOS restent manuelles. Rust nécessite un installateur Stable publié ; une signature invalide bloque l’installation.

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


## Présentation

Open IPTV Pro est un lecteur IPTV et gestionnaire de playlists open source, développé à titre personnel pour le Web, Windows et macOS. Les fichiers M3U et données EPG doivent être fournis par l'utilisateur avec les droits nécessaires. Aucun abonnement ni chaîne n'est inclus.

Open IPTV Pro propose des éditions indépendantes pour le Web, Windows/macOS et Android/iOS, sans chaînes ni abonnements fournis.

## Versions et plateformes

Rust/Tauri Desktop et Electron Desktop sont deux éditions principales de même niveau. Rust utilise le WebView système ; Electron intègre Chromium. Code actuel : Rust/Tauri 23.8.154 et Electron 4.23.77. Releases Latest indique les installateurs Stable publiés ; le code source ne constitue pas une version Stable.

Bureau : Whisper/PhoWhisper et ONNX Qwen3-ASR, segmentation adaptative, traduction hors ligne, TTS original ou traduit, maintien de l’éveil pendant la lecture, recherche et recommandations, progression EPG et 17 langues. Web : logos en arrière-plan, association TV par code à six chiffres, PiP/Cast/AirPlay selon le navigateur.

[Releases Latest](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Release manifest](../DUAL_STABLE_V4_23_77.md)

- **Web Online — Navigateur :** [Ouvrir le lecteur](https://trisanghy.github.io/open-iptv-pro/), sans installation, avec limites CORS, codecs et DRM.
- **Electron Desktop — Windows/macOS :** [Installateurs officiels](https://github.com/trisanghy/open-iptv-pro/releases/latest).
- **Rust/Tauri Desktop — Windows/macOS:** [Source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2) · [CI / artifacts](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Frust-tauri-v2) · [Desktop editions](../DESKTOP_EDITIONS.md).
- **Mobile Capacitor Bêta — Android/iOS :** [APK debug / IPA non signée](https://github.com/trisanghy/open-iptv-pro/actions?query=branch%3Aexperiment%2Fmobile-capacitor-4211), [code source mobile](../../mobile/) et [guide d’installation](../MOBILE_ANDROID_IOS.md).


### macOS : installer ou mettre à jour Electron Stable via Terminal

[Latest Stable / SHA-256](https://github.com/trisanghy/open-iptv-pro/releases/latest) · [Desktop editions](../DESKTOP_EDITIONS.md) · [Installation details](../../README.md)

```bash
/bin/bash -c 'set -e; p=$(mktemp); trap "rm -f \"$p\"" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o "$p"; chmod u+x "$p"; /bin/bash "$p"'
```

## Fonctionnalités

- Importer des fichiers M3U ou des URL autorisées, organiser les groupes, rechercher et enregistrer les favoris.
- Fusionner les chaînes identiques et conserver les véritables URL de secours différentes.
- Afficher les programmes EPG lorsqu'une source XMLTV correspond aux chaînes.
- Gérer le volume, le plein écran et le PiP ; AirPlay/Cast dépendent des appareils compatibles.
- Certaines versions Desktop disposent d'enregistrement, timeshift, sous-titres, traduction et TTS.
- Conserver les réglages locaux, exporter des sauvegardes et synchroniser le Web si le cloud est configuré.

## Premiers pas

1. Ouvrez le lecteur Web ou téléchargez la version adaptée au système et au processeur.
2. Lisez les conditions et importez uniquement une liste M3U que vous êtes autorisé à utiliser.
3. Choisissez une chaîne par groupe, recherche, favoris ou historique.
4. Ajoutez si besoin une source EPG, un thème et des liens alternatifs.
5. Sauvegardez vos données avant toute mise à jour ou migration.

## Téléchargements

- [Open IPTV Pro Web](https://trisanghy.github.io/open-iptv-pro/)
- [Windows/macOS installers and checksums](https://github.com/trisanghy/open-iptv-pro/releases/latest)
- [Current project homepage in Français](https://trisanghy.github.io/?lang=fr)
- [Desktop editions guide](https://github.com/trisanghy/open-iptv-pro/blob/main/docs/DESKTOP_EDITIONS.md)

## Captures d'écran

Galerie Web du 19/11/2026 : captures Chromium et mobiles simulés, pas de captures des versions desktop actuelles ni de téléphones physiques.

[Web gallery](https://github.com/trisanghy/open-iptv-pro/tree/main/docs/images/web-gallery)

## Compatibilité et dépannage

Les échecs de lecture peuvent provenir de CORS, de l'authentification, de HTTPS, du DRM, des codecs ou du serveur. Un échec Web ne signifie pas nécessairement que le flux est hors ligne. Les captures iOS/Android sont des émulations de navigateur.

## Exécuter depuis le code

Pour exécuter Electron depuis le code source (Node.js 22+) : `npm install --no-audit --no-fund`, `npm test`, puis `npm start`. Consultez le README vietnamien complet pour les détails.

- [Electron source / README](https://github.com/trisanghy/open-iptv-pro)
- [Web Online branch](https://github.com/trisanghy/open-iptv-pro/tree/web/online)
- [Rust/Tauri Desktop source](https://github.com/trisanghy/open-iptv-pro/tree/experiment/rust-tauri-v2)

## Droits d'auteur et avertissement

L'auteur fournit uniquement le logiciel, sans contenus, abonnements ni droits de diffusion. Vous devez disposer des autorisations nécessaires pour chaque chaîne, playlist, guide et enregistrement ; protégez vos données et sauvegardes. Logiciel fourni « EN L'ÉTAT », dans la limite du droit applicable.

**[Original copyright notice](https://github.com/trisanghy/open-iptv-pro/blob/main/COPYRIGHT_NOTICE_V4_23_70.md) · [MIT License](https://github.com/trisanghy/open-iptv-pro/blob/main/LICENSE) · [Third-party notices](https://github.com/trisanghy/open-iptv-pro/blob/main/THIRD_PARTY_NOTICES.md)**

## Aide et code source

[GitHub Issues](https://github.com/trisanghy/open-iptv-pro/issues) · [Full Vietnamese README](https://github.com/trisanghy/open-iptv-pro/blob/main/README.md) · [Project homepage](https://trisanghy.github.io/?lang=fr)

*This translated guide is informational; applicable law, the license, and the original copyright notice take precedence.*
