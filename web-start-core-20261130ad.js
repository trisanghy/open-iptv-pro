/* Generated startup bundle; original source files remain authoritative. */
/* app-icons.js bab0d308ab0d0aca8cf1d9de058049dd6d20ad23 */
try { (function(){
/* Open IPTV Pro 4.22 – original lightweight macOS-style sidebar SVGs. */
(()=>{
 const P={"tv": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"14\" rx=\"2.5\"/><path d=\"M8 21h8M12 18v3\"/><path d=\"m10 8 5 3-5 3z\"/>", "fav": "<path d=\"m12 2.8 2.85 5.8 6.4.93-4.63 4.5 1.09 6.35L12 17.39l-5.71 3 1.09-6.35-4.63-4.5 6.4-.93z\"/>", "epg": "<rect x=\"3.2\" y=\"4.7\" width=\"17.6\" height=\"16\" rx=\"2.7\"/><path d=\"M7.5 2.8v4M16.5 2.8v4M3.5 9h17\"/><path d=\"M7.5 13h3M13.5 13h3M7.5 17h3\"/>", "multiview": "<rect x=\"3\" y=\"3\" width=\"8\" height=\"8\" rx=\"1.8\"/><rect x=\"13\" y=\"3\" width=\"8\" height=\"8\" rx=\"1.8\"/><rect x=\"3\" y=\"13\" width=\"8\" height=\"8\" rx=\"1.8\"/><rect x=\"13\" y=\"13\" width=\"8\" height=\"8\" rx=\"1.8\"/>", "shots": "<path d=\"M4 7h3l1.7-2h6.6L17 7h3a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 7Z\"/><circle cx=\"12\" cy=\"13\" r=\"3.5\"/>", "folders": "<path d=\"M3 6.5a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"M3 10h18\"/>", "discovery": "<circle cx=\"12\" cy=\"12\" r=\"8\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 1v3M12 20v3M1 12h3M20 12h3\"/>", "sources": "<path d=\"M4 6h11M4 12h11M4 18h11\"/><circle cx=\"19\" cy=\"6\" r=\"1.6\"/><circle cx=\"19\" cy=\"12\" r=\"1.6\"/><circle cx=\"19\" cy=\"18\" r=\"1.6\"/>", "health": "<path d=\"M2.7 12h4.1l2.1-4.3 3.2 9 2.3-4.6h6.9\"/><path d=\"M4.5 5.5c3-2.5 5-.6 7.5 1.3 2.6-2 4.9-3.9 7.5-1.4\"/>", "doctor": "<path d=\"M6 3v5.2a6 6 0 0 0 12 0V3M4 3h4M16 3h4M12 14.3v2.1a4 4 0 0 0 8 0v-.9\"/><circle cx=\"20\" cy=\"13\" r=\"2\"/>", "profiles": "<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3.5 19v-1.5a5.5 5.5 0 0 1 11 0V19zM17 6.1a3 3 0 0 1 0 5.8M17.5 14.2c2.2.8 3.5 2.3 3.5 4.7\"/>", "export": "<path d=\"M12 3v12m-4-4 4 4 4-4M4.5 17v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2\"/>", "settings": "<path d=\"M4 6h16M4 12h16M4 18h16\"/><circle cx=\"9\" cy=\"6\" r=\"2\" fill=\"var(--icon-dot-fill)\"/><circle cx=\"16\" cy=\"12\" r=\"2\" fill=\"var(--icon-dot-fill)\"/><circle cx=\"10\" cy=\"18\" r=\"2\" fill=\"var(--icon-dot-fill)\"/>", "file": "<path d=\"M4 7V5.5A2.5 2.5 0 0 1 6.5 3H10l2.5 3H19a2 2 0 0 1 2 2v10.5A2.5 2.5 0 0 1 18.5 21h-12A2.5 2.5 0 0 1 4 18.5z\"/><path d=\"M4 11h17\"/>", "url": "<path d=\"M9 15 15 9M9 8h-2a4 4 0 0 0 0 8h2M15 16h2a4 4 0 0 0 0-8h-2\"/>", "refresh": "<path d=\"M20 7.5A8.5 8.5 0 0 0 5 6L3 8M3 4v4h4M4 16.5A8.5 8.5 0 0 0 19 18l2-2m0 4v-4h-4\"/>", "upgrade": "<path d=\"M12 17V4m-5 5 5-5 5 5M5 18v2h14v-2\"/>", "cast": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2.5\"/><path d=\"M4 14a6 6 0 0 1 6 6M4 10a10 10 0 0 1 10 10M4 19.5h.5\"/>"};
 const map={tv:'tv',fav:'fav',epg:'epg',multiview:'multiview',shots:'shots',folders:'folders',discovery:'discovery',sources:'sources',health:'health',doctor:'doctor',profiles:'profiles',settings:'settings'};
 const colors={tv:'130,181,250',fav:'250,192,81',epg:'130,193,245',multiview:'182,150,255',shots:'137,212,203',folders:'251,193,113',discovery:'96,205,177',sources:'148,175,251',health:'105,220,172',doctor:'206,152,255',profiles:'155,191,225',export:'140,201,234',settings:'179,187,209'};
 const svg=(name)=>`<svg class="apple-ui-symbol" viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true" focusable="false">${P[name]||P.settings}</svg>`;
 document.querySelectorAll('.sidebar .nav').forEach(el=>{
  const name=el.id==='exportNav'?'export':map[el.dataset.page];if(!name)return;
  const old=el.querySelector('span');if(!old)return;
  const label=[...el.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent.trim()).filter(Boolean).join(' ').replace(/\s+/g,' ');
  if(label){el.dataset.navTooltip=label;el.setAttribute('aria-label',label);if(!el.title)el.title=label;}
  old.innerHTML=svg(name);old.classList.add('macos-nav-symbol');
  el.style.setProperty('--nav-rgb',colors[name]||'165,178,203');
 });
 const quick=[['fileBtn','file'],['urlBtn','url'],['refreshAllBtn','refresh'],['updateCheckBtn','refresh'],['updateDownloadBtn','upgrade'],['updateInstallBtn','upgrade']];
 quick.forEach(([id,name])=>{const el=document.getElementById(id);if(!el)return;
  // Existing localized label remains unchanged, only the old decorative glyph is replaced.
  const txt=el.textContent.trim().replace(/^[＋↗↻⇧↥]\s*/u,'');
  el.textContent=txt;el.insertAdjacentHTML('afterbegin',`<span class="macos-button-icon" aria-hidden="true">${svg(name)}</span>`);
  el.classList.add('macos-icon-button');
 });
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* webview-bridge.js b5f699d23f1a5003983bca36b1148348c72df56e */
try { (function(){
'use strict';
/* Tauri 2 to Node backend RPC adapter. All filesystem picker calls are native dialogs.
   The Node backend is bound to 127.0.0.1 and protected by a session secret. */
(()=>{
 if(typeof window.__TAURI__?.core?.invoke!=='function')return;
 const invoke=(command,args={})=>window.__TAURI__.core.invoke(command,args);
 let infoPromise=null;
 const endpoint=()=>infoPromise ||= invoke('backend_info').catch(e=>{infoPromise=null;throw e;});
 async function rpc(method,...args){
  const b=await endpoint(),controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),180000);
  try{
   const response=await fetch(`http://127.0.0.1:${b.port}/rpc?key=${encodeURIComponent(b.secret)}`,{
    method:'POST',headers:{'Content-Type':'application/json','X-IPTV-Key':b.secret},
    body:JSON.stringify({method,args}),signal:controller.signal
   });
   if(!response.ok)throw Error('Không liên lạc được backend HTTP '+response.status);
   const result=await response.json();if(!result.ok)throw Error(result.error||'Backend không phản hồi');return result.data;
  }finally{clearTimeout(timeout);}
 }
 function onUpdateStatus(cb){let last='';const timer=setInterval(async()=>{try{
   const item=await rpc('update:status'),current=JSON.stringify(item);
   if(last!==current){last=current;cb(item);}
  }catch{}},1200);return ()=>clearInterval(timer);}
 const api={
  capabilities:()=>rpc('app:capabilities'),
  castDiscover:()=>rpc('cast:discover'),airplayDiscover:()=>rpc('airplay:discover'),
  castPlay:(deviceId,url,title)=>rpc('cast:play',deviceId,url,title),
  castStop:()=>rpc('cast:stop'),castStatus:()=>rpc('cast:status'),
  castLan:url=>rpc('cast:lan',url),openAirplay:url=>rpc('airplay:open',url),
  startTimeshift:(url,minutes=10)=>rpc('timeshift:start',url,minutes),
  startPlaybackFallback:url=>rpc('playback:fallback:start',url),
  stopPlaybackFallback:id=>rpc('playback:fallback:stop',id),
  playbackFallbackStatus:()=>rpc('playback:fallback:status'),stopTimeshift:()=>rpc('timeshift:stop'),
  timeshiftStatus:()=>rpc('timeshift:status'),
  notifyReminder:(title,body)=>invoke('native_notify',{title,body}),
  fetchEPG:url=>rpc('epg:fetch',url),
  importEPGFile:async()=>{const file=await invoke('pick_epg_file');return file?rpc('epg:importFile',file):null;},
  dvrList:()=>rpc('dvr:list'),dvrCreate:details=>rpc('dvr:create',details),
  dvrStop:id=>rpc('dvr:stop',id),
  dvrChooseDirectory:async()=>{const directory=await invoke('pick_dvr_directory');return directory?rpc('dvr:chooseDirectory',directory):null;},
  dvrOpenDirectory:()=>rpc('dvr:openDirectory'),dvrReveal:id=>rpc('dvr:reveal',id),
  checkUpdate:()=>rpc('update:check'),updateStatus:()=>rpc('update:status'),
  downloadUpdate:()=>rpc('update:download'),installUpdate:()=>rpc('update:install'),
  openDownloadedUpdate:()=>rpc('update:openDownloaded'),onUpdateStatus,
  openRelease:()=>invoke('open_external',{url:'https://github.com/trisanghy/open-iptv-pro/releases/latest'}),
  openReleases:()=>invoke('open_external',{url:'https://github.com/trisanghy/open-iptv-pro/releases'}),
  backupExport:async(storage,includeSnapshots)=>{
    const filename=`Open-IPTV-Pro-${new Date().toISOString().slice(0,10)}.iptvbackup`;
    const file=await invoke('pick_backup_save',{name:filename});
    return file?rpc('backup:export',storage,includeSnapshots,file):{canceled:true};
  },
  backupInspect:async()=>{const file=await invoke('pick_backup_open');return file?rpc('backup:inspect',file):{canceled:true};},
  backupRestore:token=>rpc('backup:restore',token),backupFinish:(token,success)=>rpc('backup:finish',token,success),
  confirmBackupRestore:summary=>invoke('native_confirm_restore',{summary}),
  openM3U:()=>invoke('open_m3u'),loadURL:url=>rpc('source:readUrl',url),
  proxy:url=>rpc('media:proxy',url),mediaKind:url=>rpc('media:kind',url),
  check:url=>rpc('link:check',url),snapshot:(url,label)=>rpc('snapshot:make',url,label),
  batchStart:(kind,items,concurrency)=>rpc('batch:start',{kind,items,concurrency}),
  batchStatus:(id,offset)=>rpc('batch:status',id,offset),batchCancel:id=>rpc('batch:cancel',id),
  export:(name,content)=>invoke('export_m3u',{name,content}),
  smartCountries:()=>rpc('smart:countries'),smartCountry:code=>rpc('smart:country',code),
  smartCatalogOptions:kind=>rpc('smart:catalog-options',kind),
  smartLoad:spec=>rpc('smart:load',spec),smartCheck:url=>rpc('smart:check',url),
  listRepoPlaylists:url=>rpc('source:listRepo',url),
  vlcWebsite:()=>invoke('open_external',{url:'https://www.videolan.org/vlc/'})
 };
 window.streamleaf=Object.freeze(api);
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* core-browser.js 7a5627e53a3cfefb34fef17e2563fba42b22bc89 */
try { (function(){
'use strict';
(function(){
 function attrs(s){let o={};for(const m of s.matchAll(/([\w-]+)="([^"]*)"/g))o[m[1]]=m[2];return o;}
 function splitExtinf(s){let quoted=false;
  for(let i=0;i<s.length;i++){if(s[i]==='"')quoted=!quoted;else if(s[i]===','&&!quoted)return {meta:s.slice(0,i),name:s.slice(i+1).trim()};}
  return {meta:s,name:''};
 }
 function parseM3U(content,sourceId='file'){
  const lines=String(content||'').replace(/^\uFEFF/,'').split(/\r?\n/);if(!lines.some(s=>/^#EXTM3U\b|^#EXTINF:/i.test(s.trim())))throw Error('File không phải danh sách M3U hợp lệ');
  const out=[];let meta=null;for(const s0 of lines){const s=s0.trim();if(/^#EXTINF:/i.test(s)){const parts=splitExtinf(s);const a=attrs(parts.meta);meta={name:parts.name||'Kênh chưa có tên',group:a['group-title']||'Khác',logo:a['tvg-logo']||'',tvgId:a['tvg-id']||'',catchup:a['catchup']||'',catchupSource:a['catchup-source']||'',catchupDays:a['catchup-days']||'',status:'unchecked',checkedAt:''};}else if(meta&&s&&!s.startsWith('#')){try{const u=new URL(s);if(!['http:','https:','rtsp:','rtmp:','udp:'].includes(u.protocol)){meta=null;continue;}}catch{meta=null;continue}out.push({...meta,url:s,sourceId,id:sourceId+'|'+out.length});meta=null;}}
  return out;
 }
 function stamp(){return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()).replace(',','');}
 function exportM3U(channels,onlyAlive=false,options={}){const out=['#EXTM3U'];for(const c of channels){if(onlyAlive&&c.status!=='alive')continue;let group=!options.respectGroups&&c.status==='dead'?'99 - KÊNH LỖI':(c.group||'Khác').replace(/\s*\|\s*(?:Kiểm tra|Kiem tra):?.*$/i,'').trim();if(group==='03 - LIVE EVENTS 🔴' && c.checkedAt){const d=new Date(c.checkedAt);if(!Number.isNaN(d.getTime()))group+=' | Kiểm tra: '+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d).replace(',','');}const safe=s=>String(s||'').replace(/["\r\n]/g,' ');out.push(`#EXTINF:-1 tvg-id="${safe(c.tvgId)}" tvg-logo="${safe(c.logo)}" catchup="${safe(c.catchup)}" catchup-source="${safe(c.catchupSource)}" catchup-days="${safe(c.catchupDays)}" group-title="${safe(group)}",${safe(c.name)}`);out.push(c.url);}return out.join('\n')+'\n';}
 window.StreamLeafCore={parseM3U,exportM3U,cleanGroup:g=>String(g||'Khác').replace(/\s*\|\s*(?:Kiểm tra|Kiem tra):?.*$/i,'').trim()||'Khác'};
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* collector-core.js 96e72ab7b183623618b54b42b12d2130195b4ab1 */
try { (function(){
'use strict';
// Safe M3U merge core. No remote network access or GitHub credentials required.
(function(root){
 const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().replace(/\b(?:full hd|fhd|hd|sd|uhd|4k|1080p|720p)\b/g,'').replace(/[^a-z0-9]+/g,'').trim();
 const urlOK=s=>{try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}};
 const pick=(a,b)=>!a&&b?b:a;
 function idFor(key){let h=2166136261;for(let i=0;i<key.length;i++){h=Math.imul(h^key.charCodeAt(i),16777619);}return 'merged|'+(h>>>0).toString(36);}
 function keyFor(c){const name=clean(c.name),id=clean(c.tvgId);if(id.length>=3)return 'id:'+id;
  // Generic channel names are not safe to merge across separate groups.
  const group=clean(c.group);return 'name:'+(name.length<=4?group+'|':'')+name;}
 function rank(ch){return (ch.status==='alive'?100:ch.status==='unchecked'?50:ch.status==='uncertain'?20:0)+(ch.tvgId?10:0)+(ch.logo?5:0);}
 function merge(channels=[]){const out=[],lookup=new Map(),stats={input:channels.length,duplicates:0,alternates:0,invalid:0};
  for(const source of channels){if(!urlOK(source.url)){stats.invalid++;continue;}
   const key=keyFor(source);if(!key.replace(/^(name:|id:)/,'').trim())continue;
   let ch=lookup.get(key);
   if(!ch){ch={...source,id:idFor(key),sourceId:'collector_merged',url:source.url,alternates:[],origins:[source.sourceId||'unknown'],status:source.status||'unchecked'};lookup.set(key,ch);out.push(ch);continue;}
   stats.duplicates++;
   if(!ch.origins.includes(source.sourceId))ch.origins.push(source.sourceId||'unknown');
   const possibilities=new Set([ch.url,...ch.alternates,source.url,...(source.alternates||[])]);
   const winner=rank(source)>rank(ch)?source:ch;
   if(winner===source){ch.url=source.url;ch.status=source.status||'unchecked';ch.checkedAt=source.checkedAt||'';}
   ch.tvgId=pick(ch.tvgId,source.tvgId);ch.logo=pick(ch.logo,source.logo);ch.name=ch.name||source.name;
   ch.alternates=[...possibilities].filter(u=>u!==ch.url && urlOK(u)).slice(0,15);
  }
  stats.unique=out.length;stats.alternates=out.reduce((n,c)=>n+c.alternates.length,0);
  return {channels:out,stats};
 }
 function repaired(ch,results){const checked=results.filter(r=>['alive','dead','uncertain'].includes(r.status));const live=checked.filter(r=>r.status==='alive').sort((a,b)=>(a.latencyMs??1e9)-(b.latencyMs??1e9));
  if(live.length){const winner=live[0],rest=[ch.url,...(Array.isArray(ch.alternates)?ch.alternates:[])].filter(x=>x!==winner.url);return {...ch,url:winner.url,alternates:[...new Set(rest)].slice(0,15),status:'alive',reason:'Đã xác minh luồng; chọn link đang hoạt động',checkedAt:new Date().toISOString()};}
  return {...ch,status:checked.every(r=>r.status==='dead')&&checked.length===1+(ch.alternates||[]).length?'dead':'uncertain',reason:'Không xác minh được link dự phòng; chưa thay đổi URL',checkedAt:new Date().toISOString()};
 }
 function repoURL(raw){const u=new URL(raw);if(u.protocol!=='https:'||u.hostname!=='github.com'||u.username||u.password)throw Error('Chỉ nhận URL repository công khai dạng https://github.com/owner/repo');
  const parts=u.pathname.split('/').filter(Boolean);if(parts.length<2||!parts.slice(0,2).every(x=>/^[\w.-]{1,100}$/.test(x)))throw Error('Đường dẫn GitHub chưa đúng');return {owner:parts[0],repo:parts[1].replace(/\.git$/,'')};}
 const api={clean,urlOK,merge,repaired,repoURL,keyFor,idFor};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.OpenIPTVCollector=api;
})(typeof window!=='undefined'?window:globalThis);

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* advanced-core.js c03f29c47adb855ac8a0ed67da8f335ddf4c412a */
try { (function(){
'use strict';
// Browser + node test compatible utilities. Do not use remote data or execute playlist metadata.
(function(root){
 const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(hd|fhd|uhd|4k|1080p|720p)\b/g,'').replace(/[^a-z0-9]/g,'');
 const validURL=s=>{try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}};
 // Multiple #EXTINF entries for a channel may use labels such as
 // "VTV1 (Nguồn 1)" and "VTV1 (Nguồn 3)". First match tvg-id, then
 // normalized names with only source-number suffixes removed.
 const canonicalName=name=>clean(String(name||'')
  .replace(/\s*[([{]\s*(?:nguồn|nguon|source|server|link)\s*(?:số|so|#|:|-)?\s*[\w.-]+\s*[)\]}]\s*$/iu,'')
  .replace(/\s*[-–—|]\s*(?:nguồn|nguon|source|server|link)\s*(?:số|so|#|:|-)?\s*[\w.-]+\s*$/iu,''));
 const channelKey=ch=>String(ch?.tvgId||'').trim().toLowerCase();
 function sameChannel(a,b){
  if(!a||!b)return false;
  const aid=channelKey(a),bid=channelKey(b);
  // Never mix two different EPG IDs even if their visible names coincide.
  if(aid&&bid)return aid===bid;
  const name=canonicalName(a.name);
  return !!name&&name===canonicalName(b.name);
 }
 function alternatives(channel,channels=[],manual={}){
  if(!channel)return [];
  const embedded=Array.isArray(channel.alternates)?channel.alternates:[];
  const saved=Array.isArray(manual?.[channel.id])?manual[channel.id]:[];
  const discovered=channels.filter(c=>c.id!==channel.id&&sameChannel(channel,c)).map(c=>c.url);
  // Original sources are hidden after merging; their distinct URLs survive
  // in channel.alternates and must remain available for manual/auto failover.
  return [...new Set([channel.url,...embedded,...saved,...discovered].filter(validURL))].slice(0,16);
 }
 function catchup(channel,program){
  if(!channel||!program||!channel.catchupSource||!validURL(channel.catchupSource))return null;
  if(!Number.isFinite(program.start)||!Number.isFinite(program.end)||program.end<=program.start)return null;
  const start=Math.floor(program.start/1000),end=Math.floor(program.end/1000),duration=end-start;
  let url=channel.catchupSource;
  const values={start,end,duration,utc:start,lutc:start,timestamp:start};
  // Replace only documented numeric placeholders, never evaluate arbitrary templates.
  url=url.replace(/\{(start|end|duration|utc|lutc|timestamp)\}/gi,(all,key)=>String(values[key.toLowerCase()]));
  return !/[{}]/.test(url)&&validURL(url)?url:null;
 }
 function diagnostics(channels=[],epgMatches=0){
  const urls=new Map(),names=new Map(),issueList=[];
  for(const c of channels){
   const key=clean(c.name);if(!urls.has(c.url))urls.set(c.url,[]);urls.get(c.url).push(c);
   if(!names.has(key))names.set(key,[]);names.get(key).push(c);
   if(!c.tvgId)issueList.push({name:c.name,type:'Thiếu tvg-id',fix:'Thêm mã EPG chính xác vào M3U'});
   if(!c.logo)issueList.push({name:c.name,type:'Thiếu logo',fix:'Thêm tvg-logo nếu có'});
   if(c.status==='dead')issueList.push({name:c.name,type:'Link Die',fix:'Chọn link dự phòng hoặc kiểm tra lại'});
  }
  const duplicateUrls=[...urls.entries()].filter(([,a])=>a.length>1);
  const duplicateNames=[...names.entries()].filter(([,a])=>a.length>1);
  return {total:channels.length,alive:channels.filter(c=>c.status==='alive').length,dead:channels.filter(c=>c.status==='dead').length,uncertain:channels.filter(c=>c.status==='uncertain').length,missingEpgId:channels.filter(c=>!c.tvgId).length,duplicateUrls:duplicateUrls.length,duplicateNames:duplicateNames.length,epgMatches,issues:issueList.slice(0,500)};
 }
 function healthLine(history=[]){const valid=history.filter(e=>['alive','dead','uncertain'].includes(e.status));const n=valid.length;return {checks:n,uptime:n?Math.round(valid.filter(x=>x.status==='alive').length/n*100):null,latest:valid.at(-1)||null};}
 function seekRange(video,seconds=600){if(!video?.seekable?.length)return null;const end=video.seekable.end(video.seekable.length-1),start=video.seekable.start(0);return {start:Math.max(start,end-seconds),end,available:Math.max(0,Math.min(seconds,end-start))};}
 function epgSearch(guide,query){const needle=clean(query);if(!needle)return [];return (guide?.programmes||[]).filter(p=>clean(p.title+' '+(p.description||'')).includes(needle)).slice(0,200);}
 const api={clean,canonicalName,sameChannel,validURL,alternatives,catchup,diagnostics,healthLine,seekRange,epgSearch};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 root.OpenIPTVAdvancedCore=api;
})(typeof window!=='undefined'?window:globalThis);

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* doctor-v2-core.js 0c0336e82755805107c141c7de7804fcabfcd911 */
try { (function(){
'use strict';
/* Offline, deterministic image signatures and reversible Doctor proposals.
 * No images leave the machine. A single matching TV frame is NEVER proof that
 * two services are identical; results are suggestions for human review.
 */
(function(root){
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().replace(/\b(?:hd|fhd|sd|uhd|4k|1080p|720p)\b/g,'').replace(/[^a-z0-9]/g,'');
 function features(rgba,w,h){
  if(!rgba||w<9||h<8||rgba.length<w*h*4)throw Error('Dữ liệu ảnh không hợp lệ');
  const gray=new Array(w*h),red=[],green=[],blue=[];let sum=0,sumSq=0,min=255,max=0;
  for(let i=0;i<w*h;i++){
   const r=rgba[4*i],g=rgba[4*i+1],b=rgba[4*i+2];const y=(77*r+150*g+29*b)>>8;
   gray[i]=y;sum+=y;sumSq+=y*y;min=Math.min(min,y);max=Math.max(max,y);
   red.push(r);green.push(g);blue.push(b);
  }
  const n=w*h,mean=sum/n,variance=Math.max(0,sumSq/n-mean*mean);
  let bits='';for(let y=0;y<8;y++)for(let x=0;x<8;x++){
   const yy=Math.min(h-1,Math.floor((y+.5)*h/8));
   const xx=Math.min(w-1,Math.floor((x+.5)*w/9));
   const nx=Math.min(w-1,Math.floor((x+1.5)*w/9));
   bits+=gray[yy*w+xx]>gray[yy*w+nx]?'1':'0';
  }
  const sample=arr=>Math.round(arr.reduce((s,x)=>s+x,0)/n);
  return {hash:bits,mean:Math.round(mean),variance:Math.round(variance),range:max-min,rgb:[sample(red),sample(green),sample(blue)],useful:variance>=85 && (max-min)>=38};
 }
 function distance(a,b){if(!a||!b||a.length!==b.length)return 999;let n=0;for(let i=0;i<a.length;i++)n+=a[i]!==b[i]?1:0;return n;}
 function colorDistance(a,b){if(!a?.rgb||!b?.rgb)return 999;return Math.sqrt(a.rgb.reduce((s,v,i)=>s+(v-b.rgb[i])**2,0));}
 function candidate(a,b){
  if(!a?.feature?.useful||!b?.feature?.useful||a.channel.url===b.channel.url)return null;
  const visual=distance(a.feature.hash,b.feature.hash),colors=colorDistance(a.feature,b.feature);
  if(visual>7||colors>48)return null;
  const c=a.channel,d=b.channel,sameId=norm(c.tvgId)&&norm(c.tvgId)===norm(d.tvgId),sameName=norm(c.name)&&norm(c.name)===norm(d.name);
  const sameLogo=!!(c.logo&&d.logo&&c.logo===d.logo);
  const score=Math.min(97,Math.round(49 + Math.max(0,7-visual)*3 + Math.max(0,48-colors)/10 +(sameId?20:0)+(sameName?15:0)+(sameLogo?9:0)));
  return {a:c.id,b:d.id,aName:c.name,bName:d.name,score,visualDistance:visual,colorDistance:Math.round(colors),metadataMatch:!!(sameId||sameName||sameLogo),reason:(sameId?'Trùng tvg-id; ':sameName?'Trùng tên; ':sameLogo?'Trùng logo; ':'Chỉ giống hình; ')+'một ảnh giống nhau chưa đủ để kết luận kênh trùng',reviewOnly:true};
 }
 function visualMatches(items=[],max=150){
  const results=[];for(let i=0;i<items.length;i++){if(!items[i]?.feature?.useful)continue;
   for(let j=i+1;j<items.length;j++){const found=candidate(items[i],items[j]);if(found)results.push(found);}}
  return results.sort((a,b)=>b.score-a.score||a.aName.localeCompare(b.aName)).slice(0,max);
 }
 function recommendations(channels=[],health={},visual=[]){
  const issues=[];for(const c of channels){
   const events=health[c.url]||[],recent=events.slice(-12);
   const live=recent.some(x=>x.type==='playback'&&Date.now()-Date.parse(x.date)<86400000);
   const freezes=recent.filter(x=>x.type==='freeze'&&Date.now()-Date.parse(x.date)<86400000);
   if(c.status==='dead'&&live)issues.push({type:'false-dead',channelId:c.id,name:c.name,score:97,action:'Kiểm tra lại thay vì xóa',reason:'Đã phát được gần đây mặc dù trạng thái là Die'});
   if(freezes.length)issues.push({type:'freeze',channelId:c.id,name:c.name,score:Math.min(95,55+freezes.length*8),action:'Đề xuất kiểm tra link dự phòng',reason:`${freezes.length} lần nghi đứng hình trong nhật ký; chưa kết luận link Die`});
   if(!c.tvgId)issues.push({type:'missing-id',channelId:c.id,name:c.name,score:45,action:'Bổ sung tvg-id',reason:'Thiếu mã liên kết EPG'});
   if(!c.logo)issues.push({type:'missing-logo',channelId:c.id,name:c.name,score:35,action:'Bổ sung logo',reason:'Thiếu hình đại diện kênh'});
  }
  for(const c of visual){issues.push({type:'visual',channelId:c.a,otherId:c.b,name:c.aName+' ↔ '+c.bName,score:c.score,action:'Xem lại cặp kênh; không gộp tự động',reason:c.reason});}
  return issues.sort((a,b)=>b.score-a.score);
 }
 function createFreezeDetector({durationMs=12000,blackMs=9000,minSamples=4}={}){
  let samples=[],lastState='idle';
  function reset(){samples=[];lastState='idle';}
  function feed(s){if(s.paused||s.ready===false||!s.frame){reset();return {state:'idle'};}
   const t=Number(s.now),time=Number(s.mediaTime),decoded=Number.isFinite(s.decodedFrames)?s.decodedFrames:null;
   if(!Number.isFinite(t)||!Number.isFinite(time)){reset();return {state:'unknown'};}
   if(samples.length&&t<=samples.at(-1).now)return {state:lastState};
   samples.push({now:t,mediaTime:time,decodedFrames:decoded,frame:s.frame});
   samples=samples.filter(x=>x.now>=t-Math.max(durationMs,blackMs)*1.8).slice(-12);
   if(samples.length<minSamples)return {state:'observing',samples:samples.length};
   const start=samples[0],elapsed=t-start.now;
   const recent=samples.filter(x=>x.now>=t-durationMs);
   const first=recent[0]||start;
   const unchanged=recent.every(x=>distance(x.frame.hash,first.frame.hash)<=1 && colorDistance(x.frame,first.frame)<=12);
   const black=samples.every(x=>x.frame.mean<14&&x.frame.variance<65);
   const timeStalled=time-first.mediaTime<1.2;
   const decodedStalled=decoded!==null&&first.decodedFrames!==null&&decoded-first.decodedFrames<2;
   let state='observing',reason='';
   if(black&&elapsed>=blackMs){state='black-warning';reason='Màn hình tối liên tục; có thể là cảnh tối hoặc nguồn mất hình';}
   else if(elapsed>=durationMs&&unchanged&&timeStalled&&decodedStalled){state='freeze-confirmed';reason='Khung hình, thời gian phát và số frame giải mã đều không tiến triển';}
   else if(elapsed>=durationMs&&unchanged){state='freeze-suspected';reason='Khung hình ít thay đổi; có thể là cảnh tĩnh, chưa xác nhận lỗi';}
   else if(elapsed>=durationMs)state='healthy';
   lastState=state;return {state,reason,samples:samples.length,elapsedMs:elapsed};
  }
  return {feed,reset};
 }
 const api={norm,features,distance,colorDistance,candidate,visualMatches,recommendations,createFreezeDetector};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 root.OpenIPTVDoctorV2=api;
})(typeof window!=='undefined'?window:globalThis);

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* doctor-v3-core.js 63c269274e06188ff579e9b04cb052544f66501e */
try { (function(){
'use strict';
(function(root){
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().replace(/\b(?:hd|fhd|uhd|4k|1080p|720p)\b/g,'').replace(/[^a-z0-9]+/g,'');
 const recent=(date,at=Date.now(),ms=24*3600000)=>{const n=Date.parse(date||'');return Number.isFinite(n)&&n<=at&&at-n<=ms;};
 const validURL=s=>{try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}};
 function grade(channel,history=[],now=Date.now()){
  const valid=(Array.isArray(history)?history:[]).filter(e=>e&&recent(e.date,now,7*86400000));
  const samples=valid.filter(e=>['probe','playback','live','error','freeze'].includes(e.type));
  const proofs=samples.filter(e=>e.status==='alive'&&['probe','playback','live'].includes(e.type));
  const lastPositive=proofs.findLast(e=>recent(e.date,now));
  const failures=samples.filter(e=>e.status==='dead'||e.type==='error'||e.level==='freeze-confirmed');
  const starts=samples.filter(e=>Number.isFinite(e.startupMs)&&e.startupMs>=0).map(e=>e.startupMs);
  const latencies=samples.filter(e=>Number.isFinite(e.latencyMs)&&e.latencyMs>=0).map(e=>e.latencyMs);
  const latency=latencies.length?Math.round(latencies.reduce((a,b)=>a+b,0)/latencies.length):null;
  const startup=starts.length?Math.round(starts.reduce((a,b)=>a+b,0)/starts.length):null;
  const stalls=samples.reduce((n,e)=>n+(Number.isInteger(e.stalls)&&e.stalls>0?Math.min(e.stalls,50):0),0);
  const confirmedRecent=Boolean(lastPositive)||(channel.status==='alive'&&recent(channel.checkedAt,now));
  // Ranking is an evidence-weighted heuristic, NOT a measured uptime percentage.
  let score=35+(confirmedRecent?35:0)+Math.min(15,proofs.length*3)-Math.min(35,failures.length*8)-Math.min(12,stalls*2);
  if(latency!==null)score-=latency>8000?14:latency>3500?8:latency>1500?3:-5;
  if(startup!==null)score-=startup>15000?12:startup>7000?7:startup>3000?3:-5;
  score=Math.max(0,Math.min(100,Math.round(score)));
  return {score,confidence:samples.length>=5?'moderate':samples.length>=2?'low':'insufficient',sampleCount:samples.length,proofCount:proofs.length,failureCount:failures.length,latencyMs:latency,startupMs:startup,stalls,recentAlive:confirmedRecent,label:confirmedRecent?'Đã xác minh gần đây':channel.status==='dead'?'Cần kiểm tra lại':'Chưa xác minh'};
 }
 function sameChannel(a,b){
  if(!a||!b||a.id===b.id||a.url===b.url)return false;
  const aid=normalize(a.tvgId),bid=normalize(b.tvgId),an=normalize(a.name),bn=normalize(b.name);
  if(aid.length>=3&&bid.length>=3)return aid===bid;
  const aGroup=normalize(a.group),bGroup=normalize(b.group);
  const aLogo=String(a.logo||''),bLogo=String(b.logo||'');
  return an.length>=8&&an===bn&&((aGroup.length>=4&&aGroup===bGroup)||(aLogo&&aLogo===bLogo));
 }
 function suggestions(channels=[],health={},now=Date.now()){
  const report=channels.map(c=>({channel:c,metric:grade(c,health[c.url],now)}));
  const found=[];
  const byId=new Map(),byName=new Map();
  const index=(map,key,value)=>{if(!key)return;const list=map.get(key)||[];list.push(value);map.set(key,list);};
  for(const entry of report){
   const c=entry.channel;
   const id=normalize(c.tvgId),name=normalize(c.name);
   if(id.length>=3)index(byId,id,entry);
   if(name.length>=8)index(byName,name,entry);
  }
  for(const left of report){
   const c=left.channel;const id=normalize(c.tvgId),name=normalize(c.name);
   const pool=[...(id.length>=3?byId.get(id)||[]:[]),...(name.length>=8?byName.get(name)||[]:[])];
   const checked=new Set(),options=[];
   for(const right of pool){if(checked.has(right.channel.id))continue;checked.add(right.channel.id);
    if(sameChannel(c,right.channel)&&validURL(right.channel.url)&&right.metric.recentAlive)options.push(right);
   }
   options.sort((a,b)=>b.metric.score-a.metric.score);
   if(options.length&&(!left.metric.recentAlive||left.metric.score+12<options[0].metric.score)){
    found.push({kind:'backup',channelId:c.id,targetId:options[0].channel.id,url:options[0].channel.url,score:options[0].metric.score,reason:'Nguồn cùng tên/tvg-id đã được xác minh trong 24 giờ; chỉ đề xuất thêm link dự phòng, không thay URL chính'});
   }
   if(c.status==='dead'&&left.metric.recentAlive){found.push({kind:'recheck',channelId:c.id,score:92,reason:'Nhật ký phát gần đây mâu thuẫn với trạng thái Die; hãy kiểm tra lại'});}
   if(!c.tvgId){found.push({kind:'metadata',channelId:c.id,score:35,reason:'Thiếu tvg-id để ghép EPG'});}
  }
  return {ranked:report.sort((a,b)=>b.metric.score-a.metric.score),actions:found.sort((a,b)=>b.score-a.score)};
 }
 const api={normalize,recent,validURL,grade,sameChannel,suggestions};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 root.OpenIPTVDoctorV3=api;
})(typeof window!=='undefined'?window:globalThis);

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }
