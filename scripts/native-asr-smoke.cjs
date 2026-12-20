// Real recognition of one upstream WAV, twice through a persistent process.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]);
const samples=fs.readdirSync(path.join(root,'test_wavs')).filter(x=>x.endsWith('.wav'));
assert.ok(samples.length,'Upstream speech fixture missing');
const wav=fs.readFileSync(path.join(root,'test_wavs',samples[0]));
assert.equal(wav.toString('ascii',0,4),'RIFF');
let data,fmt;
for(let off=12;off+8<=wav.length;){
 const kind=wav.toString('ascii',off,off+4),n=wav.readUInt32LE(off+4);
 const chunk=wav.subarray(off+8,off+8+n);
 if(kind==='fmt ')fmt=chunk;if(kind==='data')data=chunk;
 off+=8+n+(n%2);
}
assert.ok(fmt&&data,'Invalid WAV fixture');
assert.equal(fmt.readUInt16LE(0),1);assert.equal(fmt.readUInt16LE(2),1);assert.equal(fmt.readUInt32LE(4),16000);assert.equal(fmt.readUInt16LE(14),16);
data=data.subarray(0,20*16000*2);
assert.ok(data.length>=6000);
const exe=path.resolve('src-tauri/target/debug/open-iptv-pro-tauri'+(process.platform==='win32'?'.exe':''));
const requests=['one','two'].map(id=>JSON.stringify({op:'recognize',id,pcm:data.toString('base64')})).join('\n')+'\n';
const started=Date.now();
const p=cp.spawnSync(exe,['--native-asr-worker','zipformer-vi',root],{input:requests,encoding:'utf8',timeout:180000,maxBuffer:1024*1024});
assert.ifError(p.error);assert.equal(p.status,0,p.stderr);
const rows=p.stdout.split(/\r?\n/).filter(x=>x.startsWith('OIPTV_ASR:')).map(x=>JSON.parse(x.slice(10)));
assert.equal(rows[0].ready,true);assert.equal(rows[0].modelId,'zipformer-vi');
for(const id of ['one','two']){
 const row=rows.find(x=>x.id===id);assert.ok(row&&!row.error,JSON.stringify(row));assert.equal(row.result.language,'vi');assert.ok(row.transcription[0].text.trim(),'Empty real transcript');
}
console.log(JSON.stringify({smoke:'passed',requests:2,elapsedMs:Date.now()-started,text:rows[1].transcription[0].text}));
