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

def build_recognizer(kind, root):
    """Load sherpa-onnx model once, keep it resident until caption session stops."""
    import sherpa_onnx
    root = Path(root)
    f = lambda name: str(root / name)
    if kind == "qwen3-asr-06":
        return sherpa_onnx.OfflineRecognizer.from_qwen3_asr(
            conv_frontend=f("conv_frontend.onnx"), encoder=f("encoder.int8.onnx"),
            decoder=f("decoder.int8.onnx"), tokenizer=f("tokenizer"),
            num_threads=4, max_new_tokens=256, provider="cpu")
    if kind == "zipformer-vi":
        return sherpa_onnx.OfflineRecognizer.from_transducer(
            encoder=f("encoder.int8.onnx"), decoder=f("decoder.onnx"),
            joiner=f("joiner.int8.onnx"), tokens=f("tokens.txt"), num_threads=2)
    raise ValueError("Unknown ASR model")

def transcribe(rec, kind, wav):
    import numpy as np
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
        lang, _ = langid.classify(text)
    return {"result":{"language":lang},"transcription":[{"text":text}]}

def recognize(kind, root, wav, output=None):
    data = transcribe(build_recognizer(kind,root),kind,wav)
    if output:
        Path(output).write_text(json.dumps(data,ensure_ascii=False),encoding="utf-8")
    else:
        print("detected language: " + (data["result"]["language"] or "unknown"), file=sys.stderr)
        print(data["transcription"][0]["text"])

def serve(kind, root):
    """App-private line-delimited IPC, no network and no per-sentence model reload."""
    import contextlib
    with contextlib.redirect_stdout(sys.stderr):
        recognizer = build_recognizer(kind,root)
    def emit(payload):
        print("OIPTV_ASR:" + json.dumps(payload,ensure_ascii=True),flush=True)
    emit({"ready":True,"modelId":kind})
    for line in sys.stdin:
        call_id = ""
        try:
            if len(line)>8192:
                raise ValueError("ASR request exceeds limit")
            request=json.loads(line)
            call_id=str(request.get("id",""))[:80]
            if not call_id or request.get("op")!="recognize":
                raise ValueError("Invalid ASR request")
            wav=str(request.get("wav",""))
            if not wav or len(wav)>4096:
                raise ValueError("Invalid WAV path")
            with contextlib.redirect_stdout(sys.stderr):
                data=transcribe(recognizer,kind,wav)
            emit({"id":call_id,**data})
        except Exception as exc:
            emit({"id":call_id,"error":str(exc)[:320]})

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
    elif sys.argv[1] == "serve":
        serve(*sys.argv[2:])
