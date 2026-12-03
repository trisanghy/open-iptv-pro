# Direct Rust source port map
Baseline: experiment/rust-tauri-v2 @ bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc.
The Swift branch descends from the same Rust commit; reference sources are already in Git history. Retrieve the full exact source with git archive bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc src-tauri renderer tests. Do not modify Rust.

| Rust source | Swift equivalent | Status |
|---|---|---|
| link_checker.rs | MediaLinkChecker.swift + NativeMediaProbe.swift | Direct port, native CI pending |
| primary_store.rs | DurableLibraryStore.swift | Direct port, native CI pending |
| asr_quality.rs | ASRQuality.swift | Function ported; ASR integration pending |
| power_inhibit.rs | PlayerController.swift | macOS equivalent; real-device QA pending |
| backup.rs | LibraryMigration.swift | Partial |
| recordings.rs | RecordingCenter.swift | Partial |
| safe_network.rs | TBD | Strict DNS pinning pending |
| smart.rs | TBD | Discovery pending |
| stream.rs | TBD | Relay/rolling Timeshift pending |
| compat.rs | TBD | Extended codecs pending |
| local_ai.rs + local_ai/mlx_ai.rs | TBD | Live ASR/translation/TTS pending |
| speech_vad.rs | TBD | Silero pending |
| video_enhance.rs | TBD | Pending |
| hidden_process.rs | Foundation Process | Partial |
| bridge.rs | Native Swift service contracts | Partial |
| lib.rs + main.rs | SwiftUI entry | Partial |
| renderer/ (170 files) | SwiftUI views | UI parity pending |

Port behavior and corresponding tests together, then verify native screenshots. Never treat compiling as complete parity.

## 0.8 source increment — Rust bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc
- renderer/theme-boot.js, renderer/styles.css, renderer/rust-dark-amoled-coherence-v23-8-98.css → RustAppearance.swift, LibraryModel.swift, OpenIPTVSwiftApp.swift: four appearance modes and semantic surface tokens, persisted preference. Style presets/custom accents not complete.
- renderer/rust-channel-browser-v23-8-60.js and .css → native browser tabs, chips, 10-item paging, sort, grid/list, recent and favorite summaries, persisted browser mode/tab/sort. Native responsive layout and search deliberately retain Swift behavior; visual match not verified.
- Three new core tests for appearance and recent history. Screenshot retry/runner metadata changes do not establish successful GUI capture.

## 0.9 — recordings.rs direct DVR increment
- Rust bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc src-tauri/src/recordings.rs → DVRPolicy.swift, RecordingCenter.swift, EPGGuidePanel.swift: duration/overlap validation, pending backup schema v1, MP4 stream-copy with temporary file/finalization, title/late/bytes metadata. Tests 44–47. External FFmpeg required, no actual recording QA yet; rolling Timeshift remains separate.

## 0.10 — Smart discovery fixed catalog subset
- Rust bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc src-tauri/src/smart.rs → SmartCatalog.swift + SmartDiscoveryPanel.swift: catalog choices, code validation, bounded playlist reads, statistics, opt-in import, persisted kind/code; tests 48–51. Fixed HTTPS hosts only, no automatic redirects, no arbitrary GitHub repo traversal. Strict DNS pinning from safe_network.rs remains NOT ported. No automatic sources or playback.

## 0.11 — FFmpeg rolling HLS and compatibility relay
- Rust bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc: recordings.rs rolling buffer, compat.rs H.264/AAC, stream.rs scoped file service → RelayPolicy.swift, LocalHLSRelay.swift, PlayerController.swift, PlaybackToolbar. Single opt-in session, bounded loopback file reads, random path token, cancellation and source restoration. No generic remote HTTP proxy, no byte-range implementation, no motion interpolation or full codec QA; FFmpeg external. Tests 52–54. Native integration unverified.

- renderer/advanced.js lines 58–88, 274 and renderer/index.html MultiView → MultiViewPanel.swift: four native AVPlayers, hover sound exclusivity, mute/restore main player, stop on close/inactive. Native codec limitations apply; no proxy integration per tile. GUI testing pending.

## 0.12 — Native appearance increment
- Rust current HEAD 47ac51294002ef7456f8c9bc488090e11c437452: renderer/theme-boot.js and renderer/ui-style.js -> RustAppearance.swift + OpenIPTVSwiftApp.swift: strict hex validation, custom accent opt-in and stock fallback, density compact/comfort preference, actual sidebar/list/card sizing, persistent settings. Native spacing is an approximation, not CSS pixel parity; style presets and navigation layout still pending. Existing native SVG glyphs nav-multiview/nav-discovery now mapped correctly. Tests 55–58 configured, native CI pending.

## 0.13 — style preset tokens and launcher
- Rust 47ac51294002ef7456f8c9bc488090e11c437452 renderer/ui-style.js + ui-styles.css -> RustAppearance.swift + OpenIPTVSwiftApp.swift: persisted Current, Minimalism, Material 3, Apple HIG and Liquid Glass radius/primary-color subset. Other effects and six presets pending. Tests 59–60 configured. Launcher pins successful archived CI catalog and checksum/DMG to same HEAD; macOS execution pending.

## 0.14 — Playback power lifecycle and preview integrity
- Rust 11eccd2ae6d1bb588d168c6b6e665d7f627a6519 renderer/playback-awake-v1.js, src-tauri/src/power_inhibit.rs and tests/tauri-playback-awake-v23-8-149.test.cjs → PlaybackStallWatchdog.swift + PlayerController.swift. Real readiness/source/intent/end predicate, periodic refresh (1 second), immediate pause/end/source-change release, process stdin and reaping; native AVPlayer mapping. Two new core cases 61–62. Actual macOS idle assertion behavior pending. Launcher requires complete archived CI and matches catalog SHA256 to checksum file before verifying bytes.

