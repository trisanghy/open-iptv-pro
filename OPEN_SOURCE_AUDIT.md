# Open-source dependency inventory — experiment/mobile-capacitor-4211

Reviewed 2026-12-06. Root first-party license: MIT (see LICENSE). This inventory supplements THIRD_PARTY_NOTICES.md; it does not replace upstream license texts or certify redistribution. Root npm manifest: blob 7ceb99708904bb49f757254e48b75e8b4a27dbd8. On branches with historical desktop code, the root npm tree may not be the actual target. Verify target-specific build manifests and shipped files separately.

## Direct root npm declarations
| Package | Version constraint | License declared in lock |
|---|---|---|
| hls.js | 1.6.15 | UNVERIFIED |
| electron-updater | 6.8.11 | UNVERIFIED |
| ffmpeg-static | 5.3.0 | UNVERIFIED |
| castv2-client | 1.2.0 | UNVERIFIED |
| bonjour-service | 1.4.4 | UNVERIFIED |
| electron | 38.0.0 | UNVERIFIED |
| electron-builder | 26.0.0 | UNVERIFIED |

## Resolved root npm inventory
No readable package-lock packages inventory; resolution pending.

## Release review
- Preserve original Electron/Chromium/Node notices and all dependencies' actual license files, including Apache NOTICE where present. Do not confuse package metadata with legal permission.
- FFmpeg/FFprobe native binaries: inspect exact build configuration and bundled codecs; license varies (https://ffmpeg.org/legal.html), provide corresponding source as required; do not redistribute nonfree builds.
- Native Rust/Tauri/Slint/libmpv, Capacitor, Swift, Tizen and AI/model dependencies are branch/target-specific; inventory their lockfiles, downloaded assets, model licenses and runtime libraries before shipping. LGPL/GPL and noncommercial model terms must be individually reviewed.
- External TV/EPG content, logos, streams and credentials are not covered by MIT.
- Status: partial inventory; transitive non-npm dependencies, exact release contents, corresponding source and notice packaging remain to verify.

## Mobile target follow-up
The actual mobile lockfile is experiments/mobile-capacitor/package-lock.json, not the root historical Electron tree. See [168 resolved entries](MOBILE_LICENSE_INVENTORY.md). Capacitor 8.6.0 core/Android/iOS are MIT; @capgo/capacitor-video-player resolves to 8.3.0 (MPL-2.0), and hls.js resolves to 1.7.4 (Apache-2.0). Versioned upstream terms are in licenses/. MPL-2.0 requires preserving notices and making covered source (including modifications to covered files) available when distributing executables; it does not automatically relicense unrelated first-party files. Android/iOS native dependency and actual package review remains pending.

## Distribution risk follow-up — 2026-12-06

- Exact upstream source LICENSE files for bonjour-service 1.4.4 (MIT at the versioned upstream tag) and ffmpeg-static 5.3.0 (GPL-3.0-or-later) are preserved in [licenses/FFMPEG-STATIC-BONJOUR-UPSTREAM.txt](licenses/FFMPEG-STATIC-BONJOUR-UPSTREAM.txt). Verify the exact downloaded npm package separately; reference material does not imply a dependency is used by this target.
- FFmpeg's native build has separate licensing and source obligations: https://ffmpeg.org/legal.html . Archive its precise source revision, build scripts/configuration, modifications, hashes and codec licenses; nonfree builds must not be redistributed. Free-of-charge distribution does not remove obligations.
- Use MOBILE_LICENSE_INVENTORY.md for the actual mobile tree and Capgo MPL-2.0 source obligations; Android/iOS native dependencies require separate review.
- Separate software copyright from content rights and privacy/voice consent. A user-supplied M3U or acknowledgement does not authorize the project to distribute third-party logos, channel streams, EPG data or noncommercial model weights. Do not claim affiliation or endorsement.
- Before any new binary release, record the exact artifact inventory, licenses/notices and lawful corresponding-source mechanism, not merely a source manifest. Review existing published assets separately. Status: partial; no retroactive clearance.
