# Electron v4.23.77 — Awake Playback + Rust Lab AI parity (experimental)

- OS-native display and idle sleep inhibition while local IPTV video actually plays. Release on pause/end/stop/exit. Does not override manual lock or lid close.
- Port model-specific Whisper/PhoWhisper/Qwen3-ASR names, instant model switch, and actual inference engine status to Electron.
- Reuse Sherpa ONNX recognition model for the entire live TV caption session rather than loading a full Qwen3-ASR model for every sentence.
- Port the narrow Whisper Vietnamese “Hãy subscribe cho kênh Ghiền Mì Gõ” artifact filter. Generic real subscription announcements are not suppressed.
- Convert Electron's single-slot TTS queue to 12-slot FIFO with a 60-second staleness limit and visible overload notifications.
- Natural Vietnamese clause-based TTS chunking with prefetch of the next WAV, preserving complete words and voice selection.
- Introduce continuous FFmpeg PCM speech-pause segmentation with 832 ms silence hangover, max 18 seconds, 288 ms pre-roll, and 10s continuous segment fallback.
- **Implementation distinction:** Electron's pause detector uses adaptive audio energy; Rust/Tauri uses Silero VAD. They are behaviorally similar but are not identical models.
- Maintain all existing player/cast/playlist/settings, and keep Stable main unchanged.

Native experimental builds: macOS DMG (arm64) and Windows installers (x64). Full legacy Electron regression suite is reported as an audit: historic tests still assert one pending subtitle and fixed 10-second capture.
