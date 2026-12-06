# Open-source dependency inventory — experiment/swift-native-macos

Reviewed 2026-12-06. Root first-party license: MIT (see LICENSE). This inventory supplements THIRD_PARTY_NOTICES.md; it does not replace upstream license texts or certify redistribution. Root npm manifest: blob 53fffd523635ceeff46f6f0bca5942010807f22b. On branches with historical desktop code, the root npm tree may not be the actual target. Verify target-specific build manifests and shipped files separately.

## Direct root npm declarations
| Package | Version constraint | License declared in lock |
|---|---|---|
| hls.js | 1.6.15 | Apache-2.0 |
| dashjs | 5.3.0 | BSD-3-Clause |
| ffmpeg-static | 5.3.0 | GPL-3.0-or-later |
| @tauri-apps/cli | ^2.0.0 | Apache-2.0 OR MIT |

## Resolved root npm inventory
| Package path | Version | Declared license | Scope |
|---|---|---|---|
| node_modules/@derhuerst/http-basic | 8.2.4 | MIT | runtime candidate |
| node_modules/@svta/cml-608 | 1.1.0 | Apache-2.0 | runtime candidate |
| node_modules/@svta/cml-cmcd | 2.8.2 | Apache-2.0 | runtime candidate |
| node_modules/@svta/cml-cmsd | 1.1.1 | Apache-2.0 | runtime candidate |
| node_modules/@svta/cml-cta | 1.0.9 | Apache-2.0 | runtime candidate |
| node_modules/@svta/cml-dash | 1.0.9 | Apache-2.0 | runtime candidate |
| node_modules/@svta/cml-id3 | 1.0.9 | Apache-2.0 | runtime candidate |
| node_modules/@svta/cml-request | 1.0.21 | Apache-2.0 | runtime candidate |
| node_modules/@svta/cml-structured-field-values | 1.1.6 | Apache-2.0 | runtime candidate |
| node_modules/@svta/cml-utils | 1.6.1 | Apache-2.0 | runtime candidate |
| node_modules/@svta/cml-xml | 1.2.1 | Apache-2.0 | runtime candidate |
| node_modules/@tauri-apps/cli | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@tauri-apps/cli-darwin-arm64 | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@tauri-apps/cli-darwin-x64 | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@tauri-apps/cli-linux-arm-gnueabihf | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@tauri-apps/cli-linux-arm64-gnu | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@tauri-apps/cli-linux-arm64-musl | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@tauri-apps/cli-linux-riscv64-gnu | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@tauri-apps/cli-linux-x64-gnu | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@tauri-apps/cli-linux-x64-musl | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@tauri-apps/cli-win32-arm64-msvc | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@tauri-apps/cli-win32-ia32-msvc | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@tauri-apps/cli-win32-x64-msvc | 2.12.4 | Apache-2.0 OR MIT | dev |
| node_modules/@types/node | 10.17.60 | MIT | runtime candidate |
| node_modules/agent-base | 6.0.2 | MIT | runtime candidate |
| node_modules/buffer-from | 1.1.2 | MIT | runtime candidate |
| node_modules/caseless | 0.12.0 | Apache-2.0 | runtime candidate |
| node_modules/codem-isoboxer | 0.3.10 | MIT | runtime candidate |
| node_modules/concat-stream | 2.0.0 | MIT | runtime candidate |
| node_modules/dashjs | 5.3.0 | BSD-3-Clause | runtime candidate |
| node_modules/debug | 4.4.3 | MIT | runtime candidate |
| node_modules/env-paths | 2.2.1 | MIT | runtime candidate |
| node_modules/fast-deep-equal | 3.1.3 | MIT | runtime candidate |
| node_modules/ffmpeg-static | 5.3.0 | GPL-3.0-or-later | runtime candidate |
| node_modules/hls.js | 1.6.15 | Apache-2.0 | runtime candidate |
| node_modules/html-entities | 2.6.0 | MIT | runtime candidate |
| node_modules/http-response-object | 3.0.2 | MIT | runtime candidate |
| node_modules/https-proxy-agent | 5.0.1 | MIT | runtime candidate |
| node_modules/immediate | 3.0.6 | MIT | runtime candidate |
| node_modules/imsc | 1.1.5 | BSD-2-Clause | runtime candidate |
| node_modules/inherits | 2.0.4 | ISC | runtime candidate |
| node_modules/lie | 3.1.1 | MIT | runtime candidate |
| node_modules/localforage | 1.10.0 | Apache-2.0 | runtime candidate |
| node_modules/ms | 2.1.3 | MIT | runtime candidate |
| node_modules/parse-cache-control | 1.0.1 | UNVERIFIED | runtime candidate |
| node_modules/path-browserify | 1.0.1 | MIT | runtime candidate |
| node_modules/progress | 2.0.3 | MIT | runtime candidate |
| node_modules/readable-stream | 3.6.2 | MIT | runtime candidate |
| node_modules/safe-buffer | 5.2.1 | MIT | runtime candidate |
| node_modules/sax | 1.2.1 | ISC | runtime candidate |
| node_modules/string_decoder | 1.3.0 | MIT | runtime candidate |
| node_modules/typedarray | 0.0.6 | MIT | runtime candidate |
| node_modules/util-deprecate | 1.0.2 | MIT | runtime candidate |

