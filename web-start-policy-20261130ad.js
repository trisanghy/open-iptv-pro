/* Generated startup bundle; original source files remain authoritative. */
/* channel-order.js fb60fafaa37f1d077bd6f22c1ed13219ac2f9434 */
try { (function(){
'use strict';
/** Persistent, per-folder channel order. No DOM dependencies; safe for node and Electron. */
(function(root){
 const groupOf=c=>String(c?.group||'Khác').replace(/\s*\|\s*(?:Kiểm tra|Kiem tra):?.*$/i,'').trim()||'Khác';
 const unique=items=>[...new Set(items)];
 const validState=state=>state&&typeof state==='object'&&!Array.isArray(state);
 function reconcile(store){
  const prev=validState(store.channelOrder)?store.channelOrder:{};
  const byGroup=new Map();
  for(const ch of store.channels||[]){
   if(!ch||typeof ch.id!=='string')continue;
   const g=groupOf(ch);
   if(!byGroup.has(g))byGroup.set(g,[]);
   byGroup.get(g).push(ch.id);
  }
  const next=Object.create(null);
  for(const [g,ids] of byGroup){
   const allowed=new Set(ids),saved=Array.isArray(prev[g])?prev[g]:[];
   const existing=unique(saved.filter(id=>typeof id==='string'&&allowed.has(id)));
   const known=new Set(existing);
   for(const id of ids)if(!known.has(id)){existing.push(id);known.add(id);}
   next[g]=existing;
  }
  store.channelOrder=next;
  return next;
 }
 function ordered(store,channels,groupOrder){
  const byGroup=store.channelOrder||{},rank=new Map((groupOrder||store.groupOrder||[]).map((g,i)=>[g,i]));
  const orderMaps=new Map();
  const original=new Map((store.channels||[]).map((c,i)=>[c.id,i]));
  const indexed=channels.map((c,i)=>({c,i,g:groupOf(c)}));
  for(const {g} of indexed)if(!orderMaps.has(g))orderMaps.set(g,new Map((byGroup[g]||[]).map((id,i)=>[id,i])));
  indexed.sort((a,b)=>{
   const ga=rank.get(a.g)??Number.MAX_SAFE_INTEGER,gb=rank.get(b.g)??Number.MAX_SAFE_INTEGER;
   if(ga!==gb)return ga-gb;
   if(a.g!==b.g)return a.i-b.i;
   const order=orderMaps.get(a.g),ia=order.get(a.c.id)??(order.size+(original.get(a.c.id)??a.i));
   const ib=order.get(b.c.id)??(order.size+(original.get(b.c.id)??b.i));
   return ia-ib||a.i-b.i;
  });
  return indexed.map(x=>x.c);
 }
 /** Move IDs as one block before/after a channel, or at a zero-based position. */
 function move(store,ids,destination,{anchorId='',after=false,index=null}={}){
  if(!Array.isArray(ids)||!ids.length) return 0;
  const channelMap=new Map((store.channels||[]).map(ch=>[ch.id,ch]));
  const picked=unique(ids).filter(id=>channelMap.has(id));
  if(!picked.length)return 0;
  const dest=String(destination||'').trim();
  if(!dest)throw Error('Chưa chọn thư mục đích');
  reconcile(store);
  const orderedPicked=ordered(store,picked.map(id=>channelMap.get(id)),store.groupOrder).map(c=>c.id);
  const selected=new Set(orderedPicked);
  if(anchorId&&selected.has(anchorId))return 0;
  if(anchorId){const target=channelMap.get(anchorId);if(!target||groupOf(target)!==dest)throw Error('Kênh đích không thuộc thư mục đã chọn');}
  for(const g of Object.keys(store.channelOrder))store.channelOrder[g]=store.channelOrder[g].filter(id=>!selected.has(id));
  const targetOrder=store.channelOrder[dest]||[];
  let at=targetOrder.length;
  if(anchorId){at=targetOrder.indexOf(anchorId)+(after?1:0);}
  else if(index!==null){at=Math.min(targetOrder.length,Math.max(0,Math.trunc(Number(index)||0)));}
  targetOrder.splice(at,0,...orderedPicked);
  store.channelOrder[dest]=targetOrder;
  for(const id of orderedPicked)channelMap.get(id).group=dest;
  return orderedPicked.length;
 }
 function moveFolder(store,from,to){
  const order=Array.isArray(store.groupOrder)?store.groupOrder:[];
  const a=order.indexOf(from),b=order.indexOf(to);
  if(a<0||b<0||a===b)return false;
  const [group]=order.splice(a,1);order.splice(b,0,group);return true;
 }
 function renameFolder(store,from,to){
  if(from===to)return;
  reconcile(store);
  const prior=store.channelOrder[from]||[],existing=store.channelOrder[to]||[];
  for(const c of store.channels||[])if(groupOf(c)===from)c.group=to;
  delete store.channelOrder[from];
  store.channelOrder[to]=unique([...existing,...prior]);
  reconcile(store);
 }
 function pruneSelection(ids,store){const present=new Set((store.channels||[]).map(c=>c.id));return unique((ids||[]).filter(id=>present.has(id)));}
 const api={groupOf,reconcile,ordered,move,moveFolder,renameFolder,pruneSelection};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(root)root.OpenIPTVChannelOrder=api;
})(typeof window!=='undefined'?window:null);

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* startup-policy.js bfa3e53514981f92455e700b63eb3424f25efd01 */
try { (function(){
'use strict';
/* Open IPTV Pro 4.23.23: avoid network preflight for explicitly typed streams.
 * A network probe can consume 5 seconds before the video engine even starts.
 * Unknown extensions still receive a bounded probe, never a forced HLS guess.
 */
(function(root,factory){
 const exported=factory();
 if(typeof module==='object'&&module.exports)module.exports=exported;
 if(root)root.IPTVStartupPolicy=exported;
})(typeof window!=='undefined'?window:null,function(){
 const UNKNOWN=Object.freeze({hls:false,dash:false,mode:'unknown',seekable:false,format:'unknown'});
 function knownMedia(raw){
  let parsed;try{parsed=new URL(String(raw));}catch{return null;}
  const pathname=parsed.pathname.toLowerCase();
  const queryFile=parsed.searchParams.get('file')||'';
  // Internal loopback routes carry the filename as a query parameter.
  const ext=/\.(?:m3u8?|mpd|mp4|m4v|mov|webm)$/i.test(queryFile)?queryFile:pathname;
  if(/\.m3u8?$/.test(ext))return {hls:true,dash:false,mode:'unknown',seekable:false,format:'hls'};
  if(/\.mpd$/.test(ext))return {hls:false,dash:true,mode:'unknown',seekable:false,format:'dash'};
  if(/\.(?:mp4|m4v|mov|webm)$/.test(ext))return {hls:false,dash:false,mode:'vod',seekable:true,format:'mp4'};
  return null;
 }
 async function inspectQuick(url,probe,{timeoutMs=2200}={}){
  const known=knownMedia(url);
  if(known)return known;
  if(typeof probe!=='function')return {...UNKNOWN};
  let timer;
  try{
   const timeout=Math.max(250,Math.min(5000,Number(timeoutMs)||2200));
   const value=await Promise.race([
    Promise.resolve().then(()=>probe(url)).catch(()=>null),
    new Promise(resolve=>{timer=setTimeout(()=>resolve(null),timeout);})
   ]);
   return value&&typeof value==='object'?value:{...UNKNOWN};
  }finally{clearTimeout(timer);}
 }
 return {knownMedia,inspectQuick};
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* playback-route-policy.js 839f185ebbe6af9ffb7689888bec1392385f1118 */
try { (function(){
'use strict';
/** v4.23.25: fast first playback without mandatory 13-second FFmpeg detour.
 * Built from stream URL shape and real decoded-frame history; never from link check.
 */
(function(root,factory){
 const value=factory();
 if(typeof module==='object'&&module.exports)module.exports=value;
 if(root)root.IPTVPlaybackRoutePolicy=value;
})(typeof window!=='undefined'?window:null,function(){
 const DENIED=/\b(?:HTTP\s*|status[=: ]\s*)(?:401|403)\b/i;
 function format(raw){
  try{
   const u=new URL(String(raw));
   const pathname=u.pathname.toLowerCase();
   const filename=(u.searchParams.get('file')||'').toLowerCase();
   if(/\.m3u8?$/.test(pathname)||/\.m3u8?$/.test(filename))return 'hls';
   if(/\.mpd$/.test(pathname)||/\.mpd$/.test(filename))return 'dash';
   if(/\.flv$/.test(pathname)||/\.flv$/.test(filename))return 'flv';
   if(/\.(?:ts|m2ts|mpegts)$/.test(pathname)||/\.(?:ts|m2ts|mpegts)$/.test(filename))return 'mpegts';
   if(/\.(?:mp4|m4v|mov|webm)$/.test(pathname)||/\.(?:mp4|webm)$/.test(filename))return 'video';
  }catch{}
  return 'unknown';
 }
 function initialTransport(url,{savedTransport='',savedDurationMs=0}={}){
  const kind=format(url);
  // Raw TS/FLV requires MSE transmuxing before the FFmpeg fallback.
  if(kind==='flv'||kind==='mpegts')return 'mpegts';
  if(savedTransport==='mpegts'&&kind==='unknown')return 'mpegts';
  if(kind==='unknown'&&savedTransport==='ffmpeg'&&Number(savedDurationMs)>0&&Number(savedDurationMs)<=4000)return 'ffmpeg';
  return 'relay';
 }
 function shouldAutoFfmpeg(reason,{mode='live',url='',alreadyTried=false}={}){
  if(alreadyTried||mode==='timeshift'||!/^https?:/i.test(url)||DENIED.test(String(reason||'')))return false;
  if(/(?:kết nối quá thời gian|đứng hình quá|timed?\s*out|abort)/i.test(String(reason||'')))return false;
  return /(?:not\s*supported|unsupported|decode|MEDIA_ERROR|mediaError|bufferAppendError|codec|format|demux|container|không hỗ trợ|không giải mã)/i.test(String(reason||''));
 }
 function preferNativeHls({format:mediaFormat,hasNativeSupport=false,isTimeshift=false,wasHlsJs=false}={}){
  return mediaFormat==='hls'&&hasNativeSupport&&!isTimeshift&&!wasHlsJs;
 }
 return {format,initialTransport,shouldAutoFfmpeg,preferNativeHls};
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* playback-preference.js d154a1c103d9acea3e4c8f59f300147cb822efa5 */
try { (function(){
'use strict';
/**
 * Reuse ONLY genuinely decoded, recently proven player routes.
 * HTTP status, snapshot or health-check results never count as playback proof.
 * Source URLs are read from the current allowed candidates, never from old history.
 */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.IPTVPlaybackPreference=api;
})(typeof window!=='undefined'?window:null,function(){
 const MAX_AGE_MS=30*60*1000;
 function isFresh(value,now=Date.now(),maxAgeMs=MAX_AGE_MS){
  const stamp=Date.parse(String(value||''));
  return Number.isFinite(stamp)&&stamp<=now&&now-stamp>=0&&now-stamp<maxAgeMs;
 }
 function choose(channel,candidates,now=Date.now()){
  const urls=[...new Set((Array.isArray(candidates)?candidates:[]).filter(x=>typeof x==='string'&&/^https?:\/\//i.test(x)))];
  const recent=isFresh(channel?.lastPlaybackAt,now);
  const remembered=recent?channel?.lastPlayableUrl:null;
  const selected=remembered&&urls.includes(remembered)?remembered:null;
  if(selected&&urls[0]!==selected){urls.splice(urls.indexOf(selected),1);urls.unshift(selected);}
  const transport=selected&&['ffmpeg','mpegts'].includes(channel.lastPlayableTransport)?channel.lastPlayableTransport:'relay';
  return {urls,transport,remembered:!!selected};
 }
 function alternateTransport(current,tried,canFfmpeg){
  const next=current==='ffmpeg'?'relay':'ffmpeg';
  if(next==='ffmpeg'&&!canFfmpeg)return null;
  return tried?.has(next)?null:next;
 }
 return {MAX_AGE_MS,isFresh,choose,alternateTransport};
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* manual-stream-selection.js c713ee9aa62a85d624b772dea468c33e10ba87f9 */
try { (function(){
'use strict';
// Pure manual selector logic, shared between renderer and Node regression tests.
(function(root){
 function prioritize(knownUrls,selectedUrl){
  const urls=[...new Set((Array.isArray(knownUrls)?knownUrls:[]).filter(u=>typeof u==='string'&&/^https?:\/\//i.test(u)))];
  if(!selectedUrl)return urls;
  if(!urls.includes(selectedUrl))return null; // Never play an unlisted/foreign URL.
  return [selectedUrl,...urls.filter(u=>u!==selectedUrl)];
 }
 const api=Object.freeze({prioritize});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 root.IPTVManualStreamSelection=api;
})(typeof window!=='undefined'?window:globalThis);

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* browser-channel-check.js 75edb8d0c1568138a34f1f4fc5f91360006b0d31 */
try { (function(){
'use strict';
/* Open IPTV Pro Web channel check.
 * Browser-only: checks readable HLS playlist + first segment, DASH manifests,
 * direct media response bytes, and native-media playback where supported.
 * CORS/network failures are NEVER reported as confirmed dead.
 */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.OpenIPTVWebChannelCheck = api;
})(typeof window !== 'undefined' ? window : null, function() {
  const LIMIT = 192 * 1024;
  const MIME_MEDIA = /^(video\/|audio\/|application\/(?:mp4|vnd\.apple\.mpegurl|x-mpegurl|dash\+xml))/i;
  const HLS_MIME = /mpegurl|vnd\.apple\.mpegurl/i;
  const DASH_MIME = /dash\+xml/i;
  const isMediaURL = url => /\.(?:mp4|m4v|webm|mp3|aac|m4a|ts|m2ts|flv|ogg|ogv)(?:[?#]|$)/i.test(url);
  const isHLS = url => /\.m3u8(?:[?#]|$)/i.test(url);
  const isDASH = url => /\.mpd(?:[?#]|$)/i.test(url);
  const result = (status, reason, extras={}) => ({status, reason, ...extras});
  const isCors = msg => /^(?:TypeError|NetworkError|Failed to fetch|Load failed)|cors/i.test(String(msg));
  const isHttpURL = url => /^https?:\/\//i.test(String(url || ''));
  const htmlMime = mime => /text\/html|application\/xhtml/i.test(mime);
  const isAbort = e => e?.name === 'AbortError';
  async function fetchTimed(url, opts, timeoutMs, signal, fetchImpl) {
    if (signal?.aborted) throw Object.assign(Error('Đã hủy'), {name:'AbortError'});
    const controller = new AbortController();
    const abort = () => controller.abort();
    const timer = setTimeout(abort, timeoutMs);
    signal?.addEventListener('abort', abort, {once:true});
    try { return await fetchImpl(url, {...opts, mode:'cors', redirect:'follow', signal:controller.signal}); }
    finally {clearTimeout(timer); signal?.removeEventListener('abort', abort);}
  }
  async function readPrefix(response, limit=LIMIT, onlyFirst=false) {
    const reader = response.body?.getReader?.();
    if (!reader) {
      const blob = await response.blob();
      if (blob.size > limit && !onlyFirst) throw Error('Playlist quá lớn');
      const buffer = await blob.slice(0,limit).arrayBuffer();
      return new Uint8Array(buffer);
    }
    const chunks=[]; let length=0;
    try {
      while (length < limit) {
        let timeout;
        const step = await Promise.race([
          reader.read(),
          new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Đọc dữ liệu quá thời gian')),5000);})
        ]).finally(()=>clearTimeout(timeout));
        if (step.done) break;
        if (step.value?.length) {
          chunks.push(step.value.subarray(0,limit-length));
          length+=Math.min(limit-length,step.value.length);
          if (onlyFirst) break;
        }
      }
    } finally {
      try {void reader.cancel().catch(()=>{});} catch {}
      try {reader.releaseLock();} catch {}
    }
    const output = new Uint8Array(length); let offset=0;
    for(const chunk of chunks){output.set(chunk,offset);offset+=chunk.length;}
    return output;
  }
  const decode = bytes => new TextDecoder().decode(bytes);
  const firstHLSMedia = text => {
    const lines=text.replace(/\r/g,'').split('\n').map(x=>x.trim());
    const tags=lines.filter(l=>l.startsWith('#EXT-X-'));
    if (!lines.includes('#EXTM3U') || !tags.length) return {valid:false};
    const variant=tags.some(t=>t.startsWith('#EXT-X-STREAM-INF'));
    // For media playlist, choose a recent segment, not an expired early one.
    const locations=lines.filter(x=>x && !x.startsWith('#'));
    if (!locations.length) return {valid:true,kind:variant?'master':'media',segment:null};
    return {valid:true,kind:variant?'master':'media',segment:variant?locations[0]:locations[locations.length-1]};
  };
  function mediaBytes(bytes,mime,url) {
    if (!bytes.length || htmlMime(mime)) return false;
    const prefix=decode(bytes.subarray(0,Math.min(64,bytes.length))).trimStart().toLowerCase();
    if(prefix.startsWith('<!doctype')||prefix.startsWith('<html')||prefix.startsWith('{"error"')||prefix.startsWith('{"message"'))return false;
    if (MIME_MEDIA.test(mime)) return true;
    if(/application\/octet-stream/i.test(mime) && bytes[0]<32) return true;
    if (isMediaURL(url)) return true;
    if (bytes.length>12) {
      const header=decode(bytes.subarray(0,Math.min(30,bytes.length)));
      return bytes[0]===0x47 || header.includes('ftyp') || header.startsWith('ID3') || header.startsWith('OggS') || header.startsWith('FLV');
    }
    return false;
  }
  async function probeNative(url, ms, signal, makeVideo) {
    if (typeof makeVideo !== 'function' || signal?.aborted) return false;
    const video = makeVideo(); if (!video) return false;
    const isHls=isHLS(url);
    if (isHls && !(video.canPlayType?.('application/vnd.apple.mpegurl') || video.canPlayType?.('application/x-mpegURL'))) return false;
    if (!isHls && !isMediaURL(url)) return false;
    return new Promise(resolve=>{
      let done=false; let timer;
      const clean=(ok)=>{
        if(done)return;done=true;
        clearTimeout(timer);signal?.removeEventListener('abort', cancelled);
        for(const event of ['loadeddata','canplay','playing','error'])video.removeEventListener?.(event,handlers[event]);
        try{video.pause?.();video.removeAttribute?.('src');video.load?.();video.remove?.();}catch{}
        resolve(ok);
      };
      const cancelled=()=>clean(false);
      const handlers={
        loadeddata:()=>clean(true),canplay:()=>clean(true),playing:()=>clean(true),
        error:()=>clean(false)
      };
      signal?.addEventListener('abort',cancelled,{once:true});
      for(const [event,handler] of Object.entries(handlers))video.addEventListener?.(event,handler,{once:true});
      timer=setTimeout(()=>clean(false),ms);
      try {
        video.muted=true;video.defaultMuted=true;video.playsInline=true;
        video.preload='auto'; video.src=url; video.load?.();
      }catch{clean(false);}
    });
  }
  async function checkURL(url,ctx,depth=0) {
    if (!isHttpURL(url)) return result('uncertain','Nguồn không thuộc HTTP/HTTPS: chỉ bản desktop hỗ trợ', {unsupported:true});
    if (typeof location!=='undefined' && location.protocol==='https:' && url.startsWith('http:'))
      return result('uncertain','Nguồn HTTP có thể bị trình duyệt HTTPS chặn (mixed content)',{blocked:true});
    try {
      const response = await fetchTimed(url,{method:'GET',cache:'no-store'},ctx.timeoutMs,ctx.signal,ctx.fetch);
      const mime=(response.headers?.get?.('content-type')||'').toLowerCase();
      if (!response.ok) {
        const isGone=response.status===404 || response.status===410;
        return result(isGone?'dead':'uncertain','HTTP '+response.status+(isGone?' (URL không còn tồn tại)':' (có thể cần đăng nhập, token hoặc giới hạn vùng)'),{confirmedDead:isGone});
      }
      if (htmlMime(mime)) return result('uncertain','Nguồn trả về HTML thay vì video/playlist');
      const manifest = isHLS(url) || HLS_MIME.test(mime);
      const dash = isDASH(url) || DASH_MIME.test(mime);
      const bytes=await readPrefix(response,manifest||dash?LIMIT:8192,!manifest&&!dash);
      if (!bytes.length) return result('uncertain','HTTP 200 nhưng luồng không trả dữ liệu');
      if (manifest || decode(bytes.subarray(0,Math.min(32,bytes.length))).trimStart().startsWith('#EXTM3U')) {
        const info=firstHLSMedia(decode(bytes));
        if(!info.valid) return result('uncertain','Playlist HLS không có cấu trúc hợp lệ');
        if(!info.segment) return result('uncertain','Đọc được manifest HLS nhưng thiếu phân đoạn video');
        const next=new URL(info.segment,url);
        if(!isHttpURL(next.href))return result('uncertain','Playlist HLS có liên kết segment không hỗ trợ');
        if(info.kind==='master' && depth<1){
          const child=await checkURL(next.href,ctx,depth+1);
          if(child.status==='alive') return result('alive','HLS master + segment đã phản hồi',{confirmedAlive:true});
          if(child.status==='dead') return result('uncertain','Master HLS mở được nhưng variant trả '+child.reason);
          return child;
        }
        if (info.kind==='master')return result('uncertain','Playlist master HLS lồng quá sâu');
        try {
          const seg=await fetchTimed(next.href,{method:'GET',headers:{Range:'bytes=0-4095'},cache:'no-store'},Math.min(ctx.timeoutMs,5000),ctx.signal,ctx.fetch);
          if(!seg.ok)return result('uncertain','Manifest HLS hợp lệ nhưng segment HTTP '+seg.status);
          const contentType=(seg.headers?.get?.('content-type')||'').toLowerCase();
          if(htmlMime(contentType))return result('uncertain','Segment HLS trả về trang HTML');
          const chunk=await readPrefix(seg,4096,true);
          if(chunk.length)return result('alive','Đã tải được manifest và dữ liệu segment HLS',{confirmedAlive:true});
          return result('uncertain','Manifest HLS đọc được nhưng segment trống');
        }catch(e){
          if(isAbort(e)&&ctx.signal?.aborted)throw e;
          return result('uncertain','Đọc được playlist HLS nhưng không kiểm tra được segment (CORS/mạng)',{blocked:true});
        }
      }
      if(dash){
        const xml=decode(bytes);
        if(/<MPD(?:\s|>)/.test(xml)&&(/<Period(?:\s|>)/.test(xml)))
          return result('uncertain','Đọc được DASH manifest; chưa xác minh segment video',{manifestValid:true});
        return result('uncertain','Manifest DASH không hợp lệ');
      }
      if(mediaBytes(bytes,mime,url))return result('alive','Đã đọc dữ liệu media trực tiếp ('+(mime||'không MIME')+')',{confirmedAlive:true});
      return result('uncertain','HTTP 200 nhưng chưa xác minh được nội dung video');
    }catch(e){
      if(isAbort(e)&&ctx.signal?.aborted)throw e;
      return result('uncertain',isAbort(e)?'Nguồn phản hồi quá thời gian cho phép':'Không đọc được nguồn (CORS/mạng hoặc token)',{blocked:true});
    }
  }
  async function checkChannel(channel,options={}) {
    const links=Array.from(new Set((options.links||[channel?.url]).filter(Boolean))).slice(0,3);
    if(!links.length)return result('uncertain','Kênh chưa có liên kết');
    const context={fetch:options.fetch||globalThis.fetch.bind(globalThis),
      timeoutMs:Math.max(1000,Math.min(12000,Number(options.timeoutMs)||6500)),
      signal:options.signal};
    const errors=[];
    let definiteDead=0,blocked=false,anyResult;
    for(let index=0;index<links.length;index++){
      if(context.signal?.aborted) throw Object.assign(Error('Đã hủy'),{name:'AbortError'});
      const url=links[index];
      let r=await checkURL(url,context);
      if(r.status!=='alive' && (r.blocked||r.manifestValid) && options.makeVideo) {
        const ok=await probeNative(url,Math.min(context.timeoutMs,4600),context.signal,options.makeVideo);
        if(ok)r=result('alive','Video đã nạp dữ liệu bằng trình phát native',{confirmedAlive:true});
      }
      if(r.status==='alive'){
        return {...r, checkedLink:url, usedAlternate:index>0,
          reason:(index>0?'Link dự phòng '+index+': ':'')+r.reason};
      }
      if(r.status==='dead'&&r.confirmedDead)definiteDead++;
      if(r.blocked)blocked=true;
      errors.push((index>0?'Dự phòng '+index+': ':'')+r.reason);
      anyResult=r;
    }
    if(definiteDead===links.length)return result('dead','Tất cả '+links.length+' link đều trả HTTP 404/410',{confirmedDead:true});
    const lastVerified=channel?.lastPlaybackAt && Date.now()-Date.parse(channel.lastPlaybackAt)<20*60*1000;
    if(lastVerified && links.includes(channel.lastPlayableUrl)){
      return result('alive','Luồng đã phát hình thực tế trong 20 phút qua; kiểm tra mạng hiện không xác minh được',{confirmedAlive:true,fromRecentPlayback:true});
    }
    return result('uncertain',errors.slice(0,2).join(' · ')||anyResult?.reason||'Chưa có bằng chứng video',{blocked});
  }
  return Object.freeze({checkChannel,checkURL,firstHLSMedia});
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* web-channel-snapshot.js 495a9923179bb57c31274c4816bd26cd5d72c674 */
try { (function(){
'use strict';
/* Real video-frame snapshots for web, respecting browser CORS, autoplay, DRM. */
(function(root,factory){
 const api=factory(root);
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root?.document)root.OpenIPTVWebSnapshot=api;
})(typeof window!=='undefined'?window:null,function(root){
 const abortError=()=>Object.assign(new Error('Đã hủy chụp ảnh'),{name:'AbortError'});
 const isHLS=url=>/\.m3u8(?:[?#]|$)/i.test(url);
 const isDASH=url=>/\.mpd(?:[?#]|$)/i.test(url);
 function isSafeURL(url){
  try{
   const u=new URL(url,root?.location?.href);
   return (u.protocol==='https:'||(u.protocol==='http:'&&root?.location?.protocol!=='https:'))&&!u.username&&!u.password;
  }catch{return false;}
 }
 function frame(video,doc){
  if(!doc?.createElement||!video||video.readyState<2||!video.videoWidth||!video.videoHeight)
   throw Error('Chưa có khung hình video thực để chụp');
  const cv=doc.createElement('canvas');
  cv.width=Math.max(1,Math.min(360,video.videoWidth));
  cv.height=Math.max(1,Math.round(cv.width*video.videoHeight/video.videoWidth));
  const ctx=cv.getContext?.('2d');
  if(!ctx)throw Error('Thiết bị không hỗ trợ Canvas');
  try{
   ctx.drawImage(video,0,0,cv.width,cv.height);
   const data=cv.toDataURL('image/jpeg',0.55);
   if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]{80,}/.test(data))throw Error('Không có ảnh JPEG hợp lệ');
   if(data.length>100000)throw Error('Ảnh quá lớn cho bộ nhớ Web');
   return {data,method:'Web Video',width:cv.width,height:cv.height};
  }catch(e){
   if(/securityerror|taint|cors|cross.origin|drm/i.test(String(e?.name||'')+' '+String(e?.message||'')))
    throw Error('Không thể chụp vì luồng video bị chặn CORS/DRM');
   throw e;
  }
 }
 function captureURL(url,{doc,signal,timeoutMs,host}){
  return new Promise((resolve,reject)=>{
   const video=doc.createElement('video');
   let hls,dash,timer,settled=false,playStarted=false;
   const cleanup=(error,value)=>{
    if(settled)return;
    settled=true;clearTimeout(timer);
    signal?.removeEventListener?.('abort',cancel);
    for(const [type,fn] of events)video.removeEventListener?.(type,fn);
    try{hls?.destroy?.();}catch{}
    try{dash?.reset?.();}catch{}
    try{video.pause?.();video.removeAttribute?.('src');video.load?.();video.remove?.();}catch{}
    if(error)reject(error);else resolve(value);
   };
   const cancel=()=>cleanup(abortError());
   const onFrame=()=>{
    if(settled||!video.videoWidth||!video.videoHeight||video.readyState<2)return;
    try{cleanup(null,frame(video,doc));}catch(e){cleanup(e);}
   };
   const play=()=>{
    if(playStarted||settled)return;
    playStarted=true;
    try{
     const p=video.play?.();
     p?.catch?.(e=>{
      if(settled||e?.name==='AbortError')return;
      cleanup(Error(e?.name==='NotAllowedError'
       ?'Safari chặn video chạy ngầm; hãy mở kênh và chụp khi có hình'
       :'Không phát được video để chụp: '+(e?.message||e)));
     });
    }catch(e){cleanup(e);}
   };
   const onError=()=>cleanup(Error('Không tải được khung hình (codec, kết nối, token hoặc CORS)'));
   const events=[['loadeddata',onFrame],['playing',onFrame],['timeupdate',onFrame],['canplay',play],['error',onError]];
   events.forEach(([name,fn])=>video.addEventListener?.(name,fn));
   signal?.addEventListener?.('abort',cancel,{once:true});
   timer=setTimeout(()=>cleanup(Error('Hết thời gian chờ khung hình ('+Math.round(timeoutMs/1000)+' giây)')),timeoutMs);
   void (async()=>{
    video.muted=true;video.defaultMuted=true;video.playsInline=true;
    video.preload='auto';video.crossOrigin='anonymous';
    video.setAttribute?.('playsinline','');video.setAttribute?.('webkit-playsinline','');
    if(video.style)video.style.cssText='position:fixed;left:-8px;bottom:-8px;width:2px;height:2px;opacity:0;pointer-events:none;z-index:-1';
    doc.body?.appendChild?.(video);
    const nativeHls=!!video.canPlayType?.('application/vnd.apple.mpegurl');
    const Hls=isHLS(url)?(host?.Hls||(!nativeHls?await host?.OpenIPTVPlaybackLibs?.load?.('hls'):null)):null;
    if(settled)return;
    if(isHLS(url)&&Hls?.isSupported?.()){
     hls=new Hls({enableWorker:false,maxBufferLength:5,maxMaxBufferLength:8});
     hls.on?.(Hls.Events?.ERROR,(_e,data)=>{
      if(data?.fatal)cleanup(Error('HLS lỗi: '+(data.details||data.type||'không rõ')));
     });
     hls.loadSource(url);hls.attachMedia(video);
    }else if(isDASH(url)){
     const Dash=host?.dashjs||await host?.OpenIPTVPlaybackLibs?.load?.('dash');
     if(settled)return;
     if(!Dash?.MediaPlayer)throw Error('Thiếu bộ phát DASH trên trình duyệt');
     dash=Dash.MediaPlayer().create();dash.initialize(video,url,false);
    }else{
     video.src=url;video.load?.();
    }
    if((!isHLS(url)&&!isDASH(url))||(isHLS(url)&&video.canPlayType?.('application/vnd.apple.mpegurl')))play();
   })().catch(e=>cleanup(e));
  });
 }
 async function capture(channel,opts={}){
  const doc=opts.document||root?.document,signal=opts.signal;
  if(signal?.aborted)throw abortError();
  if(!doc?.createElement)throw Error('Không có Canvas/Video trong trình duyệt');
  if(opts.currentVideo?.videoWidth>0&&opts.currentVideo.readyState>=2){
   try{return frame(opts.currentVideo,doc);}catch(e){if(opts.currentOnly)throw e;}
  }
  const links=[...new Set([...(opts.links||[]),channel?.url].filter(isSafeURL))].slice(0,2);
  if(!links.length)throw Error('Không có liên kết HTTPS/HTTP hợp lệ');
  const timeoutMs=Math.max(2500,Math.min(16000,Number(opts.timeoutMs)||9500));
  let last;
  for(const url of links){
   if(signal?.aborted)throw abortError();
   try{return await captureURL(url,{doc,signal,timeoutMs,host:opts.root||root});}
   catch(e){if(signal?.aborted||e?.name==='AbortError')throw abortError();last=e;}
  }
  throw Error(last?.message||'Chưa lấy được hình từ nguồn video');
 }
 return Object.freeze({capture,frame,isSafeURL});
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }
