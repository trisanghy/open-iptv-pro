# Rust Lab v23.8.154 — Rust/Tauri Desktop release candidate

- Expose the existing FFmpeg compatibility scale filter as a named Rust constant; keep even dimensions for libx264.
- Repair the expanded HLS integration test to extract the actual fallback filter and verify it remains wired into the FFmpeg argument list. The test still invokes real FFmpeg and checks the HLS manifest and segment output.
- Preserve all v23.8.153 changes. Stable requires the full release gate.
