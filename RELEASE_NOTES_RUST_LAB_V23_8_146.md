# Open IPTV Pro Rust Lab v23.8.146 — actual ASR model hot-swap
Branch: `experiment/rust-tauri-v2`

## Fix
- Previous v23.8.145 could save a Qwen3-ASR / PhoWhisper model selection while the running Whisper session continued using its old startup snapshot.
- The native engine now reads the selected model after stopping any prior session, and reads configuration again before every completed Silero VAD utterance.
- Native events and session start responses report the model ID, human-readable name and actual engine type; model picker distinguishes configured from confirmed running.
- Live Caption/Translate rejects a session whose model ID does not match the just-selected model, and updates its status based on actual processing.
- No desktop app restart, no video restart, no loss of playlist or downloaded models.
- Preserve all v23.8.145 model installer, voice and TTS behavior.

## Validation
- Regression checks for runtime refresh, ONNX/Whisper dispatch, lifecycle, model identity and renderer state.
- Build Mac arm64 DMG via the experimental portable workflow; Stable/main unchanged.
- Real speech accuracy and live ASR switching should be verified on user hardware before Stable.
