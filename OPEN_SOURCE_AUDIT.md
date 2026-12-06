# Open-source dependency inventory — web/online

Reviewed 2026-12-06. Root first-party license: MIT (see LICENSE). This inventory supplements THIRD_PARTY_NOTICES.md; it does not replace upstream license texts or certify redistribution. Root npm manifest: blob 68d7126a0f858af9a3445cf833b2e31c15fca8bd. On branches with historical desktop code, the root npm tree may not be the actual target. Verify target-specific build manifests and shipped files separately.

## Direct root npm declarations
| Package | Version constraint | License declared in lock |
|---|---|---|
| hls.js | 1.6.15 | UNVERIFIED |
| electron-updater | 6.8.11 | UNVERIFIED |
| ffmpeg-static | 5.3.0 | UNVERIFIED |
| castv2-client | 1.2.0 | UNVERIFIED |
| bonjour-service | 1.4.4 | UNVERIFIED |
| dashjs | 5.3.0 | UNVERIFIED |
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

## Distribution risk follow-up — 2026-12-06

- Exact upstream source terms for bonjour-service 1.4.4 (MIT at the upstream tag) and ffmpeg-static 5.3.0 (GPL-3.0-or-later) are retained in [licenses/FFMPEG-STATIC-BONJOUR-UPSTREAM.txt](licenses/FFMPEG-STATIC-BONJOUR-UPSTREAM.txt). These references do not establish the dependencies of the web build. Native FFmpeg has separate source and configuration obligations: https://ffmpeg.org/legal.html .
- Audit the actual GitHub Pages output: minified JS, copied vendor scripts, fonts, images, channel logos, EPG data and remote content. Preserve applicable notices in the deployed directory. No user acknowledgement or MIT source license grants distribution rights to third-party media or marks.
- Current status is partial; no retroactive binary or website clearance.
