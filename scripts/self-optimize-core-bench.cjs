'use strict';
// Deterministic synthetic M3U/HLS core benchmarks, no external network.
const fs=require('node:fs'),assert=require('node:assert/strict'),os=require('node:os');
const {parseM3U,exportM3U,rewriteHls}=require('../src/core.cjs');
const result={schema:'oiptv-core-v1',scope:'node-core-only',fixture:'synthetic-v1',node:process.version,arch:process.arch,cpu:os.cpus()[0]?.model,metrics:[]};
const stamp=new Date('2026-01-01T00:00:00Z');
function run(name,n,fn,verify){
 for(let i=0;i<3;i++)verify(fn());
 const values=[];
 for(let i=0;i<15;i++){const t=performance.now();const v=fn();values.push(performance.now()-t);verify(v);}
 const sorted=values.slice().sort((a,b)=>a-b);
 result.metrics.push({name,n,status:'PASS',samples_ms:values.map(v=>+v.toFixed(3)),p50_ms:+sorted[7].toFixed(3),p95_ms:+sorted[14].toFixed(3)});
}
for(const n of [1000,5000,20000]){
 const m3u='#EXTM3U\n'+Array.from({length:n},(_,i)=>'#EXTINF:-1 tvg-id="id'+i+'" group-title="Nhóm '+(i%30)+'",Kênh thử '+i+'\nhttps://example.invalid/live/'+i+'.m3u8\n').join('');
 const channels=parseM3U(m3u,'fixture');
 const check=c=>{assert.equal(c.length,n);assert.equal(c[0].name,'Kênh thử 0');assert.equal(c[n-1].tvgId,'id'+(n-1));assert.equal(c[n-1].url,'https://example.invalid/live/'+(n-1)+'.m3u8');};
 run('m3u-parse',n,()=>parseM3U(m3u,'fixture'),check);
 run('m3u-export',n,()=>exportM3U(channels,stamp),v=>{assert.equal((v.match(/#EXTINF:/g)||[]).length,n);assert.ok(v.includes('id'+(n-1)+'"'));});
 check(parseM3U(exportM3U(channels,stamp),'fixture'));
}
for(const n of [100,1000]){
 const m='#EXTM3U\n#EXT-X-KEY:METHOD=AES-128,URI="key.bin"\n'+Array.from({length:n},(_,i)=>'#EXTINF:2,\nseg'+i+'.ts\n').join('');
 run('hls-rewrite',n,()=>rewriteHls(m,'https://example.invalid/live/index.m3u8',u=>'PROXY('+u+')'),v=>{assert.ok(v.includes('PROXY(https://example.invalid/live/key.bin)'));assert.equal((v.match(/PROXY\(/g)||[]).length,n+1);assert.ok(v.includes('PROXY(https://example.invalid/live/seg'+(n-1)+'.ts)'));});
}
result.status='PASS';fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2));console.log(JSON.stringify(result));
