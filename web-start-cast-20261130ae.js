/* Generated startup bundle; original source files remain authoritative. */
/* web-cast-icons.js 2123a3c526940eff4641e909d30ca59c04cd48fc */
try { (function(){
'use strict';
/* Open IPTV Pro Web Cast icons — one self-contained, deterministic inline-SVG source.
 * The Cast silhouette follows the familiar Material-style screen + bottom-left arcs.
 * No icon fonts, emoji, data-URI masks or pseudo-element icons. Keep this source
 * shared by the player control, Cast modal, and the standalone TV receiver.
 */
(function(root){
 if(!root?.document)return;
 const doc=root.document, NS='http://www.w3.org/2000/svg';
 const ICONS=Object.freeze({
  cast:{fill:true,paths:[
   'M1 18v3h3c0-1.66-1.34-3-3-3z',
   'M1 14v2c2.76 0 5 2.24 5 5h2c0-3.87-3.13-7-7-7z',
   'M1 10v2c4.97 0 9 4.03 9 9h2C12 14.92 7.08 10 1 10z',
   'M1 3v5h2V5h18v14h-7v2h7c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2H3C1.9 3 1 3.9 1 5z'
  ]},
  airplay:{fill:false,paths:['M6 4h12a2 2 0 0 1 2 2v9','M4 15V6a2 2 0 0 1 2-2','M12 13l5.7 7.2H6.3L12 13z']},
  pair:{fill:false,paths:['M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z','M9 22h6','M12 19v3','M10.5 11l3-0.1','M9.75 8.5h-0.5a2.5 2.5 0 0 0 0 5h1.5','M13.25 8.5h1.5a2.5 2.5 0 0 1 0 5h-.5']},
  search:{fill:false,paths:['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z','M21 21l-4.35-4.35']},
  link:{fill:false,paths:['M10 13a5 5 0 0 0 7.1 0l3-3a5 5 0 1 0-7.1-7.1l-1.7 1.7','M14 11a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7']},
  copy:{fill:false,paths:['M8 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3','M10 2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z']},
  play:{fill:true,paths:['M8 5.5a1 1 0 0 1 1.52-.85l10.1 6.5a1 1 0 0 1 0 1.7l-10.1 6.5A1 1 0 0 1 8 18.5z']},
  pause:{fill:true,paths:['M6 5h4v14H6z','M14 5h4v14h-4z']},
  stop:{fill:true,paths:['M6 6h12v12H6z']},
  close:{fill:false,paths:['M18 6 6 18','M6 6l12 12']},
  refresh:{fill:false,paths:['M20 11a8 8 0 0 0-14-5L4 8','M4 4v4h4','M4 13a8 8 0 0 0 14 5l2-2','M20 20v-4h-4']},
  check:{fill:false,paths:['M20 6 9 17l-5-5']}
 });
 function svg(name){
  const def=ICONS[name];
  if(!def)throw Error('Unsupported Open IPTV Cast icon: '+name);
  const el=doc.createElementNS(NS,'svg');
  el.setAttribute('data-iptv-svg-icon',name);
  el.setAttribute('class','oip-cast-svg');
  el.setAttribute('viewBox','0 0 24 24');
  el.setAttribute('width','24');el.setAttribute('height','24');
  el.setAttribute('aria-hidden','true');el.setAttribute('focusable','false');
  el.setAttribute('fill',def.fill?'currentColor':'none');
  if(!def.fill){
   el.setAttribute('stroke','currentColor');
   el.setAttribute('stroke-width','1.9');
   el.setAttribute('stroke-linecap','round');
   el.setAttribute('stroke-linejoin','round');
  }
  for(const d of def.paths){const p=doc.createElementNS(NS,'path');p.setAttribute('d',d);el.appendChild(p);}
  return el;
 }
 function replace(el,name,label){
  if(!el)return;
  if(el.firstElementChild?.getAttribute?.('data-iptv-svg-icon')===name &&
    (label===undefined || el.textContent.trim()===label))return;
  if(label===undefined)el.replaceChildren(svg(name));
  else el.replaceChildren(svg(name),doc.createTextNode(label));
 }
 function ensurePlayerButton(){
  const button=doc.getElementById('castBtn');
  if(!button)return;
  const icon=button.querySelector(':scope > svg[data-iptv-svg-icon="cast"]');
  const label=button.querySelector(':scope > .cast-label');
  if(!icon){
   // app.js can replace textContent at any time. Recreate the exact same SVG.
   const newIcon=svg('cast');
   const caption=label||doc.createElement('span');
   if(!label){caption.className='cast-label';caption.textContent='Cast / AirPlay';}
   button.replaceChildren(newIcon,caption);
  }else{
   // Old direct text glyphs are removed by web-player-icons.js, but this also
   // runs when that module is skipped or loaded after another player rewrite.
   for(const child of Array.from(button.childNodes))
    if(child.nodeType===3 && child.textContent.trim())button.removeChild(child);
  }
  button.setAttribute('aria-label','Cast / AirPlay lên TV');
  button.setAttribute('title','Cast / AirPlay lên TV');
 }
 let observer=null;
 function watchPlayerButton(){
  const button=doc.getElementById('castBtn');
  if(!button||observer)return;
  ensurePlayerButton();
  if(typeof root.MutationObserver==='function'){
   observer=new root.MutationObserver(()=>{
    if(!button.querySelector(':scope > svg[data-iptv-svg-icon="cast"]'))ensurePlayerButton();
   });
   observer.observe(button,{childList:true});
  }
 }
 function decorateModal(panel){
  if(!panel)return;
  const map=[
   ['.cx-icon','cast'],['#cxTabPair','pair','Ghép đôi TV'],
   ['#cxTabCast','cast','Google Cast'],['#cxTabAir','airplay','AirPlay'],
   ['#cxPaneCast .cx-featureicon','cast'],['#cxPaneAir .cx-featureicon','airplay'],
   ['#cxCopyTv','copy','Sao chép'],['#cxCopyTvOriginal','copy','Sao chép'],['#cxConnect','link','Kết nối'],
   ['#cxRemotePlay','play','Phát lên TV'],['#cxRemotePause','pause','Tạm dừng'],
   ['#cxRemoteResume','play','Tiếp tục'],['#cxRemoteStop','stop','Dừng'],
   ['#cxCastScan','search','Tìm thiết bị'],['#cxCastPlay','play','Phát trên TV'],
   ['#cxCastStop','stop','Dừng'],['#cxAirOpen','airplay','Chọn TV bằng AirPlay'],
   ['#cxClose','close']
  ];
  for(const [selector,name,label] of map)replace(panel.querySelector(selector),name,label);
  const brand=panel.querySelector('.cx-tvlogo');
  if(brand)replace(brand,'cast','OPEN IPTV PRO · TV');
 }
 function decorateTv(){
  const map=[
   ['.tv-pill','cast','OPEN IPTV PRO · TV'],
   ['#tvNewPin','refresh','Tạo mã mới'],['#tvAllow','check','Cho phép kết nối'],
   ['#tvDeny','close','Từ chối'],['#tvLocalPlay','play','Phát trên TV'],
   ['#tvLocalPause','pause','Tạm dừng']
  ];
  for(const [selector,name,label] of map)replace(doc.querySelector(selector),name,label);
 }
 watchPlayerButton();
 if(doc.querySelector('.iptv-tv-body'))decorateTv();
 root.OpenIPTVCastIcons=Object.freeze({svg,replace,ensurePlayerButton,watchPlayerButton,decorateModal,decorateTv,names:Object.keys(ICONS)});
})(typeof window==='undefined'?null:window);

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* web-cast-sender.js 1ff3c4e07072f6ba33298df1aa63342b8f691a76 */
try { (function(){
'use strict';
/* Browser-only Google Cast Web Sender and Safari AirPlay adapter.
 * Electron continues using its native Bonjour/mDNS + LAN relay in cast-ui.js.
 * The browser never claims to expose native device discovery or a local relay.
 */
(function(root){
 if(!root?.document || root.streamleaf?.castDiscover)return;
 const doc=root.document, $=id=>doc.getElementById(id);
 const SDK='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
 let context=null, sdkFailed=false, initialized=false, source='', channel=null, active=false, busy=false, remotePaused=false,queuedChannel=false;
 const el=id=>$(id);
 const video=()=>el('video');
 const validSource=value=>{
  try{const u=new URL(String(value||''),root.location?.href);
   if(!/^https?:$/.test(u.protocol)||u.username||u.password)return '';
   if(/^(localhost|127\.|0\.0\.0\.0$|\[::1\]$)/i.test(u.hostname))return '';
   return u.href;
  }catch{return '';}
 };
 const setStatus=(message,error=false)=>{
  const node=el('castStatus');
  if(node){node.textContent=message;node.classList.toggle('cast-error',!!error);}
  root.OpenIPTVWebCastV2?.setCastFeedback?.(message,!!error);
 };
 const currentSession=()=>context?.getCurrentSession?.()||null;
 const getName=session=>session?.getCastDevice?.()?.friendlyName||'TV đã kết nối';
 const isAppleMobile=()=>/iPhone|iPad|iPod/i.test(root.navigator?.userAgent||'')||
  (/Macintosh/i.test(root.navigator?.userAgent||'')&&Number(root.navigator?.maxTouchPoints||0)>1);
 const isMac=()=>/Macintosh|Mac OS X/i.test(root.navigator?.userAgent||'');
 const isSafari=()=>/Safari/i.test(root.navigator?.userAgent||'')&&!/Chrome|Chromium|CriOS|Edg|OPR/i.test(root.navigator?.userAgent||'');
 // Chrome on macOS RemotePlayback.prompt can mean Google Cast, not Apple AirPlay.
 // iOS Chrome uses WebKit; gate by genuine picker rather than a Chrome remote prompt.
 const hasAirPlay=()=>!!(video()&&(isSafari()||isAppleMobile())&&
   (typeof video().webkitShowPlaybackTargetPicker==='function'||
    (isSafari()&&typeof video().remote?.prompt==='function')));
 function selectDevice(){
  const select=el('castDevices');if(!select)return;
  const session=currentSession();
  select.replaceChildren();
  if(session){const option=new Option(getName(session),'connected');select.add(option);select.value='connected';}
  else select.add(new Option(initialized?'Chọn TV bằng nút Tìm TV':'Đang khởi tạo Google Cast',''));
  select.disabled=true; // The Google Cast SDK owns device selection; HTML must not imply LAN scanning.
 }
 function sync(){
  const session=currentSession();
  const scan=el('castScan'),play=el('castPlay'),stop=el('castStop');
  if(scan)scan.disabled=!initialized||busy;
  if(play)play.disabled=!initialized||busy;
  if(stop)stop.disabled=!session||busy;
  selectDevice();
  root.OpenIPTVWebCastV2?.syncCast?.();
 }
 function initCast(){
  if(initialized||!root.cast?.framework?.CastContext||!root.chrome?.cast?.media)return false;
  try{
   const framework=root.cast.framework, chromeCast=root.chrome.cast;
   context=framework.CastContext.getInstance();
   context.setOptions({
    receiverApplicationId:chromeCast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
    autoJoinPolicy:chromeCast.AutoJoinPolicy?.ORIGIN_SCOPED
   });
   initialized=true;sdkFailed=false;
   if(framework.CastContextEventType?.SESSION_STATE_CHANGED)
    context.addEventListener(framework.CastContextEventType.SESSION_STATE_CHANGED,()=>{
     sync();
     const session=currentSession();
     if(session)setStatus('Đã kết nối '+getName(session)+'. Nhấn Phát trên TV để gửi kênh đang xem.');
     else if(active){active=false;setStatus('Đã ngắt kết nối Google Cast.');}
    });
   sync();
   setStatus('Google Cast đã sẵn sàng. Nhấn Tìm TV để chọn Chromecast / Google TV.');
   return true;
  }catch(error){sdkFailed=true;setStatus('Không khởi tạo được Google Cast: '+String(error?.message||error),true);return false;}
 }
 const previousCallback=root.__onGCastApiAvailable;
 root.__onGCastApiAvailable=function(available){
  if(typeof previousCallback==='function')try{previousCallback(available);}catch{}
  if(available)initCast();
  else{sdkFailed=true;sync();setStatus('Trình duyệt không hỗ trợ Google Cast. Trong Chrome có thể thử menu ⋮ > Truyền.',true);}
 };
 function loadSdk(){
  if(root.cast?.framework?.CastContext){initCast();return;}
  if(!doc.head?.appendChild)return;
  const script=doc.createElement('script');
  script.async=true;script.src=SDK;script.dataset.iptvCastSdk='true';
  script.onerror=()=>{sdkFailed=true;sync();setStatus('Không tải được Google Cast SDK. Kiểm tra kết nối hoặc dùng menu Truyền của Chrome.',true);};
  doc.head.appendChild(script);
 }
 function airplayPicker(){
  const media=video();if(!media||!hasAirPlay())return false;
  media.disableRemotePlayback=false;
  media.setAttribute?.('x-webkit-airplay','allow');
  try{
   if(typeof media.webkitShowPlaybackTargetPicker==='function'){media.webkitShowPlaybackTargetPicker();return true;}
   if(typeof media.remote?.prompt==='function'){
    Promise.resolve(media.remote.prompt()).catch(error=>setStatus('Chưa thể chọn TV: '+String(error?.message||error),true));
    return true;
   }
  }catch(error){setStatus('Không mở được AirPlay: '+String(error?.message||error),true);}
  return false;
 }
 function renderBrowser(){
  el('castModal').dataset.airplayMobile='false';
  el('castModal').dataset.webCast='true';
  el('castTitle').textContent='Cast / AirPlay lên TV';
  el('castChannel').textContent=(channel?.name||'')+' · '+(channel?.group||'');
  const googleHint=el('castGoogleHint');
  if(googleHint)googleHint.textContent='Chromecast / Google TV: chọn TV bằng bộ chọn bảo mật của Chrome. TV và máy tính cần chung Wi-Fi. Không quét địa chỉ IP như ứng dụng Electron.';
  el('castScan').textContent='⌕ Tìm TV';
  el('castPlay').textContent='▶ Phát trên TV đã chọn';
  const airSection=el('airplaySection');
  airSection.classList.toggle('hidden',!hasAirPlay()&&!isAppleMobile()&&!isMac());
  el('airplayScan').hidden=true; // Bonjour discovery needs the Electron native process.
  el('airplayDeviceList').textContent=hasAirPlay()?'Safari tự hiển thị TV AirPlay trong bộ chọn; website không thể đọc danh sách Bonjour.':'AirPlay cần Safari trên Mac/iPhone/iPad. Nếu dùng Chrome, mở trang này trong Safari hoặc dùng Phản chiếu màn hình.';
  el('castAirplay').textContent=hasAirPlay()?'◉ Chọn TV bằng AirPlay':'◉ Hướng dẫn phát lên TV từ Chrome';
  el('castAirplay').disabled=false;
  el('airplayMobileHelp').hidden=hasAirPlay();
  const lanHint=el('castLanHint');
  if(lanHint)lanHint.textContent='Web không thể tạo máy chủ LAN như Electron. Có thể lấy URL luồng trực tiếp nếu TV tự mở được nguồn HTTP/HTTPS và bạn có quyền chia sẻ.';
  el('castLink').textContent='Lấy URL nguồn trực tiếp';
  el('castLink').disabled=!validSource(source);
  el('castCopy').disabled=true;
  el('castUrl').value='';
  sync();
  el('castModal').classList.remove('hidden');
  if(currentSession())setStatus('Đã kết nối '+getName(currentSession())+'. Nhấn Phát trên TV.');
  else if(initialized)setStatus('Nhấn Tìm TV để mở bộ chọn Google Cast của Chrome.');
  else setStatus(sdkFailed?'Không dùng được Google Cast SDK. Có thể dùng menu ⋮ > Truyền tab trong Chrome.':'Đang khởi tạo Google Cast SDK… Nếu không có thiết bị, hãy thử menu ⋮ > Truyền tab trong Chrome.',sdkFailed);
 }
 function open(ch,url){
  channel=ch;source=url||ch?.url||'';
  if(root.OpenIPTVWebCastV2?.open){root.OpenIPTVWebCastV2.open({channel:ch,source});return;}
  renderBrowser();
 }
 function castPicker(){
  if(!initialized||!context){setStatus('Google Cast chưa sẵn sàng. Dùng Chrome có hỗ trợ Cast, kiểm tra mạng và tải lại trang.',true);return Promise.resolve(null);}
  // Must call requestSession synchronously from a real click; browser requires user activation.
  let request;
  try{request=context.requestSession();}
  catch(error){setStatus('Không mở được bộ chọn Google Cast: '+String(error?.message||error),true);return Promise.resolve(null);}
  return Promise.resolve(request).then(()=>{
   const session=currentSession();
   sync();
   if(session)setStatus('Đã tìm thấy và kết nối '+getName(session)+'. Nhấn Phát trên TV.');
   else setStatus('Chưa chọn được TV. Hãy kiểm tra TV và Chrome cùng mạng Wi-Fi.',true);
   return session;
  }).catch(error=>{sync();setStatus('Chưa chọn TV: '+String(error?.message||error),true);return null;});
 }
 function scan(){return castPicker();}
 function mediaType(href){
  if(/\.m3u8?(?:$|[?#])/i.test(href))return 'application/x-mpegURL';
  if(/\.mpd(?:$|[?#])/i.test(href))return 'application/dash+xml';
  if(/\.mp4(?:$|[?#])/i.test(href))return 'video/mp4';
  if(/\.webm(?:$|[?#])/i.test(href))return 'video/webm';
  if(/\.ts(?:$|[?#])/i.test(href))return 'video/mp2t';
  return 'application/x-mpegURL';
 }
 // Retain user activation for requestSession; await only after calling it.
 async function play(){
  if(busy)return;
  const href=validSource(source);
  if(!href){setStatus('Luồng hiện tại là URL nội bộ/blob hoặc không phải HTTP(S). Web không thể relay luồng như Electron.',true);return;}
  if(!initialized){setStatus('Google Cast chưa sẵn sàng. Vui lòng dùng trình duyệt có hỗ trợ Google Cast.',true);return;}
  let session=currentSession();
  if(!session)session=await castPicker();
  if(!session)return;
  busy=true;sync();
  try{
   const chromeCast=root.chrome.cast;
   const media=new chromeCast.media.MediaInfo(href,mediaType(href));
   media.streamType=chromeCast.media.StreamType?.LIVE||'LIVE';
   if(typeof chromeCast.media.GenericMediaMetadata==='function'){
    media.metadata=new chromeCast.media.GenericMediaMetadata();
    media.metadata.title=String(channel?.name||'Open IPTV Pro').slice(0,120);
   }
   const request=new chromeCast.media.LoadRequest(media);
   request.autoplay=true;
   await session.loadMedia(request);
   active=true;remotePaused=false;
   root.document?.dispatchEvent?.(new root.CustomEvent('openiptv:remote-player-attached',{detail:{method:'cast'}}));
   setStatus('Đã gửi '+(channel?.name||'kênh')+' lên '+getName(session)+'. Nếu TV không phát, nguồn có thể bị giới hạn quyền truy cập hoặc codec.');
   video()?.pause?.();
  }catch(error){setStatus('Không phát được trên TV: '+String(error?.message||error),true);}
  finally{
   busy=false;sync();
   if(queuedChannel&&currentSession()){
    queuedChannel=false;
    // Multiple fast channel changes coalesce to the newest selected channel.
    void play();
   }
  }
 }
 async function stop(){
  if(!context||!currentSession())return;
  try{await Promise.resolve(context.endCurrentSession(true));active=false;remotePaused=false;sync();setStatus('Đã dừng phiên Google Cast trên TV.');}
  catch(error){setStatus('Không dừng được Cast: '+String(error?.message||error),true);}
 }
 function link(){
  const href=validSource(source);
  if(!href){setStatus('Nguồn không có URL HTTP/HTTPS trực tiếp để chia sẻ.',true);return;}
  el('castUrl').value=href;el('castCopy').disabled=false;
  setStatus('Đây là URL nguồn trực tiếp, KHÔNG phải máy chủ LAN. URL có thể chứa mã truy cập riêng; chỉ chia sẻ với thiết bị tin cậy.');
 }
 async function copy(){
  const input=el('castUrl');if(!input.value)return;
  try{await root.navigator.clipboard.writeText(input.value);setStatus('Đã sao chép URL nguồn.');}
  catch{input.focus?.();input.select?.();setStatus('Đã chọn URL; hãy sao chép thủ công.');}
 }
 function stopOnLocalStop(){if(!active)return Promise.resolve(false);return transportRemote('stop');} // Await receiver acknowledgement; retain the Cast session.
 function onChannelChanged(next,selectedUrl){
  if(!next)return;
  const wasDifferent=next.id!==channel?.id||(selectedUrl||next.url||'')!==source;
  channel=next;source=selectedUrl||next.url||source;
  root.OpenIPTVWebCastV2?.onChannelChanged?.(next,source);
  // Changing channels must replace the remote media, not disconnect the Cast session.
  if(wasDifferent&&currentSession()&&!root.OpenIPTVWebCastV2?.getStatus?.().pair){
   if(busy)queuedChannel=true;
   else void play();
  }
 }
 function initControls(){
  el('castScan')?.addEventListener('click',scan);
  el('castPlay')?.addEventListener('click',()=>{void play();});
  el('castAirplay')?.addEventListener('click',()=>{if(!airplayPicker())setStatus('Chrome trên Mac không mở được AirPlay Apple. Mở Trung tâm điều khiển > Phản chiếu màn hình > chọn TV cùng Wi-Fi; hoặc dùng Safari. Nếu TV có Google Cast, chọn tab Google Cast.',false);});
  el('castLink')?.addEventListener('click',link);
  el('castCopy')?.addEventListener('click',()=>{void copy();});
  el('castStop')?.addEventListener('click',()=>{void stop();});
 }
 initControls();
 loadSdk();
 const getAirplayState=()=>{
  const media=video();
  const connected=(isSafari()||(isAppleMobile()&&hasAirPlay()))&&!!(media&&(media.webkitCurrentPlaybackTargetIsWireless===true||
   media.remote?.state==='connected'));
  return {connected,name:connected?'AirPlay TV':''};
 };
 function initAirplayWatcher(){
  const media=video();if(!media)return;
  const update=()=>root.OpenIPTVWebCastV2?.syncAirplayState?.();
  media.addEventListener?.('webkitcurrentplaybacktargetiswirelesschanged',update);
  media.remote?.addEventListener?.('connect',update);
  media.remote?.addEventListener?.('disconnect',update);
  media.remote?.addEventListener?.('connecting',update);
  update();
 }
 async function transportRemote(action){
  const session=currentSession(),remote=session?.getMediaSession?.();
  if(!session||!remote||!['pause','resume','stop'].includes(action))return false;
  const method=action==='resume'?'play':action;
  const methodName=action==='resume'?'PlayRequest':action==='pause'?'PauseRequest':'StopRequest';
  const Request=root.chrome?.cast?.media?.[methodName];
  const request=typeof Request==='function'?new Request():{};
  try{
   await new Promise((resolve,reject)=>remote[method](request,resolve,reject));
   if(action==='stop')active=false;
   if(action==='pause')remotePaused=true;
   if(action==='resume')remotePaused=false;
   root.OpenIPTVWebCastV2?.syncCast?.();
   return true;
  }catch(error){setStatus('Không điều khiển được TV qua Google Cast: '+String(error?.message||error),true);return false;}
 }
 async function setReceiverVolume(level,muted){
  const session=currentSession();
  if(!session)return false;
  try{
   const amount=Math.max(0,Math.min(1,Number(level)||0));
   if(typeof session.setVolume==='function')await Promise.resolve(session.setVolume(amount));
   if(typeof session.setMute==='function')await Promise.resolve(session.setMute(!!muted));
   return true;
  }catch(error){setStatus('Không chỉnh được âm lượng Cast: '+String(error?.message||error),true);return false;}
 }
 initAirplayWatcher();
 const getState=()=>({initialized,connected:!!currentSession(),name:currentSession()?getName(currentSession()):'',active,remotePaused});
 root.OpenIPTVWebCast=Object.freeze({open,scan,play,stop,stopOnLocalStop,onChannelChanged,airplayPicker,canAirPlay:hasAirPlay,validSource,mediaType,getState,getAirplayState,transportRemote,setReceiverVolume});
})(typeof window==='undefined'?null:window);

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* cast-ui.js 4746448826ed6c8d4360f0b87a5670311e56f1e6 */
try { (function(){
'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const api=window.streamleaf;
 const hasNative=!!api?.castDiscover;
 let source=null, channel=null, busy=false,casting=false,selectedTarget=null,airplayScanning=false,macOS=false;
 const status=(message,error=false)=>{$('castStatus').textContent=message;$('castStatus').classList.toggle('cast-error',error);};
 const t=s=>window.OpenIPTVI18n?.t?.(s)||s;
 const close=()=>{$('castModal').classList.add('hidden');};
 const isAppleMobile=()=>{
  const ua=String(navigator.userAgent||'');
  return /iPhone|iPad|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&Number(navigator.maxTouchPoints||0)>1);
 };
 // Called synchronously inside the user's Cast tap; Safari requires activation.
 function requestAirPlayPicker(){
  const video=$('video');if(!video)return false;
  video.disableRemotePlayback=false;
  video.setAttribute?.('x-webkit-airplay','allow');
  try{
   if(typeof video.webkitShowPlaybackTargetPicker==='function'){
    video.webkitShowPlaybackTargetPicker();return true;
   }
   if(typeof video.remote?.prompt==='function'){
    const pending=video.remote.prompt();
    pending?.catch?.(()=>{if(isAppleMobile())showMobileAirPlayGuide();else showBrowserCastGuide();});
    return true;
   }
  }catch(e){console.warn('AirPlay picker unavailable',e);}
  return false;
 }
 function showMobileAirPlayGuide(){
  $('castModal').dataset.airplayMobile='true';
  $('castTitle').textContent='AirPlay trên iPhone / iPad';
  $('airplaySection').classList.remove('hidden');
  $('airplayMobileHelp').hidden=false;
  $('castAirplay').textContent='Thử mở AirPlay';
  $('castAirplay').disabled=!(typeof $('video')?.webkitShowPlaybackTargetPicker==='function'||typeof $('video')?.remote?.prompt==='function');
  $('castModal').classList.remove('hidden');
  status('Trình duyệt hiện tại không mở được AirPlay. Hãy mở website trực tiếp trong Safari; nếu cần, dùng Phản chiếu màn hình trong Trung tâm điều khiển iPhone.',true);
 }
 function showBrowserCastGuide(){
  $('castModal').dataset.airplayMobile='false';
  $('castTitle').textContent='Cast / AirPlay lên TV';
  $('castModal').classList.remove('hidden');
  $('airplaySection').classList.add('hidden');
  for(const id of ['castScan','castPlay','castAirplay','castLink','castStop'])$(id).disabled=true;
  status('Trình duyệt này chưa mở được bộ chọn TV trực tiếp. Trong Chrome, mở menu ⋮ > Truyền (Cast), chọn TV rồi chọn truyền tab. Trên Safari, sử dụng AirPlay nếu thiết bị hỗ trợ.');
 }
 function open(ch,url){
  channel=ch;source=url||ch?.url;
  $('castChannel').textContent=(ch?.name||'')+' · '+(ch?.group||'');
  $('castUrl').value='';$('castCopy').disabled=true;
  // Safari and Chrome on iPhone/iPad share the same three-tab Cast dialog.
  // Native AirPlay is only offered after the user opens the AirPlay tab.
  if(!hasNative){
   if(window.OpenIPTVWebCastV2?.open){
    window.OpenIPTVWebCastV2.open({channel:ch,source,autoCast:true});
    return;
   }
   if(window.OpenIPTVWebCast?.open){window.OpenIPTVWebCast.open(ch,source);return;}
   // Do not launch AirPlay automatically if Cast V2 failed to load.
   showBrowserCastGuide();return;
  }
  $('castModal').dataset.airplayMobile='false';
  $('castModal').classList.remove('hidden');
  $('airplaySection').classList.toggle('hidden',navigator.platform?.toLowerCase().includes('mac')===false);
  api.capabilities().then(c=>{macOS=c.platform==='darwin';$('airplaySection').classList.toggle('hidden',!macOS);if(macOS)scanAirplay();}).catch(()=>{});
  status('Google Cast và AirPlay là hai loại thiết bị khác nhau. Có thể tìm AirPlay ở mục bên dưới.');
  scan();
 }
 async function action(fn){if(busy)return;busy=true;
  const ids=['castScan','castPlay','castAirplay','castLink','castStop'];ids.forEach(id=>{$(id).disabled=true;});
  try{await fn();}catch(e){status(String(e.message||e),true);}
  finally{busy=false;ids.forEach(id=>{$(id).disabled=false;});}
 }
 function scan(){return action(async()=>{
  status('Đang tìm Chromecast / Google TV trong mạng nội bộ…');
  const found=await api.castDiscover();const select=$('castDevices');select.replaceChildren();
  if(!found.length){select.add(new Option('Không thấy thiết bị Google Cast',''));status('Không tìm thấy Chromecast / Google Cast. Nếu Safari thấy TV, hãy xem mục AirPlay bên dưới (hai giao thức riêng).');return;}
  for(const d of found)select.add(new Option(d.name,d.id));
  status('Đã tìm thấy '+found.length+' TV. Chọn TV rồi nhấn Phát.');
 });}
 async function scanAirplay(){
  if(airplayScanning||!api?.airplayDiscover)return;
  airplayScanning=true;const button=$('airplayScan'),list=$('airplayDeviceList');button.disabled=true;
  list.textContent='Đang tìm thiết bị AirPlay qua Bonjour trên macOS…';
  try{
   const devices=await api.airplayDiscover();list.replaceChildren();
   if(!devices.length){list.textContent='Chưa tìm thấy thiết bị AirPlay. Safari vẫn có thể dò riêng; hãy thử nút mở Safari.';return;}
   for(const device of devices){const item=document.createElement('div');item.className='airplay-device';item.textContent='◉ '+device.name+' · AirPlay';list.appendChild(item);}
  }catch(e){list.textContent='Không quét được AirPlay: '+String(e.message||e)+' · Vẫn có thể thử Safari.';}
  finally{airplayScanning=false;button.disabled=false;}
 }
 async function play(){return action(async()=>{
  const device=$('castDevices').value;if(!device)throw Error('Hãy chọn thiết bị Cast trước');
  status('Đang chuẩn bị luồng phát và kết nối TV…');
  const response=await api.castPlay(device,source,channel?.name||'IPTV');
  casting=true;selectedTarget='cast';status('Đã gửi luồng đến '+(response?.active?.name||'TV')+'. Nếu TV đen hình, hãy kiểm tra định dạng video hoặc mạng LAN.');
  document.getElementById('video')?.pause();
 });}
 async function airplay(){
  if(isAppleMobile()&&!hasNative){
   if(!requestAirPlayPicker())showMobileAirPlayGuide();
   return;
  }
  return action(async()=>{
  status('Đang mở Safari trên Mac…');
  await api.openAirplay(source);casting=true;selectedTarget='airplay';
  status('Đã mở Safari. Chọn TV bằng nút AirPlay trong trình phát Safari; ứng dụng chưa chọn TV thay bạn.');
 });}
 async function link(){return action(async()=>{
  status('Đang tạo liên kết phát trên mạng LAN…');
  const result=await api.castLan(source);
  casting=true;selectedTarget='lan';$('castUrl').value=result.page;$('castCopy').disabled=false;
  status('Mở liên kết bằng trình duyệt trên TV cùng mạng. Link sẽ ngừng hoạt động khi dừng truyền hoặc tắt ứng dụng.');
 });}
 async function stop(){return action(async()=>{
  await api.castStop();casting=false;selectedTarget=null;$('castCopy').disabled=true;$('castUrl').value='';status('Đã dừng truyền luồng.');
 });}
 function stopOnLocalStop(){
  if(!hasNative){window.OpenIPTVWebCast?.stopOnLocalStop?.();return;}
  if(!casting)return;casting=false;selectedTarget=null;api.castStop().catch(()=>{});
 }
 function onChannelChanged(ch,url){
  if(!hasNative){window.OpenIPTVWebCast?.onChannelChanged?.(ch,url);return;}
  if(!casting||!channel||ch.id===channel.id)return;
  stopOnLocalStop();status('Đã đổi kênh: phiên Cast cũ được dừng. Mở Cast để phát kênh mới.');
 }
 $('castBtn')?.addEventListener('click',()=>{ /* wired by app.js with current channel */ });
 $('castClose').addEventListener('click',close);$('castDone').addEventListener('click',close);
 $('castModal').addEventListener('click',e=>{if(e.target===$('castModal'))close();});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('castModal').classList.contains('hidden'))close();});
 // Native network discovery and LAN server must never run in a browser.
 if(hasNative){
 $('castScan').addEventListener('click',scan);
 $('airplayScan').addEventListener('click',scanAirplay);
 $('castPlay').addEventListener('click',play);
 $('castAirplay').addEventListener('click',airplay);
 $('castLink').addEventListener('click',link);
 $('castStop').addEventListener('click',stop);
 $('castCopy').addEventListener('click',async()=>{
  const input=$('castUrl');if(!input.value)return;
  try{await navigator.clipboard.writeText(input.value);status('Đã sao chép địa chỉ xem trên TV.');}
  catch{input.focus();input.select();try{document.execCommand('copy');status('Đã chọn địa chỉ. Sao chép để mở trên TV.');}catch{status('Hãy sao chép link trong ô phía trên.');}}
 });
 }
 window.OpenIPTVCastUI=Object.freeze({open,stopOnLocalStop,onChannelChanged,isAppleMobile,requestAirPlayPicker});
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* web-tv-pair.js 346439628a164c1f4180e3cb4ae4bf45fe4ce3f3 */
try { (function(){
'use strict';
/*
 * Open IPTV Pro: ephemeral, consented TV pairing over Supabase Realtime Broadcast.
 * No database tables and no persistent credentials. The six-digit code is discovery
 * only. Commands and media URLs use a fresh ECDH P-256 / AES-GCM session key.
 * The TV may enable one-time auto-pairing after it displays an expiring PIN.
 * A code grants access to that TV session, so never share a code with strangers.
 */
(function(root){
 if(!root||!root.document)return;
 const PREFIX='openiptv-tv-v1-';
 const wc=()=>root.crypto;
 const textEncoder=new TextEncoder(),textDecoder=new TextDecoder();
 const random=n=>{const out=new Uint8Array(n);wc().getRandomValues(out);return out;};
 const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 const id=()=>hex(random(16));
 const pin=()=>String(100000+(new DataView(random(4).buffer).getUint32(0)%900000));
 const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 const decode=value=>{
  const s=String(value).replaceAll('-','+').replaceAll('_','/');
  const raw=atob(s+'='.repeat((4-s.length%4)%4));
  return Uint8Array.from(raw,c=>c.charCodeAt(0));
 };
 const validateUrl=value=>{
  try{const u=new URL(String(value));
   if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return '';
   if(/^(localhost|0\.0\.0\.0|127\..*|\[::1\])$/i.test(u.hostname))return '';
   if(u.href.length>4096)return '';
   return u.href;
  }catch{return '';}
 };
 const newKeys=()=>wc().subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveKey']);
 const pub=async pair=>encode(await wc().subtle.exportKey('raw',pair.publicKey));
 const derive=async(pair,other)=>{
  const key=await wc().subtle.importKey('raw',decode(other),{name:'ECDH',namedCurve:'P-256'},false,[]);
  return wc().subtle.deriveKey({name:'ECDH',public:key},pair.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 };
 const seal=async(key,data)=>{
  const nonce=random(12);
  const ciphertext=await wc().subtle.encrypt({name:'AES-GCM',iv:nonce},key,textEncoder.encode(JSON.stringify(data)));
  return {nonce:encode(nonce),ciphertext:encode(ciphertext)};
 };
 const unseal=async(key,message)=>{
  if(!message||typeof message.ciphertext!=='string'||typeof message.nonce!=='string')throw Error('Bản tin không hợp lệ');
  const plain=await wc().subtle.decrypt({name:'AES-GCM',iv:decode(message.nonce)},key,decode(message.ciphertext));
  return JSON.parse(textDecoder.decode(plain));
 };
 let clientPromise=null;
 async function getClient(){
  if(!wc()?.subtle||!wc()?.getRandomValues)throw Error('TV/trình duyệt cần hỗ trợ HTTPS và Web Crypto để ghép đôi an toàn.');
  if(!root.supabase?.createClient)throw Error('Không có thư viện kết nối TV. Vui lòng tải lại trang.');
  if(!clientPromise)clientPromise=(async()=>{
   const resp=await root.fetch('cloud-config.json',{cache:'no-store'});
   if(!resp.ok)throw Error('Không tải được cấu hình kết nối TV.');
   const cfg=await resp.json();
   if(!cfg.enabled||!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg.url||'')||
      !/^sb_publishable_[\w-]+$/.test(cfg.publishableKey||''))
     throw Error('Ghép đôi TV chưa được cấu hình trên máy chủ.');
   return root.supabase.createClient(cfg.url,cfg.publishableKey,{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    realtime:{params:{eventsPerSecond:8}}
   });
  })().catch(err=>{clientPromise=null;throw err;});
  return clientPromise;
 }
 const send=(ch,event,payload)=>ch.send({type:'broadcast',event,payload});
 const listen=(ch,event,handler)=>{ch.on('broadcast',{event},({payload})=>{
  try{const p=handler(payload);if(p?.catch)p.catch(error=>console.warn('TV pairing event',error));}
  catch(error){console.warn('TV pairing event',error);}
 });};
 const joined=ch=>new Promise((resolve,reject)=>{
  let done=false;
  const timeout=setTimeout(()=>{if(!done){done=true;reject(Error('Kết nối TV quá thời gian. Kiểm tra Internet trên cả hai thiết bị.'));}},12000);
  ch.subscribe((status,err)=>{
   if(done)return;
   if(status==='SUBSCRIBED'){done=true;clearTimeout(timeout);resolve();}
   if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){
    done=true;clearTimeout(timeout);reject(Error('Không kết nối được dịch vụ ghép đôi: '+String(err?.message||status)));
   }
  });
 });
 const unsubscribe=async(client,ch)=>{if(!ch)return;try{await client.removeChannel(ch);}catch{}};
 function createReceiver({onStatus=()=>{},onRequest=()=>{},onCommand=()=>{},onConnected=()=>{},autoApprove=false}={}){
  const state={code:pin(),connected:false,closed:false,ready:false,pending:null,channel:null,session:null,client:null,key:null,controllerId:null,seen:new Set(),expiry:null};
  async function start(){
   state.client=await getClient();
   const keys=await newKeys();
   state.keys=keys;
   const topic=PREFIX+'pin-'+state.code;
   const channel=state.client.channel(topic,{config:{broadcast:{ack:true,self:false}}});
   state.channel=channel;
   listen(channel,'pair-request',async request=>{
    if(state.closed||state.connected||state.pending||state.session||!request||
       !/^[a-f0-9]{32}$/.test(String(request.sender||''))||
       typeof request.pub!=='string'||request.pub.length>200)return;
    if(Date.now()>state.expiry)return;
    state.pending={sender:request.sender,pub:request.pub,label:String(request.label||'Trình duyệt').slice(0,70)};
    if(autoApprove){
     onStatus('Đã nhận đúng mã TV. Đang tự động ghép đôi an toàn…');
     void approve().catch(error=>onStatus('Không thể tự ghép đôi: '+String(error?.message||error)));
    }else onRequest(state.pending);
   });
   await joined(channel);
   state.ready=true;
   state.expiry=Date.now()+5*60*1000;
   onStatus('Mã đã sẵn sàng. Nhập mã này trong Open IPTV Pro trên máy tính.');
   return state.code;
  }
  async function approve(){
   const pending=state.pending;
   if(!pending||state.closed||state.connected)throw Error('Không có yêu cầu ghép đôi.');
   try{
    state.key=await derive(state.keys,pending.pub);
    const sessionId=id();
    const session=state.client.channel(PREFIX+'session-'+sessionId,{config:{broadcast:{ack:true,self:false}}});
    state.session=session;
    listen(session,'sealed',async payload=>{
     if(state.closed||!state.key)return;
     let msg;
     try{msg=await unseal(state.key,payload);}catch{return;}
     if(msg?.sender!==state.controllerId||!Number.isInteger(msg.seq)||msg.seq<0||state.seen.has(msg.seq))return;
     state.seen.add(msg.seq);
     if(state.seen.size>300)state.seen.clear();
     if(msg.kind==='hello'){
      state.connected=true;onConnected();
      await send(session,'sealed',await seal(state.key,{kind:'ready',ts:Date.now(),sender:'tv'}));
      // A PIN is one-use only. Stop accepting new pair requests on the public room.
      await unsubscribe(state.client,state.channel);state.channel=null;
      onStatus('Đã ghép đôi an toàn. Bạn có thể chọn kênh trên máy tính.');
     }else if(msg.kind==='command'){
      const kind=String(msg.action||'');
      if(!['play','pause','resume','stop','volume','disconnect'].includes(kind))return;
      if(kind==='play'&&!validateUrl(msg.url)){onStatus('TV từ chối URL luồng không hợp lệ.');return;}
      const commandId=/^[a-f0-9]{32}$/.test(String(msg.commandId||''))?msg.commandId:'';
      try{
       await onCommand({action:kind,url:kind==='play'?validateUrl(msg.url):'',name:String(msg.name||'').slice(0,100),
        mediaId:String(msg.mediaId||'').slice(0,320),
        volume:Number.isFinite(msg.volume)?Math.max(0,Math.min(1,msg.volume)):null,muted:!!msg.muted});
       if(commandId)await send(session,'sealed',await seal(state.key,
        {kind:'command-ack',sender:'tv',commandId,accepted:true,action:kind,ts:Date.now()}));
      }catch(error){
       if(commandId)await send(session,'sealed',await seal(state.key,
        {kind:'command-ack',sender:'tv',commandId,accepted:false,action:kind,ts:Date.now()}));
       onStatus('TV không xử lý được lệnh '+kind+': '+String(error?.message||error));
      }
      if(kind==='disconnect')await close();
     }
    });
    await joined(session);
    state.controllerId=pending.sender;
    await send(state.channel,'pair-approved',{target:pending.sender,pub:await pub(state.keys),topic:sessionId});
    state.pending=null;
    onRequest(null);
    onStatus('Đang xác thực và kết nối với máy tính…');
   }catch(error){
    if(!state.connected){await unsubscribe(state.client,state.session);state.session=null;state.key=null;state.controllerId=null;}
    state.pending=null;onRequest(null);onStatus('Ghép đôi thất bại: '+String(error.message||error));throw error;
   }
  }
  async function reportPlayback(playbackState,name='',mediaId=''){
   if(!state.connected||!state.session||!state.key)return false;
   if(!['playing','paused','error','stopped'].includes(playbackState))return false;
   await send(state.session,'sealed',await seal(state.key,{kind:'playback',sender:'tv',state:playbackState,name:String(name||'').slice(0,100),mediaId:String(mediaId||'').slice(0,320),ts:Date.now()}));
   return true;
  }
  function deny(){
   if(state.pending)void send(state.channel,'pair-denied',{target:state.pending.sender});
   state.pending=null;onRequest(null);onStatus('Đã từ chối ghép đôi. TV đang chờ kết nối mới.');
  }
  async function close(){
   state.closed=true;state.connected=false;state.pending=null;
   await Promise.all([unsubscribe(state.client,state.channel),unsubscribe(state.client,state.session)]);
   state.channel=null;state.session=null;state.key=null;state.controllerId=null;
  }
  return {get code(){return state.code;},get ready(){return state.ready;},get connected(){return state.connected;},start,approve,deny,close,reportPlayback};
 }
 function createController({onStatus=()=>{},onConnected=()=>{},onDisconnected=()=>{},onPlayback=()=>{}}={}){
  const state={client:null,room:null,session:null,key:null,pair:null,peer:null,connected:false,closed:false,seq:0,seen:new Set(),pin:'',timeout:null,pendingAcks:new Map()};
  async function connect(rawCode){
   const code=String(rawCode||'').replace(/\D/g,'');
   if(!/^\d{6}$/.test(code))throw Error('Nhập đúng 6 số hiển thị trên TV.');
   if(state.room||state.session)await disconnect(false);
   state.closed=false;state.connected=false;state.pin=code;state.client=await getClient();
   state.pair=await newKeys();state.peer=id();
   const room=state.client.channel(PREFIX+'pin-'+code,{config:{broadcast:{ack:true,self:false}}});
   state.room=room;
   listen(room,'pair-denied',message=>{
    if(message?.target===state.peer)onStatus('TV đã từ chối yêu cầu ghép đôi.');
   });
   listen(room,'pair-approved',async message=>{
    if(state.closed||state.session||message?.target!==state.peer||
       !/^[a-f0-9]{32}$/.test(String(message.topic||'')))return;
    try{
     state.key=await derive(state.pair,message.pub);
     const session=state.client.channel(PREFIX+'session-'+message.topic,{config:{broadcast:{ack:true,self:false}}});
     state.session=session;
     listen(session,'sealed',async payload=>{
      let msg;try{msg=await unseal(state.key,payload);}catch{return;}
      if(msg?.kind==='ready'&&msg.sender==='tv'){
       state.connected=true;clearTimeout(state.timeout);
       await unsubscribe(state.client,state.room);state.room=null;
       onConnected();onStatus('Ghép đôi TV thành công. Lệnh phát được mã hóa.');
      }else if(msg?.kind==='command-ack'&&msg.sender==='tv'&&state.connected){
       const pending=state.pendingAcks.get(String(msg.commandId||''));
       if(pending){
        state.pendingAcks.delete(msg.commandId);clearTimeout(pending.timer);
        if(msg.accepted)pending.resolve(true);
        else pending.reject(Error('TV từ chối lệnh '+String(msg.action||'')));
       }
      }else if(msg?.kind==='playback'&&msg.sender==='tv'&&state.connected&&
               ['playing','paused','error','stopped'].includes(msg.state)){
       onPlayback({state:msg.state,name:String(msg.name||'').slice(0,100),mediaId:String(msg.mediaId||'').slice(0,320)});
      }
     });
     await joined(session);
     await transmit('hello',{},true);
     onStatus('Đã được TV chấp thuận. Đang xác thực kết nối…');
    }catch(error){onStatus('Không thể hoàn tất ghép đôi: '+String(error.message||error));}
   });
   await joined(room);
   await send(room,'pair-request',{sender:state.peer,pub:await pub(state.pair),label:String(root.navigator?.platform||'Trình duyệt').slice(0,50)});
   onStatus('Đã gửi mã ghép đôi. TV sẽ tự kết nối nếu mã hợp lệ và còn hiệu lực.');
   state.timeout=setTimeout(()=>{if(!state.connected&&!state.closed){onStatus('Chưa kết nối được TV. Kiểm tra mã và nhấn thử lại.');void disconnect(false);}},60000);
  }
  async function transmit(kind,fields={},allowHandshake=false){
   if(!state.session||!state.key||(!state.connected&&!allowHandshake))throw Error('Chưa ghép đôi với TV.');
   const data={kind,sender:state.peer,seq:++state.seq,ts:Date.now(),...fields};
   const result=await send(state.session,'sealed',await seal(state.key,data));
   if(result==='error')throw Error('TV chưa nhận được lệnh. Kiểm tra kết nối.');
  }
  async function command(action,{url='',name='',mediaId='',volume=null,muted=false}={}){
   if(!['play','pause','resume','stop','volume'].includes(action))throw Error('Lệnh không hợp lệ.');
   if(action==='play'){
    url=validateUrl(url);
    if(!url)throw Error('Luồng phải là HTTP/HTTPS truy cập được từ TV; URL nội bộ/blob không hỗ trợ.');
   }
   if(action==='volume'&&(!Number.isFinite(volume)||volume<0||volume>1))throw Error('Âm lượng phải nằm trong khoảng 0–1.');
   const commandId=id();
   let timer;
   let settle;
   const acknowledged=new Promise((resolve,reject)=>{
    settle={resolve,reject};
    timer=setTimeout(()=>{
     state.pendingAcks.delete(commandId);
     reject(Error('TV không phản hồi lệnh '+action+' trong 8 giây. Kiểm tra trình duyệt TV và mạng.'));
    },8000);
   });
   state.pendingAcks.set(commandId,{...settle,timer});
   try{
    await transmit('command',{action,url,name:String(name||'').slice(0,100),mediaId:String(mediaId||'').slice(0,320),
     volume:action==='volume'?volume:null,muted:action==='volume'?!!muted:false,commandId});
   }catch(error){
    clearTimeout(timer);state.pendingAcks.delete(commandId);
    // Attach a rejection handler to the ACK promise created above.
    void acknowledged.catch(()=>{});
    throw error;
   }
   return acknowledged;
  }
  async function disconnect(notify=true){
   clearTimeout(state.timeout);
   if(notify&&state.connected)try{await transmit('command',{action:'disconnect'});}catch{}
   state.closed=true;state.connected=false;
   for(const pending of state.pendingAcks.values()){clearTimeout(pending.timer);pending.reject(Error('TV đã ngắt kết nối.'));}
   state.pendingAcks.clear();
   await Promise.all([unsubscribe(state.client,state.room),unsubscribe(state.client,state.session)]);
   state.room=null;state.session=null;state.key=null;state.pair=null;state.peer=null;
   onDisconnected();
  }
  return {get connected(){return state.connected;},get waiting(){return !!state.room&&!state.connected;},connect,command,disconnect};
 }
 root.OpenIPTVTVPair=Object.freeze({createReceiver,createController,validateUrl});
})(typeof window==='undefined'?null:window);

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* web-cast-v2.js 1dd216c40d78c7ec95cfa602e2d76605e459cd69 */
try { (function(){
'use strict';
/* Demo-approved Web Cast interface. Real SDK, Safari picker and encrypted TV pairing. */
(function(root){
 if(!root?.document)return;
 const d=root.document,$=id=>d.getElementById(id);
 let overlay=null,mode='pair',channel=null,source='',pair=null,pairPending=false;
 let remoteState='stopped',lastSentKey='',lastMediaId='',playSerial=0,commandQueue=Promise.resolve();
 let volumeTimer=0,pendingVolume=null,playbackTimer=0,tvLastAudible=80;
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
 const tvUrl=()=> 'https://is.gd/IPTVTV';
 const tvOriginalUrl=()=> 'https://trisanghy.github.io/open-iptv-pro/tv.html';
 const validSource=()=>root.OpenIPTVTVPair?.validateUrl(source)||'';
 const set=(id,text)=>{if($(id))$(id).textContent=text;};
 function notice(id,text,kind=''){
  const n=$(id);if(n){n.textContent=text;n.dataset.kind=kind;}
  if(id==='cxPairNotice'){
   const feedback=$('cxTvFeedback');
   if(feedback){feedback.hidden=kind!=='error'||!pair?.connected;feedback.textContent=kind==='error'?text:'';}
  }
 }
 function castState(){return root.OpenIPTVWebCast?.getState?.()||{initialized:false,connected:false,name:''};}
 function desktopChromiumCast(){
  const ua=String(root.navigator?.userAgent||'');
  return /(?:Chrome|Chromium|Edg|OPR)\/\d+/i.test(ua)&&!/Android|iPhone|iPad|iPod/i.test(ua);
 }
 function launchCastPicker(){
  const api=root.OpenIPTVWebCast;
  if(!api?.getState?.().initialized){
   notice('cxCastNotice','Google Cast SDK chưa sẵn sàng. Nếu Samsung TV không hỗ trợ Google Cast, hãy dùng Ghép đôi TV hoặc AirPlay.','error');
   return false;
  }
  // Call the SDK synchronously during user activation; do not open Media Controls.
  try{
   const pending=api.scan();
   Promise.resolve(pending).catch(error=>notice('cxCastNotice','Không mở được Cast: '+clean(error?.message||error),'error'));
   return true;
  }catch(error){
   notice('cxCastNotice','Không mở được Cast: '+clean(error?.message||error),'error');
   return false;
  }
 }
 function renderConnectionStatus(){
  const cast=castState(),air=root.OpenIPTVWebCast?.getAirplayState?.()||{connected:false};
  let label='Cast / AirPlay',detail='Cast / AirPlay lên TV',kind='none';
  if(air.connected){label='AirPlay · Đã kết nối';detail='Đã kết nối TV qua AirPlay';kind='airplay';}
  else if(cast.connected&&cast.active){label='Cast · Đã kết nối';detail='Đang phát trên Google Cast: '+cast.name;kind='cast';}
  else if(pair?.connected&&remoteState!=='stopped'){label='TV · Đã kết nối';detail='Đang điều khiển TV đã ghép đôi';kind='pair';}
  else if(cast.connected){label='Cast · Đã kết nối';detail='Đã kết nối Google Cast: '+cast.name;kind='cast';}
  else if(pair?.connected){label='TV · Đã kết nối';detail='Đã kết nối TV qua mã ghép đôi';kind='pair';}
  const button=$('castBtn');
  if(button){
   button.dataset.castConnection=kind;
   button.title=detail;
   button.setAttribute('aria-label',detail);
   const caption=button.querySelector('.cast-label');
   if(caption)caption.textContent=label;
   button.setAttribute('aria-pressed',String(kind!=='none'));
  }
  if(overlay){
   for(const [tab,connected] of [['cxTabPair',!!pair?.connected],['cxTabCast',!!cast.connected],['cxTabAir',!!air.connected]]){
    const node=$(tab);if(node)node.dataset.connected=String(connected);
   }
   const airBadge=$('cxAirBadge');
   if(airBadge){airBadge.dataset.ok=String(!!air.connected);airBadge.textContent=air.connected?'● AirPlay · Đã kết nối':'● AirPlay hệ thống';}
  }
 }
 function build(){
  if(overlay)return;
  overlay=d.createElement('div');overlay.id='iptvCastOverlay';overlay.hidden=true;
  overlay.innerHTML="\n<div id=\"iptvCastPanel\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"cxTitle\">\n <header class=\"cx-head\"><div class=\"cx-title-line\"><span class=\"cx-icon\" aria-hidden=\"true\">▣</span><div>\n  <h2 id=\"cxTitle\">Cast / AirPlay lên TV</h2><p class=\"cx-sub\">Kết nối TV, phát kênh và điều khiển từ Open IPTV Pro</p>\n </div></div><button id=\"cxClose\" class=\"cx-close\" type=\"button\" aria-label=\"Đóng\">×</button></header>\n <nav class=\"cx-tabs\" role=\"tablist\" aria-label=\"Chọn phương thức kết nối\">\n  <button class=\"cx-tab\" role=\"tab\" aria-selected=\"true\" aria-controls=\"cxPanePair\" id=\"cxTabPair\" data-cx-mode=\"pair\">▣ Ghép đôi TV</button>\n  <button class=\"cx-tab\" role=\"tab\" aria-selected=\"false\" aria-controls=\"cxPaneCast\" id=\"cxTabCast\" data-cx-mode=\"cast\">◫ Google Cast</button>\n  <button class=\"cx-tab\" role=\"tab\" aria-selected=\"false\" aria-controls=\"cxPaneAir\" id=\"cxTabAir\" data-cx-mode=\"air\">◭ AirPlay</button>\n </nav>\n <div class=\"cx-main\">\n  <section id=\"cxPanePair\" class=\"cx-pane\" role=\"tabpanel\" aria-labelledby=\"cxTabPair\">\n   <div class=\"cx-sectionhead\"><div><h3>Ghép đôi TV bằng mã 6 số</h3>\n    <p>Điều khiển trình duyệt TV Samsung hoặc Smart TV mà không cần Chromecast.</p></div>\n    <span class=\"cx-chip\" id=\"cxPairBadge\"><span class=\"cx-dot\"></span><span id=\"cxPairBadgeText\">Chưa kết nối</span></span>\n   </div>\n   <div class=\"cx-grid\">\n    <div class=\"cx-card\"><span class=\"cx-eyebrow\">BƯỚC 01 · KẾT NỐI</span>\n     <h4>Mở Open IPTV Pro trên TV</h4>\n     <p class=\"cx-p\">Mở địa chỉ dưới đây bằng trình duyệt của TV. TV sẽ tự tạo mã 6 số.</p>\n     <div class=\"cx-link-stack\">\n      <div class=\"cx-link-row\"><span class=\"cx-link-type\">Link rút gọn</span><a id=\"cxTvUrl\" class=\"cx-link\" href=\"tv.html\" target=\"_blank\" rel=\"noopener noreferrer\">https://is.gd/IPTVTV</a><button id=\"cxCopyTv\" class=\"cx-button cx-button-secondary\" type=\"button\">⧉ Sao chép</button></div>\n      <div class=\"cx-link-row\"><span class=\"cx-link-type\">Link gốc dự phòng</span><a id=\"cxTvOriginalUrl\" class=\"cx-link\" href=\"tv.html\" target=\"_blank\" rel=\"noopener noreferrer\">https://trisanghy.github.io/open-iptv-pro/tv.html</a><button id=\"cxCopyTvOriginal\" class=\"cx-button cx-button-secondary\" type=\"button\">⧉ Sao chép</button></div>\n     </div>\n     <ol class=\"cx-steps\"><li><b>1</b> TV hiển thị mã 6 số.</li>\n      <li><b>2</b> Nhập mã vào ô bên dưới.</li>\n</ol>\n     <div id=\"cxPairForm\"><label class=\"cx-label\" for=\"cxPin\">Nhập mã ghép đôi trên TV</label>\n      <div class=\"cx-inline\"><input id=\"cxPin\" class=\"cx-pin\" inputmode=\"numeric\" autocomplete=\"one-time-code\" maxlength=\"7\" placeholder=\"000 000\" aria-label=\"Mã TV gồm 6 số\">\n       <button id=\"cxConnect\" class=\"cx-button cx-button-primary\" type=\"button\">↗ Kết nối</button></div></div>\n     <div class=\"cx-remote\" id=\"cxRemote\" hidden>\n      <span class=\"cx-eyebrow\">BƯỚC 02 · ĐIỀU KHIỂN</span>\n      <label class=\"cx-label\">Kênh hiện tại</label><div id=\"cxChannel\" class=\"cx-channelname\">Chưa chọn kênh</div>\n      <p class=\"cx-p\" style=\"margin:7px 0 13px\">Chọn kênh trên Open IPTV Pro, rồi nhấn Phát lên TV.</p>\n      <div class=\"cx-inline\">\n       <button id=\"cxRemotePlay\" class=\"cx-button cx-button-primary\" type=\"button\">▶ Phát lên TV</button>\n       <button id=\"cxRemotePause\" class=\"cx-button\" type=\"button\">Ⅱ Tạm dừng</button>\n       <button id=\"cxRemoteResume\" class=\"cx-button\" type=\"button\">▶ Tiếp tục</button>\n       <button id=\"cxRemoteStop\" class=\"cx-button\" type=\"button\">■ Dừng</button>\n       <button id=\"cxDisconnect\" class=\"cx-button cx-button-secondary\" type=\"button\">Ngắt kết nối</button>\n      </div>\n     </div>\n     <p id=\"cxPairNotice\" class=\"cx-notice\" role=\"status\" aria-live=\"polite\">Mở trang TV và nhập mã do thiết bị TV tạo để bắt đầu.</p>\n    </div>\n    <div class=\"cx-card cx-tvcard\"><div class=\"cx-toptv\"><span class=\"cx-eyebrow\">GIAO DIỆN TV</span><span class=\"cx-tvbadge\">SMART TV</span></div>\n     <div class=\"cx-tv\" aria-label=\"Minh họa trạng thái TV\"><div class=\"cx-tvcontent\">\n      <div class=\"cx-tvlogo\">▣ OPEN IPTV PRO · TV</div>\n      <div id=\"cxTvLine\" class=\"cx-tvdesc\">Mã do TV thật tạo khi mở trang TV</div>\n      <div class=\"cx-tvcode\" id=\"cxTvCode\">••• •••</div>\n      <div id=\"cxTvSub\" class=\"cx-tvdesc\">Không dùng mã cố định của bản demo</div>\n      <span id=\"cxTvChip\" class=\"cx-tvstatus\">● Đang chờ mã</span>\n     </div></div><div class=\"cx-tvstand\" aria-hidden=\"true\"></div>\n     <p class=\"cx-p\" style=\"margin-top:20px;text-align:center\">Mã thật chỉ xuất hiện trên TV. Trạng thái kết nối được cập nhật trực tiếp.</p>\n    </div>\n   </div>\n  </section>\n  <section id=\"cxPaneCast\" class=\"cx-pane\" role=\"tabpanel\" aria-labelledby=\"cxTabCast\" hidden>\n   <div class=\"cx-sectionhead\"><div><h3>Google Cast / Chromecast / Google TV</h3>\n    <p>Chọn TV qua bộ chọn của Chrome, không quét IP như Electron.</p></div>\n    <span class=\"cx-chip\" id=\"cxCastBadge\"><span class=\"cx-dot\"></span><span id=\"cxCastBadgeText\">Chưa kết nối</span></span></div>\n   <div class=\"cx-grid\"><div class=\"cx-card cx-feature\"><span class=\"cx-featureicon\">◫</span><h4>Chọn Chromecast / Google TV</h4>\n    <p class=\"cx-p\">Chrome chỉ liệt kê thiết bị Google Cast thực sự. Samsung TV chỉ hỗ trợ Cast cho một số website có thể không xuất hiện; khi đó dùng Ghép đôi TV hoặc AirPlay.</p>\n    <div class=\"cx-inline\" style=\"margin-top:20px\">\n     <button id=\"cxCastScan\" class=\"cx-button cx-button-primary\" type=\"button\">⌕ Tìm thiết bị</button>\n     <button id=\"cxCastPlay\" class=\"cx-button\" type=\"button\" disabled>▶ Phát trên TV</button>\n     <button id=\"cxCastStop\" class=\"cx-button\" type=\"button\" disabled>■ Dừng</button></div>\n    <p class=\"cx-notice\" id=\"cxCastNotice\" role=\"status\">Đang kiểm tra Google Cast SDK…</p></div>\n    <div class=\"cx-card cx-feature\"><span class=\"cx-eyebrow\">THIẾT BỊ THỰC</span>\n     <div class=\"cx-statuscard\" id=\"cxCastDevice\">Chưa có TV được chọn. Chrome sẽ mở danh sách thiết bị thực tế.</div>\n     <p class=\"cx-p\" style=\"margin-top:19px\">Luồng HTTP/HTTPS phải được TV truy cập và hỗ trợ codec. Web không có proxy LAN của Electron.</p></div>\n   </div>\n  </section>\n  <section id=\"cxPaneAir\" class=\"cx-pane\" role=\"tabpanel\" aria-labelledby=\"cxTabAir\" hidden>\n   <div class=\"cx-sectionhead\"><div><h3>AirPlay · iPhone / iPad / Mac</h3>\n    <p>Mở bộ chọn AirPlay của trình duyệt và hệ điều hành khi được hỗ trợ.</p></div>\n    <span class=\"cx-chip\"><span class=\"cx-dot\"></span>AirPlay hệ thống</span></div>\n   <div class=\"cx-grid\"><div class=\"cx-card cx-feature\"><span class=\"cx-featureicon\">◭</span>\n    <h4>Phát lên Samsung TV bằng AirPlay</h4><p class=\"cx-p\">Trình duyệt hỗ trợ AirPlay trên thiết bị Apple sẽ mở bộ chọn hệ thống. Website không tự quét Bonjour.</p>\n    <div class=\"cx-inline\" style=\"margin-top:20px\"><button id=\"cxAirOpen\" class=\"cx-button cx-button-primary\" type=\"button\">◉ Chọn TV bằng AirPlay</button></div>\n    <p id=\"cxAirNotice\" class=\"cx-notice\" role=\"status\">Nhấn để mở bộ chọn AirPlay của hệ thống.</p></div>\n    <div class=\"cx-card cx-feature\"><span class=\"cx-eyebrow\">THÔNG TIN KẾT NỐI</span>\n     <div class=\"cx-statuscard\">TV Samsung có AirPlay, Apple TV và thiết bị tương thích phải dùng chung mạng Wi-Fi. Safari quản lý kết nối.</div>\n     <p class=\"cx-p\" style=\"margin-top:18px\">Nếu trình duyệt không hỗ trợ AirPlay, hãy thử Safari hoặc Phản chiếu màn hình trên thiết bị Apple.</p></div>\n   </div>\n  </section>\n </div>\n <footer class=\"cx-footer\"><span><b>Open IPTV Pro</b> · Một nút Cast, ba phương thức kết nối</span>\n <span id=\"cxFooter\">Ghép đôi TV · Xác nhận trên TV · Mã hóa</span></footer>\n</div>";
  d.body.appendChild(overlay);
  // The approved paired-state design lives in the existing modal, not in a
  // second player. Keep the original pairing form available on disconnect.
  const pairPane=$('cxPanePair');
  const hero=d.createElement('div');
  hero.className='cx-pair-hero';
  const webLink=d.createElement('a');
  webLink.id='cxWebShort';webLink.className='cx-link';
  webLink.href='https://is.gd/openiptv';webLink.target='_blank';
  webLink.rel='noopener noreferrer';webLink.textContent='https://is.gd/openiptv';
  // The Open IPTV Pro short URL belongs in the link list, not above the TV.
  // Keep the TV short URL and its original fallback unchanged.
  const webRow=d.createElement('div');webRow.className='cx-link-row';
  const webCaption=d.createElement('span');webCaption.className='cx-link-type';
  webCaption.textContent='Web · Link rút gọn';
  const webCopy=d.createElement('button');webCopy.id='cxCopyWebShort';
  webCopy.className='cx-button cx-button-secondary';webCopy.type='button';
  webCopy.textContent='Sao chép';
  webRow.append(webCaption,webLink,webCopy);
  overlay.querySelector('.cx-link-stack')?.prepend(webRow);
  const disconnectBtn=$('cxDisconnect');
  disconnectBtn.hidden=true;disconnectBtn.className='cx-disconnect';
  disconnectBtn.setAttribute('aria-label','Ngắt kết nối TV');
  // The outer action is reserved for closing the popup. Disconnect stays
  // inside the mock TV and only appears while the encrypted pair is live.
  pairPane.insertBefore(hero,pairPane.querySelector('.cx-sectionhead'));
  overlay.querySelector('.cx-tv').append(disconnectBtn);
  overlay.querySelector('.cx-tvbadge')?.remove();
  overlay.querySelector('.cx-tvcard > .cx-p')?.remove();
  const verified=d.createElement('div');
  verified.id='cxTvVerified';verified.className='cx-tv-verified';verified.hidden=true;
  verified.setAttribute('aria-hidden','true');
  verified.innerHTML='<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="10" y="9" width="60" height="47" rx="6"/><path d="M30 32l8 8 15-16M29 67h22M40 56v11"/></svg>';
  $('cxTvLine').parentNode.insertBefore(verified,$('cxTvLine'));
  const controls=d.createElement('div');
  controls.id='cxTvControls';controls.className='cx-tv-controls';controls.hidden=true;
  controls.setAttribute('role','group');controls.setAttribute('aria-label','Điều khiển TV');
  controls.innerHTML='<button id="cxTvPrev" type="button" class="cx-tv-key" title="Kênh trước" aria-label="Kênh trước"></button>'+
   '<button id="cxTvToggle" type="button" class="cx-tv-key cx-tv-toggle" title="Phát trên TV" aria-label="Phát trên TV"></button>'+
   '<button id="cxTvStop" type="button" class="cx-tv-key" title="Dừng trên TV" aria-label="Dừng trên TV"></button>'+
   '<button id="cxTvNext" type="button" class="cx-tv-key" title="Kênh tiếp theo" aria-label="Kênh tiếp theo"></button>'+
   '<span class="cx-tv-divider" aria-hidden="true"></span>'+
   '<button id="cxTvMute" type="button" class="cx-tv-key" title="Tắt tiếng TV" aria-label="Tắt tiếng TV"></button>'+
   '<input id="cxTvVolume" type="range" min="0" max="100" step="1" value="80" aria-label="Âm lượng TV">';
  overlay.querySelector('.cx-tv').appendChild(controls);
  const feedback=d.createElement('p');feedback.id='cxTvFeedback';feedback.className='cx-tv-feedback';
  feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');feedback.hidden=true;
  overlay.querySelector('.cx-tv').appendChild(feedback);

  // Chrome Mac cannot invoke Apple's AirPlay picker; provide a clickable guide
  // and an explicit alternative to the separate Google Cast protocol.
  const guide=d.createElement('div');guide.id='cxAirChromeHelp';guide.hidden=true;guide.tabIndex=-1;
  guide.className='cx-air-browser-help';guide.setAttribute('role','note');
  const instructions=d.createElement('p');
  instructions.textContent='Chrome trên Mac không thể tự mở AirPlay. Để chiếu sang TV chỉ hỗ trợ AirPlay: Mac > Trung tâm điều khiển > Phản chiếu màn hình > chọn TV cùng Wi-Fi. Hoặc mở Open IPTV Pro trong Safari và dùng AirPlay trực tiếp.';
  const castOption=d.createElement('button');castOption.id='cxAirUseCast';castOption.type='button';
  castOption.className='cx-button cx-button-secondary';castOption.textContent='Thử Google Cast trong Chrome';
  castOption.addEventListener('click',()=>{setMode('cast');launchCastPicker();});
  guide.append(instructions,castOption);
  $('cxAirNotice')?.parentElement?.appendChild(guide);
  const airBadge=overlay.querySelector('#cxPaneAir .cx-chip');
  if(airBadge)airBadge.id='cxAirBadge';
  root.OpenIPTVCastIcons?.decorateModal?.(overlay);
  webLink.prepend(root.OpenIPTVCastIcons.svg('link'));
  root.OpenIPTVCastIcons?.replace?.(webCopy,'copy','Sao chép');
  root.OpenIPTVCastIcons?.replace?.(disconnectBtn,'close','Ngắt kết nối');
  for(const [id,kind] of [['cxTvPrev','prev'],['cxTvToggle','play'],['cxTvStop','stop'],['cxTvNext','next'],['cxTvMute','volume']])
   setTvIcon($(id),kind);
  $('cxTvUrl').href=tvUrl();$('cxTvUrl').textContent=tvUrl();
  $('cxTvOriginalUrl').href=tvOriginalUrl();$('cxTvOriginalUrl').textContent=tvOriginalUrl();
  $('cxClose').addEventListener('click',close);
  overlay.addEventListener('mousedown',e=>{if(e.target===overlay)close();});
  overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}});
  d.querySelectorAll('#iptvCastOverlay [data-cx-mode]').forEach(b=>b.addEventListener('click',()=>{setMode(b.dataset.cxMode);if(b.dataset.cxMode==='cast')launchCastPicker();}));
  $('cxCopyTvOriginal').addEventListener('click',async()=>{
   try{await root.navigator.clipboard.writeText(tvOriginalUrl());notice('cxPairNotice','Đã sao chép link gốc dự phòng của TV.','ok');}
   catch{notice('cxPairNotice','Không sao chép được tự động; bạn có thể chọn và sao chép link gốc.','error');}
  });
  $('cxPin').addEventListener('input',e=>{
   const p=e.target.value.replace(/\D/g,'').slice(0,6);
   e.target.value=p.length>3?p.slice(0,3)+' '+p.slice(3):p;renderPair();
   if(p.length===6&&!pairPending&&!pair?.connected)void connect(); // TV opens automatically after the sixth digit.
  });
  $('cxPin').addEventListener('keydown',e=>{if(e.key==='Enter')void connect();});
  $('cxConnect').addEventListener('click',()=>void connect());
  $('cxCopyTv').addEventListener('click',async()=>{
   try{await root.navigator.clipboard.writeText(tvUrl());notice('cxPairNotice','Đã sao chép liên kết mở trên TV.','ok');}
   catch{notice('cxPairNotice','Không sao chép được; hãy sao chép địa chỉ TV thủ công.','error');}
  });
  $('cxCopyWebShort').addEventListener('click',async()=>{
   try{await root.navigator.clipboard.writeText('https://is.gd/openiptv');
    notice('cxPairNotice','Đã sao chép link rút gọn mở Open IPTV Pro Web.','ok');}
   catch{notice('cxPairNotice','Không sao chép được; hãy chọn đường dẫn Web và sao chép thủ công.','error');}
  });
  $('cxRemotePlay').addEventListener('click',()=>void remote('play'));
  $('cxRemotePause').addEventListener('click',()=>void remote('pause'));
  $('cxRemoteResume').addEventListener('click',()=>void remote('resume'));
  $('cxRemoteStop').addEventListener('click',()=>void remote('stop'));
  $('cxDisconnect').addEventListener('click',()=>void disconnect());
  // Navigation reuses the original playlist handlers and existing encrypted
  // onChannelChanged dispatch, so the TV and Web never select different channels.
  $('cxTvPrev').addEventListener('click',()=>{if(pair?.connected)$('prevBtn')?.click();});
  $('cxTvNext').addEventListener('click',()=>{if(pair?.connected)$('nextBtn')?.click();});
  $('cxTvToggle').addEventListener('click',()=>{if(pair?.connected)void toggleRemotePlayback();});
  $('cxTvStop').addEventListener('click',()=>{if(pair?.connected)$('cxRemoteStop')?.click();});
  $('cxTvMute').addEventListener('click',()=>{
   if(!pair?.connected)return;
   const video=$('video'),original=$('volume');if(!video)return;
   if(video.muted||Number(video.volume)===0){
    if(Number(video.volume)===0&&original){
     original.value=String(Math.max(15,tvLastAudible));
     original.dispatchEvent(new root.Event('input',{bubbles:true}));
    }
    video.muted=false;
   }else video.muted=true;
   syncTvVolume();
  });
  $('cxTvVolume').addEventListener('input',event=>{
   if(!pair?.connected)return;
   const original=$('volume'),video=$('video');if(!original||!video)return;
   const value=Math.max(0,Math.min(100,Number(event.currentTarget.value)||0));
   if(value>0)tvLastAudible=value;
   original.value=String(value);
   original.dispatchEvent(new root.Event('input',{bubbles:true}));
   video.muted=value===0;syncTvVolume();
  });
  $('video')?.addEventListener('volumechange',syncTvVolume);
  $('cxCastScan').addEventListener('click',launchCastPicker);
  $('cxCastPlay').addEventListener('click',async()=>{
   try{await root.OpenIPTVWebCast.play();syncCast();}
   catch(e){notice('cxCastNotice',clean(e.message),'error');}
  });
  $('cxCastStop').addEventListener('click',async()=>{await root.OpenIPTVWebCast.stop();syncCast();});
  $('cxAirOpen').addEventListener('click',()=>{
   // Safari native picker must be called synchronously from the user's click.
   if(root.OpenIPTVWebCast?.canAirPlay?.()&&root.OpenIPTVWebCast?.airplayPicker?.()){
    notice('cxAirNotice','Đã yêu cầu mở AirPlay. Chọn TV trong bộ chọn hệ thống.','ok');
    return;
   }
   const guide=$('cxAirChromeHelp');if(guide){guide.hidden=false;guide.focus?.();}
   notice('cxAirNotice','Chrome trên Mac không mở được AirPlay Apple. Dùng Phản chiếu màn hình của macOS, Safari hoặc Google Cast nếu TV hỗ trợ.','');
  });
 }
 function placePopupClose(){
  if(!overlay)return;
  const button=$('cxClose');
  const pairedView=mode==='pair'&&!!pair?.connected;
  const target=overlay.querySelector(pairedView?'.cx-pair-hero':'.cx-head');
  if(button&&target&&button.parentElement!==target)target.append(button);
  if(button){
   button.classList.toggle('cx-paired-popup-close',pairedView);
   button.setAttribute('aria-label','Đóng popup Cast / AirPlay');
   button.title='Đóng popup (giữ kết nối TV)';
  }
 }
 function setMode(next){
  mode=next;build();
  for(const [name,id] of Object.entries({pair:'cxPanePair',cast:'cxPaneCast',air:'cxPaneAir'})){
   $(id).hidden=name!==next;
   $(name==='pair'?'cxTabPair':name==='cast'?'cxTabCast':'cxTabAir').setAttribute('aria-selected',String(name===next));
  }
  set('cxFooter',next==='pair'?'Ghép đôi TV · Mã 6 số · Tự kết nối · Mã hóa lệnh':next==='cast'?'Google Cast · Danh sách TV do Chrome chọn':'AirPlay · Safari chọn thiết bị');
  placePopupClose();
  if(next==='cast')syncCast();if(next==='air')syncAir();
 }
 // Shared SVG vocabulary: the existing Cast icons provide Play/Pause/Stop.
 // The three extra transport glyphs are native inline SVG, not text/emoji.
 function setTvIcon(button,name){
  if(!button)return;
  const existing=root.OpenIPTVCastIcons;
  if(['play','pause','stop','close','link'].includes(name)){existing?.replace?.(button,name);return;}
  const icon=d.createElementNS('http://www.w3.org/2000/svg','svg');
  icon.setAttribute('viewBox','0 0 24 24');
  icon.setAttribute('class','oip-cast-svg');
  icon.setAttribute('width','24');icon.setAttribute('height','24');
  icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');
  icon.setAttribute('stroke-width','2');icon.setAttribute('stroke-linecap','round');
  icon.setAttribute('stroke-linejoin','round');icon.setAttribute('aria-hidden','true');
  const paths={prev:['M5 5v14','M19 5 8 12l11 7V5z'],
   next:['M19 5v14','M5 5l11 7-11 7V5z'],
   volume:['M4 9h4l5-4v14l-5-4H4z','M16 9a4 4 0 0 1 0 6','M18.5 6a8 8 0 0 1 0 12'],
   muted:['M4 9h4l5-4v14l-5-4H4z','M17 9l5 6','M22 9l-5 6']};
  for(const path of paths[name]||[]){const node=d.createElementNS('http://www.w3.org/2000/svg','path');node.setAttribute('d',path);icon.appendChild(node);}
  button.replaceChildren(icon);
 }
 function syncTvVolume(){
  if(!overlay)return;
  const slider=$('cxTvVolume'),mute=$('cxTvMute'),video=$('video');
  if(!slider||!mute||!video)return;
  const value=Math.max(0,Math.min(100,Math.round(Number(video.volume||0)*100)));
  const silent=!!video.muted||value===0;
  if(value>0)tvLastAudible=value;
  slider.value=String(silent?0:value);
  slider.style.setProperty('--cx-volume-fill',(silent?0:value)+'%');
  slider.setAttribute('aria-valuenow',String(silent?0:value));
  mute.setAttribute('aria-pressed',String(silent));
  mute.setAttribute('aria-label',silent?'Bật tiếng TV':'Tắt tiếng TV');
  mute.title=silent?'Bật tiếng TV':'Tắt tiếng TV';
  setTvIcon(mute,silent?'muted':'volume');
 }
 function syncTvTransport(){
  if(!overlay)return;
  const active=!!pair?.connected,playing=remoteState==='playing';
  const toggle=$('cxTvToggle');
  if(toggle){
   toggle.dataset.playing=String(playing);
   toggle.setAttribute('aria-label',playing?'Tạm dừng trên TV':'Phát trên TV');
   toggle.title=playing?'Tạm dừng trên TV':'Phát trên TV';
   setTvIcon(toggle,playing?'pause':'play');
  }
  for(const id of ['cxTvPrev','cxTvToggle','cxTvStop','cxTvNext','cxTvMute','cxTvVolume']){
   const node=$(id);if(node)node.disabled=!active;
  }
  syncTvVolume();
 }
 function renderPair(){
  renderConnectionStatus();
  if(!overlay)return;
  const paired=!!pair?.connected;
  $('cxPanePair').dataset.paired=String(paired);
  placePopupClose();
  $('cxDisconnect').hidden=!paired;
  $('cxTvControls').hidden=!paired;
  $('cxTvVerified').hidden=!paired;
  const feedback=$('cxTvFeedback');if(feedback&&!paired)feedback.hidden=true;
  const p=$('cxPin').value.replace(/\D/g,'');
  $('cxPairBadge').dataset.ok=String(!!pair?.connected);
  set('cxPairBadgeText',pair?.connected?'Đã kết nối':'Chưa kết nối');
  $('cxRemote').hidden=!pair?.connected;
  $('cxPairForm').hidden=!!pair?.connected;
  set('cxChannel',channel?.name||'Chưa chọn kênh');
  if(pair?.connected){
   set('cxTvLine','TV đã kết nối bằng mã 6 số');
   set('cxTvCode','ĐÃ KẾT NỐI');
   $('cxTvCode').style.fontSize='clamp(22px,3vw,34px)';
   set('cxTvSub','Sẵn sàng nhận lệnh phát từ máy tính');
   set('cxTvChip','● Phiên được mã hóa');
  }else{
   set('cxTvLine','Nhập mã hiển thị trên TV thật');
   set('cxTvCode',p.length===6?p.slice(0,3)+' '+p.slice(3):'••• •••');
   $('cxTvCode').style.fontSize='';
   set('cxTvSub','TV tự kết nối khi mã hợp lệ');
   set('cxTvChip','● Chưa ghép đôi');
  }
  syncTvTransport();
 }
 async function connect(){
  if(pairPending||pair?.connected)return;
  const code=$('cxPin').value.replace(/\D/g,'');
  if(!/^\d{6}$/.test(code)){notice('cxPairNotice','Nhập đúng 6 chữ số trên màn hình TV.','error');return;}
  if(!root.OpenIPTVTVPair){notice('cxPairNotice','Chưa tải được bộ ghép đôi TV. Hãy tải lại trang.','error');return;}
  pairPending=true;$('cxConnect').disabled=true;
  try{
   if(pair)await pair.disconnect(false);
   pair=root.OpenIPTVTVPair.createController({
    onStatus:msg=>notice('cxPairNotice',msg),
    onConnected:()=>{pairPending=false;$('cxConnect').disabled=false;remoteState='stopped';renderPair();updateRemoteTransport();notice('cxPairNotice','Đã kết nối TV. Đang đồng bộ kênh được chọn…','ok');d.dispatchEvent(new root.CustomEvent('openiptv:remote-player-attached',{detail:{method:'pair'}}));if(validSource())void sendRemotePlay(true);const local=$('video');if(local)onLocalVolumeChanged(local.volume,local.muted);},
    onPlayback:info=>{
     if(info.mediaId&&info.mediaId!==lastMediaId)return; // Ignore stale acknowledgements after changing channel.
     clearPlaybackTimer();
     if(info.state==='playing'){
      remoteState='playing';
      const localVideo=$('video');
      try{if(localVideo&&!localVideo.paused)localVideo.pause();}catch{}
      notice('cxPairNotice','TV đang phát '+(info.name||'kênh')+'. Web đã tạm dừng video.','ok');
     }else if(info.state==='paused')remoteState='paused';
     else if(info.state==='stopped')remoteState='stopped';
     else if(info.state==='error'){
      remoteState='error';notice('cxPairNotice','TV không phát được luồng. Bạn có thể tiếp tục xem trên Web.','error');
     }
     updateRemoteTransport();
    },
    onDisconnected:()=>{pairPending=false;$('cxConnect').disabled=false;clearPlaybackTimer();remoteState='stopped';lastSentKey='';lastMediaId='';playSerial++;renderPair();updateRemoteTransport();}
   });
   await pair.connect(code);
  }catch(e){notice('cxPairNotice','Lỗi ghép đôi: '+clean(e.message),'error');pairPending=false;$('cxConnect').disabled=false;}
 }
 function clearPlaybackTimer(){
  if(playbackTimer){root.clearTimeout(playbackTimer);playbackTimer=0;}
 }
 function awaitTVPlayback(controller,mediaId){
  clearPlaybackTimer();
  playbackTimer=root.setTimeout(()=>{
   playbackTimer=0;
   if(pair!==controller||!controller.connected||lastMediaId!==mediaId||remoteState!=='loading')return;
   remoteState='error';updateRemoteTransport();
   notice('cxPairNotice','TV chưa xác nhận đang phát. Nhấn Phát để thử lại hoặc kiểm tra trình phát trên TV.','error');
  },20000);
 }
 function updateRemoteTransport(){
  const connected=!!pair?.connected;
  const label=remoteState==='playing'?'TV đang phát':remoteState==='paused'?'TV đã tạm dừng':remoteState==='loading'?'TV đang tải luồng':remoteState==='error'?'TV chưa phát được':'TV đã dừng';
  if(connected)set('streamInfo','● '+label+(channel?.name?' · '+channel.name:''));
  renderConnectionStatus();
  syncTvTransport();
  // Vector icons read the paired TV's actual playback state, never local video.
  root.OpenIPTVPlayerIcons?.sync?.();
  d.dispatchEvent(new root.CustomEvent('openiptv:remote-playback-state',{detail:{connected,state:connected?remoteState:'stopped',method:'pair'}}));
 }
  function enqueueCommand(fn){
  const task=commandQueue.catch(()=>{}).then(fn);
  commandQueue=task.catch(()=>{});
  return task;
 }
 function sendRemotePlay(force=false){
  if(!pair?.connected)return Promise.resolve(false);
  const url=validSource();
  if(!url){notice('cxPairNotice','Nguồn hiện tại không có URL HTTP/HTTPS mà TV truy cập được.','error');return Promise.resolve(false);}
  const key=String(channel?.id||'')+'|'+url;
  if(!force&&key===lastSentKey&&remoteState!=='stopped'&&remoteState!=='error')return Promise.resolve(true);
  const serial=++playSerial,controller=pair;
  remoteState='loading';updateRemoteTransport();
  return enqueueCommand(async()=>{
   if(serial!==playSerial||!controller.connected||pair!==controller)return false;
   lastMediaId=String(serial);
   awaitTVPlayback(controller,lastMediaId);
   await controller.command('play',{url,name:channel?.name||'Open IPTV Pro',mediaId:lastMediaId});
   if(serial!==playSerial||pair!==controller)return false;
   lastSentKey=key;
   if(remoteState==='loading')notice('cxPairNotice','Đã chuyển '+(channel?.name||'kênh')+' lên TV. Đang chờ TV xác nhận phát.','ok');
   return true;
  }).catch(error=>{
   if(serial===playSerial&&pair===controller){
    clearPlaybackTimer();remoteState='error';updateRemoteTransport();
    notice('cxPairNotice','Không gửi được kênh lên TV: '+clean(error.message),'error');
   }
   return false;
  });
 }
  async function remote(action){
  try{
   if(!pair?.connected)throw Error('Chưa kết nối TV.');
   if(action==='play'){
    if(!validSource())throw Error('Nguồn phải là URL HTTP/HTTPS mà TV truy cập được. Blob/localhost không hỗ trợ.');
    if(!(await sendRemotePlay(true)))return;
   }else{
    const controller=pair;
    if(action==='resume'){
     remoteState='loading';updateRemoteTransport();awaitTVPlayback(controller,lastMediaId);
    }
    await enqueueCommand(()=>controller.command(action));
    if(action==='pause'||action==='stop'){
     clearPlaybackTimer();
     remoteState=action==='pause'?'paused':'stopped';
     if(action==='stop'){lastSentKey='';lastMediaId='';playSerial++;}
     updateRemoteTransport();
    }
   }
   notice('cxPairNotice',action==='play'?'Đã gửi lệnh phát '+(channel?.name||'kênh')+' lên TV.':action==='pause'?'Đã tạm dừng trên TV.':action==='resume'?'Đã gửi lệnh tiếp tục, đang chờ TV xác nhận phát.':'Đã dừng phát trên TV.','ok');
  }catch(e){
   if(action==='resume'){clearPlaybackTimer();remoteState='error';updateRemoteTransport();}
   notice('cxPairNotice',clean(e.message),'error');
  }
 }
  async function disconnect(){
  if(pair)await pair.disconnect();
  pair=null;clearPlaybackTimer();remoteState='stopped';lastSentKey='';lastMediaId='';playSerial++;$('cxPin').value='';renderPair();updateRemoteTransport();
  notice('cxPairNotice','Đã ngắt kết nối. TV cần ghép đôi lại trước khi nhận lệnh.','');
 }
 function syncCast(){
  renderConnectionStatus();
  if(!overlay)return;
  const state=castState();
  $('cxCastBadge').dataset.ok=String(!!state.connected);
  set('cxCastBadgeText',state.connected?'Đã kết nối':'Chưa kết nối');
  set('cxCastDevice',state.connected?'✓ '+state.name+' · Google Cast':'Chưa có TV được chọn. Nhấn Tìm thiết bị để Chrome mở danh sách TV tương thích.');
  $('cxCastPlay').disabled=!state.connected;$('cxCastStop').disabled=!state.connected;
  $('cxCastScan').disabled=!state.initialized;
  notice('cxCastNotice',state.connected?'TV đã kết nối. Nhấn Phát trên TV để gửi kênh đang chọn.':state.initialized?'Nhấn Tìm thiết bị để mở bộ chọn Google Cast của Chrome.':'Google Cast SDK chưa sẵn sàng hoặc Chrome không hỗ trợ.');
 }
 function syncAir(){
  renderConnectionStatus();
  // iOS Chrome uses WebKit too; support comes from the validated sender picker.
  const available=!!root.OpenIPTVWebCast?.canAirPlay?.();
  const button=$('cxAirOpen');button.disabled=false;
  button.textContent=available?'◉ Chọn TV bằng AirPlay':'◉ Cách phát lên TV từ Chrome / Mac';
  const guide=$('cxAirChromeHelp');if(guide)guide.hidden=available;
  notice('cxAirNotice',available?'Nhấn Chọn TV bằng AirPlay để mở bộ chọn hệ thống.':'Chrome không cung cấp bộ chọn AirPlay Apple. Nhấn để xem cách Phản chiếu màn hình hoặc dùng Google Cast.');
 }
 function open({channel:ch,source:url,autoCast=false}={}){
  channel=ch||channel;source=url||ch?.url||source;
  build();overlay.hidden=false;renderPair();syncCast();syncAir();
  const directPicker=!!autoCast&&desktopChromiumCast()&&!!castState().initialized;
  setMode(directPicker?'cast':'pair');
  $('cxClose').focus();
  // Chrome Cast button invokes the official Cast picker, not Media Controls.
  if(directPicker)launchCastPicker();
  else if(autoCast&&desktopChromiumCast())
   notice('cxPairNotice','Google Cast chưa sẵn sàng. Có thể ghép đôi TV bằng mã 6 số hoặc chọn tab Google Cast sau.','');
 }
 function close(){if(overlay)overlay.hidden=true;}
 function onChannelChanged(ch,url){
  if(ch){channel=ch;source=url||ch.url||source;}
  renderPair();
  // Keep the same TV session when navigating the channel list, next/previous,
  // a folder, or a newly selected alternate stream.
  if(pair?.connected&&ch)void sendRemotePlay();
 }
 function onLocalStop(){
  if(!pair?.connected)return Promise.resolve(false);
  playSerial++;clearPlaybackTimer();lastSentKey='';lastMediaId='';remoteState='stopped';updateRemoteTransport();
  return enqueueCommand(()=>pair.connected?pair.command('stop'):false).catch(()=>false);
 }
 async function toggleRemotePlayback(){
  if(pair?.connected){
   // A stalled TV must not lock Play: another tap retries playback.
   await remote(remoteState==='playing'?'pause':remoteState==='paused'?'resume':'play');
   return true;
  }
  const state=castState();
  if(state.connected){
   if(!state.active){await root.OpenIPTVWebCast?.play?.();return true;}
   const media=state.remotePaused?'resume':'pause';
   const ok=await root.OpenIPTVWebCast?.transportRemote?.(media);
   return !!ok;
  }
  return false;
 }
 function isRemoteActive(){const cast=castState();return !!pair?.connected||!!cast.connected;}
 function shouldUseRemotePlayer(){return isRemoteActive();}
 function syncRemoteControls(){if(pair?.connected){updateRemoteTransport();return;}renderConnectionStatus();}
 function onLocalVolumeChanged(volume,muted){
  syncTvVolume();
  const level=Math.max(0,Math.min(1,Number(volume)||0));
  if(pair?.connected){
   // Dragging the volume slider can emit dozens of events per second;
   // Realtime's configured 8 events/sec would otherwise queue behind them
   // and starve next/previous, pause and stop TV commands.
   pendingVolume={volume:level,muted:!!muted,controller:pair};
   root.clearTimeout(volumeTimer);
   volumeTimer=root.setTimeout(()=>{
    const value=pendingVolume;pendingVolume=null;volumeTimer=0;
    if(!value||!value.controller.connected||pair!==value.controller)return;
    void enqueueCommand(()=>value.controller.connected?value.controller.command('volume',value):false)
     .catch(error=>notice('cxPairNotice','TV không nhận chỉnh âm lượng: '+clean(error?.message),'error'));
   },240);
   return;
  }
  if(castState().connected)void root.OpenIPTVWebCast?.setReceiverVolume?.(level,!!muted);
 }
 function syncAirplayState(){renderConnectionStatus();}
 function getStatus(){const cast=castState(),air=root.OpenIPTVWebCast?.getAirplayState?.()||{};return {pair:!!pair?.connected,cast:!!cast.connected,airplay:!!air.connected,remoteState};}
 function setCastFeedback(message,error=false){if(overlay)notice('cxCastNotice',message,error?'error':'');}
 root.OpenIPTVWebCastV2=Object.freeze({open,close,onChannelChanged,syncCast,syncAirplayState,setCastFeedback,onLocalStop,toggleRemotePlayback,isRemoteActive,onLocalVolumeChanged,getStatus,shouldUseRemotePlayer,syncRemoteControls});
})(typeof window==='undefined'?null:window);

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* features.js 4a8c3bbcf31b1aaa4750cd56a680957a38d8ccaf */
try { (function(){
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

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* web-advanced-health-codec.js 1cf957d68aee9e60a6ed91208e4822e167e9d63e */
try { (function(){
'use strict';
/* Lossless, versioned encoding for diagnostic health records stored in Safari
 * localStorage. Event field names are stored once and values remain unchanged. */
(function(root,factory){
 const codec=factory();
 if(typeof module==='object'&&module.exports)module.exports=codec;
 if(root)root.OpenIPTVAdvancedHealthCodec=codec;
})(typeof window!=='undefined'?window:null,function(){
 const FORMAT='open-iptv-health-fields-v1';
 function pack(health){
  if(!health||typeof health!=='object')return health||{};
  if(health.__format===FORMAT)return health;
  const fields=[],indices=new Map(),groups=[],extra=Object.create(null);
  for(const [url,history] of Object.entries(health)){
   if(!Array.isArray(history)){extra[url]=history;continue;}
   groups.push([url,history.map(event=>{
    if(!event||typeof event!=='object'||Array.isArray(event))return {raw:event};
    const record=[];
    for(const [field,value] of Object.entries(event)){
     if(!indices.has(field)){indices.set(field,fields.length);fields.push(field);}
     record.push(indices.get(field),value);
    }
    return record;
   })]);
  }
  return {__format:FORMAT,fields,groups,extra};
 }
 function unpack(saved){
  if(!saved||saved.__format!==FORMAT)return saved||{};
  if(!Array.isArray(saved.fields)||!Array.isArray(saved.groups))return {};
  const health=Object.create(null);
  for(const [url,value] of Object.entries(saved.extra||{}))health[url]=value;
  for(const group of saved.groups){
   if(!Array.isArray(group)||group.length!==2||typeof group[0]!=='string'||!Array.isArray(group[1]))continue;
   health[group[0]]=group[1].map(entry=>{
    if(!Array.isArray(entry))return entry&&Object.prototype.hasOwnProperty.call(entry,'raw')?entry.raw:entry;
    const event={};
    for(let i=0;i+1<entry.length;i+=2){
     const field=saved.fields[entry[i]];
     if(typeof field==='string'&&field!=='__proto__')event[field]=entry[i+1];
    }
    return event;
   });
  }
  return health;
 }
 return Object.freeze({FORMAT,pack,unpack});
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }
