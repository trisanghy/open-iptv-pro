'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const app=read('app.js'),builder=read('web-online/prepare-web.py'),html=read('index.html');
const start=app.indexOf(' let mobilePageMotion=null,mobileRouteGeneration=0;'),end=app.indexOf(' function closeModal(){',start);
assert.ok(start>=0&&end>start);const source=app.slice(start,end);
function fixture({mobile=true,reduced=false}={}){
 const frames=[],timers=new Map(),events=[],animations=[],pages={};let next=0;
 const content={scrollTop:70},title={textContent:''};
 for(const name of ['tv','fav','epg','sources','shots','folders']){
  const heading={animate(keyframes,options){animations.push({name,keyframes,options});return{cancel(){}}}};
  const node={active:false,classList:{add(k){if(k==='active-page')node.active=true;},remove(k){if(k==='active-page')node.active=false;}},
   querySelector(){return heading}};
  pages['#page-'+name]=node;
 }
 const ctx={document:{documentElement:{dataset:{iptvDevice:mobile?'mobile':'desktop'}},hidden:false},
 window:{matchMedia:()=>({matches:reduced}),IPTVProAdvanced:{canEnterPage:()=>true,onPage(){}},
  IPTVExtras:{onPage:p=>events.push('extra:'+p)},IPTVDVR:{onPage(){}},IPTVCollectorUI:{refresh(){}}},
 $:selector=>selector==='.content'?content:selector==='#pageTitle'?title:pages[selector],
 $$:selector=>selector==='.page'?Object.values(pages):[],
 requestAnimationFrame:fn=>(frames.push(fn),frames.length),
 setTimeout:(fn,ms)=>(timers.set(++next,{fn,ms}),next),
 clearTimeout:key=>timers.delete(key),toast(){},
 renderFavorites:()=>events.push('fav'),renderSources:()=>events.push('sources'),renderShots:()=>events.push('shots'),renderFolders:()=>events.push('folders')};
 vm.runInNewContext("let page='tv';"+source+";this.go=setPage;",ctx);
 return {go:ctx.go,frames,timers,events,animations,pages,
  nextFrame(){const queue=frames.splice(0);for(const fn of queue)fn()},
  nextTimer(){const queue=[...timers.values()];timers.clear();for(const t of queue)t.fn()}};
}
test('mobile immediately switches the tab before expensive DOM work',()=>{
 const x=fixture();x.go('fav');
 assert.equal(x.pages['#page-fav'].active,true);assert.equal(x.events.includes('fav'),false);
 assert.equal(x.animations.length,1);assert.equal(x.animations[0].options.duration,185);
 x.nextFrame();assert.deepEqual([...x.timers.values()].map(x=>x.ms),[190]);
 x.nextTimer();assert.equal(x.events.includes('fav'),true);
});
test('rapid switching drops stale pending Favorite/Source renders',()=>{
 const x=fixture();x.go('fav');x.nextFrame();assert.equal(x.timers.size,1);
 x.go('sources');assert.equal(x.timers.size,0);x.nextFrame();x.go('tv');
 x.nextFrame();x.nextTimer();
 assert.equal(x.events.includes('fav'),false);assert.equal(x.events.includes('sources'),false);
 assert.equal(x.pages['#page-tv'].active,true);
});
test('mobile visuals only animate the heading / controls, never the full player, PiP or channel list',()=>{
 const x=fixture();x.go('fav');x.go('tv');
 assert.equal(x.animations.length,2);
 assert.match(String(x.animations[1].keyframes[0].transform),/translate3d/);
 assert.doesNotMatch(source,/querySelectorAll\('\.player-control-card|requestPictureInPicture|player\.pause\(/);
});
test('desktop is synchronous and reduced-motion preference skips animations',()=>{
 const desktop=fixture({mobile:false});desktop.go('sources');
 assert.equal(desktop.events.includes('sources'),true);assert.equal(desktop.frames.length,0);
 const reduced=fixture({reduced:true});reduced.go('fav');
 assert.equal(reduced.animations.length,0);reduced.nextFrame();
 assert.equal([...reduced.timers.values()][0].ms,0);
});
test('WebView build retains small transitions and versioned CSS',()=>{
 const css=read('web-mobile-tab-transitions.css');
 assert.match(css,/prefers-reduced-motion:no-preference/);assert.match(css,/scaleX\(1\)/);
 assert.match(html,/app\.js\?v=mobile-fluid-tabs-20261129d/);
 assert.match(html,/web-mobile-tab-transitions\.css\?v=mobile-fluid-tabs-20261129d/);
 assert.match(builder,/copy2\(Path\(__file__\)\.resolve\(\)\.parent\.parent\/'web-mobile-tab-transitions\.css'/);
});
