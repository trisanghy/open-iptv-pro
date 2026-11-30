/* Generated startup bundle; original source files remain authoritative. */
/* web-autoplay.js 15cdb8665545903827ac33ca6e964b9ad70c39ba */
try { (function(){
'use strict';
/* Autoplay fallback shared by HLS, DASH and HTML5. No attempt to bypass browser policy. */
(function(root,make){
 const api=make();
 if(typeof module==='object' && module.exports) module.exports=api;
 if(root) root.OpenIPTVWebAutoplay=api;
})(typeof window!=='undefined'?window:null,function(){
 async function start(video, options={}){
  const current=options.isCurrent||(()=>true);
  const fire=(name,...args)=>{if(current()&&typeof options[name]==='function') options[name](...args);};
  if(!current()) return {status:'cancelled'};
  try{
   await video.play();
   return {status:current()?(video.muted?'muted':'audible'):'cancelled'};
  }catch(e){
   if(!current() || e?.name==='AbortError') return {status:'cancelled'};
   if(e?.name!=='NotAllowedError'){
    fire('onError',e);return {status:'error',error:e};
   }
   // A previous play() attempt may reject after another one succeeded.
   if(!video.paused) return {status:video.muted?'muted':'audible'};
   if(!video.muted && options.allowMutedFallback!==false){
    video.defaultMuted=true;
    video.muted=true;
    try{
     await video.play();
     if(!current())return {status:'cancelled'};
     fire('onMuted');
     return {status:'muted',fallback:true};
    }catch(second){
     if(!current() || second?.name==='AbortError')return {status:'cancelled'};
     if(second?.name!=='NotAllowedError'){
      fire('onError',second);return {status:'error',error:second};
     }
     if(!video.paused)return {status:'muted'};
     fire('onBlocked',second);return {status:'blocked'};
    }
   }
   fire('onBlocked',e);return {status:'blocked'};
  }
 }
 return Object.freeze({start});
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* source-use-consent-v1.js 7f3cf3f3cf1ae196b4b0bfb7bb1b3cfe8bfbf83a */
try { (function(){
'use strict';
/* Explicit, per-action legal-use notices. This is user self-attestation, not
   an entitlement or copyright validator, and must never silently auto-accept. */
(function(root,make){
 const api=make(root);
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root&&root.document)root.OpenIPTVSourceConsent=api;
})(typeof window==='undefined'?null:window,function(root){
 let smartAccepted=false,opening=false;
 const NOTICE='Open IPTV Pro là dự án cá nhân, chỉ cung cấp phần mềm phát và quản lý IPTV; không cung cấp kênh, tài khoản hoặc giấy phép nội dung. File/link M3U và kết quả Smart Discovery do người dùng tự nhập, lựa chọn hoặc lấy từ bên thứ ba. Người dùng phải tự kiểm tra điều khoản nhà cung cấp, quyền truy cập và quyền xem; tự chịu trách nhiệm về mọi nội dung mình nhập, lưu, phát, xem hoặc chia sẻ. Tác giả không xác nhận tính hợp pháp, không kiểm soát và không chịu trách nhiệm về nội dung do người dùng lựa chọn và xem trong phạm vi pháp luật cho phép. Việc đánh dấu đồng ý không tạo ra quyền sử dụng nội dung.';
 const LABELS=Object.freeze({
  file:'Quyền sử dụng file M3U',
  url:'Quyền sử dụng đường dẫn M3U',
  'smart-start':'Điều khoản sử dụng Smart Discovery',
  'smart-import':'Xác nhận nhập kênh từ Smart Discovery'
 });
 const LEGAL='Tôi đã kiểm tra và xác nhận có quyền hợp pháp để nhập, truy cập và xem nội dung từ nguồn này; tự chịu trách nhiệm về dữ liệu, bản quyền và việc sử dụng.';
 const DISCOVERY_TERMS='Tôi xác nhận đã tự kiểm tra điều khoản, nguồn gốc, phạm vi cấp phép và quyền truy cập của nhà cung cấp trước khi sử dụng Smart Discovery.';
 const DISCOVERY_RIGHTS='Tôi hiểu kênh công khai hoặc phát được KHÔNG chứng minh được phép xem; tôi xác nhận có quyền hợp pháp để sử dụng nội dung mình chọn.';
 const DISCOVERY_RESPONSIBILITY='Tôi đồng ý tự chịu trách nhiệm đối với việc tìm kiếm, kiểm tra, nhập, lưu, phát và chia sẻ các nguồn nội dung mình chọn; tôi hiểu tác giả không cung cấp giấy phép, không kiểm soát nội dung bên thứ ba và chỉ miễn trừ trách nhiệm trong phạm vi pháp luật cho phép.';
 function isReady(kind,accepted){
  const checks=Array.isArray(accepted)?accepted:[];
  return kind==='smart-start'||kind==='smart-import'
   ?checks.length===3&&checks.every(value=>value===true)
   :kind==='file'||kind==='url'?checks.length>=1&&checks[0]===true:false;
 }
 function request(kind,detail=''){
  if(!root?.document||opening||!Object.prototype.hasOwnProperty.call(LABELS,kind))return Promise.resolve(false);
  const doc=root.document;
  if(!doc.body?.append||typeof doc.createElement!=='function')return Promise.resolve(false);
  opening=true;
  return new Promise(resolve=>{
   const dialog=doc.createElement('dialog');dialog.className='iptv-legal-consent';
   dialog.setAttribute('aria-labelledby','iptvLegalTitle');
   dialog.setAttribute('aria-describedby','iptvLegalNotice');
   const box=doc.createElement('div');box.className='iptv-legal-card';
   const eyebrow=doc.createElement('div');eyebrow.className='iptv-legal-eyebrow';eyebrow.textContent='⚠ LƯU Ý QUYỀN SỬ DỤNG';
   const title=doc.createElement('h2');title.id='iptvLegalTitle';title.textContent=LABELS[kind];
   const notice=doc.createElement('p');notice.id='iptvLegalNotice';notice.textContent=NOTICE;
   const extra=doc.createElement('p');extra.className='iptv-legal-extra';
   const discovery=kind.startsWith('smart-');
   extra.textContent=detail|| (discovery
    ?'Smart Discovery chỉ tổng hợp liên kết từ bên thứ ba. Việc thấy kênh hoặc kiểm tra tín hiệu không chứng minh có giấy phép hoặc quyền xem.'
    :'Chỉ thêm file hoặc URL M3U mà bạn có quyền sử dụng. Không nhập nguồn trái phép hoặc dữ liệu bí mật của người khác.');
   const checks=discovery?[DISCOVERY_TERMS,DISCOVERY_RIGHTS,DISCOVERY_RESPONSIBILITY]:[LEGAL];
   const inputs=checks.map((line,i)=>{
    const label=doc.createElement('label');label.className='iptv-legal-check';
    const input=doc.createElement('input');input.type='checkbox';input.checked=false;input.required=true;
    input.setAttribute('aria-label',line);
    const span=doc.createElement('span');span.textContent=line;
    label.append(input,span);return {label,input};
   });
   const actions=doc.createElement('div');actions.className='iptv-legal-actions';
   const link=doc.createElement('a');link.textContent='Đọc tuyên bố trách nhiệm trong README';
   link.href='https://github.com/trisanghy/open-iptv-pro/blob/web/online/web-online/README.md';
   link.target='_blank';link.rel='noopener noreferrer';
   const cancel=doc.createElement('button');cancel.type='button';cancel.className='btn btn-subtle';cancel.textContent='Hủy';
   const yes=doc.createElement('button');yes.type='button';yes.className='btn btn-primary';
   yes.textContent=kind==='smart-start'?'Tôi đồng ý, bắt đầu khám phá':'Tôi xác nhận và tiếp tục';
   yes.disabled=true;
   let finished=false;
   const finish=ok=>{
    if(finished)return;finished=true;opening=false;
    try{dialog.close?.();}catch{}
    dialog.remove?.();resolve(!!ok);
   };
   const update=()=>{yes.disabled=!isReady(kind,inputs.map(item=>item.input.checked));};
   inputs.forEach(({input})=>input.addEventListener('change',update));
   cancel.addEventListener('click',()=>finish(false));
   yes.addEventListener('click',()=>{if(!yes.disabled&&isReady(kind,inputs.map(i=>i.input.checked)))finish(true);});
   dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false);});
   dialog.addEventListener('keydown',e=>{e.stopPropagation();});
   dialog.addEventListener('click',e=>{if(e.target===dialog)finish(false);});
   actions.append(cancel,yes);
   box.append(eyebrow,title,notice,extra,...inputs.map(i=>i.label),link,actions);
   dialog.append(box);doc.body.append(dialog);
   if(typeof dialog.showModal!=='function'){finish(false);return;}
   try{dialog.showModal();cancel.focus?.();}catch{finish(false);}
  });
 }
 async function requireSmart(){
  if(smartAccepted)return true;
  const accepted=await request('smart-start');
  if(accepted)smartAccepted=true;
  return accepted;
 }
 async function requestSmartImport(detail=''){
  if(!await requireSmart())return false;
  return request('smart-import',detail);
 }
 return Object.freeze({
  NOTICE,LABELS,isReady,
  requestImport:(kind)=>request(kind),
  requireSmart,requestSmartImport,
  isSmartAccepted:()=>smartAccepted
 });
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* web-mobile-player.js 0f5e9e147cfc15c63ee188b5e77af98b42260835 */
try { (function(){
'use strict';
// Web-only fullscreen adapter. iPhone Safari commonly does not support
// requestFullscreen() on arbitrary divs: use native video fullscreen first.
(function(build){
 const root=typeof window==='undefined'?null:window;
 const api=build(root);
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root?.document)root.OpenIPTVMobilePlayer=api;
})(function(root){
 const doc=root?.document;
 // Device mode is based on real mobile platforms as well as narrow touch
 // viewports. An iPhone requesting a desktop user agent still gets a usable UI.
 function isMobile(){
  // The head bootstrap is authoritative, including desktop-site browser mode.
  if(typeof root?.OpenIPTVDevice?.isMobile==='function')
   return root.OpenIPTVDevice.isMobile();
  const search=String(root?.location?.search||'');
  if(/(?:^|[?&])(?:view|layout)=desktop(?:&|$)/i.test(search)||/(?:^|[?&])desktop=1(?:&|$)/i.test(search))return false;
  if(/(?:^|[?&])(?:view|layout)=mobile(?:&|$)/i.test(search))return true;
  const ua=String(root?.navigator?.userAgent||'');
  if(/(?:Macintosh|Windows NT|X11|Linux x86_64|CrOS)/i.test(ua)&&
   !/iPhone|iPad|iPod|Android|Mobile|Windows Phone/i.test(ua))return false;
  if(Number(root?.innerWidth||0)>=960)return false;
  return /iPhone|iPad|iPod|Android.+Mobile|Windows Phone|Opera Mini/i.test(ua)||
   Number(root?.innerWidth||Infinity)<=820;
 }
 // Move task progress outside the desktop footer hidden by mobile styles.
 function syncTaskDock(){
  if(!doc?.getElementById)return;
  const dock=doc.getElementById('taskDock');if(!dock)return;
  const footer=doc.querySelector?.('.footer');
  if(isMobile()){
   if(dock.parentNode!==doc.body)doc.body?.appendChild?.(dock);
  }else if(footer&&dock.parentNode!==footer)footer.appendChild(dock);
 }
 function setupTaskDock(){
  const dock=doc?.getElementById?.('taskDock');
  if(!dock||dock.dataset?.mobileProgressReady)return;
  if(dock.dataset)dock.dataset.mobileProgressReady='true';
  syncTaskDock();
  if(!root?.MutationObserver)return;
  let hidden=dock.classList.contains('hidden');
  new root.MutationObserver(()=>{
   const next=dock.classList.contains('hidden');
   if(hidden&&!next&&isMobile()){
    dock.classList.remove('collapsed');
    const button=doc.getElementById('taskDockMinimize');
    button?.setAttribute('aria-expanded','true');
    if(button)button.textContent='▾';
   }
   hidden=next;
  }).observe(dock,{attributes:true,attributeFilter:['class']});
 }
 function syncDevice(){
  if(!doc)return false;
  const mobile=isMobile();
  const element=doc.documentElement;
  if(typeof root?.OpenIPTVDevice?.refresh==='function')root.OpenIPTVDevice.refresh();
  else{
   element?.setAttribute?.('data-iptv-device',mobile?'mobile':'desktop');
   element?.classList?.toggle?.('iptv-mobile',mobile);
  }
  syncTaskDock();
  return mobile;
 }
 function isIOS(){
  const ua=String(root?.navigator?.userAgent||'');
  return /iPhone|iPad|iPod/.test(ua) ||
   (/Macintosh/.test(ua) && Number(root?.navigator?.maxTouchPoints||0)>1);
 }
 // Fullscreen capability is independent of the selected desktop/mobile UI.
 // Safari on iPhone can request Desktop Website, including a spoofed Mac UA.
 function isHandheld(){
  if(isMobile()||isIOS())return true;
  const ua=String(root?.navigator?.userAgent||'');
  if(/Android|Windows Phone|Opera Mini/i.test(ua))return true;
  const narrowScreen=Math.min(Number(root?.screen?.width||Infinity),Number(root?.screen?.height||Infinity))<=820;
  return narrowScreen&&Number(root?.navigator?.maxTouchPoints||0)>1;
 }
 function elements(){return {box:doc?.getElementById('playerBox'),video:doc?.getElementById('video'),button:doc?.getElementById('fullscreenBtn')};}
 function update(active){
  const {button}=elements();
  if(button){
   button.setAttribute('aria-pressed',String(!!active));
   button.setAttribute('aria-label',active?'Thoát toàn màn hình':'Toàn màn hình video');
   button.title=active?'Thoát toàn màn hình':'Toàn màn hình video';
  }
 }
 function enterTheater(){
  const {box}=elements();if(!box)return false;
  box.classList.add('mobile-theater');
  doc.documentElement?.classList.add('web-mobile-theater-open');
  update(true);
  return true;
 }
 function exitTheater(){
  const {box}=elements();
  if(!box?.classList.contains('mobile-theater'))return false;
  box.classList.remove('mobile-theater','player-idle');
  doc.documentElement?.classList.remove('web-mobile-theater-open');
  update(false);return true;
 }
 function toggle(){
  if(!doc||!isHandheld())return false; // preserve real desktop fullscreen code
  const {box,video}=elements();if(!box||!video)return false;
  if(exitTheater())return true;
  if(doc.fullscreenElement||doc.webkitFullscreenElement){
   const exit=doc.exitFullscreen||doc.webkitExitFullscreen;
   try{
    const done=exit?.call(doc);
    done?.catch?.(e=>console.warn('Fullscreen exit:',e));
   }catch(e){console.warn('Fullscreen exit:',e);}
   update(false);return true;
  }
  if(isIOS() && video.webkitDisplayingFullscreen){
   try{video.webkitExitFullscreen?.();}catch(e){console.warn('iOS fullscreen exit:',e);}
   update(false);return true;
  }
  // Must run directly inside the original button click for browser user gesture.
  if(isIOS() && typeof video.webkitEnterFullscreen==='function' && video.readyState>=1){
   try{video.webkitEnterFullscreen();update(true);return true;}
   catch(e){console.warn('iOS native video fullscreen unavailable:',e);}
  }
  const req=box.requestFullscreen||box.webkitRequestFullscreen;
  if(typeof req==='function'){
   try{
    const p=req.call(box);
    if(p?.catch)p.catch(()=>{if(!doc.fullscreenElement&&!doc.webkitFullscreenElement)enterTheater();});
    update(true);return true;
   }catch(e){console.warn('Element fullscreen unavailable:',e);}
  }
  // Some embedded iOS browsers disallow native fullscreen entirely.
  // This covers the website viewport, but cannot remove Safari browser chrome.
  return enterTheater();
 }


 // Flat SF-style vector symbols with distinct pastel strokes and no icon tiles.
 const mobileMorePaths={"multiview":"<rect x=\"3\" y=\"3\" width=\"7.5\" height=\"7.5\" rx=\"1.6\"/><rect x=\"13.5\" y=\"3\" width=\"7.5\" height=\"7.5\" rx=\"1.6\"/><rect x=\"3\" y=\"13.5\" width=\"7.5\" height=\"7.5\" rx=\"1.6\"/><rect x=\"13.5\" y=\"13.5\" width=\"7.5\" height=\"7.5\" rx=\"1.6\"/>","folders":"<path d=\"M3 7.5V6a2 2 0 0 1 2-2h4l2.1 2.5H19a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"/>","health":"<path d=\"M20.5 8.4c0 5-8.5 10.7-8.5 10.7S3.5 13.4 3.5 8.4a4.7 4.7 0 0 1 8.5-2.6 4.7 4.7 0 0 1 8.5 2.6Z\"/>","doctor":"<path d=\"M12 4v16M4 12h16\"/>","profiles":"<circle cx=\"12\" cy=\"7.5\" r=\"3.3\"/><path d=\"M5.3 21v-1.8a6.7 6.7 0 0 1 13.4 0V21Z\"/>","export":"<path d=\"M12 3v12m-4-4 4 4 4-4M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3\"/>","settings":"<circle cx=\"12\" cy=\"12\" r=\"3.3\"/><path d=\"M12 2v2.3M12 19.7V22M2 12h2.3M19.7 12H22M4.9 4.9l1.7 1.7m10.8 10.8 1.7 1.7m0-14.2-1.7 1.7M6.6 17.4l-1.7 1.7\"/>","download":"<path d=\"M12 3v12m-4-4 4 4 4-4M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3\"/>","cloud":"<path d=\"M7.8 18.7H6.6a4.5 4.5 0 0 1-.7-8.9 6.4 6.4 0 0 1 12.3 1.1 4 4 0 0 1-.7 7.8h-.8\"/><path d=\"M9 14l3-3 3 3M12 11v9\"/>","guide":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 10.5v6.2\"/><circle cx=\"12\" cy=\"7.4\" r=\".5\" fill=\"currentColor\" stroke=\"none\"/>"};
 function mobileMoreIcon(name){
  const p=mobileMorePaths[name]||mobileMorePaths.guide;
  return '<svg class="mobile-more-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 }
 if(root)root.OpenIPTVMobileMoreIcon=mobileMoreIcon;

 // Mobile has five navigation destinations; all advanced pages remain reachable
 // through a dialog, using the app's existing page and permission handlers.
 function setupMobileNavigation(){
  if(!doc?.createElement)return;
  const sidebar=doc.getElementById('appSidebar');
  if(!sidebar||doc.getElementById('iptvMobileMoreTrigger'))return;
  const primary=[['tv','TV'],['fav','Yêu thích'],['epg','Lịch'],['sources','Nguồn']];
  for(const [page,label] of primary){
   const nav=sidebar.querySelector('.nav[data-page="'+page+'"]');
   if(!nav)continue;
   if(!nav.querySelector('.mobile-tab-caption')){
    const caption=doc.createElement('span');
    caption.className='mobile-tab-caption';
    caption.textContent=label;
    caption.setAttribute('aria-hidden','true');
    nav.append(caption);
   }
   nav.setAttribute('aria-label',label);
  }
  const more=doc.createElement('button');
  more.type='button';
  more.id='iptvMobileMoreTrigger';
  more.className='nav mobile-more-trigger';
  more.setAttribute('aria-label','Thêm tính năng');
  more.setAttribute('aria-controls','iptvMobileMoreOverlay');
  more.setAttribute('aria-expanded','false');
  more.innerHTML='<span class="macos-nav-symbol" aria-hidden="true">⋯</span><span class="mobile-tab-caption" aria-hidden="true">Thêm</span>';
  sidebar.append(more);
  const overlay=doc.createElement('div');
  overlay.id='iptvMobileMoreOverlay';
  overlay.className='mobile-more-overlay';
  overlay.hidden=true;
  overlay.innerHTML=`
   <div class="mobile-more-backdrop" data-mobile-more-close="true"></div>
   <section class="mobile-more-panel" role="dialog" aria-modal="true" aria-labelledby="iptvMobileMoreHeading">
    <header class="mobile-more-heading"><h2 id="iptvMobileMoreHeading">Thêm tính năng</h2><button type="button" class="mobile-more-close" aria-label="Đóng menu" data-mobile-more-close="true">✕</button></header>
    <div class="mobile-more-grid">
     <button type="button" class="mobile-more-action" data-mobile-more-page="multiview">${mobileMoreIcon('multiview')}MultiView</button>
     <button type="button" class="mobile-more-action" data-mobile-more-page="folders">${mobileMoreIcon('folders')}Thư mục</button>
     <button type="button" class="mobile-more-action" data-mobile-more-page="health">${mobileMoreIcon('health')}Sức khỏe kênh</button>
     <button type="button" class="mobile-more-action" data-mobile-more-page="doctor">${mobileMoreIcon('doctor')}IPTV Doctor</button>
     <button type="button" class="mobile-more-action" data-mobile-more-page="profiles">${mobileMoreIcon('profiles')}Hồ sơ</button>
     <button type="button" class="mobile-more-action" data-mobile-more-click="exportNav">${mobileMoreIcon('export')}Xuất M3U</button>
     <button type="button" class="mobile-more-action" data-mobile-more-page="settings">${mobileMoreIcon('settings')}Cài đặt</button>
     <button type="button" class="mobile-more-action" data-mobile-more-click="cloudAccountQuick">${mobileMoreIcon('cloud')}Tài khoản & đồng bộ</button>
     <a class="mobile-more-action" href="huong-dan.html" target="_blank" rel="noopener noreferrer">${mobileMoreIcon('guide')}Hướng dẫn Web</a>
    </div>
   </section>`;
  overlay.dataset.motion='closed';overlay.inert=true;
  doc.body.append(overlay);
  const closeButton=overlay.querySelector('.mobile-more-close');
  const MORE_CLOSE_MS=245;
  let closeTimer=null,keyboardMenu=false;
  function syncActive(){
   const active=sidebar.querySelector('.nav[data-page].active');
   const page=active?.dataset?.page||'tv';
   const isPrimary=primary.some(row=>row[0]===page);
   more.classList.toggle('active',!isPrimary||(!overlay.hidden&&overlay.dataset.motion==='open'));
  }
  function clearCloseTimer(){
   if(closeTimer!==null){root.clearTimeout(closeTimer);closeTimer=null;}
  }
  function focusWithoutScroll(node){
   try{node?.focus({preventScroll:true});}catch{node?.focus();}
  }
  function setInputMode(keyboard){
   keyboardMenu=keyboard;
   more.dataset.inputMode=keyboard?'keyboard':'pointer';
   overlay.dataset.inputMode=more.dataset.inputMode;
  }
  function close(restoreFocus=true){
   if(overlay.hidden)return;
   const hide=()=>{
    clearCloseTimer();
    if(overlay.contains(doc.activeElement))doc.activeElement?.blur();
    overlay.inert=true;overlay.hidden=true;overlay.dataset.motion='closed';
    more.setAttribute('aria-expanded','false');syncActive();
    if(restoreFocus&&isMobile()&&keyboardMenu)focusWithoutScroll(more);
    else if(doc.activeElement===more)more.blur();
   };
   if(!restoreFocus||!isMobile()||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches){hide();return;}
   if(overlay.dataset.motion==='closing')return;
   overlay.dataset.motion='closing';
   more.setAttribute('aria-expanded','false');syncActive();
   if(overlay.contains(doc.activeElement))doc.activeElement?.blur();
   overlay.inert=true;
   closeTimer=root.setTimeout(hide,MORE_CLOSE_MS);
  }
  function open(keyboard=false){
   if(!isMobile())return;
   clearCloseTimer();setInputMode(keyboard);
   // The closed layer stays mounted; no forced synchronous layout on tap.
   overlay.hidden=false;overlay.inert=false;
   overlay.dataset.motion='open';
   more.setAttribute('aria-expanded','true');syncActive();
   if(keyboard)focusWithoutScroll(closeButton);
   else if(doc.activeElement===more)more.blur();
  }
  doc.addEventListener('keydown',event=>{
   if(!isMobile()||event.key!=='Tab')return;
   setInputMode(true);
   if(!overlay.hidden&&overlay.dataset.motion==='open'&&!overlay.contains(doc.activeElement)){
    event.preventDefault();focusWithoutScroll(closeButton);
   }
  },true);
  more.addEventListener('keydown',event=>{
   if(event.key==='Enter'||event.key===' ')setInputMode(true);
  });
  more.addEventListener('click',event=>{
   const keyboard=event.isTrusted&&event.detail===0;
   setInputMode(keyboard);
   if(overlay.hidden||overlay.dataset.motion==='closing')open(keyboard);
   else close();
  });
  // Utility dialogs must replace this sheet, not overlap its exit animation.
  overlay.addEventListener('openiptv:close-more',()=>close(false));
  overlay.addEventListener('click',event=>{
   if(event.detail>0)setInputMode(false);
   if(event.target.closest('[data-mobile-more-close]')){close();return;}
   const action=event.target.closest('[data-mobile-more-page],[data-mobile-more-click]');
   if(!action)return;
   const page=action.dataset.mobileMorePage;
   const clickId=action.dataset.mobileMoreClick;
   const destination=page?sidebar.querySelector('.nav[data-page="'+page+'"]'):doc.getElementById(clickId);
   close(false);
   destination?.click();
   syncActive();
  });
  overlay.addEventListener('keydown',event=>{
   setInputMode(true);
   if(event.key==='Escape'){event.preventDefault();close();return;}
   if(event.key!=='Tab')return;
   const focusable=[...overlay.querySelectorAll('button,a[href]')].filter(x=>!x.disabled);
   if(!focusable.length)return;
   const first=focusable[0],last=focusable[focusable.length-1];
   if(event.shiftKey&&doc.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&doc.activeElement===last){event.preventDefault();first.focus();}
  });
  // Mobile Safari can consume the first tap as a hover, especially while
  // a native PiP window is present. Dispatch exactly one click from a
  // completed tap, preserving user activation for the existing PiP handler.
  const tapSelector='.nav:is([data-page="tv"],[data-page="fav"],[data-page="epg"],[data-page="sources"],.mobile-more-trigger)';
  let tap=null,lastTap=null;
  const tabAt=target=>target?.closest?.(tapSelector);
  sidebar.addEventListener('touchstart',event=>{
   tap=null;lastTap=null;
   if(!isMobile()||event.touches.length!==1)return;
   const button=tabAt(event.target),t=event.touches[0];
   if(!button||button.disabled)return;
   tap={button,id:t.identifier,x:t.clientX,y:t.clientY};
  },{passive:true});
  sidebar.addEventListener('touchmove',event=>{
   if(!tap)return;
   const t=Array.from(event.touches).find(t=>t.identifier===tap.id);
   if(event.touches.length!==1||!t||Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>12)tap=null;
  },{passive:true});
  sidebar.addEventListener('touchcancel',()=>{tap=null;},{passive:true});
  sidebar.addEventListener('touchend',event=>{
   const start=tap;tap=null;
   if(!start||!isMobile()||event.touches.length||!event.cancelable)return;
   const t=Array.from(event.changedTouches).find(t=>t.identifier===start.id);
   if(!t||Math.hypot(t.clientX-start.x,t.clientY-start.y)>12)return;
   if(tabAt(doc.elementFromPoint(t.clientX,t.clientY))!==start.button||start.button.disabled)return;
   event.preventDefault();
   lastTap={button:start.button,at:Date.now()};
   start.button.click();
  },{passive:false});
  // Guard compatibility clicks before the document-level PiP listener.
  doc.addEventListener('click',event=>{
   if(isMobile()&&event.isTrusted&&event.detail>0&&lastTap&&
      Date.now()-lastTap.at<500&&tabAt(event.target)===lastTap.button){
    lastTap=null;event.preventDefault();event.stopImmediatePropagation();
   }
  },true);
  sidebar.addEventListener('click',event=>{
   if(event.target.closest('.nav[data-page]')){close(false);syncActive();}
  });
  if(typeof root.MutationObserver==='function'){
   const observer=new root.MutationObserver(syncActive);
   for(const nav of sidebar.querySelectorAll('.nav[data-page]'))
    observer.observe(nav,{attributes:true,attributeFilter:['class']});
  }
  root.addEventListener?.('resize',()=>{if(!isMobile())close(false);});
  syncActive();
 }
 if(doc){
  syncDevice();
  setupMobileNavigation();
  setupTaskDock();
  if(isIOS())doc.documentElement?.classList.add('web-is-ios');
  root.addEventListener?.('resize',syncDevice,{passive:true});
  root.addEventListener?.('pageshow',syncDevice,{passive:true});
  doc.addEventListener?.('DOMContentLoaded',syncDevice,{once:true});
  root.addEventListener?.('orientationchange',syncDevice,{passive:true});
  root.visualViewport?.addEventListener?.('resize',syncDevice,{passive:true});
  doc.addEventListener('fullscreenchange',()=>{
   const {box}=elements();update(doc.fullscreenElement===box);
  });
  doc.getElementById('video')?.addEventListener?.('webkitendfullscreen',()=>update(false));
  doc.getElementById('video')?.addEventListener?.('webkitbeginfullscreen',()=>update(true));
  // Existing Player UX exits standard fullscreen; intercept only our fallback.
  root.addEventListener?.('click',event=>{
   if(!event.target?.closest?.('#fsExit'))return;
   if(exitTheater()){event.preventDefault?.();event.stopImmediatePropagation?.();}
  },true);
  doc.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&exitTheater())event.preventDefault?.();
  });
  for(const nav of doc.querySelectorAll?.('.sidebar .nav')||[]){
   if(!nav.getAttribute('aria-label'))nav.setAttribute('aria-label',nav.textContent.trim());
  }
 }
 return Object.freeze({isMobile,isIOS,isHandheld,syncDevice,toggle,enterTheater,exitTheater});
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* web-snapshot-batch.js 4963300c802d40452077a0f15b19c566a96ab61d */
try { (function(){
'use strict';
/* Web-only snapshot planner: never truncate a playlist by an arbitrary batch cap. */
(function(factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(typeof window!=='undefined')window.OpenIPTVSnapshotBatch=api;
})(function(){
 function plan(channels,snapshots,skipExisting){
  const pending=[],seen=new Set();
  let skipped=0;
  for(const channel of Array.isArray(channels)?channels:[]){
   const url=typeof channel?.url==='string'?channel.url:'';
   if(!url||seen.has(url)){skipped++;continue;}
   seen.add(url);
   const old=snapshots?.[url];
   if(skipExisting&&(old?.data||old?.file)){skipped++;continue;}
   pending.push(channel);
  }
  return {pending,skipped,total:pending.length+skipped};
 }
 function isStorageFull(error){
  return /Không đủ dung lượng lưu Snapshot|QuotaExceededError|quota.exceeded|storage.full/i.test(
   String(error?.name||'')+' '+String(error?.message||error||''));
 }
 return Object.freeze({plan,isStorageFull});
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* web-recent-channels.js 6cbc92326b59e93d9f28992de788ddc52d08de1c */
try { (function(){
'use strict';
// Web only: bounded recent channel history, stored with normal IPTV settings.
(function(build){
 const api=build();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(typeof window!=='undefined')window.OpenIPTVRecentChannels=api;
})(function(){
 const LIMIT=24;
 function normalize(value){
  if(!Array.isArray(value))return [];
  const seen=new Set(),result=[];
  for(const raw of value){
   if(typeof raw!=='string'||!raw||raw.length>512||seen.has(raw))continue;
   seen.add(raw);result.push(raw);
   if(result.length>=LIMIT)break;
  }
  return result;
 }
 function push(history,id){
  if(typeof id!=='string'||!id||id.length>512)return normalize(history);
  return normalize([id,...normalize(history)]);
 }
 function select(history,channels){
  const available=new Map((Array.isArray(channels)?channels:[]).map(c=>[c.id,c]));
  return normalize(history).map(id=>available.get(id)).filter(Boolean);
 }
 return Object.freeze({LIMIT,normalize,push,select});
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* web-channel-search.js 528569fc732ae1fa80a0a67b793cb9c6442f9efa */
try { (function(){
'use strict';
/* Web channel search: diacritics-insensitive, typo-tolerant and XMLTV-aware.
 * Never changes M3U/EPG or creates remote network requests. EPG is indexed
 * once per guide revision, rather than rescanned on every keystroke. */
(function(root,build){
 const api=build();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.OpenIPTVChannelSearch=api;
})(typeof window!=='undefined'?window:null,function(){
 const emptyIndex={byId:new Map(),aliases:new Map()};
 const cache=new WeakMap();
 function normalize(text){
  return String(text||'').normalize('NFD')
   .replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D')
   .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
 }
 function compact(text){return normalize(text).replace(/\s+/g,'');}
 function words(text){return normalize(text).split(' ').filter(Boolean);}
 function tidy(text){
  return normalize(text).replace(/\b(?:hd|fhd|uhd|4k|1080p|720p)\b/g,'').replace(/\s+/g,'');
 }
 function distance(a,b,limit=1){
  if(a===b)return 0;
  if(!a||!b||Math.abs(a.length-b.length)>limit)return limit+1;
  // Bounded Damerau-Levenshtein, including adjacent swapped letters.
  const matrix=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));
  for(let i=0;i<=a.length;i++)matrix[i][0]=i;
  for(let j=0;j<=b.length;j++)matrix[0][j]=j;
  for(let i=1;i<=a.length;i++){
   let min=limit+1;
   for(let j=1;j<=b.length;j++){
    let cost=a[i-1]===b[j-1]?0:1;
    let value=Math.min(matrix[i-1][j]+1,matrix[i][j-1]+1,matrix[i-1][j-1]+cost);
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])value=Math.min(value,matrix[i-2][j-2]+1);
    matrix[i][j]=value;
    if(value<min)min=value;
   }
   if(min>limit)return limit+1;
  }
  return matrix[a.length][b.length];
 }
 function near(queryTokens,textTokens){
  if(!queryTokens.length||!textTokens.length)return false;
  const set=new Set(textTokens);
  const allowShort=queryTokens.length>1;
  return queryTokens.every(q=>{
   if(set.has(q)||textTokens.some(t=>t.startsWith(q)&&q.length>=3))return true;
   if(q.length<(allowShort?2:4))return false;
   const edits=q.length>=8?2:1;
   return textTokens.some(t=>Math.abs(t.length-q.length)<=edits&&distance(q,t,edits)<=edits);
  });
 }
 function indexGuide(guide,now=Date.now()){
  if(!guide||!Array.isArray(guide.programmes))return emptyIndex;
  const programmes=guide.programmes;
  const hour=Math.floor(now/3600000);
  const old=cache.get(guide);
  if(old&&old.programmes===programmes&&old.count===programmes.length&&old.hour===hour)return old.index;
  const byId=new Map(),aliases=new Map();
  const min=now-3600000,max=now+8*86400000;
  // Only future/current titles from the bounded XMLTV schedule are indexed.
  for(const programme of programmes){
   if(!programme||typeof programme.id!=='string'||!programme.id||typeof programme.title!=='string')continue;
   if(!Number.isFinite(programme.start)||!Number.isFinite(programme.end)||programme.end<min||programme.start>max)continue;
   let bucket=byId.get(programme.id);
   if(!bucket){bucket={entries:[],text:'',tokens:[]};byId.set(programme.id,bucket);}
   if(bucket.entries.length>=650)continue;
   const text=normalize(programme.title+' '+String(programme.description||'').slice(0,96));
   if(!text)continue;
   bucket.entries.push({title:programme.title,start:programme.start,end:programme.end,text,tokens:words(text)});
  }
  for(const bucket of byId.values()){
   bucket.text=bucket.entries.map(p=>p.text).join(' | ');
   bucket.tokens=[...new Set(bucket.entries.flatMap(p=>p.tokens))];
  }
  for(const [id,labels] of Object.entries(guide.aliasesById||{})){
   const candidates=[id,...(Array.isArray(labels)?labels:[])];
   for(const label of candidates){const key=tidy(label);if(key&&!aliases.has(key))aliases.set(key,id);}
  }
  const index={byId,aliases};
  cache.set(guide,{programmes,count:programmes.length,hour,index});
  return index;
 }
 function programmeBucket(index,guide,channel){
  const mapping=guide?.manualMappings?.[channel.id];
  const tvg=String(channel.tvgId||'');
  const names=guide?.names||{};
  const lookup=[mapping,tvg,names[tidy(tvg)],names[tidy(channel.name)],index.aliases.get(tidy(tvg)),index.aliases.get(tidy(channel.name))];
  for(const id of lookup){if(id&&index.byId.has(id))return index.byId.get(id);}
  return null;
 }
 function exactProgramme(bucket,query,queryTokens){
  if(!bucket)return null;
  if(!bucket.text.includes(query)){
   // Match all words in the SAME programme; never combine unrelated titles.
   return bucket.entries.find(entry=>queryTokens.every(w=>entry.tokens.some(t=>t===w||t.startsWith(w)&&w.length>=3)))||null;
  }
  return bucket.entries.find(entry=>entry.text.includes(query))||
   bucket.entries.find(entry=>queryTokens.every(w=>entry.tokens.some(t=>t===w||t.startsWith(w)&&w.length>=3)))||null;
 }
 function approximateProgramme(bucket,queryTokens){
  if(!bucket)return null;
  if(!near(queryTokens,bucket.tokens))return null;
  return bucket.entries.find(entry=>near(queryTokens,entry.tokens))||null;
 }
 function search(channels,query,guide,{clock=Date.now(),categoryFor=null}={}){
  const list=Array.isArray(channels)?channels:[];
  const q=normalize(query),qcompact=compact(query),qTokens=words(query);
  if(!q)return {channels:list,matches:new Map(),approximate:false,usedEPG:false};
  const index=indexGuide(guide,clock);
  const exact=[],candidates=[],fuzzy=[],matches=new Map();
  let usedEPG=false;
  for(const channel of list){
   const title=normalize(channel.name),group=normalize(channel.group);
   const id=normalize(channel.tvgId);
   const extra=typeof categoryFor==='function'?normalize(categoryFor(channel)):'';
   const metadata=[title,group,id,extra].filter(Boolean);
   const exactMeta=metadata.some(text=>text.includes(q))||
    (qcompact.length>=3&&metadata.some(text=>text.replace(/\s+/g,'').includes(qcompact)))||
    qTokens.every(t=>metadata.some(text=>words(text).some(w=>w===t||w.startsWith(t)&&t.length>=3)));
   const bucket=programmeBucket(index,guide,channel);
   const programme=exactProgramme(bucket,q,qTokens);
   if(exactMeta||programme){
    const match={type:exactMeta?'channel':'epg',programme:programme?.title||'',start:programme?.start||0};
    exact.push(channel);matches.set(String(channel.id),match);
    if(programme)usedEPG=true;
    continue;
   }
   candidates.push({channel,metadata,bucket});
  }
  // Do not run fuzzy edit-distance calculations at all when exact matches exist.
  if(exact.length)return {channels:exact,matches,approximate:false,usedEPG};
  for(const {channel,metadata,bucket} of candidates){
   const metadataTokens=[...new Set(metadata.flatMap(words))];
   if(near(qTokens,metadataTokens)){
    fuzzy.push({channel,match:{type:'near',programme:'',start:0}});
    continue;
   }
   const nearby=approximateProgramme(bucket,qTokens);
   if(nearby)fuzzy.push({channel,match:{type:'near-epg',programme:nearby.title,start:nearby.start}});
  }
  return {channels:fuzzy.map(x=>x.channel),matches:new Map(fuzzy.map(x=>[String(x.channel.id),x.match])),
   approximate:fuzzy.length>0,usedEPG:fuzzy.some(x=>x.match.type==='near-epg')};
 }
 return Object.freeze({normalize,compact,words,distance,near,indexGuide,search});
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* web-playback-libs.js 0798b6af6adf00bbed04ba46e38192884303077c */
try { (function(){
'use strict';
/* Keep the two large decoders off the Web startup path. Fetch only when a
 * stream actually requires them, once per browser tab, from THIS origin. */
(function(root,create){
 const api=create(root);
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.OpenIPTVPlaybackLibs=api;
})(typeof window!=='undefined'?window:null,function(root){
 const sources={hls:{file:'hls.min.js',global:'Hls'},dash:{file:'dash.all.min.js',global:'dashjs'},mpegts:{file:'mpegts.min.js',global:'mpegts'}};
 const inFlight=new Map();
 function load(kind){
  const entry=sources[kind];
  if(!entry)return Promise.reject(Error('Unsupported playback library: '+kind));
  if(root?.[entry.global])return Promise.resolve(root[entry.global]);
  if(inFlight.has(kind))return inFlight.get(kind);
  if(!root?.document?.head)return Promise.reject(Error('Playback loader requires a browser document'));
  const promise=new Promise((resolve,reject)=>{
   const script=root.document.createElement('script');
   script.src=entry.file;script.async=true;script.fetchPriority='high';
   let timer;
   const fail=reason=>{
    clearTimeout(timer);
    script.onload=null;script.onerror=null;
    if(script.remove)script.remove();
    inFlight.delete(kind);
    reject(Error(reason));
   };
   script.onload=()=>{
    if(root[entry.global]){clearTimeout(timer);script.onload=null;script.onerror=null;resolve(root[entry.global]);}
    else fail('Decoder did not initialize: '+entry.file);
   };
   script.onerror=()=>fail('Không tải được thư viện phát video nội bộ: '+entry.file);
   timer=setTimeout(()=>fail('Hết thời gian tải thư viện phát: '+entry.file),15000);
   root.document.head.appendChild(script);
  });
  inFlight.set(kind,promise);
  return promise;
 }
 return Object.freeze({load});
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }
