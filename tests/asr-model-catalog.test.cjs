'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
test('offline speech catalog pins nine GGML models and SHA256',()=>{
 const models=require('../renderer/whisper-models.json');assert.equal(models.length,9);assert.equal(new Set(models.map(m=>m.id)).size,9);
 for(const m of models){assert.match(m.sha,/^[a-f0-9]{64}$/);assert.ok(m.url.startsWith('https://huggingface.co/'));assert.ok(m.url.endsWith('/'+m.file));assert.ok(m.mb>0&&m.ram>=4&&m.cores>=2);}
});
test('picker is loaded and native bridge exposes operations',()=>{
 const html=fs.readFileSync(path.join(root,'renderer/index.html'),'utf8');assert.match(html,/asr-model-picker.js/);assert.match(html,/asr-model-picker.css/);
 const bridge=fs.readFileSync(path.join(root,fs.existsSync(path.join(root,'src-tauri/src/local_ai.rs'))?'renderer/tauri-bridge.js':'src/preload.cjs'),'utf8');assert.match(bridge,/captionModelCatalog/);assert.match(bridge,/captionInstallModel/);
});

test('non-Whisper models have release archive SHA256 and offline adapter',()=>{const m=require('../renderer/asr-onnx-models.json');assert.equal(m.length,2);for(const x of m)assert.match(x.sha,/^[a-f0-9]{64}$/);assert.match(fs.readFileSync(path.join(root,'renderer/asr-onnx.py'),'utf8'),/from_qwen3_asr/);});
