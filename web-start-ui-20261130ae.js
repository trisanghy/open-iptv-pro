/* Generated startup bundle; original source files remain authoritative. */
/* settings-ui.js 2e048e9389391097955929c73c787775970147a0 */
try { (function(){
'use strict';
// Compact configuration UX; preserves existing input nodes and event listeners.
(() => {
 const page=document.querySelector('#page-settings'), grid=page?.querySelector('.settings-grid');
 if(!grid)return;
 const titles={uiStyleSettings:'12 phong cách đồng bộ · Compact / Comfort',backupSettings:'Sao lưu, Khôi phục và ảnh Snapshot',languageSettings:'Ngôn ngữ hiển thị',appearanceSettings:'Sáng / Tối / AMOLED · Color Wheel',freezeMonitorSettings:'Giám sát khung hình và link dự phòng',defaultBufferSettings:'Tua lại khi đổi kênh',epgSettingsCard:'Nguồn EPG và tự cập nhật',fullFeatureTools:'Cấu hình kiểm tra, Snapshot và thời gian tua'};
 const sections=[];
 for(const card of Array.from(grid.children)){
  if(!card.matches('article.settings-card'))continue;
  const fold=document.createElement('details');
  for(const attr of Array.from(card.attributes)) fold.setAttribute(attr.name,attr.value);
  fold.classList.add('settings-accordion');
  const summary=document.createElement('summary');summary.className='settings-accordion-heading';
  const h2=card.querySelector(':scope > h2');
  if(h2){summary.appendChild(h2);}
  else{const t=document.createElement('h2');t.textContent='Cài đặt';summary.append(t);}
  const hint=document.createElement('span');hint.className='settings-accordion-hint';
  hint.textContent=titles[card.id]||({ '🎨':'Bánh xe chọn màu, bảng màu sẵn có' })[summary.textContent.slice(0,2)]||'Nhấn để mở các tùy chọn';
  const arrow=document.createElement('span');arrow.className='settings-accordion-chevron';arrow.textContent='⌄';arrow.setAttribute('aria-hidden','true');
  summary.append(hint,arrow);
  const body=document.createElement('div');body.className='settings-accordion-content';
  while(card.firstChild)body.appendChild(card.firstChild);
  fold.append(summary,body);
  card.replaceWith(fold);
  sections.push(fold);
  fold.addEventListener('toggle',()=>{
   if(!fold.open)return;
   for(const other of sections)if(other!==fold)other.open=false;
  });
 }
 // Deliberately collapsed on each visit, but a deep link opens its target.
 function openSection(id){const target=document.getElementById(id);if(!target?.matches('.settings-accordion'))return;
  target.open=true;
  requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'smooth'}));
 }
 window.IPTVSettingsUI={openSection};
 document.getElementById('epgSettingsBtn')?.addEventListener('click',()=>setTimeout(()=>openSection('epgSettingsCard'),0));
 // Color sidebar is part of appearanceSettings, not a separate accordion.
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* ui-style.js ace1e406810e3da44505843c0f5a1e7d60061346 */
try { (function(){
'use strict';
// UI-only style switching. Does not touch playback state or settings belonging to features.js.
(() => {
 const KEY='open-iptv-pro-ui-style-v1';
 const STYLES=Object.freeze({current:'Hiện tại',minimal:'Minimalism',material3:'Material Design 3',hig:'Apple HIG',liquid:'Liquid Glass',cinema:'Cinema TV',fluent:'Fluent 2',glass:'Glassmorphism',broadcast:'Broadcast Studio',bento:'Bento Dashboard',swiss:'Swiss Editorial',softgray:'Soft Gray'});
 const root=document.documentElement;
 // Keep hand-picked custom accent usable across every visual preset; with the stock
 // default color, each preset retains its own distinctive brand accent.
 function syncAccent(explicit,force=false){
  let color=explicit,custom=force;
  if(!color){try{const cfg=JSON.parse(localStorage.getItem('open-iptv-pro-settings-v1')||'{}');color=cfg.accent;custom=cfg.accentCustom===true || (!('accentCustom' in cfg) && /^#[0-9a-f]{6}$/i.test(color||'') && color.toLowerCase()!=='#bc7cff');}catch{}}
  const chosen=/^#[0-9a-f]{6}$/i.test(color||'') && custom;
  root.dataset.customAccent=chosen?'true':'false';
  if(chosen){root.style.setProperty('--ui-primary',color);root.style.setProperty('--accent',color);
   const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255);
   const luminance=rgb.reduce((acc,c,i)=>acc+([.2126,.7152,.0722][i])*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4),0);
   root.style.setProperty('--ui-on-primary',luminance>.35?'#111827':'#ffffff');
  }else{root.style.removeProperty('--ui-primary');root.style.removeProperty('--ui-on-primary');}
 }

 const prefix={vi:'Đang dùng',en:'Active',es:'Activo','pt-BR':'Ativo','zh-CN':'当前使用',th:'กำลังใช้',lo:'ກຳລັງໃຊ້',km:'កំពុងប្រើ'};
 const original={vi:'Hiện tại',en:'Current',es:'Actual','pt-BR':'Atual','zh-CN':'当前',th:'ปัจจุบัน',lo:'ປັດຈຸບັນ',km:'បច្ចុប្បន្ន'};
 const errorText={vi:'Không lưu được cài đặt',en:'Could not save preference',es:'No se pudo guardar','pt-BR':'Não foi possível salvar','zh-CN':'无法保存设置',th:'บันทึกการตั้งค่าไม่ได้',lo:'ບໍ່ສາມາດບັນທຶກ',km:'មិនអាចរក្សាទុក'};
 let saveFailed=false;
 const language=()=>window.OpenIPTVI18n?.getLanguage?.()||'vi';
 const displayName=style=>style==='current'?(original[language()]||original.vi):STYLES[style];
 function updateStatus(){const lang=language();status.textContent=(prefix[lang]||prefix.vi)+': '+displayName(current)+(saveFailed?' · '+(errorText[lang]||errorText.vi):'');}
 const group=document.getElementById('uiStyleChoices');
 const DENSITY_KEY='open-iptv-pro-ui-density-v1';
 const densities=Object.freeze({compact:'Compact',comfort:'Comfort'});
 const densityGroup=document.getElementById('uiDensityChoices');
 const densityStatus=document.getElementById('uiDensityStatus');
 const status=document.getElementById('uiStyleStatus');
 const reset=document.getElementById('uiStyleReset');
 if(!group||!status)return;
 let current='current';
 let density='comfort';
 try { const saved=localStorage.getItem(DENSITY_KEY); if(Object.hasOwn(densities,saved))density=saved; } catch {}
 function applyDensity(value,store=true){
  if(!Object.hasOwn(densities,value))return false;
  density=value; root.dataset.uiDensity=value;
  for(const input of densityGroup?.querySelectorAll('input[name="uiDensity"]')||[]) input.checked=input.value===value;
  if(densityStatus)densityStatus.textContent=value==='compact'?'Compact · Hiển thị nhiều nội dung':'Comfort · Khoảng cách dễ nhìn';
  if(store){try{localStorage.setItem(DENSITY_KEY,value);}catch{if(densityStatus)densityStatus.textContent+=' · Không lưu được';}}
  return true;
 }
 densityGroup?.addEventListener('change',e=>{if(e.target.matches('input[name="uiDensity"]')&&e.target.checked)applyDensity(e.target.value);});
 applyDensity(density,false);
 try{const saved=localStorage.getItem(KEY);if(Object.hasOwn(STYLES,saved))current=saved;}catch{}
 function apply(style,store=true){
  if(!Object.hasOwn(STYLES,style))return false;
  current=style;
  root.dataset.uiStyle=style;
  document.dispatchEvent(new CustomEvent('openiptv:stylechange',{detail:{style}}));
  for(const input of group.querySelectorAll('input[name="uiStyle"]'))input.checked=input.value===style;
  saveFailed=false;
  if(store){try{localStorage.setItem(KEY,style);}catch{saveFailed=true;}}
  updateStatus();
  return true;
 }
 group.addEventListener('change',e=>{
  if(e.target.matches('input[name="uiStyle"]')&&e.target.checked)apply(e.target.value);
 });
 reset?.addEventListener('click',()=>apply('current'));
 apply(current,false);
 syncAccent();
 document.addEventListener('openiptv:accentchange',e=>syncAccent(e.detail?.color));
 document.addEventListener('openiptv:languagechange',updateStatus);
 window.OpenIPTVUIStyle=Object.freeze({get:()=>current,set:apply,names:STYLES,getDensity:()=>density,setDensity:applyDensity,syncAccent});
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* theme-stage.js ff26f28dfeb4d40cb95b7ad9546e50f5548fa6a0 */
try { (function(){
'use strict';
// Layout orchestration for TV-first skins. Keep the ORIGINAL control DOM
// outside the player video; only the dedicated fullscreen controls live inside.
(() => {
 const $=id=>document.getElementById(id);
 const root=document.documentElement;
 const watch=document.querySelector('#page-tv .watch-panel');
 const player=$('playerBox'),card=document.querySelector('#page-tv .player-control-card');
 const timebar=document.querySelector('#page-tv .advanced-timebar');
 const list=$('channelList'),strip=$('themeStripItems'),guide=$('themeGuidePanel');
 const open=$('themeAllChannels'),scrim=$('themeChannelScrim');
 if(!watch||!player||!card||!timebar||!list||!strip||!guide)return;
 let previousSignature='',lastCurrent='',updateScheduled=false;
 const clean=s=>String(s??'').trim();
 const setText=(id,txt)=>{const el=$(id);if(el&&el.textContent!==txt)el.textContent=txt};
 function activeStyle(){return root.dataset.uiStyle||'current'}
 function ensurePlacement(){
  if(activeStyle()!=='cinema' && root.dataset.themeChannelDrawer==='open')hideDrawer();
  // Earlier themes appended the whole player-control-card INTO playerBox.
  // That obscured the stream and duplicated fullscreen controls. Restore the
  // regular card as a sibling in every theme, including while fullscreen.
  if(card.parentElement!==watch || card.nextElementSibling!==timebar){
   watch.insertBefore(card,timebar);
  }
 }
 function hideDrawer(){root.dataset.themeChannelDrawer='closed';open.setAttribute('aria-expanded','false');scrim.hidden=true;}
 open.addEventListener('click',()=>{
  const isOpen=root.dataset.themeChannelDrawer==='open';
  root.dataset.themeChannelDrawer=isOpen?'closed':'open';
  open.setAttribute('aria-expanded',String(!isOpen));scrim.hidden=isOpen;
 });
 scrim.addEventListener('click',hideDrawer);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hideDrawer()});
 $('themeGuideOpen')?.addEventListener('click',()=>{$('openGuideBtn')?.click()});
 // Use current IPTV data directly; the tiles are navigation only, never fake video feeds.
 function createTile(ch,rowById){
  const button=document.createElement('button');button.type='button';button.className='theme-channel-tile';
  button.dataset.channelId=String(ch.id);button.title='Xem '+clean(ch.name);
  const img=document.createElement('div');img.className='theme-tile-art';
  const original=rowById.get(String(ch.id));
  const image=original?.querySelector('.chan-logo img');
  if(image?.getAttribute('src')){const copy=document.createElement('img');copy.src=image.getAttribute('src');copy.alt='';copy.loading='lazy';img.append(copy)}
  else{const icon=document.createElement('span');icon.className='theme-tile-empty';icon.textContent='▶';img.append(icon)}
  const title=document.createElement('strong');title.textContent=clean(ch.name)||'Kênh IPTV';
  const badge=document.createElement('span');badge.className='theme-tile-health '+(ch.status||'');badge.title=ch.status==='alive'?'Kênh đã kiểm tra sống':ch.status==='dead'?'Kênh được đánh dấu Die':'Chưa xác minh';
  img.append(badge);button.append(img,title);
  button.addEventListener('click',()=>{hideDrawer();window.IPTVState?.playChannel?.(ch.id);});
  return button;
 }
 function syncTiles(){
  const channels=window.IPTVState?.getChannels?.()||[];
  const style=activeStyle();
  if(!['cinema','broadcast','bento'].includes(style)){return;}
  const top=channels.slice(0,24),snapshots=window.IPTVState?.getStore?.()?.snapshots||{},signature=style+'|'+top.map(c=>String(c.id)+':'+c.name+':'+(c.status||'')+':'+(snapshots[c.url]?.file||snapshots[c.url]?.date||'')).join('|');
  if(signature===previousSignature)return;
  previousSignature=signature;
  strip.replaceChildren();
  if(!top.length){const empty=document.createElement('div');empty.className='theme-strip-empty';empty.textContent='Chưa có kênh. Thêm M3U để xuất hiện kênh nổi bật tại đây.';strip.append(empty);return;}
  const rowById=new Map([...list.querySelectorAll('.channel-item[data-channel-id]')].map(row=>[row.dataset.channelId,row]));
  const frag=document.createDocumentFragment();top.forEach(ch=>frag.append(createTile(ch,rowById)));strip.append(frag);
 }
 $('themeStripPrev')?.addEventListener('click',()=>strip.scrollBy({left:-Math.max(220,strip.clientWidth*.7),behavior:'smooth'}));
 $('themeStripNext')?.addEventListener('click',()=>strip.scrollBy({left:Math.max(220,strip.clientWidth*.7),behavior:'smooth'}));
 function epgTime(ms){try{return new Date(ms).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}catch{return ''}}
 function syncGuide(){
  const c=window.IPTVState?.getCurrent?.();
  const name=clean(c?.name)||'Chưa chọn kênh';
  setText('themeGuideChannel',name);
  const epg=window.IPTVExtras?.getGuide?.();
  let now=null,next=null;
  if(c&&epg&&window.IPTVGuide?.current){try{({now,next}=window.IPTVGuide.current(epg,c))}catch{}}
  setText('themeGuideNow',now?`${epgTime(now.start)} – ${epgTime(now.end)} · ${now.title}`:'Chưa có EPG khớp với kênh đang xem');
  setText('themeGuideNext',next?`${epgTime(next.start)} · ${next.title}`:'Chưa có lịch tiếp theo');
 }
 function refresh(){ensurePlacement();syncTiles();syncGuide();}
 function schedule(){if(updateScheduled)return;updateScheduled=true;window.requestAnimationFrame(()=>{updateScheduled=false;refresh()})}
 new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['data-ui-style']});
 // The original list is rebuilt after playlists/favorite/source refresh. Do not mutate it.
 new MutationObserver(schedule).observe(list,{childList:true,subtree:true});
 new MutationObserver(schedule).observe($('playingTitle'),{childList:true,characterData:true,subtree:true});
 new MutationObserver(schedule).observe($('epgNowText'),{childList:true,characterData:true,subtree:true});
 window.setInterval(()=>{const now=window.IPTVState?.getCurrent?.()?.id||'';if(now!==lastCurrent){lastCurrent=now;refresh()}else if(['cinema','glass','broadcast','swiss'].includes(activeStyle()))syncGuide()},30000);
 refresh();
 window.OpenIPTVThemeStage=Object.freeze({refresh,hideDrawer});
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* player-ux.js a50c572a6357ad423b8c27df7a0b80ebf1266071 */
try { (function(){
'use strict';
// Player UX v4.23.14: genuine seekable windows, fullscreen controls, shortcuts,
// and last-channel restore. Does not create a second player or alter playlists.
(()=>{
 const context=window.IPTVState;
 if(!context)return;
 const video=context.player, box=document.getElementById('playerBox');
 const seekWrap=document.getElementById('videoSeekWrap');
 const seek=document.getElementById('videoSeek'),fsSeek=document.getElementById('fsSeek');
 const fs=document.getElementById('fullscreenUX');
 let media={mode:'unknown',hls:false,seekable:false},hideTimer=0,dragging=false,fsDragging=false;
 const $=id=>document.getElementById(id);
 const clock=sec=>{if(!Number.isFinite(sec)||sec<0)return '00:00';const v=Math.floor(sec);return (v>=3600?String(Math.floor(v/3600)).padStart(2,'0')+':':'')+String(Math.floor(v%3600/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0');};
 function playbackRange(){
  try{
   // Ordinary LIVE is not a VOD, even if Chromium exposes a rolling seekable range.
   if(!['event','vod','timeshift','catchup'].includes(media.mode))return null;
   if(!video.seekable?.length)return null;
   const first=video.seekable.start(0),last=video.seekable.end(video.seekable.length-1);
   if(!Number.isFinite(first)||!Number.isFinite(last)||last-first<1)return null;

   return {start:first,end:last,length:last-first};
  }catch{return null;}
 }
 function refresh(){
  const range=playbackRange(),ch=context.getCurrent?.();
  const allowed=!!ch&&!!range&&['event','vod','timeshift','catchup'].includes(media.mode);
  seekWrap.hidden=!allowed;
  fsSeek.disabled=!allowed;
  fsSeek.hidden=!allowed;
  $('fsChannel').textContent=ch?.name||'Open IPTV Pro';
  $('fsPlay').textContent=video.paused?'▶':'Ⅱ';
  if(!allowed){$('fsPosition').textContent='LIVE';return;}
  const ratio=Math.max(0,Math.min(1,(video.currentTime-range.start)/range.length));
  if(!dragging)seek.value=String(Math.round(ratio*1000));
  if(!fsDragging)fsSeek.value=String(Math.round(ratio*1000));
  $('videoElapsed').textContent=clock(Math.max(0,video.currentTime-range.start));
  $('videoDuration').textContent=clock(range.length);
  $('fsPosition').textContent=clock(Math.max(0,video.currentTime-range.start))+' / '+clock(range.length);
  $('videoSeekHint').textContent=media.mode==='event'?'Chọn phân đoạn sự kiện':media.mode==='vod'?'Video theo yêu cầu':'Tua trong vùng có dữ liệu';
 }
 function jump(slider){
  const r=playbackRange();if(!r)return;
  try{video.currentTime=Math.min(r.end-.05,Math.max(r.start,r.start+r.length*Number(slider.value)/1000));}
  catch(e){console.warn('Seek denied',e);}
  refresh();
 }
 for(const [el,name] of [[seek,'main'],[fsSeek,'fs']]){
  const setDrag=value=>{if(name==='main')dragging=value;else fsDragging=value;};
  el.addEventListener('pointerdown',()=>setDrag(true));
  el.addEventListener('pointerup',()=>{jump(el);setDrag(false);});
  el.addEventListener('change',()=>{jump(el);setDrag(false);});
  el.addEventListener('input',()=>{jump(el);});
 }
 const wake=()=>{
  if(document.fullscreenElement!==box)return;
  box.classList.remove('player-idle');
  clearTimeout(hideTimer);
  hideTimer=setTimeout(()=>{
   if(fs.matches(':focus-within')||fsDragging)return;
   if(document.fullscreenElement===box)box.classList.add('player-idle');
  },2800);
 };
 document.addEventListener('fullscreenchange',()=>{
  const active=document.fullscreenElement===box;
  box.classList.toggle('fullscreen-mode',active);
  if(active)wake();else {clearTimeout(hideTimer);box.classList.remove('player-idle');}
  refresh();
 });
 box.addEventListener('pointermove',wake,{passive:true});
 box.addEventListener('pointerdown',wake,{passive:true});
 fs.addEventListener('focusin',wake);
 $('fsPlay').addEventListener('click',()=>document.getElementById('playBtn')?.click());
 $('fsPrev').addEventListener('click',()=>document.getElementById('prevBtn')?.click());
 $('fsNext').addEventListener('click',()=>document.getElementById('nextBtn')?.click());
 $('fsExit').addEventListener('click',()=>document.exitFullscreen?.());
 // Preserve ordinary editor / form / modal keyboard behavior.
 document.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
   // Channel chooser and its filter menus own all directional keys.
   if(document.querySelector('#fsChannelsPanel:not([hidden]),.web-hub-select-menu:not([hidden])'))return;
  if(!document.getElementById('page-tv')?.classList.contains('active-page')&&document.fullscreenElement!==box)return;
  if(document.getElementById('modal')&&!document.getElementById('modal').classList.contains('hidden'))return;
  const focus=event.target;
  if(focus?.closest?.('input,select,textarea,[contenteditable="true"],[role="slider"]'))return;
  const key=event.key;
  if(key==='ArrowLeft'||key==='ArrowRight'){
   event.preventDefault();document.getElementById(key==='ArrowLeft'?'prevBtn':'nextBtn')?.click();
  }else if(key==='ArrowUp'||key==='ArrowDown'){
   event.preventDefault();const slider=$('volume');
   const n=Math.max(0,Math.min(100,Number(slider.value)+(key==='ArrowUp'?5:-5)));
   slider.value=String(n);slider.dispatchEvent(new Event('input',{bubbles:true}));
   if(video.muted&&n>0)video.muted=false;
  }
 });
 document.addEventListener('openiptv:media-info',ev=>{media=ev.detail||{mode:'unknown'};refresh();});
 for(const e of ['loadedmetadata','durationchange','progress','timeupdate','seeked','playing','pause','emptied'])video.addEventListener(e,refresh);
 // Restore only a channel present in an enabled source. Never auto-add a URL.
 // A short delay lets extension modules finish registering their state handlers.
 setTimeout(()=>{
  if(!window.streamleaf)return; // Only desktop startup, not the browser theme preview.
  const state=context.getStore?.(),id=state?.current;
  if(!id||context.getCurrent?.())return;
  const ch=context.getChannels?.().find(c=>c.id===id);
  if(!ch)return;
  void context.playChannel(id).catch(e=>console.warn('Last channel restore:',e.message));
 },500);
 refresh();
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* sidebar-channel-align-v42334.js 21af75109dbfbdc3aab94b3ab59492b629aa9844 */
try { (function(){
'use strict';
/* Keep the channel-list reopen button aligned with the sidebar hamburger.
   The measurement is screen-aware, so Mac title bars, navigation presets,
   scroll and window resizing do not require hard-coded y offsets. */
(() => {
  const root=document.documentElement;
  const listLayout=document.querySelector('#page-tv .tv-layout');
  const openButton=document.getElementById('channelPanelShowBtn');
  const sidebarToggle=document.getElementById('sidebarToggleBtn');
  if(!listLayout || !openButton || !sidebarToggle)return;
  let pending=false;
  function measure(){
    pending=false;
    const sideRect=sidebarToggle.getBoundingClientRect();
    const layoutRect=listLayout.getBoundingClientRect();
    if(sideRect.height>0 && layoutRect.height>0){
      const y=Math.round(sideRect.top-layoutRect.top);
      const height=Math.round(sideRect.height);
      listLayout.style.setProperty('--channel-tab-y',`${y}px`);
      listLayout.style.setProperty('--channel-button-size',`${height}px`);
    }
  }
  function schedule(){
    if(pending)return;
    pending=true;
    requestAnimationFrame(measure);
  }
  const observer=new MutationObserver(schedule);
  observer.observe(root,{attributes:true,attributeFilter:['data-sidebar-visible','data-channel-panel-visible','data-ui-style','data-nav-layout']});
  window.addEventListener('resize',schedule,{passive:true});
  document.querySelector('.content')?.addEventListener('scroll',schedule,{passive:true});
  if(window.ResizeObserver){
    const resize=new ResizeObserver(schedule);
    resize.observe(sidebarToggle);
    resize.observe(listLayout);
  }
  schedule();
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* video-aspect-v42337.js 93e67a0526dc92076df830b001511d6d1ca87f84 */
try { (function(){
// v4.23.38 — intrinsic video aspect ratio, default 16:9.
// Reads dimensions reported by the actual HTMLVideoElement, including HLS/DASH
// and FFmpeg-backed HLS; does not assume the playlist/channel name is 16:9.
(() => {
  'use strict';
  const video = document.getElementById('video');
  const stage = document.getElementById('playerBox');
  const label = document.getElementById('videoSourceRatio');
  if (!video || !stage) return;

  const DEFAULT_WIDTH = 16;
  const DEFAULT_HEIGHT = 9;
  function normalizedDimensions(width, height) {
    const w = Number(width), h = Number(height);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w < 1 || h < 1) {
      return [DEFAULT_WIDTH, DEFAULT_HEIGHT];
    }
    // Limit pathological metadata (e.g. malformed streams) without changing
    // valid 21:9, 9:16 and other common aspect ratios.
    const ratio = w / h;
    if (ratio < 0.2 || ratio > 5) return [DEFAULT_WIDTH, DEFAULT_HEIGHT];
    return [w, h];
  }
  function ratioText(w, h) {
    const ratio = w / h;
    const known = [[16, 9], [4, 3], [3, 2], [21, 9], [1, 1], [9, 16], [3, 4]];
    for (const [a, b] of known) {
      if (Math.abs(ratio - a / b) < 0.014) return `${a}:${b}`;
    }
    return `${ratio.toFixed(2)}:1`;
  }
  function applyDimensions(width, height) {
    const [w, h] = normalizedDimensions(width, height);
    const factor = w / h;
    stage.style.setProperty('--iptv-video-ratio', `${w} / ${h}`);
    stage.style.setProperty('--iptv-video-ratio-number', factor.toFixed(6));
    const description = ratioText(w, h);
    stage.dataset.sourceAspectRatio = description;
    if (label) {
      label.textContent = description;
      label.title = `Tỷ lệ khung video từ nguồn phát: ${description}`;
    }
    return description;
  }
  function readVideoSize() {
    return applyDimensions(video.videoWidth, video.videoHeight);
  }
  function resetAspect() { return applyDimensions(DEFAULT_WIDTH, DEFAULT_HEIGHT); }
  for (const event of ['loadedmetadata', 'loadeddata', 'resize', 'canplay']) {
    video.addEventListener(event, readVideoSize);
  }
  for (const event of ['emptied', 'loadstart']) {
    video.addEventListener(event, resetAspect);
  }
  // After a channel switch to an audio-only stream, fall back to 16:9.
  video.addEventListener('error', resetAspect);
  resetAspect();
  // Lightweight test interface; never controls playback or stores preferences.
  window.OpenIPTVVideoAspect = Object.freeze({ applyDimensions, readVideoSize, resetAspect });
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }
