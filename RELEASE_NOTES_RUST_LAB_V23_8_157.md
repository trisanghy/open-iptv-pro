# Native AI candidate — 23.8.157

Checkpoint: 3147e464ad6f0687d26d18e3943231f6f8dd8093; rollback branch checkpoint/rust-lab-before-native-ai-20261220.

- Replace Python Sherpa-ONNX for Qwen3-ASR and Vietnamese Zipformer with upstream Rust API 2.0.4, static linking, a single native inference subprocess per model, bounded PCM IPC and a native model installer.
- Keep original recognition model caches, SHA-256 checks, VAD, language routing, pause and hot-swap behavior. Native inference must pass same-fixture platform QA before merging into experiment/self-optimize.
- No Stable release or publication. Candidate CI runs source/compile and real Zipformer inference tests. Timing and quality gains are not yet measured.
- Remaining migration: Whisper resident context, Argos/CTranslate2, Hy-MT/Qwen translation, native TTS, streaming playback. Python is not yet removed globally.
