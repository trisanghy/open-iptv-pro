# Open-source dependency inventory — tizen-hybrid-experiment

Reviewed 2026-12-06. Root first-party license: MIT (see LICENSE). This inventory supplements THIRD_PARTY_NOTICES.md; it does not replace upstream license texts or certify redistribution. Root npm manifest: blob de59e1712c33acd1d50e316277452b3735336cf0. On branches with historical desktop code, the root npm tree may not be the actual target. Verify target-specific build manifests and shipped files separately.

## Direct root npm declarations
| Package | Version constraint | License declared in lock |
|---|---|---|
| None declared | — | — |

## Resolved root npm inventory
No readable package-lock packages inventory; resolution pending.

## Release review
- Preserve original Electron/Chromium/Node notices and all dependencies' actual license files, including Apache NOTICE where present. Do not confuse package metadata with legal permission.
- FFmpeg/FFprobe native binaries: inspect exact build configuration and bundled codecs; license varies (https://ffmpeg.org/legal.html), provide corresponding source as required; do not redistribute nonfree builds.
- Native Rust/Tauri/Slint/libmpv, Capacitor, Swift, Tizen and AI/model dependencies are branch/target-specific; inventory their lockfiles, downloaded assets, model licenses and runtime libraries before shipping. LGPL/GPL and noncommercial model terms must be individually reviewed.
- External TV/EPG content, logos, streams and credentials are not covered by MIT.
- Status: partial inventory; transitive non-npm dependencies, exact release contents, corresponding source and notice packaging remain to verify.
