'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {prepareScript,applyScript,prepareMacUpdate}=require('../src/macos-update.cjs');
test('direct DMG updater checks identity, checksum and safe staging',()=>{
 assert.match(prepareScript,/shasum -a 256/);
 assert.match(prepareScript,/same "\$target" "\$stage\/new\.app"/);
 assert.match(prepareScript,/rm -f -- "\$dmg"/);
 assert.match(applyScript,/previous\.app/);
 assert.match(applyScript,/codesign --verify/);
 if(process.platform!=='win32'){
  for(const script of [prepareScript,applyScript]){
   const r=spawnSync('bash',['-n'],{input:script,encoding:'utf8'});assert.equal(r.status,0,r.stderr);
  }
 }
});
test('invalid or unpackaged update cannot stage a DMG',async()=>{
 await assert.rejects(prepareMacUpdate({app:{isPackaged:false},downloadedPath:'/tmp/x.dmg',digest:'a'.repeat(64),version:'4.23.78'}));
 await assert.rejects(prepareMacUpdate({app:{isPackaged:true},downloadedPath:'/tmp/x.dmg',digest:'invalid',version:'4.23.78'}));
});
