# Open IPTV Pro Rust Lab v23.8.145 (experimental)
Branch: `experiment/rust-tauri-v2`

## ASR model install reporting & hot activation
- Report exact installed and active ASR model names for Whisper, PhoWhisper and ONNX rather than generic “Whisper installed” on every installation.
- Verify the requested model is truly selected in native config before announcing installation success.
- ONNX installation has its own named complete/error events; first-time Whisper Base fallback no longer posts misleading final success.
- Installed models offer **Sử dụng ngay**, skip downloads and immediately switch the active recognition model.
- Hot-swap only the caption/translation recognition stream when the user changes model. Preserve the TV player, playlists, TTS choices and AI downloads without restarting the whole app.
- Clear stale TTS audio from the previous recognition session on model switch.
- Retain v23.8.144 Silero VAD and v23.8.143 natural Vietnamese phrase processing.

## Verification
Includes a Node VM regression of the actual ASR picker with Whisper, PhoWhisper and Qwen3-ASR plus native source assertions, as a required Mac DMG gate.

Experimental Mac Apple Silicon DMG only; Stable/main is not changed.
