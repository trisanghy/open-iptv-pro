import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
const platform=process.argv[2];
if (!['android','ios'].includes(platform)) throw new Error('Expected android or ios');
const root=resolve(import.meta.dirname,'..');
process.chdir(root);
const digest=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const key=createHash('sha256').update(JSON.stringify({version:'capacitor-assets@4.0.0',platform,background:'#ffffff',icon:digest('resources/icon.png'),script:digest('scripts/prepare-assets.mjs')})).digest('hex');
const store=join(root,'resources','build-reuse',platform);
const target=platform==='android'?'android/app/src/main/res':'ios/App/App/Assets.xcassets';
const accepted=p=>platform==='android'?/^(mipmap[^/]*\/ic_launcher[^/]*\.(?:png|xml|webp)|drawable[^/]*\/splash[^/]*\.(?:png|xml|webp)|values\/ic_launcher_background\.xml)$/.test(p):/^(AppIcon\.appiconset|Splash\.imageset)\/[\w@. -]+$/.test(p);
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);}
function valid(){
  try {
    const m=JSON.parse(readFileSync(join(store,'manifest.json'),'utf8'));
    return m.key===key&&Array.isArray(m.files)&&m.files.length>0&&m.files.every(f=>accepted(f.path)&&existsSync(join(store,'files',f.path))&&digest(join(store,'files',f.path))===f.sha256);
  } catch {return false;}
}
if(valid()){
  const m=JSON.parse(readFileSync(join(store,'manifest.json'),'utf8'));
  for(const f of m.files){const dest=join(target,f.path);mkdirSync(resolve(dest,'..'),{recursive:true});cpSync(join(store,'files',f.path),dest);}
  console.log('SOURCE HIT: native '+platform+' icon/splash assets');
}else{
  const command=process.platform==='win32'?'npx.cmd':'npx';
  const result=spawnSync(command,['--yes','@capacitor/assets@4.0.0','generate','--'+platform,'--assetPath','resources','--iconBackgroundColor','#ffffff','--iconBackgroundColorDark','#ffffff'],{stdio:'inherit',shell:process.platform==='win32'});
  if(result.status!==0)throw new Error('Native asset generation failed');
  const files=walk(target).map(p=>({path:relative(target,p).replaceAll('\\','/'),sha256:digest(p)})).filter(f=>accepted(f.path));
  if(!files.length)throw new Error('Generated asset list is empty');
  rmSync(store,{recursive:true,force:true});
  for(const f of files){const dest=join(store,'files',f.path);mkdirSync(resolve(dest,'..'),{recursive:true});cpSync(join(target,f.path),dest);}
  writeFileSync(join(store,'manifest.json'),JSON.stringify({key,files},null,2)+'\n');
}
