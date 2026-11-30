# App-private offline ASR, no networking in the recognition process.
import sys, os, json, pathlib, tarfile, shutil, tempfile, wave
from pathlib import Path

def extract(archive, dest, prefix):
    dest = Path(dest)
    dest.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix="asr-", dir=dest.parent))
    try:
        total = 0
        with tarfile.open(archive, "r:bz2") as tar:
            for m in tar:
                p = pathlib.PurePosixPath(m.name)
                if p.is_absolute() or ".." in p.parts or len(p.parts) < 2 or p.parts[0] != prefix:
                    continue
                rel = p.parts[1:]
                if rel[0] == "test_wavs" or not m.isfile():
                    continue
                if any("\\" in x or ":" in x for x in rel):
                    raise ValueError("Unsafe archive entry")
                total += m.size
                if total > 2500000000:
                    raise ValueError("Model exceeds extraction limit")
                out = stage.joinpath(*rel)
                out.parent.mkdir(parents=True, exist_ok=True)
                with tar.extractfile(m) as src, out.open("wb") as dst:
                    shutil.copyfileobj(src, dst)
        if not (stage / "encoder.int8.onnx").is_file():
            raise ValueError("Missing encoder")
        if dest.exists():
            shutil.rmtree(dest)
        stage.rename(dest)
    finally:
        if stage.exists():
            shutil.rmtree(stage)

def recognize(kind, root, wav, output=None):
    import numpy as np
    import sherpa_onnx
    root = Path(root)
    f = lambda name: str(root / name)
    if kind == "qwen3-asr-06":
        rec = sherpa_onnx.OfflineRecognizer.from_qwen3_asr(
            conv_frontend=f("conv_frontend.onnx"), encoder=f("encoder.int8.onnx"),
            decoder=f("decoder.int8.onnx"), tokenizer=f("tokenizer"),
            num_threads=4, max_new_tokens=256, provider="cpu")
    elif kind == "zipformer-vi":
        rec = sherpa_onnx.OfflineRecognizer.from_transducer(
            encoder=f("encoder.int8.onnx"), decoder=f("decoder.onnx"),
            joiner=f("joiner.int8.onnx"), tokens=f("tokens.txt"), num_threads=2)
    else:
        raise ValueError("Unknown ASR model")
    with wave.open(wav, "rb") as audio:
        if audio.getnchannels() != 1 or audio.getsampwidth() != 2:
            raise ValueError("Expected mono PCM16 WAV")
        rate = audio.getframerate()
        samples = np.frombuffer(audio.readframes(audio.getnframes()), dtype="<i2").astype(np.float32) / 32768
    stream = rec.create_stream()
    stream.accept_waveform(rate, samples)
    rec.decode_stream(stream)
    result = stream.result
    text = result.text.strip()
    lang = "vi" if kind == "zipformer-vi" else getattr(result, "lang", "")
    if not lang and text:
        import langid
        lang, _ = langid.classify(text)  # approximate language ID from transcript
    if output:
        Path(output).write_text(json.dumps({"result":{"language":lang},"transcription":[{"text":text}]},ensure_ascii=False),encoding="utf-8")
    else:
        print("detected language: " + (lang or "unknown"), file=sys.stderr)
        print(text)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    if sys.argv[1] == "extract":
        extract(*sys.argv[2:])
    elif sys.argv[1] == "check":
        import sherpa_onnx, langid
        assert hasattr(sherpa_onnx.OfflineRecognizer, "from_qwen3_asr")
    elif sys.argv[1] == "recognize":
        recognize(*sys.argv[2:])
