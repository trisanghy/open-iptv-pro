# Rust Lab v23.8.147 — live TTS first-audio latency
Branch: experiment/rust-tauri-v2

## Change
- Reduce time between an already visible caption and the first audible TTS phoneme by synthesizing a short **complete clause** at a natural punctuation boundary whenever a longer utterance allows it.
- Preserve one-piece audio for short phrases and long unpunctuated sentences; never split inside a Vietnamese word, number or arbitrary 60/105-character offset.
- Keep the next-WAV prefetch while the current clause is playing.
- Surface measured first-audio wait in the TTS status for diagnosing slow local VieNeu/Piper on the user's hardware.
- If the first synthesis takes more than 25 seconds, explicitly report the stale result instead of silently dropping it.
- Retain the exact chosen voice, existing ducking/volume preferences, Silero VAD and the existing native ASR/translation pipeline.

## Verification
New regression tests cover punctuation-first segmentation, text preservation, short-phrase integrity, and the renderer's first-WAV timing & prefetch. Mac Apple Silicon DMG is built by the existing independent prerelease workflow; Stable/main remains untouched.
