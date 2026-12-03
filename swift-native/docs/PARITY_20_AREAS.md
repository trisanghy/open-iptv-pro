# Open IPTV Pro Swift Lab 0.1 — 20-area Rust/Tauri parity audit

Source baseline: `experiment/rust-tauri-v2` at `bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc` (Rust Lab v23.8.149).
New isolated branch: `experiment/swift-native-macos`.

**Critical truthfulness:** This is a clean SwiftUI/AVKit **native implementation**, not a fully completed 1:1 port of Rust/Tauri's entire product. The 20 automated testing rounds consist of 20 repeated suites of 20 core M3U/XMLTV tests (400 test invocations). They are **not 20 end-to-end visual QA passes** and do not establish 100% Rust feature parity. Native video, system Sleep and Apple AirPlay behavior require testing on real Apple Silicon hardware.

| # | Rust feature area | Swift Lab 0.1 implementation | Parity status |
|---|---|---|---|
| 01 | Desktop app runtime | Pure SwiftUI macOS app; no Rust/Tauri runtime in new binary | Native shell implemented; presentation differs |
| 02 | 10 theme variants | Dark/light setting | PARTIAL (2 of Rust's many variants) |
| 03 | M3U file import | Native Foundation parser + file dialog | BASIC IMPLEMENTED |
| 04 | M3U HTTP/HTTPS source | URLSession download, 25 MB cap | BASIC IMPLEMENTED |
| 05 | Channel/group metadata | EXTINF logo/tvg-id/group/language | BASIC IMPLEMENTED |
| 06 | Favorites | JSON persistence + favorites filter | BASIC IMPLEMENTED |
| 07 | Search correction, non-accent | Vietnamese folded search, name/group/id | PARTIAL (no AI typo correction) |
| 08 | Alternate links and auto failover | Duplicate-name/group URLs grouped; next link on AVPlayerItem failure | PARTIAL (no buffer-stall watchdog) |
| 09 | HLS/MP4 player & controls | AVPlayer / AVPlayerView | PARTIAL (different codec/DRM behavior from WKWebView/FFmpeg) |
| 10 | DASH/MPD and extended codecs | No native DASH engine | NOT PORTED |
| 11 | XMLTV/EPG | XMLParser + current/next, timezone; local gzip | PARTIAL (remote .gz not auto-decompressed) |
| 12 | Program details and progress | Current/next title, clock, progress and summary model | PARTIAL (no advanced EPG UI) |
| 13 | Timeshift recording | Not available | NOT PORTED |
| 14 | DVR scheduled recording | Not available | NOT PORTED |
| 15 | Backup/Restore Rust .iptvbackup | Swift's own library JSON persisted | NOT COMPATIBLE |
| 16 | Supabase login, user sync | Not available | NOT PORTED |
| 17 | AirPlay, Google Cast, network remote | AVPlayerView has system playback surfaces; no Cast/discovery bridge | NOT PORTED (no parity claim) |
| 18 | Live Caption, Whisper, Qwen3-ASR, Silero VAD | Not available | NOT PORTED |
| 19 | Live Translate + multilingual TTS | Only native speech synthesis of current EPG title | NOT PORTED (basic TTS demo only) |
| 20 | Keep display awake during video | Native macOS caffeinate subprocess only while AVPlayer is actually playing | IMPLEMENTED IN SOURCE; real-Mac test pending |

Further gaps outside the 20 audit rows include Smart Discovery, LAN proxy, exact renderer pixel parity, animated UI, channel order drag/drop, cloud backups, advanced AI features, direct channel captions, Cast, native diagnostics, and FFmpeg snapshots.

## Scope and safety

- No stable branch changes. Branch history stays immutable.
- Experimental builds are stored as GitHub Actions artifacts; no experimental GitHub Releases.
- One Apple Silicon `.dmg` is produced. No app ZIP and no EXE, since SwiftUI implementation is macOS-only.
- Unique bundle ID `org.openiptvpro.experiments.swiftlab` and library path `~/Library/Application Support/OpenIPTVSwiftNative` isolate user data from existing Rust/Electron installs.
- Playback uses the user's authorized M3U streams only, no channel sources distributed.
- DMG is ad-hoc signed, not Apple notarized. macOS may request user approval on first launch.

## QA evidence and next work

- Core XCTest suite has 20 distinct cases covering UTF-8 BOM, M3U attributes, alternate links, URL safety, search folding, Codable, export round-trip, XMLTV timezone, program selection and malformed XML.
- Native macOS workflow repeats it 20 times, verifies the DMG, attaches SHA256 and `QA20-ROUNDS.tsv`.
- A green pipeline certifies only the documented automated checks and bundle production, **not full functional parity**.
- The next migration milestone must port backend networking/proxy, timeshift/DVR, Cloud auth, real ASR/TTS and detailed UI from Rust, followed by verified UI screenshots and end-to-end QA.

## 0.2 migration increment (source implemented; CI pending)
- Rust/Electron .iptvbackup primary library import with preview, channel/source/favorites migration and explicit skipped assets. Not complete snapshot/DVR/settings compatibility.
- Swift JSON backup export/restore, source toggles and refresh preserving name-based favorites, optional startup resume.
- Remote gzip EPG, program-aware search with simple one-edit tolerance, programme description and HTTP HEAD diagnostics (not playback verification).
- 23 core tests per round. Remaining gaps: actual live AI, full Rust theme/UI, Cast/cloud, recording/timeshift and extended codecs. Do not claim full parity.

- 0.2 additional increment: native Swift DVR scheduling/recording via external FFmpeg, persisted jobs and file picker, single active job; requires FFmpeg and open app. Native AVPlayer seekable-window rewind and return to live (NOT full Rust rolling timeshift), video gravity, mute, volume, alternate-link watchdog. Native UI compilation and real recording unverified at commit time.

## Immediate QA round — playback state and stall recovery
- Baseline Rust: bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc. Swift reviewed at 959d0f2009eb491d993d9b9f4243246d6a7e6270; previous 0.2 workflow was queued, not a verified release.
- Fix a real watchdog defect: use an independent wall-clock Timer and monotonic uptime instead of an AVPlayer periodic media-time callback that can stop during buffering. Forward nested player state changes to the main UI (header, active selection, playback state). Prevent startup resume of disabled sources.
- Add three deterministic watchdog XCTest cases (26 core tests total, 520 invocations if all 20 suites pass). These do not prove real-stream stall recovery or visual parity. Native build and actual GUI tests remain pending.
- CI: do not cancel an active build for later source changes; skip publishing a superseded source build. The currently verified DMG stays available until a current build passes.
- Still missing: full UI/theme parity, Cast, Supabase, live AI, codec/proxy support, rolling Timeshift and native end-to-end recording QA.

## 0.3 — EPG, channel library and DVR scheduling from the guide (source increment)
- Previous macOS 0.2 build 46693181910 succeeded: 23 core cases × 20 rounds, recorded in the published QA20-ROUNDS.tsv. This does not certify live TV recording or GUI parity.
- Port Rust XMLTV display-name mapping, conservative film-title/episode extraction, indexed station lookup, manual channel mapping and time-offset correction. Ambiguous station aliases are not guessed.
- EPG cache survives app restarts; cap decompressed XML and cache size. Native full-day schedule browser with channel/date/title filter, current-program progress, watch and schedule recording actions. Recording still needs FFmpeg; no background scheduling after app exits.
- Persistent channel sorting (manual/name/group), drag/drop and context-menu reorder, per-channel favorite toggle without switching playback. EPG search uses per-station indexed windows.
- Seven new core tests (33 total, 660 invocations if CI passes); native GUI and actual DVR execution are not yet verified. Remaining: full Rust UI and themes, live ASR/translation/TTS, Cast/Supabase, rolling Timeshift, proxy/codec support, full end-to-end QA.
- Release check now ignores binary-only publication commits while rejecting newer application source revisions.

## 0.4 — Direct Rust source translation
Pinned Rust bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc. Ported link_checker.rs (GET, actual HLS segments, two 404/410 checks, uncertain 403, four workers, cancel, progress), primary_store.rs (64 MiB, previous version and recovery) and asr_quality.rs (function only, live ASR still missing). Encrypted opaque segments remain uncertain. Strict DNS pinning from safe_network.rs is NOT implemented; this checker is for user-selected streams only. Seven added cases (40 total); native CI and UI evidence pending. No 100% parity claim.

## 0.8 — source only; native verification pending
- Four appearance modes (light, dark, AMOLED, system); semantic tokens directly from pinned Rust CSS. Other style presets and custom accents pending.
- Channel browser tabs/group chips/paging/independent filters and recent channel history with durable JSON, favorite/recent cards. Not pixel-verified; native row and responsive layout differ.
- 43 distinct core test cases configured, including three new cases. Repeating XCTest does not count as real end-to-end QA. Automatic latest DMG promotion disabled until explicit real QA approval and actual screenshot capture. No verified 0.8 DMG or screenshot yet.

## 0.9 — DVR source migration (native CI pending)
- Port recordings.rs single-channel schedule constraints, MP4 temporary/final file handling, pending v1 Rust-compatible JSON import/export, EPG title, lateness and byte count. Keep original files and older Codable jobs compatible. FFmpeg is not bundled; end-to-end actual recording unverified. Four new core cases, 47 total. Does not port rolling Timeshift, AI, Cast or cloud.

## 0.10 — catalog discovery (source only)
- Country/category/language/global/Free-TV catalog paths and counts ported from smart.rs, bounded native download, explicit rights confirmation and source import. No arbitrary GitHub discovery or full safe_network.rs parity. Four added core checks (51 total). CI runs grouped per immutable SHA to preserve older queued evidence; latest publication gate unchanged. Network, screenshot and GUI QA pending.

## 0.11 — FFmpeg HLS relay source increment
- Native Network.framework loopback HLS session, bounded rolling 1–32 minute FFmpeg stream copy, low-resource H.264/AAC compatibility fallback, controls and status in existing player. Direct original-source restoration; no second player. AVPlayer external playback enabled, AirPlay hardware unverified. 54 distinct core checks configured. Actual relay playback, cleanup, screenshots and GUI QA pending. AI, Supabase, Google Cast, MultiView, generic proxy and remaining UI parity are not complete.

- 0.11 MultiView increment: four independent AVPlayer tiles with per-tile selection/play/stop, hover-only audio and cleanup when closing or inactive. Source implemented; no actual 4-stream performance or GUI evidence yet.

## 0.12 — appearance and navigation corrections (source only)
- Custom hex accent, reset/default, persisted Compact/Comfort density affecting sidebar and channel rows/cards; correct MultiView and Discovery SVG mapping. Four new core tests (58 total); native CI and actual settings screenshot pending. Full style presets, AI, cloud, Cast and end-to-end GUI parity remain incomplete.

## 0.13 — source increment
- Four additional persistent style presets apply radius and accent tokens, not full CSS parity. Canonical preview launcher selects archived successful CI builds instead of official latest. Two new core cases (60 configured). Native build, launcher and GUI QA pending.

## 0.14 — native power and playback regression fixes (source)
- Port actual playing/readiness/source/end predicate and periodic refresh from Rust. End notification and immediate pause/relay/invalid-source cleanup; invalid links no longer leave previous media playing. Retry caffeinate on clock refresh; manual lock/lid policy unchanged. Preview launcher rejects incomplete or inconsistent catalog checksum. 62 distinct core tests configured; actual macOS assertions and GUI QA pending. 0.13 CI succeeded; 20 repeated suites are not 20 E2E QA rounds.

## 0.15 — auto Timeshift (source)
- Port persistent automatic Timeshift (off by default), exact duration range 1–32, one attempt per channel visit, manual suppression and rewind 10/30 seconds. Main player only. Fix interrupted LIVE during buffer creation and failed preparation; preserve pause intent and resume original on explicit return. 65 configured tests; native CI pending. Actual FFmpeg streaming and 20 E2E QA still unverified.

## 0.16 — source increment and 0.15 compile repair
- Fix Settings Timeshift Toggle using explicit get/set Binding, avoiding assignment through immutable `player` reference. Port Rust bounded seek and explicit LIVE restoration even during relay preparation; maintain native seek in compatibility mode. Add two XCTest cases (67 configured). Eight isolated Swift policy assertions passed on Linux; native CI, DMG, real GUI and E2E remain pending.

## 0.17 — EPG reminder and disabled-source playback guard (source)
- Port Rust renderer/advanced.js reminder lifecycle: persistent schedule, 10-minute window, duplicate suppression, 30s polling, expiry, native notification and in-app status fallback. EPG future rows add/remove reminders. Runs while app is open; notification delivery and GUI unverified. Fix disabled-source channels visible/playable in EPG; shared channels remain available when any source is enabled. Three new XCTest cases (70 configured). Eleven standalone Swift reminder assertions executed on Linux and passed; macOS CI, DMG, screenshots and E2E remain pending.

## 0.18 — Hybrid Swift/WKWebView source increment
- Default host loads unchanged Rust renderer bundled at df0ff54191276143bf55eb0244bd670f6a22b3ac. HLS/DASH/ONNX runtime and FFmpeg use pinned Rust preparation script. Original SwiftUI remains accessible from menu; native library migration is one-way, preserves source data and original files. Bridge supports storage, local M3U picker/export, direct playback URL (NOT full Rust proxy), FFmpeg compatibility/Timeshift and playback power. Unknown commands reject. Source URL import, safe_network DNS pinning, EPG native fetch, AI, cloud integrations and other commands still pending. 73 configured XCTest cases; 8 standalone migration/validation assertions passed with stub library types on Linux; actual build, renderer readiness, playback and screenshots pending.

## 0.19 — Hybrid native bridge increment
- Keep SwiftUI window and original Rust renderer in WKWebView. Wire local XMLTV/gzip EPG import, link checks using existing real media evidence, HLS/DASH/MP4 mode classification, and disabled Stable updater state. Capture actual TV and settings pages in CI using WKWebView snapshots; validate and archive PNGs. 76 configured XCTest cases; 8 standalone Swift assertions passed on Linux with a minimal error stub. Network EPG, remote M3U DNS pinning, full proxy, AI and other bridge operations remain pending; native build and actual screenshots not verified yet.

## 0.20 — Remote M3U and EPG bridge
- Port bounded public URL import and HTTPS EPG fetch via pinned DNS and explicit redirect validation, system curl with hostname TLS verification, bounded body and existing gzip validation. EPG HTTP loopback deliberately not enabled. Correct settings capture to test actual renderer active-page class. Three new XCTest cases (79 configured); 36 standalone policy assertions passed on Linux. Real network transport, native build, screenshots and playback pending. Full stream proxy and AI still missing.

## Hybrid catalog bridge and Timeshift state correction (source; native QA pending)
- Connect existing Smart Discovery catalog selection and playlist preview to the bundled renderer via `smart:countries`, `smart:catalog-options`, `smart:country`, `smart:load`. Bounded HTTPS transport; no automatic source import. Extend two existing core tests (79 cases total). Fix stale Timeshift ID after failed startup and report elapsed time/error. Full proxy, discovery link checks, repository discovery, AI, native CI, actual screenshots and E2E verification remain pending.

## Native feature smoke gate (QA increment)
- CI now invokes real renderer IPC for catalog/preview, rejected Timeshift startup, FFmpeg relay HLS manifest/segment bytes, renderer Timeshift toggle and LIVE return on a generated loopback video. Archives independent pass/fail JSON plus Discovery and Timeshift screenshots; does not count core test repeats as E2E. Actual runner results pending. Catalog verification does not exercise every Discovery button or import third-party channels.

## 0.20.1 — Swift bundle identity correction
- Fix visible stale Rust Lab title and sidebar version from pinned renderer/index.html using a narrowly scoped build-time identity adapter on the Swift copy only. Bundle plist, sidebar and native capabilities now use the same Swift version. Add native smoke assertion for visible label, title and reported version; CI pending. No changes to the Rust branch or renderer behavior.

## Swift WebKit PiP correction
- Shared Swift-only adapter for original manual/auto PiP controller, prioritizes supported WebKit presentation mode, falls back to standard API, verifies actual mode transition and exit. Nine isolated JS regression assertions passed in this implementation session; native PiP smoke added, macOS result pending. No second decoder, no private WebKit API; no guarantee for unsupported streams or OS-level PiP restrictions.
