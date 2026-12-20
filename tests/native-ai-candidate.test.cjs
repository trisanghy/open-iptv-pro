const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('ONNX native runtime uses persistent self-process and bounded PCM protocol',()=>{
 const main=read('src-tauri/src/main.rs'),ai=read('src-tauri/src/local_ai.rs'),worker=read('src-tauri/src/local_ai/native_asr.rs');
 assert.match(main,/--native-asr-worker/); assert.match(ai,/current_exe\(\)/);
 assert.match(worker,/OfflineQwen3ASRModelConfig/);assert.match(worker,/OfflineTransducerModelConfig/);
 assert.match(worker,/accept_waveform\(16_000,&pcm\)/);
 assert.match(ai,/native_asr_probe\(id,&stage\)/);
 assert.match(ai,/asr_worker_infer\(.+,&pcm\)/);
 assert.doesNotMatch(ai,/onnx_python|ONNX_SCRIPT|sherpa-onnx==1\.13\.8/);
});
test('native candidate preserves old runtime only for not-yet-migrated engines',()=>{
 assert.match(read('src-tauri/src/local_ai.rs'),/pub async fn caption_start/);
 assert.match(read('src-tauri/Cargo.toml'),/sherpa-onnx = \{ version = "=2\.0\.4"/);
});

test('native natural TTS uses pinned binary, real smoke test and resident worker',()=>{
 const ai=read('src-tauri/src/local_ai.rs'),v=read('src-tauri/src/local_ai/native_vieneu.rs'),html=read('renderer/index.html');
 assert.equal((html.match(/value="vieneu:/g)||[]).length,33);
 assert.match(ai,/native_vieneu::install/);
 assert.match(ai,/native_vieneu::request/);
 assert.doesNotMatch(ai,/vieneu==3\.8\.3|vieneu_worker\.py/);
 assert.match(v,/53f71eaf28c02f5b6cadccccb1bf78947d5e417c548fcba1244144aaf7dc58a2/);
 assert.match(v,/download_verified/);
 assert.match(v,/--idle-timeout","0"/);
 assert.match(v,/scene-0\.wav/);
});
