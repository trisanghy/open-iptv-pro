// Real upstream native worker and model smoke, independent of the renderer.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const os=process.platform,arch=process.arch;
const releases={
 'win32:x64':['vieneu-windows-x86_64.zip','190a334b90009234bac5c1a3faaf6d27f45a9958ea31195081a7ce2b0a525d51'],
 'darwin:arm64':['vieneu-macos-arm64.tar.gz','53f71eaf28c02f5b6cadccccb1bf78947d5e417c548fcba1244144aaf7dc58a2'],
 'darwin:x64':['vieneu-macos-x86_64.tar.gz','79274566201bd6900e46c2af38b21664c493d68c92c042b76569b190915c88e0']
};
const [asset,sha]=releases[os+':'+arch]||[];
assert.ok(asset,'Unsupported smoke runner');
const home=path.resolve('native-vieneu-smoke');fs.mkdirSync(home,{recursive:true});
const file=path.join(home,asset);
function run(bin,args,options={}){
 const p=cp.spawnSync(bin,args,{encoding:'utf8',timeout:900000,maxBuffer:16*1024*1024,...options});assert.ifError(p.error);assert.equal(p.status,0,p.stderr||p.stdout);return p.stdout;
}
run('curl',['--fail','--location','--retry','3','https://github.com/vuisme/VieNeu-TTS-Rust/releases/download/v0.2.1/'+asset,'-o',file]);
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),sha);
const stage=path.join(home,'unpacked');fs.mkdirSync(stage,{recursive:true});
run('tar',['-xf',file,'-C',stage]);
const name=os==='win32'?'vieneu.exe':'vieneu';
function locate(root){for(const e of fs.readdirSync(root,{withFileTypes:true})){const p=path.join(root,e.name);if(e.isFile()&&e.name===name)return p;if(e.isDirectory()){const v=locate(p);if(v)return v;}}}
const binary=locate(stage);assert.ok(binary,'Native binary missing');
run(binary,['download','--model','q8','--backend','candle','--ort','none','--hf-endpoint','https://huggingface.co','--home',home]);
const requests=['Hải Đăng','Mai Chi'].map((voice,i)=>({id:'smoke'+i,directory:path.join(home,'out'+i),voice,stream:false,scenes:[{narration:'Xin chào. Đây là giọng đọc tiếng Việt.',voice}]}));
const result=run(binary,['worker','--model','q8','--backend','candle','--idle-timeout','0','--home',home],{input:requests.map(r=>JSON.stringify(r)).join('\n')+'\n'});
const events=result.split(/\r?\n/).map(line=>{try{return JSON.parse(line)}catch{return null}}).filter(Boolean);
for(const r of requests){
 assert.ok(events.some(e=>e.id===r.id&&e.event==='complete'),JSON.stringify(events));
 assert.ok(!events.some(e=>e.id===r.id&&e.event==='error'),JSON.stringify(events));
 const wav=fs.readFileSync(path.join(r.directory,'scene-0.wav'));assert.ok(wav.length>44);
 assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.toString('ascii',8,12),'WAVE');
}
console.log(JSON.stringify({smoke:'passed',voices:requests.map(r=>r.voice)}));
