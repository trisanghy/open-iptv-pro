# Self-Optimize — Open IPTV Pro (Rust/Tauri only)

Run `bash tools/SelfOptimize.command` from `experiment/self-optimize` on macOS. The selector continues fetching that launcher; the watched and cloned source, benchmark SHA and ChatGPT commit target are now **experiment/rust-tauri-v2 exclusively**. Do not modify Electron, Capacitor, Slint, Swift, Tizen, web or main as part of this profile. The separate Tizen profile is unchanged.

Tests: npm ci with lock, npm test and test:quick (nonempty test counts), renderer preparation, bridge audit, cargo test --locked against src-tauri/Cargo.toml (nonempty passes). Cargo uses an isolated CARGO_HOME and the locally installed toolchain. Missing tools, lockfiles, empty tests, timeouts and failures are not successful full checks. All runs use an isolated checkout; no release, install or production publish. Test time is not app performance. Real playback, UI latency, CPU/RAM and device regression still require dedicated native measurements.

Restart the launcher to pick up this change. The pinned chat and receipt protocol remain unchanged. Actual macOS execution is not yet verified. Follow Research & Architecture V1 and the repository's Stable-only release rules.
