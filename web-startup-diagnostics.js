'use strict';
(()=>{
 const params=new URLSearchParams(location.search);
 if(!params.has('startupdiag')&&!params.has('pipdiag'))return;
 performance.setResourceTimingBufferSize?.(1000);
 const round=n=>Math.round(Number(n)||0);
 const safeName=value=>{try{const u=new URL(value,location.href);if(u.origin===location.origin)return u.pathname.split('/').filter(Boolean).pop()||'index';return u.hostname;}catch{return 'resource';}};
 function report(){
  const nav=performance.getEntriesByType('navigation')[0];
  const v=document.getElementById('video');
  const marks=performance.getEntriesByType('mark').filter(x=>x.name.startsWith('oip:')).map(x=>x.name+' '+round(x.startTime)+' ms');
  const slow=performance.getEntriesByType('resource').filter(x=>x.duration>300).sort((a,b)=>b.duration-a.duration).slice(0,12).map(x=>safeName(x.name)+' '+x.initiatorType+' start '+round(x.startTime)+' ms / '+round(x.duration)+' ms / TTFB '+(x.responseStart>0?round(x.responseStart-x.requestStart):'n/a')+' ms / cache '+(x.transferSize===0&&x.decodedBodySize>0?'yes':'?'));
  const version=[...document.scripts].find(x=>/\/app\.js(?:\?|$)/.test(x.src))?.src.split('?')[1]||'pending';
  const scripts=performance.getEntriesByType('resource').filter(x=>x.initiatorType==='script');
  const ranges=scripts.map(x=>[x.startTime,x.responseEnd]).sort((a,b)=>a[0]-b[0]);
  let busy=0,end=0;for(const [start,finish] of ranges){busy+=Math.max(0,finish-Math.max(start,end));end=Math.max(end,finish);}
  const app=window.IPTVState,store=app?.getStore?.();
  const state=store?'saved '+(store.channels?.length||0)+' / enabled '+(app.getChannels?.()?.length||0)+' / resume '+(store.autoResumeLastChannel!==false?'on':'off'):'not initialized';
  const pip=window.OpenIPTVPiPDebug?.snapshot?.();
  const pipLines=pip?[`PiP build: ${pip.version}`,`PiP state: ${JSON.stringify({visibility:pip.visibility,focus:pip.focus,tv:pip.tv,pip:pip.pip,webkit:pip.webkit,paused:pip.paused,ready:pip.ready,manual:pip.manual,leftTab:pip.leftTab,frameVisible:pip.frameVisible,foregroundFocus:pip.foregroundFocus,mediaSessionRegistered:pip.mediaSessionRegistered,enterPending:pip.enterPending,exiting:pip.exiting,inlineFloating:pip.inlineFloating})}`,'PiP browser: '+pip.userAgent,'PiP events:',...pip.records.slice(-30).map(r=>JSON.stringify(r))]:['PiP diagnostic: '+(document.pictureInPictureElement?'active':'inactive')+' / Chrome desktop logger not initialized'];
  return ['Open IPTV Pro startup diagnostic','Build: '+version,'Elapsed: '+round(performance.now())+' ms','DOM: '+document.readyState,'Channels: '+state,'Script downloads: '+scripts.length+' / first start '+round(ranges[0]?.[0])+' ms / last end '+round(end)+' ms / active network '+round(busy)+' ms','Navigation: '+(nav?['DNS '+round(nav.domainLookupEnd-nav.domainLookupStart),'TCP '+round(nav.connectEnd-nav.connectStart),'TTFB '+round(nav.responseStart-nav.requestStart),'HTML end '+round(nav.responseEnd),'DCL '+round(nav.domContentLoadedEventEnd),'Load '+round(nav.loadEventEnd)].join(' | '):'unavailable'),'Video: '+(v?'readyState '+v.readyState+' / paused '+v.paused+' / '+v.videoWidth+'x'+v.videoHeight:'not created'),...marks,'Slow resources:',...slow,'',...pipLines].join('\n');
 }

 function show(){
  if(!document.body)return;
  if(document.getElementById('oipStartupDiag'))return;
  const panel=document.createElement('aside');panel.id='oipStartupDiag';panel.style.cssText='position:fixed;bottom:12px;right:12px;max-width:min(520px,94vw);max-height:45vh;overflow:auto;z-index:2147483647;background:#131722;color:#f4f4f4;padding:12px;border:1px solid #666;border-radius:10px;font:12px monospace;box-shadow:0 4px 24px #0008';
  const copy=document.createElement('button');copy.textContent='Copy diagnostic';const close=document.createElement('button');close.textContent='Close';const pre=document.createElement('pre');pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0 0';
  const hide=document.createElement('button');hide.type='button';hide.textContent='Ẩn';hide.title='Thu gọn Debug (vẫn ghi log)';hide.setAttribute('aria-expanded','true');
  const toolbar=document.createElement('div');toolbar.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap';toolbar.append(copy,hide,close);
  panel.append(toolbar,pre);document.body.append(panel);
  let collapsed=false;
  const update=()=>{if(!collapsed)pre.textContent=report();};update();const timer=setInterval(update,1000);
  hide.onclick=()=>{collapsed=!collapsed;pre.hidden=collapsed;pre.style.display=collapsed?'none':'';hide.textContent=collapsed?'Hiện':'Ẩn';hide.setAttribute('aria-expanded',String(!collapsed));hide.title=collapsed?'Mở bảng Debug':'Thu gọn Debug (vẫn ghi log)';panel.style.padding=collapsed?'7px':'12px';if(!collapsed)update();};
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(report());copy.textContent='Copied';}catch{pre.textContent=report();const range=document.createRange();range.selectNodeContents(pre);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);}};
  close.onclick=()=>{clearInterval(timer);panel.remove();};
 }
 if(document.body)show();else {const t=setInterval(()=>{if(document.body){clearInterval(t);show();}},100);}
})();
