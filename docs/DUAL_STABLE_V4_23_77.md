# Open IPTV Pro v4.23.77 — coordinated desktop release

This is a release-candidate manifest, not a published Stable release. Passing CI, native smoke tests, screenshots, or completing the roadmap does not authorize publication. A new Stable release requires an explicit instruction from the repository owner for this repository and version. Until that instruction is given and publication is verified, preserve existing tags, releases, assets, and Latest; use preview artifacts only. As audited on 2026-12-03, [v4.23.76](https://github.com/trisanghy/open-iptv-pro/releases/tag/v4.23.76) is the published Electron Stable and does not include Rust/Tauri Stable installers.

| Primary edition | Version | Exact tested source |
|---|---|---|
| Electron Desktop | 4.23.77 | [493b3169](https://github.com/trisanghy/open-iptv-pro/commit/493b31696d87f9a3803649f1f815c5093c01aca3) |
| Rust/Tauri Desktop | 4.23.17-tauri.23.8.154 | [a92866bb](https://github.com/trisanghy/open-iptv-pro/commit/a92866bb7e6b6c14cf514448ec8e4341c0bc8110) |

Electron: Windows x64 Setup and Portable, macOS ARM64 and Intel DMG. Rust/Tauri: Windows x64 Setup and Portable ZIP, macOS Universal DMG with dual-architecture FFmpeg. Each edition has a separately pinned source ZIP; the repository release tag is the coordinating main manifest, not a claim that the older root snapshot is the source of both editions. SHA256SUMS covers binaries and both source archives.

Changes: playback awake handling, ASR/Whisper and TTS improvements, preserve direct vs translated speech, prevent interim recognition from dropping finished translations, EPG progress accessibility translations, remove normal nested channel scrolling while retaining fullscreen picker, synchronize version and installer metadata, preserve saved language choices. Rust/Tauri uses the system WebView, targeting lower packaging overhead; Electron bundles Chromium. No quantitative performance claims without benchmarks.

Automated regression and build checks are release gates. Actual IPTV compatibility, signed/notarized packages and device-level manual QA are not implied. Check checksums; use legal playlists. Do not overwrite prior release tags or data between editions.

FFmpeg fallback HLS integration test uses the actual named compatibility filter, preserving the even-dimensions constraint.