## Release review
- Preserve original Electron/Chromium/Node notices and all dependencies' actual license files, including Apache NOTICE where present. Do not confuse package metadata with legal permission.
- FFmpeg/FFprobe native binaries: inspect exact build configuration and bundled codecs; license varies (https://ffmpeg.org/legal.html), provide corresponding source as required; do not redistribute nonfree builds.
- Native Rust/Tauri/Slint/libmpv, Capacitor, Swift, Tizen and AI/model dependencies are branch/target-specific; inventory their lockfiles, downloaded assets, model licenses and runtime libraries before shipping. LGPL/GPL and noncommercial model terms must be individually reviewed.
- External TV/EPG content, logos, streams and credentials are not covered by MIT.
- Status: partial inventory; transitive non-npm dependencies, exact release contents, corresponding source and notice packaging remain to verify.

## Critical follow-up: pinned Silero Rust inference engine

- Cargo.toml pins ming030890/silero_vad_rust at 55a99b3bc6f4f7114c320f3fc49934710b3e356a. The pinned upstream manifest has no license field. LICENSE, LICENSE.md, LICENSE-MIT, LICENSE-APACHE and COPYING were not found at that revision. The README's License section refers to the upstream Silero model license only; it does not establish a grant for the Rust implementation itself.
- Evidence: https://github.com/ming030890/silero_vad_rust/tree/55a99b3bc6f4f7114c320f3fc49934710b3e356a ; https://github.com/ming030890/silero_vad_rust/blob/55a99b3bc6f4f7114c320f3fc49934710b3e356a/README.md
- **Unresolved distribution blocker:** obtain explicit license permission for the implementation and embedded weight provenance, or replace it with an appropriately licensed implementation before distributing a new binary containing it. The model's upstream license does not automatically license third-party inference code. Do not label this dependency MIT by assumption.
- The separate [Cargo lock inventory](CARGO_LICENSE_INVENTORY.md) enumerates 511 locked package entries; resolve actual licenses with cargo metadata and package notice files.

## Distribution risk follow-up — 2026-12-06

- Exact upstream source LICENSE files for bonjour-service 1.4.4 (MIT at the versioned upstream tag) and ffmpeg-static 5.3.0 (GPL-3.0-or-later) are preserved in [licenses/FFMPEG-STATIC-BONJOUR-UPSTREAM.txt](licenses/FFMPEG-STATIC-BONJOUR-UPSTREAM.txt). Verify the exact downloaded npm package separately; reference material does not imply a dependency is used by this target.
- FFmpeg's native build has separate licensing and source obligations: https://ffmpeg.org/legal.html . Archive its precise source revision, build scripts/configuration, modifications, hashes and codec licenses; nonfree builds must not be redistributed. Free-of-charge distribution does not remove obligations.
- The inherited Cargo lock is not proof of the Swift target's shipped crates. Confirm the Swift target's real dependencies, system frameworks and native binaries; resolve the pinned Silero issue if used.
- Separate software copyright from content rights and privacy/voice consent. A user-supplied M3U or acknowledgement does not authorize the project to distribute third-party logos, channel streams, EPG data or noncommercial model weights. Do not claim affiliation or endorsement.
- Before any new binary release, record the exact artifact inventory, licenses/notices and lawful corresponding-source mechanism, not merely a source manifest. Review existing published assets separately. Status: partial; no retroactive clearance.
