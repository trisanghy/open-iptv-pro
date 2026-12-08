'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');

test('A live ASR session reads config after stopping the previous task',()=>{
 const native=read('src-tauri/src/local_ai.rs');
 const body=native.slice(native.indexOf('pub async fn caption_start('),native.indexOf('const LANGS:'));
 assert.ok(body.indexOf('caption_stop(&ai).await')<body.indexOf('let (bin,model)=caption_files(&ai)'));
 assert.ok(body.indexOf('let (bin,model)=caption_files(&ai)')<body.indexOf('let task=tokio::spawn(async move'));
 assert.ok(body.includes('"modelId":initial_model_id,"modelName":initial_model_name'));
 assert.ok(body.includes('"modelEngine":initial_model_engine'));
});
test('Silero VAD chooses the actual model again for every completed utterance',()=>{
 const native=read('src-tauri/src/local_ai.rs');
 const body=native.slice(native.indexOf('while let Some(pcm)=speech_rx.recv().await'),native.indexOf('const LANGS:'));
 assert.ok(body.includes('let (runtime_bin,runtime_model)=caption_files(&ai_clone);'));
 assert.ok(body.includes('let (model_id,model_name,model_engine)=caption_model_identity(&ai_clone,&model);'));
 assert.ok(body.includes('"type":"model-applied"'));
 assert.ok(body.indexOf('match cycle{')<body.indexOf('"type":"model-applied"'));
 assert.ok(body.indexOf('Ok(_)=>{')<body.indexOf('"type":"model-applied"'));
 assert.ok(body.includes('"modelName":model_name,"message":format!("Đang nhận diện bằng {model_name} · Silero VAD")'));
 assert.ok(body.includes('let alt=onnx_id(&ai_clone,&model);'));
 assert.ok(body.includes('let bin=runtime_bin.ok_or('));
 assert.ok(body.includes('wh.arg("-m").arg(&model)'));
 assert.ok(body.includes('asr_worker_infer(onnx_worker.as_mut().ok_or('));
 assert.ok(body.includes('asr_worker_start(&ai_clone,asr).await?'));
 assert.ok(!body.includes('"message":"Đang nhận diện cụm lời nói hoàn chỉnh (Silero VAD)…"'));
});
test('Configured model is not misreported as currently running ASR',()=>{
 const ui=read('renderer/live-captions-v42343.js');
 const picker=read('renderer/asr-model-picker.js');
 assert.ok(ui.includes("if(e.type==='model-applied')"));
 assert.ok(ui.includes("window.dispatchEvent(new CustomEvent('rustlab:asr-runtime-applied'"));
 assert.ok(ui.includes('runningModelName=name;'));
 assert.ok(ui.includes("if(requestedModelId&&result.modelId!==requestedModelId)"));
 assert.ok(ui.includes('await api.captionStop();'));
 assert.ok(ui.includes("setStatus('Đang khởi động '+startingModelName"));
 assert.ok(picker.includes("window.addEventListener?.('rustlab:asr-runtime-applied'"));
 assert.ok(picker.includes('Đang chạy thực tế: '));
 assert.ok(picker.includes('Đã tải và chọn '));
 assert.ok(!picker.includes('Đã tải và kích hoạt '));
});
test('No app restart is needed, and all selectable model families remain',()=>{
 const picker=read('renderer/asr-model-picker.js');
 const native=read('src-tauri/src/local_ai.rs');
 assert.ok(picker.includes("rustlab:caption-model-changed"));
 assert.ok(native.includes('onnx_models().iter().find('));
 assert.ok(native.includes('speech_models().iter().find('));
 const catalog=JSON.parse(read('renderer/whisper-models.json'));
 const other=JSON.parse(read('renderer/asr-onnx-models.json'));
 assert.ok(catalog.some(m=>m.id==='pho-small'));
 assert.ok(other.some(m=>m.id==='qwen3-asr-06'));
 assert.ok(other.some(m=>m.id==='zipformer-vi'));
});
