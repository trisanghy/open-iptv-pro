'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const {PassThrough}=require('node:stream'),{EventEmitter}=require('node:events');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('Active Electron television keeps display awake, releasing assertion after pause/exit',()=>{
 const {createPlaybackSleepBlocker}=require('../src/playback-sleep-blocker.cjs');
 let next=0;const active=new Set(),types=[];
 const blocker=createPlaybackSleepBlocker({
  start:type=>{types.push(type);active.add(++next);return next;},
  isStarted:id=>active.has(id),stop:id=>{active.delete(id);}
 });
 assert.equal(blocker.set(true),true);assert.equal(blocker.set(true),true);
 assert.deepEqual(types,['prevent-display-sleep']);
 assert.equal(blocker.set(false),false);assert.equal(active.size,0);
 const main=read('src/main.cjs'),ui=read('renderer/playback-awake-v1.js');
 assert.ok(main.includes("ipcMain.handle('power:playback'"));
 assert.ok(main.includes('playbackSleep.stop()'));
 assert.ok(ui.includes("video.addEventListener(name,update)"));
 assert.ok(ui.includes("'pause','ended'"));
});
test('Real phrases survive the bounded FIFO even when newer captions arrive',async()=>{
 const {createSpeechQueue}=require('../renderer/tts-utterance-queue-v42359.js');
 const played=[],ends=[];
 const q=createSpeechQueue({queuePolicy:'fifo',synthesize:async p=>({audio:p.text}),play:async(r,p,done)=>{played.push(r.audio);ends.push(done);}});
 q.enqueue({sequence:1,text:'Một'});await tick();await tick();
 q.enqueue({sequence:2,text:'Hai'});q.enqueue({sequence:3,text:'Ba'});
 assert.deepEqual(played,['Một']);assert.equal(q.status().pendingCount,2);
 ends.shift()();await tick();await tick();assert.deepEqual(played,['Một','Hai']);
 ends.shift()();await tick();await tick();assert.deepEqual(played,['Một','Hai','Ba']);
 ends.shift()();await tick();assert.equal(q.status().pending,false);
 q.reset();assert.equal(q.status().pendingCount,0);
});
test('Whitespace-based Vietnamese phrase chunking and hallucination filtering',()=>{
 const prosody=require('../renderer/tts-natural-prosody-v23-8-143.js');
 const {knownGhienMiGoHallucination}=require('../src/asr-quality.cjs');
 const txt='Bản tin hôm nay ghi nhận một số thông tin quan trọng liên quan tới lĩnh vực kinh tế và xã hội, sau đây là diễn biến mới nhất từ trường quay và phóng viên tại hiện trường với nhiều thông tin cập nhật.';
 const parts=prosody.splitLive(txt);
 assert.ok(parts.length>=2);assert.equal(parts.join(' '),txt);
 assert.equal(prosody.splitLive('Xin chào các bạn.' ).length,1);
 assert.ok(knownGhienMiGoHallucination('Hãy subcribe cho kênh nghiền mì gõ'));
 assert.ok(knownGhienMiGoHallucination('Hãy subscribe cho kênh Ghiền Mì Gõ'));
 assert.equal(knownGhienMiGoHallucination('Hãy đăng ký kênh VTV để xem lịch phát sóng.'),false);
 const caption=read('src/live-caption-service.cjs');
 assert.ok(caption.includes('knownGhienMiGoHallucination(words)'));
 assert.ok(caption.includes('createPersistentOnnxWorker('));
 assert.ok(caption.includes('createVoiceBoundaryCapture('));
 assert.ok(caption.includes('chunkSeconds:10')); // safety fallback if speech detection produces no output
 assert.ok(!caption.includes('serial!==s.latestRecognized'));
});
test('Adaptive speech gate distinguishes speech from silence and emits a complete phrase',()=>{
 const {SpeechGate,wav}=require('../src/voice-boundary-capture.cjs');
 const gate=new SpeechGate();const voiced=Buffer.alloc(1024),silent=Buffer.alloc(1024);
 for(let i=0;i<512;i++)voiced.writeInt16LE(i%2?4000:-4000,i*2);
 for(let i=0;i<12;i++)assert.equal(gate.push(voiced),null);
 for(let i=0;i<25;i++)assert.equal(gate.push(silent),null);
 const samples=gate.push(silent);assert.ok(Buffer.isBuffer(samples));
 assert.ok(samples.length>1024*8);
 const w=wav([0,1,-1]);assert.equal(w.toString('ascii',0,4),'RIFF');
 assert.equal(w.readUInt32LE(40),6);
});
test('Sherpa ONNX worker starts once and reuses model for two captions',async()=>{
 const {createPersistentOnnxWorker}=require('../src/asr-persistent-worker.cjs');
 const dataDir=path.join(__dirname,'mock'),model=path.join(dataDir,'live-caption','asr','qwen3-asr-06','encoder.int8.onnx');
 let count=0,killed=0;
 const fakeSpawn=(_exe,args,_opts)=>{
  assert.equal(args[2],'serve');count++;
  const p=new EventEmitter();p.stdout=new PassThrough();p.stdin=new PassThrough();p.stderr=new PassThrough();
  let buf='';
  p.stdin.on('data',d=>{
   buf+=String(d);if(!buf.includes('\n'))return;
   const [line,rest]=buf.split('\n',2);buf=rest||'';
   const req=JSON.parse(line);
   setImmediate(()=>p.stdout.write('OIPTV_ASR:'+JSON.stringify({id:req.id,transcription:[{text:'Xin chào'}],result:{language:'vi'}})+'\n'));
  });
  p.kill=()=>{killed++;p.emit('close',0);return true;};
  setImmediate(()=>p.stdout.write('OIPTV_ASR:'+JSON.stringify({ready:true,modelId:'qwen3-asr-06'})+'\n'));
  return p;
 };
 const w=createPersistentOnnxWorker({dataDir,model,spawnProc:fakeSpawn,timeoutMs:5000});
 assert.equal((await w.recognize('/tmp/a.wav')).transcription[0].text,'Xin chào');
 assert.equal((await w.recognize('/tmp/b.wav')).transcription[0].text,'Xin chào');
 assert.equal(count,1);w.stop();assert.ok(killed>0);
});
test('Required changed JavaScript files pass syntax check',()=>{
 for(const file of [
  'src/main.cjs','src/live-caption-service.cjs','src/asr-persistent-worker.cjs',
  'src/voice-boundary-capture.cjs','src/asr-quality.cjs',
  'renderer/local-tts-v42344.js','renderer/live-captions-v42343.js',
  'renderer/asr-model-picker.js','renderer/playback-awake-v1.js',
  'renderer/tts-utterance-queue-v42359.js'
 ]){
  const p=path.join(__dirname,'..',file);
  const check=cp.spawnSync(process.execPath,['--check',p],{encoding:'utf8'});
  assert.equal(check.status,0,file+'\n'+check.stderr);
 }
});
