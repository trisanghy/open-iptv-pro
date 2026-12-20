# Native AI candidate — 23.8.158

- Natural Vietnamese TTS now uses VieNeu-TTS-Rust v0.2.1, Turbo Q8, persistent native stdio worker, release binaries with pinned SHA-256. No Piper/Argos/Python installer is required for same-language natural Vietnamese speech.
- Added all eight new upstream presets (33 total); retain existing voice IDs and the original WAV IPC and volume-ducking contract.
- Installation uses explicit UI action and a real voice synthesis smoke test. Old Python model data is not deleted automatically. TTS streaming, Nano, native Piper, translation and native Whisper resident context are still pending; Python is NOT removed globally.
- Separate experimental source branch only, no Stable release. No claim of platform QA or performance until real CI/runtime verification.
