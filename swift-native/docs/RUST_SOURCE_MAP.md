# Direct Rust source port map
Baseline: experiment/rust-tauri-v2 @ bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc.
The Swift branch descends from the same Rust commit; reference sources are already in Git history. Retrieve the full exact source with git archive bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc src-tauri renderer tests. Do not modify Rust.

| Rust source | Swift equivalent | Status |
|---|---|---|
| link_checker.rs | MediaLinkChecker.swift + NativeMediaProbe.swift | Direct port, native CI pending |
| primary_store.rs | DurableLibraryStore.swift | Direct port, native CI pending |
| asr_quality.rs | ASRQuality.swift | Function ported; ASR integration pending |
| power_inhibit.rs | PlayerController.swift | macOS equivalent; real-device QA pending |
| backup.rs | LibraryMigration.swift | Partial |
| recordings.rs | RecordingCenter.swift | Partial |
| safe_network.rs | TBD | Strict DNS pinning pending |
| smart.rs | TBD | Discovery pending |
| stream.rs | TBD | Relay/rolling Timeshift pending |
| compat.rs | TBD | Extended codecs pending |
| local_ai.rs + local_ai/mlx_ai.rs | TBD | Live ASR/translation/TTS pending |
| speech_vad.rs | TBD | Silero pending |
| video_enhance.rs | TBD | Pending |
| hidden_process.rs | Foundation Process | Partial |
| bridge.rs | Native Swift service contracts | Partial |
| lib.rs + main.rs | SwiftUI entry | Partial |
| renderer/ (170 files) | SwiftUI views | UI parity pending |

Port behavior and corresponding tests together, then verify native screenshots. Never treat compiling as complete parity.
