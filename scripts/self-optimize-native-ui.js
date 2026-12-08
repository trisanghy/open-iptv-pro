/* ASO native UI v1. Copied into the disposable renderer only by the runner.
 * No real playlists, remote streams, user data or network report endpoints. */
'use strict';
(async()=>{
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const frame=()=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('FRAME_TIMEOUT')),3000);requestAnimationFrame(now=>{clearTimeout(t);resolve(now);});});
 const paint=async()=>{await frame();await frame();};
 const wait=async(fn,ms=8000)=>{const end=performance.now()+ms;while(performance.now()<end){if(fn())return;await sleep(50);}throw Error('ASSERT_TIMEOUT');};
 const api=window.streamleaf;
 if(!api?.storeRead||!api?.storeWrite)return;
 const persistence=window.IPTVPrimaryPersistence;
 if(!persistence)return;
 await persistence.ready;
 let fixture;
 try{fixture=JSON.parse(persistence.initialRaw||'null');}catch{return;}
 if(fixture?.__aso_fixture?.schema!=='oiptv-native-ui-v1'||!/^aso-[a-f0-9]{20}$/.test(fixture.__aso_fixture.token)||fixture.channels?.length!==1000||fixture.sources?.length!==1||fixture.sources[0].id!=='aso-source'||!fixture.channels.every(c=>c.sourceId==='aso-source'&&c.url.startsWith('https://aso-fixture.invalid/')))return;
 const token=fixture.__aso_fixture.token;
 const report={schema:'oiptv-native-ui-v1',token,fixture:'synthetic-1000-v1',scope:'native WKWebView; DOM events; local bundled video decode only',metrics:[],status:'FAIL',checks:[]};
 const $=q=>document.querySelector(q), rows=()=>document.querySelectorAll('#channelList .channel-item').length;
 const active=p=>$('#page-'+p)?.classList.contains('active-page')===true;
 report.phase_trace=[];
 function phase(name){
  try{
   const status=window.OpenIPTVWatchFlowAuto?.getLocalStatus?.(window)||{};
   report.phase_trace.push({phase:name,wall_ms:Date.now(),watchflow_running:typeof status.running==='boolean'?status.running:null,watchflow_processed:Number.isInteger(status.processed)?status.processed:null,watchflow_total:Number.isInteger(status.total)?status.total:null,channel_rows:rows()});
  }catch{}
 }
 const click=q=>{const e=$(q);if(!e)throw Error('MISSING_ELEMENT');e.click();};
 const search=v=>{const e=$('#searchBox');if(!e)throw Error('MISSING_ELEMENT');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));};
 const pct=(arr,p)=>[...arr].sort((a,b)=>a-b)[Math.ceil(arr.length*p)-1];
 const round=n=>Math.round(n*1000)/1000;
 const safeError=e=>['FRAME_TIMEOUT','ASSERT_TIMEOUT','MISSING_ELEMENT','ASSERT_FAILED','VIDEO_TIMEOUT','VIDEO_NO_FRAMES','VIDEO_NO_PROGRESS'].includes(e?.message)?e.message:(e?.name==='NotAllowedError'?'AUTOPLAY_DENIED':'OTHER');
 async function metric(name,fn,check,n=5){
  phase(name);
  const samples=[];
  try{
   for(let i=0;i<n+1;i++){
    const t=performance.now();await fn(i);await wait(check,5000);await paint();
    if(!check())throw Error('ASSERT_FAILED');
    if(i)samples.push(round(performance.now()-t));
   }
   report.metrics.push({name,status:'PASS',samples_ms:samples,p50_ms:pct(samples,.5),p95_ms:pct(samples,.95)});
  }catch(e){report.metrics.push({name,status:'FAIL',error:safeError(e),samples_ms:samples});}
 }
 async function single(name,fn){
  phase(name);
  try{const result=await fn();report.checks.push({name,status:'PASS',...(result||{})});}
  catch(e){report.checks.push({name,status:'FAIL',error:safeError(e)});}
 }
 async function nav(p){click('.nav[data-page="'+p+'"]');await wait(()=>active(p));}
 try{
  phase('fixture-hydration');
  await wait(()=>document.documentElement.dataset.desktopRuntime==='tauri2-rust'&&persistence.nativeReady&&rows()===1000,25000);
  await paint();
  report.checks.push({name:'native-fixture-hydration',status:'PASS',channels:rows()});
  await metric('search-single-channel',()=>{search('');search('ASO Channel 0001');},()=>rows()===1);
  await metric('clear-search-1000',()=>{search('ASO Channel 0001');search('');},()=>rows()===1000);
  await metric('group-collapse-expand',async()=>{click('#channelList .folder-header');await wait(()=>rows()===900);await paint();click('#channelList .folder-header');},()=>rows()===1000);
  await metric('favorite-toggle',async()=>{const q='#channelList .channel-item[data-channel-id="aso-0001"] .channel-star';click(q);await wait(()=>$(q)?.getAttribute('aria-pressed')==='true');await paint();click(q);},()=>$('#channelList .channel-item[data-channel-id="aso-0001"] .channel-star')?.getAttribute('aria-pressed')==='false');
  await single('favorite-page-content',async()=>{click('#channelList .channel-item[data-channel-id="aso-0001"] .channel-star');await nav('fav');await wait(()=>!!$('#favoriteList .fav-card[data-channel-id="aso-0001"]'));click('#favoriteList .fav-card[data-channel-id="aso-0001"] .fav-unstar');await wait(()=>!$('#favoriteList .fav-card[data-channel-id="aso-0001"]'));await nav('tv');});
  for(const p of ['sources','folders','settings','epg','fav']){
   await metric('navigate-'+p,async()=>{await nav('tv');await nav(p);},()=>active(p),3);
  }
  phase('return-tv');
  await nav('tv');search('');await wait(()=>rows()===1000);
  await single('channel-list-scroll-raf',async()=>{
   const list=$('#channelList');let scroller=list;
   while(scroller&&scroller.scrollHeight<=scroller.clientHeight+5)scroller=scroller.parentElement;
   if(!scroller||scroller===document.body||scroller===document.documentElement)throw Error('ASSERT_FAILED');
   const max=scroller.scrollHeight-scroller.clientHeight;if(max<100)throw Error('ASSERT_FAILED');
   scroller.scrollTop=0;await paint();const intervals=[];let prev=await frame();
   for(let i=1;i<=90;i++){scroller.scrollTop=Math.round(max*i/90);const now=await frame();intervals.push(round(now-prev));prev=now;}
   if(scroller.scrollTop<max*.9)throw Error('ASSERT_FAILED');
   scroller.scrollTop=0;
   return {frames:intervals.length,p50_frame_ms:pct(intervals,.5),p95_frame_ms:pct(intervals,.95),over_33ms:intervals.filter(x=>x>33.34).length,scope:'rAF intervals during programmed scrolling; not GPU FPS'};
  });
  await single('local-video-decode-play-pause-seek',async()=>{
   const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src='aso-fixture.mp4';
   v.style.cssText='position:fixed;left:20px;top:70px;width:320px;height:180px;z-index:99999;background:black;pointer-events:none';
   document.body.append(v);
   try{
    const start=performance.now();await wait(()=>v.readyState>=2||!!v.error,10000);if(v.error)throw Error('VIDEO_TIMEOUT');
    await v.play();await wait(()=>v.currentTime>.3,8000);const first=round(performance.now()-start);
    const before=v.getVideoPlaybackQuality?.();await sleep(2500);const after=v.getVideoPlaybackQuality?.();
    if(v.currentTime<1.5)throw Error('VIDEO_NO_PROGRESS');
    v.pause();if(!v.paused)throw Error('ASSERT_FAILED');v.currentTime=5;await wait(()=>!v.seeking&&Math.abs(v.currentTime-5)<.35,5000);await v.play();await wait(()=>v.currentTime>5.3,5000);v.pause();
    const decoded=before&&after?after.totalVideoFrames-before.totalVideoFrames:null;
    if(decoded!==null&&decoded<=0)throw Error('VIDEO_NO_FRAMES');
    return {first_progress_ms:first,decoded_frames:decoded,dropped_frames:before&&after?after.droppedVideoFrames-before.droppedVideoFrames:null,frame_counter_available:decoded!==null,resolution:[v.videoWidth,v.videoHeight],scope:'bundled MP4 in visible WebView video element; not IPTV application player or HLS'};
   }finally{v.pause();v.removeAttribute('src');v.load();v.remove();}
  });
  report.status=report.metrics.length===9&&report.checks.length===4&&[...report.metrics,...report.checks].every(x=>x.status==='PASS')?'PASS':'FAIL';
 }catch(e){report.checks.push({name:'suite',status:'FAIL',error:safeError(e)});}
 try{
  phase('persistence-flush');
  await persistence.flush();
  const data=JSON.parse(await api.storeRead());
  if(data?.__aso_fixture?.token!==token||data.channels?.length!==1000||!data.channels.every(c=>c.sourceId==='aso-source'))return;
  try{localStorage.setItem('watchflow:auto-discovery-enabled','false');}catch{}
  data.__aso_ui_result=report;
  await api.storeWrite(JSON.stringify(data));
 }catch{}
})().catch(()=>{});
