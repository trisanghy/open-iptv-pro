'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const groups=[
  [
    "web-start-core-20261130ad.js",
    [
      "app-icons.js",
      "webview-bridge.js",
      "core-browser.js",
      "collector-core.js",
      "advanced-core.js",
      "doctor-v2-core.js",
      "doctor-v3-core.js"
    ]
  ],
  [
    "web-start-policy-20261130ad.js",
    [
      "channel-order.js",
      "startup-policy.js",
      "playback-route-policy.js",
      "playback-preference.js",
      "manual-stream-selection.js",
      "browser-channel-check.js",
      "web-channel-snapshot.js"
    ]
  ],
  [
    "web-start-controls-20261130ad.js",
    [
      "web-autoplay.js",
      "source-use-consent-v1.js",
      "web-mobile-player.js",
      "web-snapshot-batch.js",
      "web-recent-channels.js",
      "web-channel-search.js",
      "web-playback-libs.js"
    ]
  ],
  [
    "web-start-cast-20261130ae.js",
    [
      "web-cast-icons.js",
      "web-cast-sender.js",
      "cast-ui.js",
      "web-tv-pair.js",
      "web-cast-v2.js",
      "features.js",
      "web-advanced-health-codec.js"
    ]
  ],
  [
    "web-start-tools-20261130ae.js",
    [
      "collector.js",
      "doctor-v2.js",
      "web-smart-discovery.js",
      "smart-discovery-ui.js",
      "doctor-v3.js",
      "backup-ui.js",
      "dvr-ui.js"
    ]
  ],
  [
    "web-start-ui-20261130ae.js",
    [
      "settings-ui.js",
      "ui-style.js",
      "theme-stage.js",
      "player-ux.js",
      "sidebar-channel-align-v42334.js",
      "video-aspect-v42337.js"
    ]
  ]
];
const strip=c=>c.replace(/^(?:\s+|\/\*[\s\S]*?\*\/|\/\/[^\n]*\n|['"]use strict['"]\s*;|;)+/,"");
for(const [output,files] of groups){
 const src=files.map(name=>{
 const raw=fs.readFileSync(path.join(root,name)),content=raw.toString('utf8');
 if(!strip(content).startsWith('(')||/document\.currentScript|document\.write\(|sourceMappingURL/.test(content))throw Error('Review module before bundling: '+name);
 new vm.Script(content,{filename:name});
 return {name,content,sha:crypto.createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex')};
 });
 const bundle="/* Generated startup bundle; original source files remain authoritative. */\n"+src.map(x=>`/* ${x.name} ${x.sha} */\ntry { (function(){\n${x.content}\n}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }\n`).join("\n");
 new vm.Script(bundle,{filename:output});
 const dest=path.join(root,output);
 if(process.argv.includes('--check')){if(!fs.existsSync(dest)||fs.readFileSync(dest,'utf8')!==bundle){console.error('Stale bundle: '+output);process.exitCode=1;}else console.log('OK '+output);}
 else {fs.writeFileSync(dest,bundle);console.log('Updated '+output);}
}
