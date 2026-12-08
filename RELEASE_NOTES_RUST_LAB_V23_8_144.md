# Open IPTV Pro Rust Lab v23.8.144 (experimental)
Branch: `experiment/rust-tauri-v2`

## Improved speech naturalness (Silero VAD)
- Replace fixed ten-second FFmpeg/Whisper captures with a persistent 16 kHz mono PCM stream.
- Use a pinned pure-Rust Silero VAD model to detect speech onset and natural silences; no cloud inference, external ONNX runtime or Python model download.
- End a speech phrase after approximately 832 ms of silence; preserve 288 ms pre-roll, 160 ms trailing audio, and cap phrases at about 18 seconds for long uninterrupted broadcasts.
- Retain current Whisper/Argos/MLX translation and VieNeu/Piper voice selections.
- Queue up to three completed utterances; skip late older phrases rather than accumulating an unbounded speech backlog.
- Abort capture on channel switch, seek, pause or stop.
- TTS's sentence-aware splitting from v23.8.143 is preserved.

## Testing and status
- Add Rust unit tests for silence boundaries, short pauses and WAV framing and JavaScript regression tests for pipeline, packaging and cancellation.
- Build Apple Silicon DMG only via the experimental workflow; Stable/main is not changed.
- Live speech quality and recognition accuracy must be checked with real streaming audio before considering this Stable.

## Third-party attribution
Silero VAD originally by the Silero team, MIT license:
https://github.com/snakers4/silero-vad
Pure-Rust inference wrapper pinned at commit `55a99b3bc6f4f7114c320f3fc49934710b3e356a`:
https://github.com/ming030890/silero_vad_rust
