'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFile}=require('node:child_process'),{promisify}=require('node:util');
const run=promisify(execFile),defs=require('../renderer/asr-onnx-models.json'),{downloadFile}=require('./whisper-autoinstall.cjs');
const script=fs.readFileSync(path.join(__dirname,'../renderer/asr-onnx.py'),'utf8');
const exists=p=>{try{return fs.statSync(p).isFile();}catch{return false;}};
function createOnnxAsr({dataDir,prepareUv,notify=()=>{}}){
 const root=path.join(dataDir,'live-caption','asr'),tts=path.join(dataDir,'local-tts'),venv=path.join(root,'python-env');
 const python=path.join(venv,process.platform==='win32'?'Scripts':'bin',process.platform==='win32'?'python.exe':'python');
 const file=id=>path.join(root,id,'encoder.int8.onnx');
 const ready=id=>exists(python)&&exists(file(id))&&exists(path.join(root,id,'.ready'));
 let busy=false;
 const report=message=>notify({type:'setup-progress',message});
 const env={...process.env,UV_CACHE_DIR:path.join(tts,'uv-cache'),UV_PYTHON_INSTALL_DIR:path.join(tts,'python-managed'),PYTHONUTF8:'1'};
 const execute=(cmd,args,timeout=900000)=>run(cmd,args,{windowsHide:true,timeout,env,maxBuffer:4*1024*1024});
 async function install(id){
  const def=defs.find(m=>m.id===id);if(!def)throw Error('Model ONNX không hợp lệ');
  if(busy)throw Error('Đang cài model ONNX');busy=true;
  try{
   if(ready(id)){await execute(python,['-c',script,'check'],30000);return file(id);}
   fs.mkdirSync(root,{recursive:true});report('Chuẩn bị bộ chạy ONNX riêng…');
   const uv=await prepareUv();
   if(!exists(python)){await execute(uv,['python','install','3.11']);await execute(uv,['venv',venv,'--python','3.11','--python-preference','only-managed']);}
   await execute(uv,['pip','install','--python',python,'sherpa-onnx==1.13.8','langid==1.1.6']);
   await execute(python,['-c',script,'check'],30000);
   const archive=path.join(root,def.archive+'.tar.bz2');
   try{
    report('Tải '+def.name+' (~'+def.mb+' MB)…');
    await downloadFile('https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/'+def.archive+'.tar.bz2',archive,def.sha,report,Math.ceil(def.mb*1.2)*1000000);
    await execute(python,['-c',script,'extract',archive,path.join(root,id),def.archive]);
    fs.writeFileSync(path.join(root,id,'.ready'),'1');
   }finally{fs.rmSync(archive,{force:true});}
   if(!ready(id))throw Error('Model ONNX chưa sẵn sàng');return file(id);
  }finally{busy=false;}
 }
 return {install,catalog:()=>({installing:busy,models:defs.map(({archive,sha,...m})=>({...m,file:m.id,installed:ready(m.id)}))}),file,ready};
}
function onnxCommand(dataDir,model,wav){
 const id=path.basename(path.dirname(model));
 if(!defs.some(m=>m.id===id)||model!==path.join(dataDir,'live-caption','asr',id,'encoder.int8.onnx'))return null;
 const python=path.join(dataDir,'live-caption','asr','python-env',process.platform==='win32'?'Scripts':'bin',process.platform==='win32'?'python.exe':'python');
 return {exe:python,args:['-c',script,'recognize',id,path.dirname(model),wav]};
}
module.exports={createOnnxAsr,onnxCommand};
