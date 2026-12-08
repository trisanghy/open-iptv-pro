# Self-Optimize — Rust/Tauri sandbox

Source snapshot: 6671ec20aea5736270e6001e3516d48e4d280572 (experiment/rust-tauri-v2). The only watched, cloned and modified branch is experiment/self-optimize. The original Rust branch and main are untouched. Runner identity: REPO=open-iptv-pro, PROFILE=iptv, BRANCH=experiment/self-optimize. No release or force-push.

Run: bash tools/SelfOptimize.command --once. It measures locked JS suites, synthetic M3U parse/export (1k/5k/20k), HLS rewrite (100/1000), bridge audit, renderer preparation and locked Rust tests. Core timing uses 3 warmups and 15 samples, p50/p95, with functional assertions. It does not certify native UI latency, real playback, CPU/GPU/RSS or Windows. Report only measured evidence. Preserve fixed fixture and benchmark across rounds. Use isolated checkout and synthetic data. Existing SHA report/receipt deduplication stays in place. Native UI and playback benchmarks remain to be implemented and verified on macOS.
