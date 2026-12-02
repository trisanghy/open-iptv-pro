'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html'),app=read('app.js'),builder=read('web-online/prepare-web.py');
test('Web lazily loads same-origin decoders before first demand',()=>{
 const loader=read('web-playback-libs.js'),bundle=read('web-start-controls-20261130ad.js');
 assert.match(html,/src="web-start-controls-20261130ad\.js"/);
 assert.ok(html.indexOf('web-start-controls-20261130ad.js')<html.indexOf('src="app.js?v='));
 assert.ok(bundle.includes(loader.trim()),'published bundle must include the actual loader');
 for(const file of ['hls.min.js','dash.all.min.js','mpegts.min.js']){assert.ok(read(file).length>1000);assert.ok(loader.includes(file));assert.ok(!html.includes('src="'+file+'"'),'decoder must not block startup');}
 assert.match(app,/OpenIPTVPlaybackLibs\.load\('hls'\)/);
 assert.match(app,/OpenIPTVPlaybackLibs\?\.load\?\.\('dash'\)/);
 assert.doesNotMatch(app,/cdn\.jsdelivr\.net\/npm\/hls\.js/);
});
test('Only TV page is rendered on initial boot; hidden views render on navigation',()=>{
 assert.match(app,/function render\(preserveScroll=false,startup=false\)/);
 assert.match(app,/if\(!startup\)\{renderSources\(\);renderShots\(\);renderFavorites\(\);renderFolders\(\);\}/);
 assert.match(app,/wire\(\);[\s\S]{0,450}render\(false,true\);[\s\S]{0,1800}if\(upgradedChecker\)save\(\)/);
 const begin=app.indexOf(' function renderOnNavigation(p){'),end=app.indexOf(' function closeModal(){',begin);
 const route=app.slice(begin,end);
 for(const name of ['renderSources','renderShots','renderFavorites','renderFolders'])assert.ok(route.includes(name+'()'));
});
test('Generated Web build preserves lightweight bootstrap and offline media libraries',()=>{
 assert.match(builder,/Web startup fast path/);
 assert.match(builder,/Web fastload DASH anchor changed/);
 assert.match(builder,/Web eager decoder script anchor changed/);
 assert.match(builder,/web-playback-libs\.js/);
 assert.match(builder,/wire\(\);render\(false,true\)/);
});
