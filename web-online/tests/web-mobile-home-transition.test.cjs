'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
const app=read('app.js'),html=read('index.html'),builder=read('web-online/prepare-web.py');
const b=app.indexOf(' let mobilePageMotion=null,mobileRouteGeneration=0;'),e=app.indexOf(' function closeModal(){',b);
assert.ok(b>=0&&e>b);const source=app.slice(b,e);
function fixture(mobile=true,reduced=false){
 const raf=[],queue=[],events=[],effects=[],pages={},content={scrollTop:90},title={textContent:''};
 const controls={animate(){effects.push('control');return {cancel(){}}}};
 const channelHub={animate(){effects.push('hub');return {cancel(){}}}};
 for(const p of ['tv','fav','sources','epg','shots','folders']){
  const obj={active:false,classList:{add(k){if(k==='active-page')obj.active=true},remove(k){if(k==='active-page')obj.active=false}},
   animate(){effects.push('page');return {cancel(){}}},querySelectorAll(){return [controls,channelHub]}};
  pages['#page-'+p]=obj;
 }
 const doc={hidden:false,documentElement:{dataset:{iptvDevice:mobile?'mobile':'desktop'}}};
 const win={matchMedia:()=>({matches:reduced}),IPTVProAdvanced:{canEnterPage:()=>true,onPage(){}},
 IPTVExtras:{onPage:p=>events.push('extras:'+p)},IPTVDVR:{onPage(){}},IPTVCollectorUI:{refresh(){}}};
 const ctx={window:win,document:doc,
 $:key=>key==='.content'?content:key==='#pageTitle'?title:pages[key],
 $$:key=>key==='.page'?Object.values(pages):[],
 requestAnimationFrame:fn=>raf.push(fn),setTimeout:fn=>queue.push(fn),toast(){},
 renderFavorites:()=>events.push('fav'),renderSources:()=>events.push('sources'),
 renderShots:()=>events.push('shots'),renderFolders:()=>events.push('folders')};
 vm.runInNewContext("let page='tv';"+source+";this.navigate=setPage;",ctx);
 return {navigate:ctx.navigate,raf,queue,events,effects,pages,content};
}
test('mobile paints destination before list render and can cancel stale route',()=>{
 const x=fixture();x.navigate('fav');assert.equal(x.pages['#page-fav'].active,true);
 assert.equal(x.events.includes('fav'),false);assert.equal(x.raf.length,1);
 x.navigate('tv');for(const fn of x.raf.splice(0))fn();for(const fn of x.queue.splice(0))fn();
 assert.equal(x.events.includes('fav'),false);assert.equal(x.pages['#page-tv'].active,true);
 assert.equal(x.effects.includes('hub'),true);
});
test('desktop stays synchronous and reduced motion skips opacity effects',()=>{
 const d=fixture(false);d.navigate('sources');assert.equal(d.events.includes('sources'),true);
 const r=fixture(true,true);r.navigate('fav');assert.equal(r.effects.length,0);assert.equal(r.raf.length,1);
});
test('generated Web page keeps mobile optimization',()=>{
 assert.match(builder,/Smooth mobile reviewed route anchors changed/);
 assert.match(html,/app\.js\?v=mobile-return-smooth-20261129c/);
 assert.doesNotMatch(source,/#webTvChannelHub/);
});
