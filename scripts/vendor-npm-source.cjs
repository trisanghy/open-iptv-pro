'use strict';
// Public npm tarballs, bound to the lockfile's SRI. No npm credentials, metadata,
// request headers, node_modules, postinstall outputs or user caches are committed.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),os=require('node:os');
const {spawnSync}=require('node:child_process');
const root=path.resolve(process.argv[3]||'.'),mode=process.argv[2],lock=path.join(root,'package-lock.json');
const vendor=path.join(root,'vendor','npm-cache'),content='_cacache/content-v2';
const npm=(args,env=process.env)=>{const r=spawnSync(process.platform==='win32'?'npm.cmd':'npm',args,{cwd:root,env,stdio:'inherit',shell:process.platform==='win32'});if(r.status!==0)throw Error('npm failed: '+args[0]);};
function entries(){
 const packages=JSON.parse(fs.readFileSync(lock,'utf8')).packages;
 if(!packages)throw Error('Lockfile v2/v3 required');
 const out=new Map();
 for(const p of Object.values(packages)){
  if(!p.resolved||!p.integrity)continue;
  const u=new URL(p.resolved);
  if(u.protocol!=='https:'||u.hostname!=='registry.npmjs.org'||u.username||u.password||u.search||u.hash)continue;
  const sri=p.integrity.split(/\s+/).find(x=>/^sha512-[A-Za-z0-9+/]+=*$/.test(x))||p.integrity.split(/\s+/).find(x=>/^sha1-[A-Za-z0-9+/]+=*$/.test(x));
  if(!sri)continue;
  const [algo,b64]=sri.split('-'),hex=Buffer.from(b64,'base64').toString('hex');
  if(hex.length!==(algo==='sha512'?128:40))throw Error('Invalid SRI');
  const rel=path.join(content,algo,hex.slice(0,2),hex.slice(2,4),hex.slice(4));
  out.set(rel,{url:u.href,algo,hex,rel});
 }
 return [...out.values()];
}
function valid(file,e){try{return fs.statSync(file).isFile()&&crypto.createHash(e.algo).update(fs.readFileSync(file)).digest('hex')===e.hex;}catch{return false;}}
async function hydrate(){
 if(!fs.existsSync(lock))npm(['install','--package-lock-only','--ignore-scripts','--no-audit','--no-fund']);
 const all=entries();let cursor=0,stored=0,skipped=0;
 async function worker(){
  while(cursor<all.length){
   const e=all[cursor++],file=path.join(vendor,e.rel);
   if(valid(file,e)){stored++;continue;}
   let bytes;
   for(let attempt=0;attempt<3;attempt++){
    try{
     const r=await fetch(e.url,{redirect:'error',signal:AbortSignal.timeout(120000)});
     if(!r.ok)throw Error('HTTP '+r.status);
     if(Number(r.headers.get('content-length')||0)>95000000){skipped++;break;}
     const chunks=[];let size=0;
     for await(const chunk of r.body){size+=chunk.length;if(size>95000000)throw Error('Git blob exceeds 95 MB');chunks.push(chunk);}
     bytes=Buffer.concat(chunks);
     if(crypto.createHash(e.algo).update(bytes).digest('hex')!==e.hex)throw Error('SRI mismatch');
     break;
    }catch(err){if(attempt===2)throw Error(e.url+': '+err.message);await new Promise(r=>setTimeout(r,500*(attempt+1)));}
   }
   if(!bytes)continue;
   fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,bytes);stored++;
  }
 }
 await Promise.all(Array.from({length:6},worker));
 console.log('VENDORED npm public tarballs:',stored,'oversized skipped:',skipped);
}
function install(){
 if(!fs.existsSync(lock)){npm(['install','--prefer-offline','--no-audit','--no-fund']);return;}
 const cache=process.env.IPTV_NPM_CACHE||path.join(os.tmpdir(),'iptv-npm-cache');
 let reused=0;
 for(const e of entries()){
  const src=path.join(vendor,e.rel);
  if(!valid(src,e))continue;
  const dest=path.join(cache,e.rel);
  if(!valid(dest,e)){fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(src,dest);}
  reused++;
 }
 console.log('SOURCE HIT: npm tarballs',reused);
 npm(['ci','--prefer-offline','--no-audit','--no-fund','--cache',cache]);
}
(async()=>{if(mode==='hydrate')await hydrate();else if(mode==='install')install();else throw Error('Expected hydrate or install');})().catch(e=>{console.error(e);process.exitCode=1;});
