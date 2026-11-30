'use strict';
// Fullscreen menu mirrors the existing Web player; no duplicate stream or persistence.
(function(make){
 const w=typeof window==='undefined'?null:window;
 const api=make(w);
 if(typeof module==='object'&&module.exports)module.exports=api;
})(function(w){
 function epgItems(guide,ch,now,lib){
  if(!guide||!ch||typeof lib?.find!=='function')return [];
  let items=[];try{items=lib.find(guide,ch)||[];}catch{return [];}
  return items.filter(p=>Number.isFinite(p.start)&&Number.isFinite(p.end)&&p.end>now-120000)
   .sort((a,b)=>a.start-b.start).slice(0,8)
   .map(p=>({start:p.start,end:p.end,title:String(p.title||'Chưa có tên'),description:String(p.description||'').trim(),onair:p.start<=now&&p.end>now}));
 }
 function listChoices(select){
  if(!select||select.disabled)return [];
  return Array.from(select.options||[]).filter(o=>!o.disabled&&o.value).map(o=>({
   value:o.value,label:o.textContent||o.label||o.value,selected:o.value===select.value
  }));
 }
 function channelChoices(api,query,guide,engine){
  const all=api?.getPlaybackOrder?.()||api?.getChannels?.()||[];
  if(!String(query||'').trim())return all;
  if(engine?.search)return engine.search(all,query,guide).channels;
  const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
  return all.filter(ch=>normalize(ch.name+' '+ch.group).includes(normalize(query)));
 }
 // Navigate by visual rows and columns, including controls of different sizes.
 function spatialIndex(rects,index,key){
  if(!rects.length)return -1;
  if(index<0||index>=rects.length)return 0;
  const a=rects[index],horizontal=key==='ArrowLeft'||key==='ArrowRight',sign=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
  const aw=a.width||a.height||1,ah=a.height||1;
  const candidates=[];
  for(let i=0;i<rects.length;i++){
   if(i===index)continue;
   const b=rects[i],bw=b.width||b.height||1,bh=b.height||1,dx=b.x-a.x,dy=b.y-a.y;
   const primary=(horizontal?dx:dy)*sign;
   if(primary<2)continue;
   const cross=Math.abs(horizontal?dy:dx);
   const crossHalf=horizontal?(ah+bh)/2:(aw+bw)/2;
   if(horizontal&&cross>=crossHalf-1)continue;
   // Up/down prefers the immediately adjacent visual row, even if its
   // controls are narrower than the channel grid or the full-width search.
   const gap=Math.max(0,primary-(horizontal?aw+bw:ah+bh)/2);
   candidates.push({i,gap,primary,cross,overlap:cross<crossHalf});
  }
  if(!candidates.length)return index;
  const minGap=Math.min(...candidates.map(x=>x.gap));
  const row=candidates.filter(x=>x.gap<=minGap+10);
  row.sort((x,y)=>Number(y.overlap)-Number(x.overlap)||x.cross-y.cross||x.primary-y.primary||x.i-y.i);
  return row[0].i;
 }
 function init(){
  const doc=w?.document,box=doc?.getElementById('playerBox'),bar=doc?.getElementById('fullscreenUX');
  if(!bar||!box||!doc.getElementById('fsEpgInline')||!doc.getElementById('fsChannelsBtn'))return;
  const $=id=>doc.getElementById(id),menus=[['fsEpgInline','fsEpgPanel'],['fsChannelsBtn','fsChannelsPanel'],['fsFitBtn','fsFitPanel'],['fsLinkBtn','fsLinkPanel']];
  const fit=$('videoFit'),links=$('manualStreamSelect'),video=$('video');
  const active=()=>doc.fullscreenElement===box||box.classList.contains('mobile-theater');
  const picker=$('fsChannelsPanel'),host=$('fsChannelHubHost');let home=null,focusPending=false,editing=null;
  const focusInGrid=target=>{
   if(!target)return;target.focus({preventScroll:true});
   for(const area of [target.closest('.web-ai-grid'),target.closest('#webChannelIntelligence'),target.closest('.web-ai-chips'),target.closest('.web-hub-tabs')]){
    if(!area)continue;
    const a=target.getBoundingClientRect(),b=area.getBoundingClientRect();
    if(a.top<b.top)area.scrollTop+=a.top-b.top;
    else if(a.bottom>b.bottom)area.scrollTop+=a.bottom-b.bottom;
    if(a.left<b.left)area.scrollLeft+=a.left-b.left;
    else if(a.right>b.right)area.scrollLeft+=a.right-b.right;
   }
  };
  const focusCard=()=>{
   if(picker.hidden||!focusPending)return;
   const grid=host.querySelector('.web-ai-grid'),bounds=grid?.getBoundingClientRect();
   const cards=[...host.querySelectorAll('.web-hub-play')].filter(b=>{const r=b.getBoundingClientRect();return bounds&&r.bottom>bounds.top&&r.top<bounds.bottom;});
   const target=cards.find(b=>b.closest('.current'))||cards[0]||host.querySelector('.web-hub-play');
   if(target){focusPending=false;focusInGrid(target);}
   else host.querySelector('.web-hub-tab.active')?.focus({preventScroll:true});
  };
  const sizePicker=()=>{picker.style.setProperty('--fs-toolbar-reserve',Math.ceil(bar.getBoundingClientRect().height+10)+'px');};
  function moveHub(open){
   const hub=$('webChannelHub');if(!hub||!host)return;
   const grid=hub.querySelector('.web-ai-grid'),top=grid?.scrollTop||0;
   doc.dispatchEvent(new CustomEvent('openiptv:hub-before-move'));
   if(open&&!home){home=doc.createComment('channel hub home');hub.before(home);host.append(hub);}
   else if(!open&&home){home.replaceWith(hub);home=null;}
   if(grid)grid.scrollTop=top;
   doc.dispatchEvent(new CustomEvent('openiptv:hub-location',{detail:{fullscreen:open}}));
  }
  function closeOrOpen(name){
   const wasOpen=!picker.hidden;
   if(name!=='fsChannelsPanel'&&home){focusPending=false;editing=null;doc.dispatchEvent(new CustomEvent('openiptv:hub-before-move'));picker.hidden=true;moveHub(false);}
   for(const [button,panel] of menus){$(panel).hidden=panel!==name;$(button).setAttribute('aria-expanded',String(panel===name));}
   if(name==='fsChannelsPanel'&&!home){sizePicker();focusPending=true;moveHub(true);focusCard();}
   else if(wasOpen&&name!=='fsChannelsPanel'&&active())$('fsChannelsBtn').focus({preventScroll:true});
   box.classList.remove('player-idle');
  }
  function renderEPG(){
   const ch=w.IPTVState?.getCurrent?.(),guide=w.IPTVExtras?.getGuide?.();
   const results=epgItems(guide,ch,Date.now(),w.IPTVGuide),list=$('fsEpgItems');
   $('fsEpgChannel').textContent=ch?.name||'Chưa chọn kênh';list.replaceChildren();
   if(!results.length){
    const hint=doc.createElement('p'),now=$('epgNowName')?.textContent,next=$('epgNextName')?.textContent;
    hint.textContent=!ch?'Chọn kênh để xem lịch':now&&now!=='Chưa có EPG'?now+(next?' · Tiếp: '+next:''):'Chưa có EPG cho kênh này';
    list.append(hint);return;
   }
   const clock=ms=>new Date(ms).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
   for(const x of results){
    const row=doc.createElement('div'),time=doc.createElement('time'),copy=doc.createElement('div'),title=doc.createElement('b');
    row.className='fs-epg-item';row.dataset.onair=String(x.onair);row.setAttribute('role','listitem');
    time.textContent=clock(x.start)+' – '+clock(x.end);title.textContent=x.title;title.title=x.title;
    copy.className='fs-epg-program-copy';copy.append(title);
    if(x.description&&x.description.toLocaleLowerCase('vi-VN')!==x.title.toLocaleLowerCase('vi-VN')){
     const detail=doc.createElement('small');detail.className='fs-epg-description';detail.textContent=x.description;detail.title=x.description;copy.append(detail);
    }
    row.append(time,copy);list.append(row);
   }
  }
  function displayChoices(source,hostId,callback){
   const host=$(hostId);host.replaceChildren();const opts=listChoices(source);
   if(!opts.length){const p=doc.createElement('p');p.textContent='Không có lựa chọn khả dụng';host.append(p);return;}
   for(const o of opts){
    const b=doc.createElement('button'),name=doc.createElement('span'),tick=doc.createElement('span');
    b.type='button';b.className='fs-choice';b.setAttribute('aria-pressed',String(o.selected));
    name.textContent=o.label;tick.textContent=o.selected?'✓':'';b.append(name,tick);
    b.addEventListener('click',()=>{callback(o.value);closeOrOpen('');});host.append(b);
   }
  }
  function renderFit(){displayChoices(fit,'fsFitItems',v=>{
   if(fit&&fit.value!==v){fit.value=v;fit.dispatchEvent(new Event('change',{bubbles:true}));}
  });}
  function renderLinks(){
   displayChoices(links,'fsLinkItems',v=>{
    if(links&&!links.disabled&&links.value!==v){links.value=v;links.dispatchEvent(new Event('change',{bubbles:true}));}
   });
   $('fsLinkName').textContent=listChoices(links).find(x=>x.selected)?.label?.split(' · ')[0]||'Link phát';
  }
  function sync(){
   $('fsFavBtn').setAttribute('aria-pressed',$('favCurrentBtn')?.getAttribute('aria-pressed')||'false');
   if($('volume'))$('fsVolumeSlider').value=$('volume').value;
  }
  for(const [id,panel] of menus)$(id).addEventListener('click',()=>{
   if(!$(panel).hidden){closeOrOpen('');return;}
   if(panel==='fsEpgPanel')renderEPG();if(panel==='fsFitPanel')renderFit();if(panel==='fsLinkPanel')renderLinks();
   closeOrOpen(panel);
  });
  $('fsChannelsClose').addEventListener('click',()=>closeOrOpen(''));
  picker.addEventListener('click',e=>{if(e.target===picker)closeOrOpen('');});
  doc.addEventListener('openiptv:hub-channel-selected',()=>{if(!picker.hidden)closeOrOpen('');});
  $('fsFavBtn').addEventListener('click',()=>{$('favCurrentBtn')?.click();sync();});
  $('fsMuteBtn').addEventListener('click',()=>$('webVolumeMute')?.click());
  $('fsPipBtn').addEventListener('click',()=>$('pipBtn')?.click());
  $('fsVolumeSlider').addEventListener('input',e=>{
   const source=$('volume');if(source){source.value=e.currentTarget.value;source.dispatchEvent(new Event('input',{bubbles:true}));}
  });
  $('fsGuidePage').addEventListener('click',()=>{
   closeOrOpen('');
   const navigate=()=>$('openGuideBtn')?.click();
   if(box.classList.contains('mobile-theater')){w.OpenIPTVMobilePlayer?.exitTheater?.();navigate();return;}
   if(doc.fullscreenElement===box&&doc.exitFullscreen)Promise.resolve(doc.exitFullscreen()).then(navigate).catch(navigate);
   else navigate();
  });
  doc.addEventListener('fullscreenchange',()=>{closeOrOpen('');if(active())sync();});
  if(typeof MutationObserver==='function')new MutationObserver(()=>{if(!active()&&!picker.hidden)closeOrOpen('');}).observe(box,{attributes:true,attributeFilter:['class']});
  doc.addEventListener('pointerdown',e=>{if(active()&&!bar.contains(e.target)&&!picker.contains(e.target))closeOrOpen('');});
  doc.addEventListener('openiptv:hub-rendered',focusCard);
  w.addEventListener('resize',()=>{if(!picker.hidden)sizePicker();},{passive:true});
  const editControl=el=>el?.matches?.('input,select,textarea,[contenteditable=true]');
  const focusables=(includeStars=false)=>[...picker.querySelectorAll('button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter(el=>{
   if(el.disabled||el.tabIndex<0||el.closest('[hidden]')||!el.getClientRects().length)return false;
   if(!includeStars&&el.matches('.web-hub-favorite'))return false;
   const style=w.getComputedStyle(el);return style.visibility!=='hidden'&&style.display!=='none';
  });
  picker.addEventListener('pointerdown',e=>{const el=e.target.closest('input,select,textarea,[contenteditable=true]');editing=el||null;focusPending=false;});
  picker.addEventListener('focusout',e=>{if(e.target===editing)editing=null;});
  doc.addEventListener('keydown',e=>{
   if(!picker.hidden&&active()){
    const target=doc.activeElement,inPicker=picker.contains(target),key=e.key;
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    // The open filter listbox owns its own navigation and Escape; Tab
    // still uses the dialog focus trap and closes the listbox on focusout.
    if(inPicker&&target?.dataset?.hubSelectOpen==='true'&&key!=='Tab')return;
    if(key==='Escape'&&editing===target&&inPicker){
     editing=null;e.stopImmediatePropagation();if(target.tagName!=='SELECT')e.preventDefault();return;
    }
    if(key==='Tab'){
     const all=focusables(true);if(!all.length)return;
     e.preventDefault();e.stopImmediatePropagation();editing=null;focusPending=false;
     const index=all.indexOf(target),next=index<0?(e.shiftKey?all.length-1:0):(index+(e.shiftKey?-1:1)+all.length)%all.length;
     focusInGrid(all[next]);return;
    }
    if(inPicker&&editControl(target)){
     if(key==='Enter'){
      e.stopImmediatePropagation();
      if(target.tagName==='SELECT'){
       editing=target;return; // keep native select/Enter behavior
      }
      e.preventDefault();editing=editing===target?null:target;return;
     }
     if(editing===target||key.length===1||key==='Backspace'||key==='Delete'){
      editing=target;e.stopImmediatePropagation();return;
     }
    }
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(key)){
     e.preventDefault();e.stopImmediatePropagation();focusPending=false;
     if(key==='Enter'){
      if(inPicker&&target.matches('button,summary')&&!e.repeat)target.click();
      else if(!inPicker)focusInGrid(focusables()[0]);
      return;
     }
     editing=null;
     const controls=focusables();if(!controls.length)return;
     const from=target?.closest('.web-hub-favorite')?target.closest('.web-hub-tile')?.querySelector('.web-hub-play'):target;
     const index=controls.indexOf(from);
     const rects=controls.map(el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,width:r.width,height:r.height};});
     focusInGrid(controls[spatialIndex(rects,index,key)]);return;
    }
   }
   if(e.key==='Escape'&&active()&&menus.some(([,p])=>!$(p).hidden)){
    e.preventDefault();e.stopImmediatePropagation?.();closeOrOpen('');
   }
  },true);
  if(typeof MutationObserver==='function'){
   const observer=new MutationObserver(()=>{if(active()){renderLinks();sync();}});
   if(links)observer.observe(links,{childList:true,attributes:true,attributeFilter:['disabled'],subtree:true});
   if($('favCurrentBtn'))observer.observe($('favCurrentBtn'),{attributes:true,attributeFilter:['aria-pressed']});
  }
  video?.addEventListener('playing',()=>{if(active()){renderLinks();sync();if(!$('fsEpgPanel').hidden)renderEPG();}},{passive:true});
  sync();
 }
 if(w?.document){
  if(w.document.readyState==='loading')w.document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
 }
 return Object.freeze({init,epgItems,listChoices,channelChoices,spatialIndex});
});