## 0.15 — automatic Timeshift and seamless relay preparation
- Rust df0ff54191276143bf55eb0244bd670f6a22b3ac renderer/advanced.js (replayMinutes, maybeAutoBuffer, toggleBuffer, onStop) and tests/timeshift.test.cjs → RelayPolicy.swift, PlayerController.swift, LibraryModel.swift, OpenIPTVSwiftApp.swift. Persist opt-in and 1–32 minute duration; auto only main live player after actual readiness; one attempt per channel visit; manual suppression; rewind 10/30 seconds. Preserve original playback during timeshift preparation/failure and restore playback intent on return. Tests 63–65. FFmpeg/AVPlayer integration and actual live GUI not verified; no catch-up feature added.

## 0.16 — Timeshift seek contract and LIVE return
- Rust df0ff54191276143bf55eb0244bd670f6a22b3ac renderer/advanced-core.js `seekRange`, renderer/advanced.js `bufferLive` and tests/advanced.test.cjs → TimeshiftPlaybackPolicy.swift, PlayerController.swift, PlaybackToolbar. Bound rewind to configured window, reject <2s, restore original on LIVE during pending/active Timeshift and suppress automatic restart. Native seek uses last contiguous range rather than crossing gaps; compatibility mode keeps its existing live-edge seek. Fix Settings binding through immutable player reference (native CI 46895297178 compile failure). Tests 66–67; 8 isolated Swift policy assertions passed on Linux; macOS CI pending.

## 0.17 — EPG reminder lifecycle and source gate
- Rust df0ff54191276143bf55eb0244bd670f6a22b3ac renderer/advanced.js `remind`, `checkReminders`, `renderEpgSearch` → ProgramReminder.swift, Playlist.swift, LibraryModel.swift, EPGGuidePanel.swift. Same station+start deduplication, 10-minute lead, one-minute grace, one-time delivery and old-item expiry; persistent library and in-app notification fallback, native UserNotifications best effort while running. Regression fix blocks disabled-source playback at both guide and model boundary. Tests 68–70 configured, 11 standalone Swift assertions passed on Linux; native pending.

## 0.18 — Hybrid renderer host
- Rust df0ff54191276143bf55eb0244bd670f6a22b3ac renderer tree, tauri-bridge.js, app-entry.js, primary-storage.js, scripts/prepare-renderer.cjs, src-tauri/src/bridge.rs, primary_store.rs and recordings.rs → HybridRendererView.swift, HybridRendererStore.swift, prepare-hybrid-renderer.sh. Original renderer copied from pinned SHA at build; WKWebView bridge allowlisted main-frame local file only; primary storage, local import/export, direct media, FFmpeg compatibility/Timeshift and power wired. Direct URL is not full proxy; URL import and remaining operations explicitly reject pending port. Native SwiftUI fallback kept; 73 XCTest configured; isolated validation only; UI parity pending CI.

## 0.19 — Hybrid bridge EPG, media and settings
- Rust df0ff54191276143bf55eb0244bd670f6a22b3ac src-tauri/src/bridge.rs `guide_decode`, `epg_import`, `media_kind`, `version_status`, link_checker.rs; renderer/features.js, app.js → HybridGuideFile.swift, HybridMediaPolicy.swift, HybridRendererView.swift, existing NativeMediaProbe and MediaLinkChecker. Local XMLTV/gzip bounded, no external command from JS; media classification and link result fields wired. UI original settings page now receives disabled updater response and CI snapshot. Tests 74–76 configured; 8 standalone assertions executed successfully. Native QA pending.

## 0.20 — Remote source/guide and screenshot selector
- Rust df0ff54191276143bf55eb0244bd670f6a22b3ac src-tauri/src/safe_network.rs, bridge.rs source:readUrl and epg:fetch, renderer/app.js setPage and renderer/features.js → HybridRemotePolicy.swift, HybridRemoteFetch.swift, HybridRendererView.swift. Public IP/DNS pinning, no automatic redirect/proxy, 25 MiB playlist / 12 MiB HTTPS guide, bounded gzip decode. Fix settings capture active-page class. System resolver does not yet have explicit Rust six-second DNS deadline; remote EPG loopback disallowed. Tests 77–79 configured, policy assertions 36/36 Linux; native and actual HTTP QA pending.

## Hybrid catalog bridge and Timeshift state correction (source)
- Rust df0ff54191276143bf55eb0244bd670f6a22b3ac src-tauri/src/smart.rs `countries`, `catalog_options`, `load`, bridge.rs and renderer/tauri-bridge.js → SmartCatalog.swift and HybridRendererView.swift. Wire four catalog IPC commands via existing bounded DNS-pinned HTTPS transport. Extend core cases 49–50 for renderer response keys and validation. No automatic import. `smart:check`, repository discovery and live network QA remain pending.
- Rust recordings.rs `timeshift_status` → HybridRendererView.swift. Clear failed session ID, retain error, expose elapsed time and non-active state; overlapping sessions retain generation guard. Native integration and GUI QA pending.

- Rust df0ff54191276143bf55eb0244bd670f6a22b3ac renderer/features.js `pictureInPicture`, renderer/auto-pip-v42363.js `enter`, `nativeExit` → Swift-only scripts/swift-pip-adapter.js + patch-swift-pip.py; original renderer copied then narrowly adapted, same video element. Native smoke and JS regression tests added.
