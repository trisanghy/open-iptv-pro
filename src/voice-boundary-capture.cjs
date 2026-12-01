'use strict';
/** Continuous FFmpeg PCM capture with local adaptive silence boundaries.
 *  Node implementation of speech-boundary segmentation; unlike Rust's Silero
 *  this is energy-based, and falls back to bounded 18s windows for broadcasts
 *  that contain constant background music/noise.
 */
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const FRAME=512, RATE=16000, PRE_ROLL=9, SILENCE=26, MAX_FRAMES=Math.ceil(18*RATE/FRAME);
function wav(samples){
 const pcm=Buffer.allocUnsafe(samples.length*2),out=Buffer.allocUnsafe(44);
 for(let i=0;i<samples.length;i++)pcm.writeInt16LE(samples[i],i*2);
 out.write('RIFF',0);out.writeUInt32LE(36+pcm.length,4);out.write('WAVEfmt ',8);
 out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(1,22);
 out.writeUInt32LE(RATE,24);out.writeUInt32LE(RATE*2,28);out.writeUInt16LE(2,32);out.writeUInt16LE(16,34);
 out.write('data',36);out.writeUInt32LE(pcm.length,40);
 return Buffer.concat([out,pcm]);
}
class SpeechGate{
 constructor(){this.reset();}
 reset(){this.preroll=[];this.frames=[];this.above=0;this.voiced=0;this.quiet=0;this.active=false;this.noise=0.002;}
 push(frame){
  let power=0;
  for(let i=0;i<FRAME;i++){const s=frame.readInt16LE(i*2)/32768;power+=s*s;}
  const rms=Math.sqrt(power/FRAME);
  const high=Math.max(0.003,this.noise*2.1),low=Math.max(0.002,this.noise*1.45);
  if(!this.active){
   if(rms<0.012)this.noise=Math.min(0.009,this.noise*0.98+rms*0.02);
   this.preroll.push(Buffer.from(frame));if(this.preroll.length>PRE_ROLL)this.preroll.shift();
   this.above=rms>=high?this.above+1:0;
   if(this.above<2)return null;
   this.active=true;this.voiced=this.above;this.frames=this.preroll.splice(0);
   return null;
  }
  this.frames.push(Buffer.from(frame));
  if(rms>=low){this.quiet=0;this.voiced++;}else this.quiet++;
  if(this.quiet>=SILENCE||this.frames.length>=MAX_FRAMES){
   const forced=this.frames.length>=MAX_FRAMES;
   const trailing=Math.max(0,this.quiet-5);
   const full=this.frames.slice(0,this.frames.length-trailing);
   const last=this.frames.slice(-PRE_ROLL);
   const ok=this.voiced>=4&&full.length>=10;
   this.reset();
   // Keep word boundary context after forced 18s segmentation.
   if(forced)this.preroll=last;
   return ok?Buffer.concat(full):null;
  }
  return null;
 }
 flush(){
  const out=this.active&&this.voiced>=4?Buffer.concat(this.frames):null;
  this.reset();return out;
 }
}
function createVoiceBoundaryCapture({ffmpeg,url,dir,spawnProc=spawn,notify=()=>{},timeoutMs=30000}={}){
 if(!ffmpeg||!/^https?:\/\//i.test(String(url||''))||!dir)throw Error('Invalid speech boundary capture source');
 let child=null,stopped=false,closed=false,reason='',input=Buffer.alloc(0),gate=new SpeechGate(),serial=0;
 const queue=[],listeners=[];let lastReady=Date.now();
 function notifyWaiting(){
  while(listeners.length&&(queue.length||stopped||closed)){
   const done=listeners.shift();
   if(queue.length)done.resolve(queue.shift());
   else if(stopped)done.resolve(null);
   else done.reject(Error(reason||'FFmpeg stopped'));
  }
 }
 function emit(segment){
  if(!segment||segment.length<FRAME*10)return;
  const index=++serial;
  const file=path.join(dir,'speech_'+String(index).padStart(6,'0')+'.wav');
  const samples=Buffer.from(segment);
  // WAV header written atomically to a unique file outside the renderer thread.
  const wavBuf=Buffer.allocUnsafe(44);
  wavBuf.write('RIFF',0);wavBuf.writeUInt32LE(36+samples.length,4);wavBuf.write('WAVEfmt ',8);
  wavBuf.writeUInt32LE(16,16);wavBuf.writeUInt16LE(1,20);wavBuf.writeUInt16LE(1,22);
  wavBuf.writeUInt32LE(RATE,24);wavBuf.writeUInt32LE(RATE*2,28);wavBuf.writeUInt16LE(2,32);wavBuf.writeUInt16LE(16,34);
  wavBuf.write('data',36);wavBuf.writeUInt32LE(samples.length,40);
  fs.promises.writeFile(file,Buffer.concat([wavBuf,samples])).then(()=>{
   if(stopped){fs.promises.rm(file,{force:true}).catch(()=>{});return;}
   lastReady=Date.now();
   if(queue.length>=12){
    const dropped=queue.shift();
    fs.promises.rm(dropped.file,{force:true}).catch(()=>{});
    notify('ASR chậm: hàng đợi 12 câu đã đầy, bỏ cụm cũ nhất');
   }
   queue.push({index,file});notifyWaiting();
  }).catch(err=>{reason=String(err.message||err);closed=true;notifyWaiting();});
 }
 function start(){
  if(child)throw Error('Capture already started');
  fs.mkdirSync(dir,{recursive:true});
  child=spawnProc(ffmpeg,['-hide_banner','-nostdin','-loglevel','error','-rw_timeout','8000000',
   '-user_agent','Mozilla/5.0','-i',url,'-map','0:a:0','-vn','-sn','-dn',
   '-ac','1','-ar',String(RATE),'-f','s16le','-acodec','pcm_s16le','-'],
   {shell:false,windowsHide:true,stdio:['ignore','pipe','pipe']});
  let stderr='';
  child.stderr?.on('data',data=>{stderr=(stderr+data.toString()).slice(-500);});
  child.stdout?.on('data',chunk=>{
   input=Buffer.concat([input,chunk]);
   while(input.length>=FRAME*2){
    const frame=input.subarray(0,FRAME*2),segment=gate.push(frame);
    input=input.subarray(FRAME*2);
    if(segment)emit(segment);
   }
  });
  child.once('error',err=>{closed=true;reason=String(err.message||err);notifyWaiting();});
  child.once('close',()=>{if(!stopped)emit(gate.flush());closed=true;reason=stderr||'FFmpeg stream ended';notifyWaiting();});
  return true;
 }
 async function next(){
  if(queue.length)return queue.shift();
  if(stopped)return null;
  if(closed)throw Error(reason||'FFmpeg stopped');
  return new Promise((resolve,reject)=>{
   const w={resolve,reject};
   listeners.push(w);
   // On a genuinely silent channel, restart/fallback can be selected by caller.
   const timer=setTimeout(()=>{
    const i=listeners.indexOf(w);if(i<0)return;
    listeners.splice(i,1);
    reject(Error('No speech boundary received within '+Math.round(timeoutMs/1000)+'s'));
   },timeoutMs);
   w.resolve=value=>{clearTimeout(timer);resolve(value);};
   w.reject=error=>{clearTimeout(timer);reject(error);};
  });
 }
 function stop(){
  stopped=true;
  try{child?.kill('SIGKILL');}catch{}
  for(const entry of queue){fs.promises.rm(entry.file,{force:true}).catch(()=>{});}
  queue.length=0;notifyWaiting();
 }
 return Object.freeze({start,next,stop,isStopped:()=>stopped});
}
module.exports={createVoiceBoundaryCapture,SpeechGate,wav};
