'use strict';
(() => {
 const ctx=window.IPTVState, guideLib=window.IPTVGuide;
 const $=s=>document.querySelector(s);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const today=(t)=>new Date(t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
 const defaultSources=[
  {name:'Việt Nam • VNEPG · Gzip (mặc định)',url:'https://epg.io.vn/epg.xml.gz',enabled:true},
  {name:'Việt Nam • VNEPG · XML tiêu chuẩn',url:'https://epg.io.vn/epg.xml',enabled:false},
  {name:'Việt Nam • VNEPG · Gzip Việt hóa',url:'https://epg.io.vn/epgu.xml.gz',enabled:false},
  {name:'Việt Nam • EPGShare01 (dự phòng)',url:'https://epgshare01.online/epgshare01/epg_ripper_VN1.xml.gz',enabled:false},
  {name:'Singapore • IPTV-EPG.org',url:'https://iptv-epg.org/files/epg-sg.xml',enabled:false},
  {name:'Thái Lan • IPTV-EPG.org',url:'https://iptv-epg.org/files/epg-th.xml',enabled:false},
  {name:'Anh • IPTV-EPG.org',url:'https://iptv-epg.org/files/epg-gb.xml',enabled:false},
  {name:'Malaysia • EPGShare01',url:'https://epgshare01.online/epgshare01/epg_ripper_MY1.xml.gz',enabled:false},
  {name:'Singapore • EPGShare01',url:'https://epgshare01.online/epgshare01/epg_ripper_SG1.xml.gz',enabled:false},
  {name:'Nhật Bản • EPGShare01',url:'https://epgshare01.online/epgshare01/epg_ripper_JP1.xml.gz',enabled:false},
  {name:'Hàn Quốc • EPGShare01',url:'https://epgshare01.online/epgshare01/epg_ripper_KR1.xml.gz',enabled:false},
  {name:'Philippines • EPGShare01',url:'https://epgshare01.online/epgshare01/epg_ripper_PH2.xml.gz',enabled:false},
  {name:'Úc • IPTV-EPG.org',url:'https://iptv-epg.org/files/epg-au.xml',enabled:false},
  {name:'New Zealand • EPGShare01',url:'https://epgshare01.online/epgshare01/epg_ripper_NZ1.xml.gz',enabled:false},
  {name:'Mỹ (Thể thao) • EPGShare01',url:'https://epgshare01.online/epgshare01/epg_ripper_US_SPORTS1.xml.gz',enabled:false},
  {name:'Việt Nam • EPG.pw (dự phòng)',url:'https://epg.pw/xmltv/epg_VN.xml',enabled:false}
 ];
 let config;
 try{config=JSON.parse(localStorage.getItem('open-iptv-pro-settings-v1')||'{}')}catch{config={}};
 if(!Array.isArray(config.sources))config.sources=defaultSources.map(s=>({...s}));
 else{
  const known=new Set(config.sources.map(s=>s?.url).filter(Boolean));
  for(const preset of defaultSources)if(!known.has(preset.url))config.sources.push({...preset});
 }
 // Revert the exclusive EPG.pw policy: the feed is opt-in only.
 // Retain every user-added feed and do not undo the user's startup preference.
 const epgSourcePolicy='epg-pw-disabled-backup-20261119';
 if(config.epgSourcePolicy!==epgSourcePolicy){
  const wasExclusive=config.epgSourcePolicy==='epg-pw-vn-only-20261119';
  const isEPGPW=url=>/^https:\/\/epg\.pw\/xmltv\/epg_VN\.xml(?:\?.*)?$/i.test(String(url||''));
  const others=config.sources.filter(s=>s&&typeof s.url==='string'&&!isEPGPW(s.url));
  const main=others.find(s=>s.url==='https://epgshare01.online/epgshare01/epg_ripper_VN1.xml.gz');
  // Previous exclusive migration switched off the old primary; enable it again.
  if(main&&wasExclusive)main.enabled=true;
  config.sources=[...(main?[main]:[]),...others.filter(s=>s!==main),{...defaultSources[defaultSources.length-1]}];
  config.epgSourcePolicy=epgSourcePolicy;
 }
 // One-time default switch for new and existing Web installations.
 // Keep all user-added feeds, mappings, startup preferences and subsequent
 // manual checkbox changes. Old EPGShare01 stays available as opt-in backup.
 const vnepgSourcePolicy='vnepg-gzip-default-20261120';
 if(config.vnepgSourcePolicy!==vnepgSourcePolicy){
  const vnepgPresets=defaultSources.slice(0,3);
  const vnepgURLs=new Set(vnepgPresets.map(s=>s.url));
  const preserved=config.sources.filter(s=>s&&typeof s.url==='string'&&!vnepgURLs.has(s.url.split(/[?#]/,1)[0]));
  for(const source of preserved){
   if(source.url==='https://epgshare01.online/epgshare01/epg_ripper_VN1.xml.gz')source.enabled=false;
  }
  config.sources=[...vnepgPresets.map(s=>({...s})),...preserved];
  config.vnepgSourcePolicy=vnepgSourcePolicy;
 }
 const presetEPGURLs=new Set(defaultSources.map(s=>s.url));
 if(!/^#[0-9a-fA-F]{6}$/.test(config.accent||''))config.accent='#bc7cff';
 if(typeof config.accentCustom!=='boolean')config.accentCustom=config.accent.toLowerCase()!=='#bc7cff';
 if(!['light','dark','amoled','auto'].includes(config.appearanceMode))config.appearanceMode='auto';
 if(!['sidebar','compact'].includes(config.uiNavLayout))config.uiNavLayout='sidebar';
 if(typeof config.sidebarVisible!=='boolean')config.sidebarVisible=true;
 if(typeof config.channelPanelVisible!=='boolean')config.channelPanelVisible=true;
 if(typeof config.repo!=='string')config.repo='';
 if(!config.manualMappings||typeof config.manualMappings!=='object')config.manualMappings={};
 if(!Number.isFinite(Number(config.offsetMinutes)))config.offsetMinutes=0;
 // Do not re-enable auto EPG on a version upgrade if the user turned it off.
 if(typeof config.autoRefreshEPGOnStartup!=='boolean')config.autoRefreshEPGOnStartup=true;
 config.epgStartupDefaultVersion='4.23.13';
 const saveConfig=()=>{try{localStorage.setItem('open-iptv-pro-settings-v1',JSON.stringify(config))}catch{}};
 const appearanceModes=['light','dark','amoled','auto'];
 const accentPresets=['#bc7cff','#f17fa2','#51a7ff','#58d4a4','#62c66b','#f4a056','#f4d35e','#ff4545'];
 const systemColorScheme=window.matchMedia?.('(prefers-color-scheme: dark)');
 function resolvedAppearance(){return config.appearanceMode==='auto'?(systemColorScheme?.matches?'dark':'light'):config.appearanceMode;}
 // The toggle is mounted inside #appSidebar; a compact icon rail remains visible.
 function updateSidebarEdge(){const btn=$('#sidebarToggleBtn');if(btn)btn.style.removeProperty('left');}
 function updateSidebarVisibility(persist=true){
   document.documentElement.dataset.sidebarVisible=config.sidebarVisible?'true':'false';
   const btn=$('#sidebarToggleBtn');
   if(btn){btn.textContent='☰';btn.setAttribute('aria-expanded',String(config.sidebarVisible));btn.setAttribute('aria-pressed',String(config.sidebarVisible));btn.title=config.sidebarVisible?'Thu gọn sidebar':'Mở rộng sidebar';btn.setAttribute('aria-label',btn.title);}
   if(persist)saveConfig();
 }

 function isMobileChannelPanel(){
   // theme-boot.js sets this before app styles and restores desktop-site mode.
   return document.documentElement.dataset.iptvDevice==='mobile';
 }
 function updateChannelPanelVisibility(persist=true){
   const mobile=isMobileChannelPanel();
   // Mobile always displays the list, regardless of the desktop preference.
   // Do not overwrite that preference: a desktop-sized view can remain collapsed.
   const visible=mobile||config.channelPanelVisible;
   document.documentElement.dataset.channelPanelVisible=visible?'true':'false';
   const hideBtn=$('#channelPanelHideBtn'),showBtn=$('#channelPanelShowBtn');
   if(hideBtn){
     hideBtn.hidden=mobile;
     hideBtn.textContent='⟨';
     hideBtn.setAttribute('aria-expanded',String(visible));
     hideBtn.title='Thu gọn danh sách kênh';
     hideBtn.setAttribute('aria-label',hideBtn.title);
   }
   if(showBtn){
     showBtn.hidden=mobile;
     showBtn.textContent=visible?'':'›';
     showBtn.setAttribute('aria-expanded',String(visible));
     showBtn.title=visible?'Ẩn nút mở danh sách kênh':'Mở danh sách kênh';
     showBtn.setAttribute('aria-label',visible?'Danh sách kênh đang mở':'Mở danh sách kênh');
   }
   if(persist&&!mobile)saveConfig();
 }
 function updateAppearance(persist=true){
   const appearance=resolvedAppearance();
   document.documentElement.dataset.theme=appearance;
   document.documentElement.dataset.appearance=config.appearanceMode;
   document.querySelectorAll('input[name="appearanceMode"]').forEach(el=>{el.checked=el.value===config.appearanceMode;});
   document.documentElement.dataset.navLayout='sidebar';
   const msg=$('#appearanceState');if(msg)msg.textContent=config.appearanceMode==='auto'?`Tự động theo hệ thống · Hiện tại: ${appearance==='light'?'Sáng':appearance==='amoled'?'AMOLED':'Tối'}`:`Đã chọn giao diện ${appearance==='light'?'Sáng':appearance==='amoled'?'AMOLED':'Tối'}`;
   if(persist)saveConfig();
 }

 let guide={names:{},programmes:[],aliasesById:{},manualMappings:config.manualMappings,offsetMinutes:config.offsetMinutes},updatedAt='',loading=false,epgRequestedInSession=false,currentVersion='4.23.13';
 const legacyGuideKey='open-iptv-pro-epg-v1',largeGuideDB='open-iptv-pro-epg-cache-v2';
 let guideCacheGeneration=0,guideCacheQueue=Promise.resolve();
 // The existing localStorage cache remains a migration/fallback source.
 // Large XMLTV guides are primarily stored in IndexedDB on mobile browsers.
 try{const cached=JSON.parse(localStorage.getItem(legacyGuideKey)||'null');if(cached?.guide&&Array.isArray(cached.guide.programmes)){guide=cached.guide;guide.manualMappings=config.manualMappings;guide.offsetMinutes=config.offsetMinutes;updatedAt=cached.updatedAt||'';}}catch{}
 // Keep only one persisted EPG guide; gzip reduces Safari IndexedDB usage.
 async function encodeGuideSnapshot(snapshot){
  if(typeof CompressionStream!=='function'||typeof DecompressionStream!=='function'
   ||typeof Blob!=='function'||typeof Response!=='function')return snapshot;
  try{
   const bytes=new Uint8Array(await new Response(
    new Blob([JSON.stringify(snapshot)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
   if(!bytes.byteLength)throw Error('EPG nén rỗng');
   return {format:'gzip-json-v1',data:bytes,updatedAt:snapshot.updatedAt};
  }catch{return snapshot;}
 }
 async function decodeGuideSnapshot(saved){
  if(!saved||saved.format!=='gzip-json-v1')return saved;
  if(typeof DecompressionStream!=='function'||typeof Blob!=='function'||typeof Response!=='function')
   throw Error('Trình duyệt không hỗ trợ EPG nén');
  const value=JSON.parse(await new Response(new Blob([saved.data])
   .stream().pipeThrough(new DecompressionStream('gzip'))).text());
  if(!Array.isArray(value?.guide?.programmes))throw Error('EPG cache không hợp lệ');
  return value;
 }
 function openGuideDatabase(){
  return new Promise((resolve,reject)=>{
   if(typeof indexedDB==='undefined'){reject(Error('IndexedDB không khả dụng'));return;}
   let req;
   try{req=indexedDB.open(largeGuideDB,1);}catch(e){reject(e);return;}
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('guides'))req.result.createObjectStore('guides');};
   req.onsuccess=()=>resolve(req.result);
   req.onerror=()=>reject(req.error||Error('Không thể mở bộ nhớ EPG'));
   req.onblocked=()=>reject(Error('Bộ nhớ EPG đang được sử dụng ở tab khác'));
  });
 }
 async function saveGuideInDatabase(snapshot){
  if(!Array.isArray(snapshot?.guide?.programmes)||!snapshot.guide.programmes.length)
   throw Error('Không lưu EPG rỗng');
  const stored=await encodeGuideSnapshot(snapshot);
  const db=await openGuideDatabase();
  try{await new Promise((resolve,reject)=>{
   let tx;
   try{
    tx=db.transaction('guides','readwrite');
    const onlyEPG=tx.objectStore('guides');
    // Clear old XMLTV rows and write the valid new guide atomically.
    // IDB abort rolls the deletion back when quota or writing fails.
    onlyEPG.clear();
    onlyEPG.put(stored,'current');
   }catch(e){try{tx?.abort();}catch{}reject(e);return;}
   tx.oncomplete=()=>resolve();
   tx.onabort=()=>reject(tx.error||Error('Không thể thay thế EPG'));
   tx.onerror=()=>reject(tx.error||Error('Lỗi bộ nhớ EPG'));
  });}finally{db.close();}
 }
 async function loadGuideFromDatabase(){
  const db=await openGuideDatabase();let saved;
  try{saved=await new Promise((resolve,reject)=>{
   let tx,req;
   try{tx=db.transaction('guides','readonly');req=tx.objectStore('guides').get('current');}
   catch(e){reject(e);return;}
   req.onsuccess=()=>resolve(req.result||null);
   req.onerror=()=>reject(req.error||Error('Không thể đọc EPG'));
   tx.onabort=()=>reject(tx.error||Error('Không thể đọc EPG'));
  });}finally{db.close();}
  return decodeGuideSnapshot(saved);
 }
 async function restoreGuideCache(){
  const generation=guideCacheGeneration;
  try{
   const cached=await loadGuideFromDatabase();
   // Do not overwrite a newer download or a manual change made during reading.
   if(!cached?.guide||!Array.isArray(cached.guide.programmes)||generation!==guideCacheGeneration||epgRequestedInSession)return;
   if(updatedAt&&Date.parse(cached.updatedAt||'')<Date.parse(updatedAt))return;
   guide={...cached.guide,manualMappings:config.manualMappings,offsetMinutes:config.offsetMinutes};
   updatedAt=cached.updatedAt||'';
   renderGuidePages();ctx.renderList();
  }catch{} // Private browsing may block IndexedDB; retain local fallback.
 }
 function cacheGuide(){
  guideCacheGeneration++;
  const snapshot={guide:{names:guide.names,aliasesById:guide.aliasesById,programmes:guide.programmes},updatedAt};
  // Never overwrite the last good cache with an invalid/empty XMLTV file.
  if(!Array.isArray(snapshot.guide.programmes)||!snapshot.guide.programmes.length)return Promise.resolve(false);
  guideCacheQueue=guideCacheQueue.catch(()=>{}).then(async()=>{
   try{
    await saveGuideInDatabase(snapshot);
    // Remove the old smaller cache ONLY once a durable write completes.
    try{localStorage.removeItem(legacyGuideKey);}catch{}
    return true;
   }catch{
    try{localStorage.setItem(legacyGuideKey,JSON.stringify(snapshot));return true;}
    catch{ctx.toast('Bộ nhớ EPG đã đầy; lịch vẫn xem được trong phiên này. EPG cũ được giữ để khôi phục.','warn');return false;}
   }
  });
  return guideCacheQueue;
 }
 function rgbToHsv(r,g,b){r/=255;g/=255;b/=255;
  const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;let h=0;
  if(delta){if(max===r)h=(60*((g-b)/delta)+360)%360;
   else if(max===g)h=60*((b-r)/delta+2);else h=60*((r-g)/delta+4);}
  return {h,s:max?delta/max:0,v:max};
 }
 function hsvToHex(h,s,v){
  h=((h%360)+360)%360;s=Math.min(1,Math.max(0,s));v=Math.min(1,Math.max(0,v));
  const c=v*s,x=c*(1-Math.abs((h/60)%2-1)),m=v-c;
  let a;if(h<60)a=[c,x,0];else if(h<120)a=[x,c,0];else if(h<180)a=[0,c,x];
  else if(h<240)a=[0,x,c];else if(h<300)a=[x,0,c];else a=[c,0,x];
  return '#'+a.map(n=>Math.round((n+m)*255).toString(16).padStart(2,'0')).join('');
 }
 function colorHsv(color){return rgbToHsv(...[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)));}
 function drawWheel(color){
  const wheel=$('#colorWheel'),hole=$('#wheelHole'),indicator=$('#wheelIndicator'),shade=$('#wheelShadeIndicator');
  if(!wheel||!hole||!indicator||!shade)return;
  const {h,s,v}=colorHsv(color),radius=wheel.clientWidth*.39,angle=(h-90)*Math.PI/180;
  indicator.style.left=`calc(50% + ${Math.cos(angle)*radius}px)`;
  indicator.style.top=`calc(50% + ${Math.sin(angle)*radius}px)`;
  indicator.style.background=`hsl(${h} 100% 50%)`;
  hole.style.background=`linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${h} 100% 50%))`;
  shade.style.left=`${s*100}%`;shade.style.top=`${(1-v)*100}%`;
  wheel.setAttribute('aria-label',`Bánh xe màu. Màu ${color.toUpperCase()}. Mũi tên trái/phải đổi sắc độ, lên/xuống đổi độ sáng.`);
 }
 function applyColor(color,persist=true,origin='custom'){
  if(!/^#[0-9a-fA-F]{6}$/.test(color))return;
  color=color.toLowerCase();config.accent=color;
  config.accentCustom=origin!=='reset';
  document.documentElement.dataset.customAccent=config.accentCustom?'true':'false';
  document.documentElement.style.setProperty('--accent',color);
  window.OpenIPTVUIStyle?.syncAccent?.(color,config.accentCustom);
  const picker=$('#themePicker');if(picker)picker.value=color;
  drawWheel(color);
  const preview=$('#accentPreviewSample'),hex=$('#accentCurrentHex');
  if(preview)preview.style.setProperty('--accent-preview',color);
  if(hex)hex.textContent=color.toUpperCase();
  document.querySelectorAll('.color-presets button').forEach(button=>{
   const selected=button.dataset.color.toLowerCase()===color;
   button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
  });
  const state=$('#accentChoiceState');if(state)state.textContent='Màu đã chọn: '+color.toUpperCase();
  document.documentElement.style.setProperty('--icon-filter',`drop-shadow(0 10px 18px ${color}55)`);
  if(persist)saveConfig();
 }
 function wheelPick(e,zone,persist=false){
  const wheel=$('#colorWheel'),bounds=wheel.getBoundingClientRect();
  if(!bounds.width||!bounds.height)return;
  const dx=e.clientX-(bounds.left+bounds.width/2),dy=e.clientY-(bounds.top+bounds.height/2);
  const {h,s,v}=colorHsv(config.accent);
  if(zone==='hue'){
   const hue=(Math.atan2(dy,dx)*180/Math.PI+450)%360;
   applyColor(hsvToHex(hue,Math.max(s,.65),Math.max(v,.7)),persist,'wheel');
  }else{
   const b=$('#wheelHole').getBoundingClientRect();
   const clamp=x=>Math.min(1,Math.max(0,x));
   const saturation=clamp((e.clientX-b.left)/Math.max(1,b.width));
   const value=1-clamp((e.clientY-b.top)/Math.max(1,b.height));
   applyColor(hsvToHex(h,saturation,value),persist,'wheel');
  }
 }
 function renderSources(){const root=$('#epgSources');root.replaceChildren();config.sources.forEach((s,i)=>{
   const row=document.createElement('div');row.className='epg-source-row';row.innerHTML=`<label><input type="checkbox" ${s.enabled?'checked':''}/> <span>${esc(s.name)}<small title="${esc(s.url)}">${esc(s.url)}</small></span></label>${!presetEPGURLs.has(s.url)?'<button class="del-epg" title="Xóa nguồn">✕</button>':''}`;
   row.querySelector('input').onchange=e=>{s.enabled=e.target.checked;saveConfig();};
   row.querySelector('.del-epg')?.addEventListener('click',()=>{config.sources.splice(i,1);saveConfig();renderSources();});
   root.append(row);
 });}
 function renderLiveProgress(item,clock){
  const valid=Number.isFinite(item?.start)&&Number.isFinite(item?.end)&&item.end>item.start&&clock>=item.start&&clock<item.end;
  const elapsed=valid?clock-item.start:0,remaining=valid?item.end-clock:0;
  const percent=valid?Math.max(0,Math.min(100,elapsed/(item.end-item.start)*100)):0;
  const format=minutes=>minutes>=60?Math.floor(minutes/60)+' giờ '+minutes%60+' phút':minutes+' phút';
  const left=valid?'Đã phát '+format(Math.floor(elapsed/60000)):'';
  const right=valid?'Còn '+format(Math.ceil(remaining/60000)):'';
  for(const prefix of ['epgLive','fsEpgLive']){
   const root=$('#'+prefix+'Progress'),bar=$('#'+prefix+'Track');
   if(!root||!bar)continue;
   root.hidden=!valid;bar.value=percent;
   if(valid)bar.setAttribute('aria-valuetext',left+', '+right);else bar.removeAttribute('aria-valuetext');
   $('#'+prefix+'Elapsed').textContent=left;$('#'+prefix+'Remaining').textContent=right;
  }
 }
 function renderFullscreenProgramme(now,next,title,detail,time){
  const name=$('#fsEpgNowName'),schedule=$('#fsEpgNowTime'),following=$('#fsEpgNextName');
  if(!name||!schedule||!following)return;
  const label=now?[title(now),detail(now)].filter(Boolean).join(' · '):'Chưa có EPG';
  name.textContent=label;name.title=label;
  schedule.textContent=now?time(now.start)+' – '+time(now.end):'';
  following.textContent=next?'Tiếp: '+[title(next),detail(next)].filter(Boolean).join(' · '):'';
  following.title=following.textContent;
  following.hidden=!next;
 }
 function renderNow(){
  const target=$('#epgNowText');if(!target)return;
  const c=ctx.getCurrent(),time=ms=>Number.isFinite(ms)?today(ms):'—';
  const nowName=$('#epgNowName'),nowTime=$('#epgNowTime'),nextName=$('#epgNextName'),nextTime=$('#epgNextTime');
  const nowDetails=$('#epgNowDescription'),nextDetails=$('#epgNextDescription');
  // Show XMLTV episode/film details below the category. A decoded legacy EPG
  // may already combine the genre and episode in title: do not repeat it.
  const detailText=item=>{
   const title=String(item?.title||'').trim(),subtitle=String(item?.subtitle||'').trim(),description=String(item?.description||'').trim();
   return [subtitle,description].find(detail=>detail&&detail.toLocaleLowerCase('vi-VN')!==title.toLocaleLowerCase('vi-VN'))||'';
  };
  const displayTitle=item=>{
   const title=String(item?.title||'').trim();
   const detail=detailText(item);
   return detail&&title.toLocaleLowerCase('vi-VN').endsWith(': '+detail.toLocaleLowerCase('vi-VN'))
    ?title.slice(0,-detail.length-2):title;
  };
  const renderDetail=(element,item)=>{
   if(!element)return;const detail=detailText(item);
   element.textContent=detail;element.hidden=!detail;element.title=detail;
  };
  if(!c){
   renderLiveProgress(null,Date.now());renderFullscreenProgramme(null,null,displayTitle,detailText,time);
   if($('#fsEpgNowName'))$('#fsEpgNowName').textContent='Chưa chọn kênh';
   target.textContent='Chọn kênh để xem chương trình hiện tại';
   if(nowName)nowName.textContent='Chưa chọn kênh';if(nowTime)nowTime.textContent='—';
   if(nextName)nextName.textContent='Chưa có lịch tiếp theo';if(nextTime)nextTime.textContent='—';renderDetail(nowDetails,null);renderDetail(nextDetails,null);return;
  }
  const clock=Date.now(),{now,next}=guideLib.current(guide,c,clock);
  renderLiveProgress(now,clock);renderFullscreenProgramme(now,next,displayTitle,detailText,time);
  target.textContent=now?`${time(now.start)}–${time(now.end)} · ${displayTitle(now)}${detailText(now)?' — '+detailText(now):''}${next?'  |  Tiếp: '+displayTitle(next)+(detailText(next)?' — '+detailText(next):''):''}`:'Chưa có EPG khớp với '+c.name;
  if(nowName){nowName.textContent=displayTitle(now)||'Chưa có EPG';nowName.title=now?.title||'Chưa có thông tin chương trình';}
  if(nowTime)nowTime.textContent=now?`${time(now.start)} – ${time(now.end)}`:'—';
  if(nextName){nextName.textContent=displayTitle(next)||'Chưa có lịch tiếp theo';nextName.title=next?.title||'Chưa có lịch tiếp theo';}
  if(nextTime)nextTime.textContent=next?`${time(next.start)} – ${time(next.end)}`:'—';
  renderDetail(nowDetails,now);renderDetail(nextDetails,next);
 }
 // Expanded channels persist through the minute-by-minute EPG refresh.
 const expandedEPGChannels=new Set();
 let expandedEPGDay='';
 let epgViewGuide=null,epgViewSignature=null;
 function epgKnownLogo(channel){
  const name=String(channel.name||'').replace(/\s*\((?:Nguồn|Source)\s*\d+\)\s*$/i,'').trim().toLocaleLowerCase('vi-VN');
  const known={"vtv1":"VTV1.png","vtv2":"VTV2.png","vtv3":"VTV3.png","vtv4":"VTV4.png","vtv5":"VTV5.png","vtv5 tây nam bộ":"VTV5_TNB.png","vtv5 tây nguyên":"VTV5_TN.png","vtv6":"VTV6.png","vtv7":"VTV7.png","vtv8":"VTV8.png","vtv9":"VTV9.png","vtv10":"VTV10.png","vietnam today":"VTV_VietnamToday.png"};
  const file=Object.prototype.hasOwnProperty.call(known,name)?known[name]:'';
  return file?'https://raw.githubusercontent.com/ntd249/logochannel/main/'+file:'';
 }
 function epgChannelLogo(channel,channels){
  const usable=value=>{
   const url=String(value||'').trim();
   return /^(https?:\/\/|data:image\/(?:png|jpeg|webp|gif);base64,)/i.test(url)?url:'';
  };
  const own=usable(channel.logo);if(own)return own;
  const id=String(channel.tvgId||'').trim().toLocaleLowerCase('vi-VN');
  const name=value=>String(value||'').replace(/\s*\((?:Nguồn|Source)\s*\d+\)\s*$/i,'').trim().toLocaleLowerCase('vi-VN');
  const channelName=name(channel.name);
  for(const other of channels){
   if(other===channel)continue;
   const logo=usable(other.logo);
   if(logo&&id&&String(other.tvgId||'').trim().toLocaleLowerCase('vi-VN')===id)return logo;
  }
  if(channelName)for(const other of channels){
   if(other===channel||name(other.name)!==channelName)continue;
   const otherId=String(other.tvgId||'').trim().toLocaleLowerCase('vi-VN');
   const logo=usable(other.logo);
   if(logo&&(!id||!otherId||id===otherId))return logo;
  }
  return epgKnownLogo(channel);
 }

 function currentEPGDay(nowMs){
  const d=new Date(nowMs);
  return {start:new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(),
   end:new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime()};
 }
 function renderEPG(){
  const root=$('#epgGuide');if(!root)return;
  const clock=Date.now(),day=currentEPGDay(clock),dayKey=String(day.start);
  if(expandedEPGDay!==dayKey){expandedEPGChannels.clear();expandedEPGDay=dayKey;}
  const filter=String($('#epgSearch')?.value||'').trim().toLocaleLowerCase('vi-VN');
  const channels=ctx.getChannels();
  const matched=channels.filter(c=>!filter||(String(c.name||'')+' '+String(c.tvgId||'')).toLocaleLowerCase('vi-VN').includes(filter))
   .map(c=>({channel:c,items:guideLib.find(guide,c).filter(p=>Number.isFinite(p.start)&&Number.isFinite(p.end)&&p.start<day.end&&p.end>day.start)
    .sort((a,b)=>a.start-b.start)})).filter(x=>x.items.length);
  // Preserve decoded logos and expanded rows on mobile when the guide,
  // visible channels, filter and programme boundaries have not changed.
  const mobile=document.documentElement.dataset.iptvDevice==='mobile';
  const signature=mobile?JSON.stringify([dayKey,filter,updatedAt,guide.offsetMinutes,guide.manualMappings,
   channels.map(c=>[c.id,c.url,c.name,c.tvgId,c.logo,c.catchupSource]),
   matched.map(({channel,items})=>[channel.id,items.length,items.findIndex(p=>p.start<=clock&&p.end>clock),items.filter(p=>p.end<clock).length])]):null;
  if(mobile&&root.childElementCount&&epgViewGuide===guide&&epgViewSignature===signature)return;
  epgViewGuide=mobile?guide:null;epgViewSignature=signature;
  root.replaceChildren();
  const count=matched.reduce((n,x)=>n+x.items.length,0);
  const dayLabel=new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(clock));
  const summary=$('#epgSummary');
  if(summary){summary.textContent=updatedAt
   ?'Hôm nay '+dayLabel+' · 00:00–24:00 · '+matched.length+' kênh · '+count+' chương trình'
   :'Chưa tải EPG · Hôm nay '+dayLabel+' (00:00–24:00)';
   summary.setAttribute('aria-label','Lịch 24 giờ trong ngày hiện tại');
  }
  if(!matched.length){
   root.innerHTML='<div class="empty-list">Không có lịch phát sóng trong ngày hôm nay cho các kênh phù hợp. Hãy tải lại EPG hoặc đổi bộ lọc.</div>';return;
  }
  const time=ms=>new Date(ms).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',hour12:false});
  const frag=document.createDocumentFragment();
  matched.forEach(({channel:c,items})=>{
   const key=String(c.id||c.url||c.tvgId||c.name);
   const current=items.find(p=>p.start<=clock&&p.end>clock);
   const hint=current?'Đang phát: '+String(current.title||'Chưa rõ'):'Chạm để xem lịch hôm nay';
   const card=document.createElement('details');card.className='epg-row epg-day-channel';card.dataset.channelKey=key;
   card.innerHTML='<summary class="epg-channel-heading"><span class="epg-channel-badge" aria-hidden="true"><span class="epg-channel-fallback">'+esc(String(c.name||'TV').replace(/\s*\((?:Nguồn|Source)\s*\d+\)\s*$/i,'').trim().slice(0,4).toUpperCase()||'TV')+'</span></span>'
    +'<span class="epg-channel-copy"><strong>'+esc(c.name)+'</strong><small>'+esc(hint)+'</small></span>'
    +'<span class="epg-channel-count">'+items.length+' chương trình</span><span class="epg-channel-chevron" aria-hidden="true"></span></summary>'
    +'<div class="epg-day-list"></div>';
   const logoURL=epgChannelLogo(c,channels);
   if(logoURL){
    const badge=card.querySelector('.epg-channel-badge');
    if(badge){
     const img=document.createElement('img');
     const knownLogo=epgKnownLogo(c);
     img.className='epg-channel-logo';img.alt='';img.loading='lazy';img.decoding='async';
     img.addEventListener('load',()=>badge.classList.add('has-logo'));
     img.addEventListener('error',()=>{
      badge.classList.remove('has-logo');
      if(knownLogo&&!img.dataset.epgFallback&&img.src!==knownLogo){img.dataset.epgFallback='1';img.src=knownLogo;return;}
      img.remove();
     });
     img.src=logoURL;badge.append(img);
    }
   }
   const list=card.querySelector('.epg-day-list');
   const show=()=>{
    // Render all programmes in the day ONLY when expanded.
    list.innerHTML=items.map((p,i)=>{
     const onAir=p.start<=clock&&p.end>clock;
     const desc=p.description&&String(p.description).trim()!==String(p.title||'').trim()
      ?'<small>'+esc(p.description)+'</small>':'';
     const replay=p.end<clock&&c.catchupSource
      ?'<button type="button" class="epg-catchup" data-index="'+i+'">↶ Xem lại</button>':'';
     return '<div class="epg-program'+(onAir?' on-air':'')+'"><time>'+time(p.start)+'–'+time(p.end)+'</time>'
      +'<div class="epg-program-info"><b>'+esc(p.title||'Chưa rõ')+'</b>'+desc+'</div>'
      +(onAir?'<span class="epg-onair-label">Đang phát</span>':'')+replay+'</div>';
    }).join('');
    list.querySelectorAll('.epg-catchup').forEach(button=>button.addEventListener('click',()=>
     window.IPTVProAdvanced?.playCatchup?.(c,items[Number(button.dataset.index)])));
   };
   card.addEventListener('toggle',()=>{
    if(card.open){expandedEPGChannels.add(key);show();}
    else{expandedEPGChannels.delete(key);list.replaceChildren();}
   });
   if(expandedEPGChannels.has(key)){card.open=true;show();}
   window.IPTVProAdvanced?.decorateRow?.(c,card);
   frag.append(card);
  });
  root.append(frag);
 }
 async function fetchXML(url){
  // Desktop continues to use its native downloader. GitHub Pages has no
  // reverse proxy; the curated Vietnam feed is mirrored at build time.
  if(window.streamleaf?.fetchEPG)return (await window.streamleaf.fetchEPG(url)).xml;
  const isVietnam=/^https:\/\/epgshare01\.online\/epgshare01\/epg_ripper_VN1\.xml\.gz(?:\?.*)?$/i.test(url);
  const isStandby=/^https:\/\/epg\.pw\/xmltv\/epg_VN\.xml(?:\?.*)?$/i.test(url);
  const onPages=location.protocol==='https:' && /(^|\.)github\.io$/i.test(location.hostname);
  const remote=(onPages&&isVietnam)?new URL('epg/vn.xml',document.baseURI).href:
   (onPages&&isStandby)?new URL('epg/epg-pw-vn.xml',document.baseURI).href:url;
  const maxXML=35*1024*1024,maxCompressed=12*1024*1024;
  const timerController=new AbortController(),timer=setTimeout(()=>timerController.abort(),30000);
  async function readLimited(body,limit){
   if(!body)throw Error('Nguồn EPG không có nội dung');
   const reader=body.getReader(),decoder=new TextDecoder('utf-8');
   let text='',count=0;
   try{while(true){const part=await reader.read();if(part.done)break;
    count+=part.value.byteLength;
    if(count>limit)throw Error('EPG vượt giới hạn '+Math.round(limit/1048576)+' MB');
    text+=decoder.decode(part.value,{stream:true});
   }text+=decoder.decode();return text;}
   finally{reader.releaseLock();}
  }
  try{
   const resp=await fetch(remote,{signal:timerController.signal,cache:'no-cache'});
   if(!resp.ok)throw Error('HTTP '+resp.status);
   const gz=/\.gz(?:\?|$)/i.test(remote);
   if(gz){
    if(typeof DecompressionStream!=='function')throw Error('Trình duyệt không hỗ trợ giải nén XMLTV .gz; hãy sử dụng nguồn .xml');
    const compressed=Number(resp.headers.get('content-length'));
    if(compressed>maxCompressed)throw Error('EPG nén lớn hơn 12 MB');
    const input=resp.body;
    if(!input)throw Error('EPG không có dữ liệu');
    // Bound compressed input before sending it through the gzip decoder.
    let compressedBytes=0;
    const capped=input.pipeThrough(new TransformStream({transform(chunk,controller){
     compressedBytes+=chunk.byteLength;
     if(compressedBytes>maxCompressed)throw Error('EPG nén lớn hơn 12 MB');
     controller.enqueue(chunk);
    }}));
    return await readLimited(capped.pipeThrough(new DecompressionStream('gzip')),maxXML);
   }
   return await readLimited(resp.body,maxXML);
  }catch(e){
   if(onPages&&(isVietnam||isStandby))throw Error('Nguồn EPG trên GitHub Pages chưa sẵn sàng. Dữ liệu cũ vẫn được giữ nguyên ('+e.message+')');
   if(e instanceof TypeError)throw Error('Không truy cập được URL EPG do CORS hoặc lỗi kết nối; thử nhập file XMLTV thủ công');
   throw e;
  }finally{clearTimeout(timer);}
 }
 async function readFreshGuide(url,channels){
  const parsed=guideLib.parse(await fetchXML(url),channels);
  if(!parsed.programmes.some(p=>p.end>Date.now()))throw Error('Nguồn EPG đã hết lịch hoặc chưa có lịch mới');
  return parsed;
 }
 async function refreshEPG({startup=false}={}){if(loading)return;const active=config.sources.filter(s=>s.enabled);if(!active.length)return ctx.toast('Chưa bật nguồn EPG nào','warn');if(!ctx.getChannels().length){if(!startup)ctx.toast('Hãy nhập playlist M3U trước để ghép EPG với kênh','warn');return;}
  epgRequestedInSession=true;loading=true;$('#epgLoadBtn').disabled=true;$('#epgRefreshBtn').disabled=true;$('#epgLoadBtn').textContent='Đang tải XMLTV...';let sourcesLoaded=0,errors=[],combined={names:{},aliasesById:{},programmes:[]};const programmeKeys=new Set();
  try{for(const source of active){try{ctx.textStatus('Đang tải EPG: '+source.name);const parsed=await readFreshGuide(source.url,ctx.getChannels());
    for(const [key,id] of Object.entries(parsed.names))if(!combined.names[key])combined.names[key]=id;
    Object.assign(combined.aliasesById,parsed.aliasesById||{});
    // Earlier EPG sources take priority for same id and time window.
    for(const p of parsed.programmes){const k=`${p.id}|${p.start}`;if(!programmeKeys.has(k)){combined.programmes.push(p);programmeKeys.add(k);}}
    sourcesLoaded++;
   }catch(e){errors.push(source.name+': '+e.message);}}
   if(sourcesLoaded&&combined.programmes.length){combined.programmes.sort((a,b)=>a.start-b.start);guide={names:combined.names,aliasesById:combined.aliasesById,programmes:combined.programmes,manualMappings:config.manualMappings,offsetMinutes:config.offsetMinutes};updatedAt=new Date().toISOString();const persisted=await cacheGuide();ctx.toast(`Đã tải ${guide.programmes.length} lịch từ ${sourcesLoaded} nguồn`+(persisted?'':' (chỉ phiên hiện tại)'),persisted?'ok':'warn');}
   else ctx.toast('Không có chương trình khớp. Dữ liệu EPG cũ được giữ nguyên. '+errors.join(' | '),'warn');
   if(errors.length)ctx.toast('Một số nguồn EPG lỗi: '+errors.join(' | ').slice(0,350),'warn');
   renderNow();renderGuidePages();ctx.renderList();
  }finally{loading=false;$('#epgLoadBtn').disabled=false;$('#epgLoadBtn').textContent='↻ Tải EPG từ URL ngay';$('#epgRefreshBtn').disabled=false;ctx.textStatus('Đã hoàn tất kiểm tra EPG');}
 }
 async function importLocalEPG(){
  if(loading){ctx.toast('Đang tải EPG, hãy thử lại sau','warn');return;}
  if(!window.streamleaf?.importEPGFile){ctx.toast('Nhập file XMLTV cần chạy trong ứng dụng desktop','warn');return;}
  if(!ctx.getChannels().length){ctx.toast('Hãy nhập danh sách kênh M3U trước khi nhập EPG','warn');return;}
  loading=true;$('#epgImportFileBtn').disabled=true;$('#epgImportStatus').textContent='Đang chọn và kiểm tra file XMLTV…';
  try{
   const result=await window.streamleaf.importEPGFile();
   if(!result){$('#epgImportStatus').textContent='Đã hủy chọn file; dữ liệu EPG hiện tại được giữ nguyên.';return;}
   const parsed=guideLib.parse(result.xml,ctx.getChannels());
   if(!parsed.programmes?.length)throw Error('Không có chương trình hợp lệ trong khoảng 7 ngày trước/sau thời điểm hiện tại.');
   const msg=`Nhập ${parsed.programmes.length} chương trình từ file "${result.name}"?\nDữ liệu EPG hiện tại sẽ được thay thế. Danh sách kênh và lịch ghi hình đã đặt không thay đổi.`;
   if(!window.confirm(msg)){$('#epgImportStatus').textContent='Đã hủy nhập; giữ nguyên EPG hiện tại.';return;}
   guide={names:parsed.names,aliasesById:parsed.aliasesById,programmes:parsed.programmes,manualMappings:config.manualMappings,offsetMinutes:config.offsetMinutes};
   updatedAt=new Date().toISOString();const saved=await cacheGuide();renderGuidePages();ctx.renderList();
   $('#epgImportStatus').textContent=saved?`Đã nhập ${guide.programmes.length} chương trình từ ${result.name}.`:`Đã mở ${guide.programmes.length} chương trình từ ${result.name}, nhưng bộ nhớ đầy: dữ liệu chỉ giữ trong phiên hiện tại.`;
   ctx.toast(saved?'Nhập file EPG thành công':'Đã nhập EPG nhưng chưa lưu bền vững vì bộ nhớ đầy',saved?'ok':'warn');
  }catch(e){$('#epgImportStatus').textContent='Nhập EPG thất bại: '+String(e?.message||e).slice(0,170);ctx.toast('Không thể nhập EPG: '+String(e?.message||e),'warn');}
  finally{loading=false;$('#epgImportFileBtn').disabled=false;}
 }
 function renderGuidePages(){renderNow();if($('#page-epg')?.classList.contains('active-page'))renderEPG();$('#epgUpdatedLabel').textContent=updatedAt?'Cập nhật lần cuối: '+new Date(updatedAt).toLocaleString('vi-VN'):'Chưa tải EPG';}
 function decorateRow(c,row){const {now}=guideLib.current(guide,c);if(!now)return;const small=row.querySelector('.channel-text small');if(small){small.title=`EPG: ${now.title}`;const s=document.createElement('div');s.className='channel-epg';s.textContent='▤ '+now.title;small.after(s);}}
 async function pictureInPicture(){const video=ctx.player;
  try{if(document.pictureInPictureElement){await document.exitPictureInPicture();return;}
   if(video.readyState<2)throw Error('Chọn và phát một kênh trước khi mở PiP');
   if(document.pictureInPictureEnabled&&video.requestPictureInPicture){await video.requestPictureInPicture();return;}
   if(typeof video.webkitSetPresentationMode==='function'){video.webkitSetPresentationMode('picture-in-picture');return;}
   throw Error('Thiết bị hoặc video hiện tại không hỗ trợ Picture-in-Picture');
  }catch(e){ctx.toast('PiP: '+e.message,'warn');}
 }
 const officialRepo='trisanghy/open-iptv-pro';
 function setUpdateBusy(on){$('#updateCheckBtn').disabled=!!on;$('#updateDownloadBtn').disabled=!!on;}
 function drawUpdateState(state){
  if(!state)return;
  const phase=state.phase||'idle';
  $('#updateResult').textContent=state.message||'Chưa có thông tin cập nhật';
  $('#updateResult').dataset.phase=phase;
  $('#updateDownloadBtn').hidden=phase!=='available';
  $('#updateDownloadBtn').textContent=state.mode==='automatic'?'Tải và chuẩn bị cài đặt':'Tải bản cài đã xác minh';
  $('#updateInstallBtn').hidden=phase!=='downloaded';
  $('#updateManualBtn').hidden=phase!=='manual-ready';
  $('#updateProgressBox').hidden=!['downloading','downloaded','manual-ready','installing'].includes(phase);
  const progress=Number(state.progress)||0;
  $('#updateProgressBar').value=Math.max(0,Math.min(100,progress));
  $('#updateProgressLabel').textContent=phase==='downloading'?`Tiến độ tải: ${progress}%`:`${progress}%`;
  setUpdateBusy(phase==='checking'||phase==='downloading'||phase==='installing');
 }
 async function updateCheck({silent=false}={}){
  if(!window.streamleaf?.checkUpdate){
   $('#updateResult').textContent='Chức năng cài đặt tự động chỉ hoạt động trong bản desktop đã đóng gói.';
   return;
  }
  if(!silent)drawUpdateState({phase:'checking',message:'Đang kiểm tra GitHub Releases...'});
  try{
   const result=await window.streamleaf.checkUpdate();drawUpdateState(result);
   if(result.phase==='available'){
    if(silent)ctx.toast(`Có bản cập nhật Open IPTV Pro ${result.latest}. Mở Cài đặt → Cập nhật phiên bản.`, 'success');
    if(config.autoDownloadUpdates)await downloadNewVersion();
   }
   if(result.phase==='manual-ready')ctx.toast('Bản cập nhật đã tải xong. Mở bộ cài để hoàn tất.', 'success');
  }catch(e){drawUpdateState({phase:'error',message:'Không kiểm tra được: '+e.message});}
 }
 async function downloadNewVersion(){
  if(!window.streamleaf?.downloadUpdate)return;
  drawUpdateState({phase:'downloading',message:'Đang chuẩn bị tải...',progress:0});
  try{const state=await window.streamleaf.downloadUpdate();drawUpdateState(state);if(state.phase==='manual-ready')ctx.toast('Đã tải bản mới. Bấm Mở bộ cài đã tải để cập nhật.', 'success');if(state.phase==='downloaded')ctx.toast('Đã tải bản mới. Xác nhận cài đặt để hoàn tất.', 'success');}
  catch(e){drawUpdateState({phase:'error',message:'Không tải được phiên bản mới: '+e.message});}
 }
 async function installNewVersion(){
  if(!window.streamleaf?.installUpdate)return;
  if(!confirm('Ứng dụng sẽ thoát để cài bản cập nhật. Tiếp tục?'))return;
  try{drawUpdateState(await window.streamleaf.installUpdate());}
  catch(e){drawUpdateState({phase:'error',message:'Không thể cài đặt: '+e.message});}
 }
 async function openDownloadedInstaller(){
  try{const result=await window.streamleaf.openDownloadedUpdate();if(result)ctx.toast('Không mở được bộ cài: '+result,'warn');}
  catch(e){ctx.toast('Không mở được bộ cài: '+e.message,'warn');}
 }
 $('#epgSources')?.addEventListener('change',()=>{});
 $('#pipBtn').addEventListener('click',pictureInPicture);
 $('#openGuideBtn').addEventListener('click',()=>ctx.setPage('epg'));
 $('#epgSettingsBtn').addEventListener('click',()=>ctx.setPage('settings'));
 $('#epgRefreshBtn').addEventListener('click',()=>refreshEPG());
 let pendingEPGSearch=0;$('#epgSearch').addEventListener('input',()=>{if(pendingEPGSearch)cancelAnimationFrame(pendingEPGSearch);pendingEPGSearch=requestAnimationFrame(()=>{pendingEPGSearch=0;renderEPG();});});
 $('#epgLoadBtn').addEventListener('click',()=>refreshEPG());
 $('#epgImportFileBtn').addEventListener('click',importLocalEPG);
 $('#epgAutoRefreshStart').checked=config.autoRefreshEPGOnStartup;
 $('#epgAutoRefreshStart').addEventListener('change',e=>{config.autoRefreshEPGOnStartup=!!e.target.checked;saveConfig();$('#epgAutoHint').textContent=config.autoRefreshEPGOnStartup?'Đã bật. EPG sẽ được cập nhật từ URL khi mở ứng dụng lần sau.':'Đã tắt. Có thể tải EPG thủ công bất cứ lúc nào.';});
 $('#epgAddSourceBtn').addEventListener('click',()=>{
  const val=$('#customEPG').value.trim();try{const u=new URL(val);if(u.protocol!=='https:')throw Error('URL phải dùng HTTPS');if(config.sources.some(s=>s.url===val))throw Error('Nguồn đã tồn tại');config.sources.push({name:'EPG tùy chỉnh '+(config.sources.length-defaultSources.length+1),url:val,enabled:true});saveConfig();renderSources();$('#customEPG').value='';ctx.toast('Đã thêm nguồn EPG');}catch(e){ctx.toast('Nguồn EPG không hợp lệ: '+e.message,'warn');}
 });
 document.querySelectorAll('input[name="appearanceMode"]').forEach(radio=>radio.addEventListener('change',e=>{if(!e.target.checked)return;config.appearanceMode=e.target.value;updateAppearance();}));
 if(systemColorScheme){const handler=()=>{if(config.appearanceMode==='auto')updateAppearance(false)};if(systemColorScheme.addEventListener)systemColorScheme.addEventListener('change',handler);else systemColorScheme.addListener?.(handler);}
 updateAppearance(false);
 updateSidebarVisibility(false);
 updateChannelPanelVisibility(false);
 $('#themePicker')?.addEventListener('input',e=>applyColor(e.target.value,true,'custom'));
 document.querySelectorAll('.color-presets button').forEach(button=>{
  button.style.backgroundColor=button.dataset.color;
  button.addEventListener('click',()=>applyColor(button.dataset.color,true,'preset'));
 });
 const wheel=$('#colorWheel');let wheelDragging=false,wheelZone='hue';
 // Settings accordion starts collapsed: update the hue marker after the wheel gets a real size.
 if(wheel&&window.ResizeObserver){const observer=new ResizeObserver(()=>drawWheel(config.accent));observer.observe(wheel);}
 wheel?.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  const b=wheel.getBoundingClientRect();
  wheelZone=Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)>b.width*.31?'hue':'shade';
  wheelDragging=true;wheel.setPointerCapture?.(e.pointerId);wheelPick(e,wheelZone,false);e.preventDefault();
 });
 wheel?.addEventListener('pointermove',e=>{if(wheelDragging)wheelPick(e,wheelZone,false);});
 wheel?.addEventListener('pointerup',e=>{
  if(!wheelDragging)return;wheelPick(e,wheelZone,true);wheelDragging=false;
  if(wheel.hasPointerCapture?.(e.pointerId))wheel.releasePointerCapture(e.pointerId);
 });
 wheel?.addEventListener('pointercancel',()=>{if(!wheelDragging)return;wheelDragging=false;saveConfig();});
 wheel?.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();let {h,s,v}=colorHsv(config.accent);
  if(e.key==='ArrowLeft')h=(h+(e.shiftKey?345:355))%360;
  if(e.key==='ArrowRight')h=(h+(e.shiftKey?15:5))%360;
  if(e.key==='ArrowUp')v=Math.min(1,v+(e.shiftKey?.15:.05));
  if(e.key==='ArrowDown')v=Math.max(.05,v-(e.shiftKey?.15:.05));
  applyColor(hsvToHex(h,s||.8,v),true,'wheel');
 });
 // Animate the real layout in both directions. No View Transition snapshots:
 // Safari can otherwise discard a display:none channel panel before its exit.
 let panelMotionBusy=false;
 const panelMotionDuration=400;
 function rollPanel(kind,opening,apply){
   const root=document.documentElement;
   const panel=$(kind==='sidebar'?'#appSidebar':'#page-tv .channel-panel');
   const layout=kind==='channels'?$('#page-tv .tv-layout'):null;
   if(panelMotionBusy)return;
   if(!panel||isMobileChannelPanel()||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.hidden){apply();return;}
   const attr=kind==='sidebar'?'data-sidebar-visible':'data-channel-panel-visible';
   const old=root.getAttribute(attr);
   const saved=[];
   function set(el,name,value){
     if(!saved.some(item=>item[0]===el&&item[1]===name))saved.push([el,name,el.style.getPropertyValue(name),el.style.getPropertyPriority(name)]);
     el.style.setProperty(name,value,'important');
   }
   function restore(){
     for(const [el,name,value,priority] of saved){if(value)el.style.setProperty(name,value,priority);else el.style.removeProperty(name);}
   }
   function measure(){
     const rect=panel.getBoundingClientRect(), css=window.getComputedStyle(panel);
     const lc=layout?window.getComputedStyle(layout):null;
     const tracks=lc?.gridTemplateColumns.trim().split(/\s+/).filter(x=>/^\d+(?:\.\d+)?px$/.test(x)).map(parseFloat)||[];
     return {width:rect.width,height:rect.height,left:rect.left,position:css.position,display:css.display,
       tracks,layoutLeft:layout?.getBoundingClientRect().left||0,
       pad:parseFloat(lc?.paddingLeft)||0,gap:parseFloat(lc?.columnGap)||0,flex:lc?.display.includes('flex')};
   }
   panelMotionBusy=true;
   root.dataset.iptvRolling=kind;
   let frame=0,finished=false,committed=false;
   const commit=()=>{if(!committed){committed=true;apply();}};
   function finish(){
     if(finished)return;finished=true;
     cancelAnimationFrame(frame);
     try{commit();}finally{restore();delete root.dataset.iptvRolling;panelMotionBusy=false;window.removeEventListener('resize',interrupt);document.removeEventListener('visibilitychange',interrupt);}
   }
   function interrupt(){finish();}
   try{
     const before=measure();
     // Measure the actual destination style without persisting or painting it.
     root.setAttribute(attr,String(opening));
     const after=measure();
     if(old===null)root.removeAttribute(attr);else root.setAttribute(attr,old);
     const expanded=opening?after:before, collapsed=opening?before:after;
     const grid=kind==='channels'&&layout&&expanded.tracks.length===2&&!expanded.flex&&expanded.position!=='fixed'&&expanded.position!=='absolute'&&Math.abs(expanded.left-expanded.layoutLeft-expanded.pad)<5;
     if(kind==='sidebar'&&(!before.width||!after.width||Math.abs(before.width-after.width)<1)){finish();return;}
     if(kind==='channels'&&(!expanded.width||!expanded.height||expanded.display==='none')){finish();return;}
     // Keep the expanded DOM and its original scroll position until closing ends.
     if(opening)commit();
     if(kind==='sidebar'){
       set(panel,'overflow-x','hidden');
       set(panel,'transition','none');
     }else{
       set(panel,'pointer-events','none');
       if(grid){
         set(panel,'min-width','0px');set(panel,'max-width','none');set(panel,'width',expanded.width+'px');
         set(layout,'min-width','0px');
       }
     }
     const lerp=(a,b,t)=>a+(b-a)*t;
     function draw(progress){
       // Symmetric smoothstep: zero velocity at both ends, for open and close.
       const t=progress*progress*(3-2*progress);
       if(kind==='sidebar'){
         const w=lerp(before.width,after.width,t)+'px';
         for(const name of ['width','min-width','max-width','flex-basis'])set(panel,name,w);
       }else{
         const visible=opening?t:1-t;
         if(grid){
           const track=expanded.tracks[0]*visible;
           set(layout,'grid-template-columns','minmax(0,'+track+'px) minmax(0,1fr)');
           set(layout,'column-gap',expanded.gap*visible+'px');
           set(layout,'padding-left',lerp(collapsed.pad,expanded.pad,visible)+'px');
         }
         const edge=(1-visible)*100;
         set(panel,'clip-path',expanded.position==='fixed'?'inset(0 0 0 '+edge+'%)':'inset(0 '+edge+'% 0 0)');
         if(!grid)set(panel,'opacity',String(.65+.35*visible));
       }
     }
     draw(0);
     const start=performance.now();
     function tick(now){
       if(finished)return;
       if(document.hidden||isMobileChannelPanel()){finish();return;}
       const progress=Math.min(1,Math.max(0,(now-start)/panelMotionDuration));
       try{draw(progress);if(progress<1)frame=requestAnimationFrame(tick);else finish();}catch{finish();}
     }
     window.addEventListener('resize',interrupt,{once:true});
     document.addEventListener('visibilitychange',interrupt,{once:true});
     frame=requestAnimationFrame(tick);
   }catch{
     if(!committed){if(old===null)root.removeAttribute(attr);else root.setAttribute(attr,old);}
     finish();
   }
 }
 $('#sidebarToggleBtn')?.addEventListener('click',()=>{
   const opening=!config.sidebarVisible;
   rollPanel('sidebar',opening,()=>{config.sidebarVisible=opening;updateSidebarVisibility();});
 });
 $('#channelPanelHideBtn')?.addEventListener('click',()=>{if(isMobileChannelPanel())return;rollPanel('channels',false,()=>{config.channelPanelVisible=false;updateChannelPanelVisibility();});});
 $('#channelPanelShowBtn')?.addEventListener('click',()=>{if(isMobileChannelPanel())return;rollPanel('channels',true,()=>{config.channelPanelVisible=true;updateChannelPanelVisibility();});});
 window.addEventListener('resize',updateSidebarEdge);
 // Keep the effective panel state in sync when an iPhone rotates or requests desktop mode.
 window.addEventListener('resize',()=>updateChannelPanelVisibility(false));
 window.addEventListener('pageshow',()=>updateChannelPanelVisibility(false));
 window.addEventListener('orientationchange',()=>updateChannelPanelVisibility(false));
 document.addEventListener('openiptv:stylechange',updateSidebarEdge);
 if(window.ResizeObserver){const obs=new ResizeObserver(updateSidebarEdge);obs.observe($('#appSidebar'));obs.observe($('#appShell'));}
 $('#resetThemeBtn').onclick=()=>applyColor('#bc7cff',true,'reset');
 config.repo=officialRepo;
 if(typeof config.autoCheckUpdates!=='boolean')config.autoCheckUpdates=true;
 if(typeof config.autoDownloadUpdates!=='boolean')config.autoDownloadUpdates=true;
 $('#autoCheckUpdates').checked=config.autoCheckUpdates;
 $('#autoDownloadUpdates').checked=config.autoDownloadUpdates;
 $('#autoCheckUpdates').addEventListener('change',e=>{config.autoCheckUpdates=!!e.target.checked;saveConfig();});
 $('#autoDownloadUpdates').addEventListener('change',e=>{config.autoDownloadUpdates=!!e.target.checked;saveConfig();});
 $('#updateCheckBtn').addEventListener('click',()=>updateCheck());
 $('#updateDownloadBtn').addEventListener('click',downloadNewVersion);
 $('#updateInstallBtn').addEventListener('click',installNewVersion);
 $('#updateManualBtn').addEventListener('click',openDownloadedInstaller);
 $('#updateReleaseBtn').addEventListener('click',()=>window.streamleaf?.openReleases?.() || window.open('https://github.com/trisanghy/open-iptv-pro/releases','_blank'));
 window.streamleaf?.onUpdateStatus?.(drawUpdateState);
 window.streamleaf?.updateStatus?.().then(drawUpdateState).catch(()=>{});
 if(config.autoCheckUpdates&&window.streamleaf?.checkUpdate)setTimeout(()=>updateCheck({silent:true}),3500);
 saveConfig();applyColor(config.accent,false,config.accentCustom?'custom':'reset');updateSidebarVisibility(false);updateChannelPanelVisibility(false);renderSources();renderGuidePages();
 // Restore and refresh the guide after the first frame, or after a bounded wait.
 // A stalled/no-source player must never prevent EPG from loading indefinitely.
 const startupGuide=()=>{
  const restore=restoreGuideCache();
  let deadline;
  void Promise.race([restore,new Promise(resolve=>{deadline=window.setTimeout(resolve,1200);})]).finally(()=>{
   clearTimeout(deadline);
   if(epgRequestedInSession||loading||!config.autoRefreshEPGOnStartup)return;
   if(!ctx.getChannels().length){$('#epgAutoHint').textContent='Chưa có kênh M3U; EPG sẽ tải khi có danh sách kênh.';return;}
   void refreshEPG({startup:true}).catch(e=>{ctx.toast('Tự tải EPG gặp lỗi: '+String(e?.message||e),'warn');});
  });
 };
 if(window.streamleaf||ctx.getStore().autoResumeLastChannel===false||!ctx.getChannels().length){window.setTimeout(startupGuide,2200);}
 else {
  let started=false,timer;
  const start=()=>{if(started)return;started=true;clearTimeout(timer);ctx.player.removeEventListener('loadeddata',start);window.setTimeout(startupGuide,500);};
  ctx.player.addEventListener('loadeddata',start,{once:true});
  timer=window.setTimeout(start,8000);
  if(ctx.player.readyState>=2)start();
 }
 window.setInterval(()=>{
  if(document.visibilityState!=='hidden'&&$('#page-tv')?.classList.contains('active-page'))renderNow();
 },15000);
 window.setInterval(()=>{
  if(document.visibilityState!=='hidden'&&$('#page-epg')?.classList.contains('active-page'))renderGuidePages();
 },60000);
 document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible')return;
  if($('#page-tv')?.classList.contains('active-page'))renderNow();
  else if($('#page-epg')?.classList.contains('active-page'))renderGuidePages();
 });
 window.IPTVExtras={render:renderNow,onChannel:renderNow,onPage:p=>{if(p==='settings')renderSources();if(p==='epg')renderGuidePages();},decorateRow,getGuide:()=>guide,setMapping:(id,epgId)=>{if(epgId)config.manualMappings[id]=epgId;else delete config.manualMappings[id];guide.manualMappings=config.manualMappings;saveConfig();void cacheGuide();renderGuidePages();ctx.renderList();},setOffset:minutes=>{config.offsetMinutes=Math.max(-720,Math.min(720,Number(minutes)||0));guide.offsetMinutes=config.offsetMinutes;saveConfig();void cacheGuide();renderGuidePages();ctx.renderList();},getOffset:()=>config.offsetMinutes};

})();
