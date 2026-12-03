'use strict';
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core');
const out=path.resolve(process.env.SOFT_QA_OUT||'soft-ui-qa');fs.mkdirSync(out,{recursive:true});
const target=process.env.SOFT_QA_URL||'http://127.0.0.1:8765/';
const report={commit:process.env.GITHUB_SHA||null,target,results:[],errors:[]};
const sizes=[['desktop',1440,900],['compact',980,600],...(process.env.SOFT_QA_MOBILE==='1'?[['mobile',390,844]]:[])];
const playlist='#EXTM3U\n'+Array.from({length:1210},(_,i)=>'#EXTINF:-1 group-title="QA Group '+(Math.floor(i/110)+1)+'",QA Channel '+String(i+1).padStart(4,'0')+'\nhttps://qa.invalid/'+(i+1)+'.m3u8').join('\n');
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu']});
try{
for(const [label,width,height] of sizes)for(const theme of ['dark','light','amoled']){
const mode=label==='mobile'?'mobile':'desktop';
const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mode==='mobile',hasTouch:mode==='mobile'});
await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort());
await ctx.addInitScript(t=>{try{if(!localStorage.getItem('open-iptv-pro-settings-v1'))localStorage.setItem('open-iptv-pro-settings-v1',JSON.stringify({appearanceMode:t,resumeLast:false}));}catch{}},theme);
const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
const prefix=label+'-'+theme;
try{
 await p.goto(target+'?view='+mode,{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForFunction(()=>!!window.IPTVState?.importSource&&!!window.OpenIPTVUIStyle?.set,{timeout:30000});
 await p.waitForTimeout(400);
 if((label==='desktop'||label==='mobile')&&theme==='dark'){
  const styles=await p.evaluate(()=>Object.keys(window.OpenIPTVUIStyle.names));
  for(const style of styles){
   await p.evaluate(s=>window.OpenIPTVUIStyle.set(s),style);
   await p.waitForTimeout(150);
   const identity=await p.evaluate(()=>{
    const root=document.documentElement,probe=document.createElement('span');probe.style.color='var(--oip-brand-accent)';document.body.append(probe);const expected=getComputedStyle(probe).color;probe.remove();
    const icons=[...document.querySelectorAll('#appSidebar .nav>span:first-child')].filter(el=>el.getBoundingClientRect().width>0);
    return {style:root.dataset.uiStyle,expected,icons:icons.map(el=>getComputedStyle(el).color),logo:getComputedStyle(document.querySelector('#appSidebar .brand-icon img')).filter,tint:root.dataset.oipBrandTint};
   });
   if(identity.style!==style||!identity.icons.length)throw Error('Theme identity unavailable: '+JSON.stringify(identity));
   if(style==='current'){
    if(identity.tint==='ready'||identity.logo.includes('oip-brand-tint'))throw Error('Original logo recolored');
    if(label==='desktop'&&new Set(identity.icons).size<2)throw Error('Original multicolor icons lost');
   }else if(identity.icons.some(c=>c!==identity.expected)||identity.tint!=='ready'||!identity.logo.includes('oip-brand-tint'))throw Error('Theme identity mismatch: '+JSON.stringify(identity));
   await p.screenshot({path:path.join(out,'theme-identity-'+label+'-'+style+'.png')});
  }
  await p.evaluate(()=>window.OpenIPTVUIStyle.set('current'));
  await p.waitForTimeout(150);
 }
 const empty=await p.evaluate(()=>{const box=document.getElementById('playerBox'),buttons=[...box.querySelectorAll('.empty-actions button')],r=box.getBoundingClientRect();return {width:r.width,height:r.height,clipped:buttons.filter(b=>{const q=b.getBoundingClientRect();return q.width>0&&(q.bottom>r.bottom+1||q.top<r.top-1||q.right>r.right+1||q.left<r.left-1)}).map(b=>b.id)}});
 await p.screenshot({path:path.join(out,prefix+'-empty.png')});
 await p.evaluate(m3u=>window.IPTVState.importSource('Local visual QA','qa-local',m3u,'file'),playlist);
 await p.waitForFunction(()=>window.IPTVState.getChannels().length>=1210,{timeout:30000});
 await p.waitForTimeout(550);
 for(const style of ['current','softgray']){
  await p.evaluate(s=>{window.IPTVState.setPage('settings');const input=document.querySelector('input[name="uiStyle"][value="'+s+'"]');if(!input)throw Error('Missing UI preset '+s);input.click();},style);
  await p.waitForTimeout(300);
  await p.locator('#uiStyleSettings').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,prefix+'-'+style+'-settings.png')});
  await p.evaluate(()=>window.IPTVState.setPage('tv'));await p.waitForTimeout(300);
  // On phones the player is above the channel list. Bring the actual scrollport into view before asserting its paint-only indicator.
  if(mode==='mobile'){await p.locator('#channelList').scrollIntoViewIfNeeded();await p.waitForTimeout(300);}
  const data=await p.evaluate(()=>{const list=document.getElementById('channelList'),side=document.getElementById('appSidebar');if(list)list.scrollTop=3500;return {style:document.documentElement.dataset.uiStyle,channels:window.IPTVState.getChannels().length,sidebarScrollbar:getComputedStyle(side).scrollbarWidth,listHeight:list.clientHeight,listScrollHeight:list.scrollHeight,bodyBackground:getComputedStyle(document.body).backgroundColor,playerBackground:getComputedStyle(document.getElementById('playerBox')).backgroundColor}});
  await p.waitForTimeout(250);
  data.bars=await p.evaluate(()=>[...document.querySelectorAll('.oip-soft-scroll-indicator')].map(b=>({name:b.dataset.softScroll,hidden:b.hidden,width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height})));
  await p.screenshot({path:path.join(out,prefix+'-'+style+'-tv.png')});
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!!window.OpenIPTVUIStyle?.get,{timeout:30000});
  data.persisted=await p.evaluate(()=>window.OpenIPTVUIStyle.get());
  const failures=[];if(empty.clipped.length)failures.push('empty actions clipped: '+empty.clipped.join(','));if(data.style!==style||data.persisted!==style)failures.push('style did not persist');if(data.sidebarScrollbar!=='none')failures.push('sidebar scrollbar visible');if(data.channels<1210)failures.push('missing channels');if(data.bars.some(b=>!b.hidden&&b.width!==1))failures.push('incorrect indicator width');if(data.listScrollHeight>data.listHeight+1&&data.listHeight>0&&!data.bars.some(b=>b.name==='channel'&&!b.hidden&&b.width===1))failures.push('missing channel indicator');if(style==='softgray'&&data.bodyBackground!=='rgb(24, 25, 30)')failures.push('Soft Gray background mismatch');
  report.results.push({prefix,style,empty,...data,failures});
 }
}catch(e){report.errors.push({prefix,error:String(e)});await p.screenshot({path:path.join(out,prefix+'-error.png')}).catch(()=>{});}
report.errors.push(...errors.map(error=>({prefix,error})));await ctx.close();
}
}finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));}
const failures=report.results.reduce((n,r)=>n+r.failures.length,0);console.log('Soft UI visual QA:',report.results.length,'cases;',failures,'assertion failures;',report.errors.length,'errors');if(failures||report.errors.length||report.results.length!==sizes.length*3*2)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
