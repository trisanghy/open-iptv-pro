# Rust/Tauri Desktop v23.8.150 — Stable candidate

- Preserve explicitly saved UI language; keep the current first-launch default.
- Route the macOS playback power helper through the shared process wrapper; retain Windows native idle inhibition and regression checks for every child process.
- Synchronize npm package/lock/window version and use a new immutable version instead of moving v23.8.149.

Candidate only: full regression and Windows/macOS artifacts must pass before a Stable release. No historical tag is changed.
