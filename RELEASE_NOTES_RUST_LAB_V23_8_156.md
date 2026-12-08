# Rust Lab v23.8.156 — Self Optimize experiment

- Toggle only the selected group’s channel rows; retain flat DOM order, selection, search semantics and drag/drop targets. Rebuild expanded rows from live state instead of retaining detached nodes.
- Compute favorite membership once per list render and update only matching favorite identities on a toggle; preserve duplicate-channel favorite behavior.
- Add bounded numeric playback event counts and readiness/network state for real M3U sample failures; unchanged selection, timing and PASS thresholds.
- Preserve v23.8.155 navigation architecture and Stable-only policy. Candidate requires same-device benchmark and regression verification.
