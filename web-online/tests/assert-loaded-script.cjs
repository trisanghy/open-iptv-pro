'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
// Verify the code actually served by the page, whether loaded standalone or bundled.
function assertLoadedScript(name,html=read('index.html')){
 const source=read(name).trim();
 const scripts=Array.from(html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi),m=>m[1]);
 for(const src of scripts){
  const file=src.split('?')[0].split('#')[0];
  if(file===name){assert.ok(src.includes('?v='),name+' must be cache-versioned');return;}
  if(!/^web-start-[\w-]+\.js$/.test(file))continue;
  const bundle=read(file);
  if(bundle.includes('/* '+name+' ')&&bundle.includes(source))return;
 }
 assert.fail(name+' is not loaded with its current implementation');
}
module.exports={assertLoadedScript};
