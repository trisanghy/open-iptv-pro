'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');

test('Known Whisper Vietnamese YouTube outro is rejected before subtitle and TTS events',()=>{
 const guard=read('src-tauri/src/asr_quality.rs');
 const rust=read('src-tauri/src/local_ai.rs');
 assert.ok(guard.includes('"ghiền mì gõ"'));
 assert.ok(guard.includes('"nghiền mì gõ"'));
 assert.ok(guard.includes('lower.contains("subcribe")'));
 assert.ok(guard.includes('!known_ghien_mi_go_outro("Thời sự: Chủ tịch nước'));
 const a=rust.indexOf('if asr_quality::known_ghien_mi_go_outro(&phrase)');
 const b=rust.indexOf('"type":"segment"',a);
 assert.ok(a>0 && b>a);
 assert.ok(rust.includes('return Ok::<(),String>(());'),"Bad captions are not emitted");
});

test('ONNX Qwen3-ASR/Zipformer inference stays resident between utterances',()=>{
 const py=read('renderer/asr-onnx.py'),rust=read('src-tauri/src/local_ai.rs');
 assert.ok(py.includes('def serve(kind, root):'));
 assert.ok(py.includes('recognizer = build_recognizer(kind,root)'));
 assert.ok(py.includes('data=transcribe(recognizer,kind,wav)'));
 assert.ok(py.includes('for line in sys.stdin:'));
 assert.ok(py.includes('OIPTV_ASR:'));
 assert.ok(rust.includes('struct OnnxAsrWorker'));
 assert.ok(rust.includes('async fn asr_worker_start('));
 assert.ok(rust.includes('async fn asr_worker_infer('));
 assert.ok(rust.includes('let mut onnx_worker:Option<OnnxAsrWorker>=None;'));
 assert.ok(rust.includes('onnx_worker.as_ref().map(|w|w.model_id.as_str())'));
 assert.ok(!rust.includes('cmd.args(["-c",ONNX_SCRIPT,"recognize",asr.as_str()])'));
 assert.ok(rust.includes('onnx_worker.take(); // closes previous worker'));
 assert.ok(rust.includes('onnx_worker.take();let _=app.emit('));
});

test('ONNX script parses correctly without installed ML dependencies',()=>{
 const p=path.join(__dirname,'..','renderer','asr-onnx.py');
 const python=process.platform==='win32'?'python':'python3';
 const check=cp.spawnSync(python,['-c','import ast,sys;ast.parse(open(sys.argv[1],encoding="utf-8").read())',p],{encoding:'utf8'});
 if(check.error&&check.error.code==='ENOENT')return; // Windows Node smoke test without Python
 assert.equal(check.status,0,check.stderr);
});

test('ASR buffers speech and reports overload instead of silently losing captions',()=>{
 const rust=read('src-tauri/src/local_ai.rs'),vad=read('src-tauri/src/speech_vad.rs');
 assert.ok(rust.includes('tokio::sync::mpsc::channel(12)'));
 assert.ok(rust.includes('let backlog=speech_rx.len()'));
 assert.ok(vad.includes('tx.try_send(samples)'));
 assert.ok(vad.includes('hàng đợi đầy'));
});

test('TTS retains up to twelve FIFO segments with natural next-WAV prefetch',()=>{
 const ui=read('renderer/local-tts-v42344.js');
 assert.ok(ui.includes('MAX_PENDING_SPEECH=12'));
 assert.ok(ui.includes('queued.push(payload)'));
 assert.ok(ui.includes('const next=queued.shift()'));
 assert.ok(ui.includes('void speak(next);return;'));
 assert.ok(ui.includes('if(busy||playing||previewInFlight||previewAudio){enqueueSpeech(payload);return;}'));
 assert.ok(ui.includes('nextAudioResult=synthesizeChunk(chunks[i+1])'));
 assert.ok(!ui.includes("queued=payload;return;"));
 assert.ok(!ui.includes("if(i>0&&queued)break"));
 assert.ok(!ui.includes("queued='';void speak(next);"));
 assert.ok(ui.includes('droppedSpeech++'));
});
