'use strict';
/** One Sherpa-ONNX model per live TV caption session; no reload per speech chunk. */
const {spawn}=require('node:child_process');
const readline=require('node:readline');
const {randomUUID}=require('node:crypto');
const {onnxCommand}=require('./asr-onnx.cjs');
function createPersistentOnnxWorker({dataDir,model,spawnProc=spawn,timeoutMs=120000}={}){
 const setup=onnxCommand(dataDir,model,'');
 if(!setup)throw Error('Invalid ONNX model path');
 const [flag,script,_,id,root]=setup.args;
 let proc=null,waiting=null,closed=false,ready=false,readyResolve,readyReject,readyTimer;
 const readyPromise=new Promise((resolve,reject)=>{readyResolve=resolve;readyReject=reject;});
 proc=spawnProc(setup.exe,[flag,script,'serve',id,root],{
  windowsHide:true,shell:false,stdio:['pipe','pipe','ignore'],
  env:{...process.env,PYTHONIOENCODING:'utf-8',PYTHONUTF8:'1'}
 });
 const lines=readline.createInterface({input:proc.stdout});
 const failure=reason=>{
  closed=true;clearTimeout(readyTimer);
  const error=reason instanceof Error?reason:Error(String(reason));
  if(!ready){ready=true;readyReject(error);}
  if(waiting){const w=waiting;waiting=null;clearTimeout(w.timer);w.reject(error);}
 };
 lines.on('line',line=>{
  if(!line.startsWith('OIPTV_ASR:'))return;
  let result;try{result=JSON.parse(line.slice('OIPTV_ASR:'.length));}
  catch{return failure(Error('ASR worker invalid JSON'));}
  if(!ready){
   if(result.ready===true&&result.modelId===id){
    ready=true;clearTimeout(readyTimer);readyResolve();
   }else failure(Error('ASR worker failed to load the selected model'));
   return;
  }
  if(!waiting||result.id!==waiting.id)return;
  const w=waiting;waiting=null;clearTimeout(w.timer);
  if(result.error)w.reject(Error(String(result.error)));
  else w.resolve(result);
 });
 proc.on('error',failure);
 proc.on('close',code=>failure(Error('ASR process closed: '+code)));
 readyTimer=setTimeout(()=>{failure(Error('ASR model startup timed out'));stop();},timeoutMs);
 async function recognize(wav){
  await readyPromise;
  if(closed)throw Error('ASR worker has stopped');
  if(waiting)throw Error('ASR worker is busy');
  return new Promise((resolve,reject)=>{
   const callId=randomUUID(),timer=setTimeout(()=>{
    if(waiting?.id!==callId)return;
    waiting=null;reject(Error('ASR inference timeout'));stop();
   },timeoutMs);
   waiting={id:callId,resolve,reject,timer};
   proc.stdin.write(JSON.stringify({op:'recognize',id:callId,wav})+'\n',err=>{
    if(err&&waiting?.id===callId){clearTimeout(timer);waiting=null;reject(err);stop();}
   });
  });
 }
 function stop(){
  if(closed){try{proc?.kill('SIGKILL');}catch{}return;}
  failure(Error('ASR worker stopped'));
  try{proc?.kill('SIGKILL');}catch{}
 }
 return Object.freeze({model,id,recognize,stop,isReady:()=>ready&&!closed});
}
module.exports={createPersistentOnnxWorker};
