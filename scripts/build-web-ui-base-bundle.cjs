'use strict';
// Run from the repository root: node scripts/build-web-ui-base-bundle.cjs
// CI/manual verification: node scripts/build-web-ui-base-bundle.cjs --check
const fs=require('node:fs');
const crypto=require('node:crypto');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const files=['ui-styles.css','ui-fullsync.css','ui-refined.css','ui-polish.css'];
const input=files.map(name=>{
 const raw=fs.readFileSync(path.join(root,name));
 const content=raw.toString('utf8');
 if(/@(?:import|charset|namespace)\b|url\s*\(/i.test(content))throw Error('Review CSS bundling safety: '+name);
 const sha=crypto.createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');
 return {name,sha,content};
});
const bundle='/* Generated from the following original Web UI stylesheets, in cascade order.\n * Regenerate this bundle whenever any listed source changes.\n'+input.map(x=>' * '+x.name+' '+x.sha).join('\n')+'\n */\n'+input.map(x=>'\n/* --- '+x.name+' --- */\n'+x.content+'\n').join('');
const output=path.join(root,'web-ui-base-bundle-20261130ab.css');
if(process.argv.includes('--check')){
 if(!fs.existsSync(output)||fs.readFileSync(output,'utf8')!==bundle){console.error('UI CSS bundle is stale; regenerate before deploying.');process.exitCode=1;}
 else console.log('UI CSS bundle is up to date.');
}else{fs.writeFileSync(output,bundle);console.log('Updated '+output);}
