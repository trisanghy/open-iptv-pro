/* Real-playlist test. Only loaded into disposable Self Optimize bundles. */
'use strict';
(async()=>{
 const persistence=window.IPTVPrimaryPersistence,api=window.streamleaf;
 if(!persistence||!api?.storeRead||!api?.storeWrite)return;
 await persistence.ready;
 let seed;try{seed=JSON.parse(persistence.initialRaw||'null');}catch{return;}
 const mark=seed?.__aso_fixture;
 if(mark?.schema!=='oiptv-real-m3u-v1'||!/^aso-[a-f0-9]{20}$/.test(mark.token)||!Array.isArray(seed.channels)||!seed.channels.length||seed.sources?.length!==1||seed.sources[0].id!=='aso-real-source'||!seed.channels.every(c=>c.sourceId==='aso-real-source'&&/^https?:\/\//i.test(c.url)))return;
 // Never submit channel names to background metadata research.
 try{localStorage.setItem('watchflow:auto-discovery-enabled','false');}catch{}
 const sleep=ms=>new Promise(r=>setTimeout(r,ms)),round=n=>Math.round(n*1000)/1000;
 const wait=async(fn,ms=12000)=>{const end=performance.now()+ms;while(performance.now()<end){if(fn())return true;await sleep(100);}return false;};
 const pct=(a,p)=>a.length?[...a].sort((x,y)=>x-y)[Math.ceil(a.length*p)-1]:null;
 const report={schema:'oiptv-real-m3u-v1',token:mark.token,fixture:'user-local-m3u',scope:'actual IPTV application player; live stream/network dependent',status:'FAIL',metrics:[],checks:[],playlist_channels:seed.channels.length};
 const q=s=>document.querySelector(s);
 let ctx,v;
 try{
  if(!await wait(()=>window.IPTVState?.player&&persistence.nativeReady&&document.documentElement.dataset.desktopRuntime==='tauri2-rust',25000))throw Error('RENDERER_TIMEOUT');
  ctx=window.IPTVState;v=ctx.player;
  if(ctx.getChannels().length!==seed.channels.length||v!==q('#video'))throw Error('FIXTURE_MISMATCH');
  report.checks.push({name:'real-playlist-native-hydration',status:'PASS',channels:ctx.getChannels().length});
  ctx.setPage('tv');v.muted=true;
  const unique=[],seen=new Set();
  for(const c of ctx.getChannels()){if(!seen.has(c.url)){unique.push(c);seen.add(c.url);}}
  const n=Math.min(6,unique.length),selected=Array.from({length:n},(_,i)=>unique[n===1?0:Math.floor(i*(unique.length-1)/(n-1))]);
  report.distinct_streams=unique.length;report.attempted_channels=selected.length;
  let resumed=false;
  for(let i=0;i<selected.length;i++){
   const c=selected[i],start=performance.now();
   const item={name:'real-channel-'+(i+1),status:'FAIL'};
   const events={};
   const streamStages=new Set();
   const stageObserver=new MutationObserver(()=>recordStage());
   const recordStage=()=>{const t=q('#streamInfo')?.textContent||'';const codes=[[/FFmpeg|tương thích/i,'compat'],[/Auto Failover|thử link/i,'failover'],[/Không phát được|Không thể phát/i,'terminal-error'],[/Đang kết nối/i,'connecting'],[/khởi tạo lại|thử lại/i,'retry']];for(const [pattern,code] of codes)if(pattern.test(t))streamStages.add(code);};
   const info=q('#streamInfo');if(info)stageObserver.observe(info,{childList:true,characterData:true,subtree:true});
   const observed=['loadstart','loadedmetadata','loadeddata','playing','waiting','stalled','error','emptied','abort'];
   const observe=e=>{events[e.type]=(events[e.type]||0)+1;};
   for(const name of observed)v.addEventListener(name,observe);
   try{
    // The real app's selection handler and Rust relay/compat path, not a standalone video.
    const row=[...document.querySelectorAll('#channelList .channel-item[data-channel-id]')].find(x=>x.dataset.channelId===c.id);
    if(!row)throw Error('ROW_NOT_FOUND');
    row.click();
    if(!await wait(()=>ctx.getCurrent()?.id===c.id,6000))throw Error('SELECTION_TIMEOUT');
    if(!await wait(()=>ctx.getCurrent()?.id===c.id&&v.readyState>=2&&!v.paused&&v.videoWidth>0,18000))throw Error('PLAYBACK_TIMEOUT');
    const at=v.currentTime;
    if(!await wait(()=>ctx.getCurrent()?.id===c.id&&!v.paused&&v.currentTime>at+.35,6000))throw Error('NO_VIDEO_PROGRESS');
    item.first_progress_ms=round(performance.now()-start);
    const before=v.getVideoPlaybackQuality?.(),t=v.currentTime;
    await sleep(2500);
    const after=v.getVideoPlaybackQuality?.();
    if(ctx.getCurrent()?.id!==c.id||v.paused||v.currentTime<t+.3)throw Error('PLAYBACK_STALLED');
    item.resolution=[v.videoWidth,v.videoHeight];
    item.decoded_frames=before&&after?Math.max(0,after.totalVideoFrames-before.totalVideoFrames):null;
    item.dropped_frames=before&&after?Math.max(0,after.droppedVideoFrames-before.droppedVideoFrames):null;
    if(item.decoded_frames===0)throw Error('NO_DECODED_FRAMES');
    item.status='PASS';
    if(!resumed){
     const pause={name:'real-player-pause-resume',status:'FAIL'};
     try{
      const b=q('#playBtn');if(!b)throw Error('CONTROL_NOT_FOUND');
      b.click();if(!await wait(()=>v.paused,3000))throw Error('PAUSE_TIMEOUT');
      b.click();if(!await wait(()=>!v.paused,5000))throw Error('RESUME_TIMEOUT');
      const t=v.currentTime;if(!await wait(()=>v.currentTime>t+.3,5000))throw Error('NO_VIDEO_PROGRESS');
      pause.status='PASS';resumed=true;
     }catch(e){pause.error=['CONTROL_NOT_FOUND','PAUSE_TIMEOUT','RESUME_TIMEOUT','NO_VIDEO_PROGRESS'].includes(e?.message)?e.message:'OTHER';}
     report.checks.push(pause);
    }
   }catch(e){item.error=['ROW_NOT_FOUND','SELECTION_TIMEOUT','PLAYBACK_TIMEOUT','NO_VIDEO_PROGRESS','PLAYBACK_STALLED','NO_DECODED_FRAMES'].includes(e?.message)?e.message:'OTHER';item.media_error_code=v.error?.code||null;}
   finally{
    stageObserver.disconnect();recordStage();
    item.player_stage_flags=[...streamStages];
    for(const name of observed)v.removeEventListener(name,observe);
    item.media_events=events;
    item.final_ready_state=v.readyState;
    item.final_network_state=v.networkState;
    item.selected_channel_confirmed=ctx.getCurrent()?.id===c.id;
    const mode=ctx.getMediaInfo?.();
    item.media_hls=typeof mode?.hls==='boolean'?mode.hls:null;
    item.media_mode=['unknown','live','vod','hls','dash','direct','compat','mse','native','file'].includes(mode?.mode)?mode.mode:'other';
   }
   report.metrics.push(item);
   if(item.status!=='PASS'){ctx.stopPlayer();await sleep(300);}
  }
  ctx.stopPlayer();
  report.checks.push({name:'real-player-stop',status:ctx.getCurrent()===null&&v.paused?'PASS':'FAIL'});
  const successes=report.metrics.filter(x=>x.status==='PASS'),times=successes.map(x=>x.first_progress_ms);
  report.played_channels=successes.length;report.failed_channels=report.metrics.length-successes.length;
  report.first_progress_p50_ms=pct(times,.5);report.first_progress_p95_ms=pct(times,.95);
  report.status=selected.length>=2&&successes.length===selected.length&&resumed&&report.checks.every(x=>x.status==='PASS')?'PASS':'FAIL';
 }catch(e){report.checks.push({name:'real-playlist-suite',status:'FAIL',error:['RENDERER_TIMEOUT','FIXTURE_MISMATCH'].includes(e?.message)?e.message:'OTHER'});}
 finally{try{ctx?.stopPlayer();}catch{}}
 try{
  await persistence.flush();
  const data=JSON.parse(await api.storeRead());
  if(data?.__aso_fixture?.token!==mark.token||!data.channels?.every(c=>c.sourceId==='aso-real-source'))return;
  data.__aso_ui_result=report;await api.storeWrite(JSON.stringify(data));
 }catch{}
})().catch(()=>{});
