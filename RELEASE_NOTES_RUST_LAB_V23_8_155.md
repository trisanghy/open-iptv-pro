# Rust Lab v23.8.155 — Self Optimize experiment

- Separate navigation rendering from full data mutation rendering to avoid rebuilding hidden channel, source, snapshot, favorite and folder views on every page change.
- Reuse computed group order within channel-list rendering; avoid repeated group scans.
- Runner 13.23.5 prioritizes the explicitly designated Desktop playlist 1611iptv.m3u and invalidates missing-playlist cache when the file appears.
- Preserve existing regression tests, benchmark fixtures, native playback and Stable-only release policy. Candidate performance requires measurement on the same Mac.
