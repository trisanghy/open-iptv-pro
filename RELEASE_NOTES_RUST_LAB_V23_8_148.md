# Rust Lab v23.8.148 — ASR/voice sentence losses and Vietnamese Whisper hallucinations
Branch: `experiment/rust-tauri-v2`

## Root causes addressed
1. Silero's 3-item recognition queue overflowed under slow ASR CPU inference and silently dropped audio.
2. The UI TTS queue stored only one pending sentence, replacing every previous unseen caption. It could also truncate an earlier utterance when a newer subtitle arrived.
3. ONNX Qwen3-ASR/Zipformer reloaded their full model for every VAD utterance via a new Python subprocess.
4. Whisper is documented to hallucinate the specific Vietnamese YouTube outro "Hãy subscribe cho kênh Ghiền Mì Gõ..." on ambiguous/silent audio. The phrase was not hard-coded in IPTV.

## Fixes
- Keep the ONNX recognizer loaded in a private persistent Python worker for the active caption session; reuse weights for subsequent utterances. Restart it only on model switch or error; no network service.
- Grow VAD's bounded buffer to 12 and explicitly warn when recognition cannot keep up. This reduces overflow but cannot guarantee zero lost sentences if ASR is persistently slower than speech.
- Keep a FIFO of up to 12 TTS utterances instead of a single overwrite slot, preserve natural intra-sentence chunks and next-WAV prefetch. Inform the user when >60-second-stale audio is skipped or the queue is overloaded.
- Suppress a narrow known Whisper hallucination signature BEFORE emitting subtitles or speech. Ordinary channel subscribe announcements remain eligible.
- Retain AV playback, Silero, VieNeu/Piper voice choices, AI model selection, source ducking and Mac ephemeral DMG distribution.

## Validation
Add JavaScript source-level and Python AST regression checks, run TTS/VAD regression tests, then build unsigned Apple Silicon DMG. Actual CPU/RAM latency and live speech should be checked with the user's real stream. No changes to main/Stable.
