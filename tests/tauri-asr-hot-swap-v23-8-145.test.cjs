'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');

test('Whisper, PhoWhisper, and ONNX report the exact model after activating it',()=>{
 const src=read('src-tauri/src/local_ai.rs');
 assert.ok(src.includes('"activeId":active_id,"activeName":active_name'));
 assert.ok(src.includes('if active_id!=requested{return Err('));
 assert.ok(src.includes('if status["modelName"].as_str()!=Some(id)'));
 assert.ok(src.includes('format!("{label} đã cài và kích hoạt thành công")'));
 assert.ok(src.includes('installed["modelName"].as_str().unwrap_or(id)'));
 assert.ok(src.includes('None,false'));
 assert.ok(!src.includes('"message":"Whisper cài đặt hoàn tất"'));
});

test('Changing ASR refreshes caption and translation, cancels old TTS, not TV playback',()=>{
 const live=read('renderer/live-captions-v42343.js');
 const tts=read('renderer/local-tts-v42344.js');
 assert.ok(live.includes("window.addEventListener('rustlab:caption-model-changed'"));
 assert.ok(live.includes('if(caption.checked||translate.checked)void reconcile(true)'));
 assert.ok(live.includes("if(kind==='model')window.dispatchEvent(new CustomEvent('rustlab:caption-model-changed'))"));
 assert.ok(tts.includes("window.addEventListener('rustlab:caption-model-changed'"));
 assert.ok(tts.includes('resetPlayback();recentSpeech.clear();restore();'));
 assert.ok(live.includes('if(activeId||currentURL)await stop()'));
 assert.ok(live.includes('const result=await api.captionStart('));
 assert.ok(!read('renderer/asr-model-picker.js').includes('Tắt rồi bật lại phụ đề'));
});

test('Model picker correctly activates GGML, PhoWhisper and ONNX without restarting the app',async()=>{
 const source=read('renderer/asr-model-picker.js');
 const callbacks=[],models=[
  {id:'base',name:'Whisper Base',file:'ggml-base.bin',installed:true,mb:148,description:'Mặc định',ram:4,cores:4},
  {id:'pho-small',name:'PhoWhisper Small Q5',file:'ggml-phowhisper-small-q5_0.bin',installed:false,mb:175,description:'Tiếng Việt',ram:4,cores:4},
  {id:'qwen3-asr-06',name:'Qwen3-ASR 0.6B INT8',file:'qwen3-asr-06',installed:true,mb:879,description:'ONNX',ram:8,cores:4}
 ];
 let active='base',installed=0,confirmed=0;
 class El{
  constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.className='';this.textContent='';this.disabled=false;}
  append(...items){this.children.push(...items);}
  replaceChildren(...items){this.children=[...items];}
  setAttribute(){}
  addEventListener(type,fn){this.listeners[type]=fn;}
  querySelectorAll(q){return q==='button'?this.all().filter(x=>x.tag==='button'):[];}
  all(){return [this,...this.children.flatMap(x=>x instanceof El?x.all():[])];}
 }
 const card=new El('section');
 card.querySelector=q=>q==='.asr-model-picker'?card.children.find(x=>x.className==='asr-model-picker')||null:null;
 const buttonModel={closest:()=>card};
 const document={readyState:'complete',createElement:tag=>new El(tag),
  getElementById:id=>id==='captionChooseModel'?buttonModel:{addEventListener:()=>{}},addEventListener:()=>{}};
 const window={
  streamleaf:{captionModelCatalog:async()=>({
   active:models.find(m=>m.id===active).file,activeId:active,activeName:models.find(m=>m.id===active).name,installing:false,models
  }),captionInstallModel:async id=>{installed++;active=id;return{installed:true,modelId:id,modelName:models.find(x=>x.id===id).name}},
  captionOnEvent:()=>{}},
  confirm:()=>{confirmed++;return true;},dispatchEvent:e=>callbacks.push(e)
 };
 vm.runInNewContext(source,{window,document,CustomEvent:class{constructor(type,options){this.type=type;this.detail=options?.detail;}}});
 await new Promise(resolve=>setImmediate(resolve));
 const picker=card.querySelector('.asr-model-picker');assert.ok(picker);
 let buttons=picker.all().filter(x=>x.tag==='button');
 assert.equal(buttons.length,3);
 assert.equal(buttons[0].textContent,'Đang sử dụng');
 assert.equal(buttons[1].textContent,'Tải & sử dụng');
 await buttons[1].listeners.click();
 assert.equal(installed,1);assert.equal(confirmed,1);assert.equal(active,'pho-small');
 assert.deepEqual(callbacks.map(e=>e.detail.id),['pho-small']);
 assert.ok(picker.all().some(e=>e.tag==='p'&&e.textContent.includes('PhoWhisper Small Q5')));
 buttons=picker.all().filter(x=>x.tag==='button');
 await buttons[2].listeners.click();
 assert.equal(installed,2);assert.equal(confirmed,1);
 assert.deepEqual(callbacks.map(e=>e.detail.id),['pho-small','qwen3-asr-06']);
 assert.ok(picker.all().some(e=>e.tag==='p'&&e.textContent.includes('Qwen3-ASR 0.6B INT8')));
});

test('Failed selection does not signal app hot swap or success',()=>{
 const picker=read('renderer/asr-model-picker.js');
 assert.ok(picker.includes('if(!outcome?.installed)throw Error('));
 assert.ok(picker.includes("if(latest?.activeId!==m.id)throw Error("));
 assert.ok(picker.indexOf('if(latest?.activeId!==m.id)')<picker.indexOf("window.dispatchEvent(new CustomEvent('rustlab:caption-model-changed'"));
 assert.ok(read('renderer/local-ai-install-progress-v23-8-87.js').includes(",'Mô hình nhận diện')"));
});
