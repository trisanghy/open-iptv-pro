'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('unified channel hub replaces legacy chooser, mounts after Quick Tools and loads after IPTVState',()=>{
 const html=read('renderer/index.html'),hub=read('renderer/desktop-channel-intelligence.js');
 assert.ok(html.indexOf('src="app.js"')>=0);
 assert.ok(html.indexOf('src="app.js"')<html.indexOf('src="desktop-channel-intelligence.js"'));
 assert.ok(html.includes('desktop-channel-intelligence.css'));
 assert.ok(!html.includes('src="web-channel-chooser-v42371.js"'));
 assert.match(hub,/getElementById\('quickTools'\)/);
 assert.match(hub,/quick\.insertAdjacentElement\('afterend',hub\)/);
 for(const tab of ['channels','favorites','recent','recommended'])assert.ok(hub.includes("'"+tab+"'"),tab);
 assert.match(hub,/OpenIPTVRecentChannels/);
});
test('chooser uses enabled channels, existing favorites/recent keys, and real playChannel',()=>{
 const js=read('renderer/web-channel-chooser-v42371.js');
 assert.doesNotThrow(()=>new Function(js));
 for(const token of ['state.getChannels','favorites.visible','recent.visible','favorites.key','state.playChannel(ch.id)','data-chooser-tab','data-chooser-see'])assert.ok(js.includes(token),token);
 assert.ok(!js.includes('localStorage.setItem('),'chooser must not overwrite playlist or favorites');
});
test('channel chooser styles are restricted to TV page and responsive',()=>{
 const css=read('renderer/web-channel-chooser-v42371.css');
 assert.match(css,/#page-tv \.web-channel-chooser/);
 assert.match(css,/@media\(max-width:650px\)/);
 assert.match(css,/\.web-chooser-card\.active/);
});
