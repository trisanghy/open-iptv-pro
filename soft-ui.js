/* Native scrolling stays intact; two tiny paint-only indicators, no layout changes. */
(()=>{'use strict';
function start(){
 const page=document.getElementById('page-tv'); if(!page)return;
 if(document.querySelector('.oip-soft-scroll-indicator'))return;
 const list=document.getElementById('channelList');
 const main=document.querySelector('.main>.content')||document.querySelector('.content');
 const watch=page.querySelector('.watch-panel');
 const bars=['channel','right'].map(name=>{const el=document.createElement('div');el.className='oip-soft-scroll-indicator';el.dataset.softScroll=name;el.setAttribute('aria-hidden','true');el.hidden=true;document.body.append(el);return el;});
 let pending=0;
 const canScroll=el=>!!el&&el.clientHeight>0&&el.scrollHeight-el.clientHeight>1&&/auto|scroll|overlay/.test(getComputedStyle(el).overflowY);
 const paint=(bar,el,clip)=>{if(!canScroll(el)||!page.classList.contains('active-page')||(document.fullscreenElement||document.webkitFullscreenElement)){bar.hidden=true;return;}const rect=el.getBoundingClientRect(),c=clip?.getBoundingClientRect()||rect;
 let top=Math.max(rect.top,0),bottom=Math.min(rect.bottom,innerHeight),right=Math.min(rect.right,c.right,innerWidth);
 for(let parent=el.parentElement;parent&&parent!==document.body;parent=parent.parentElement){const style=getComputedStyle(parent),bounds=parent.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(style.overflowY)){top=Math.max(top,bounds.top);bottom=Math.min(bottom,bounds.bottom);}}
 const sidebar=document.getElementById('appSidebar');
 if(document.documentElement.dataset.iptvDevice==='mobile'&&sidebar){const nav=sidebar.getBoundingClientRect();if(nav.height>0&&nav.bottom>=innerHeight-3&&nav.width>innerWidth/2)bottom=Math.min(bottom,nav.top);}
 const height=bottom-top;
 if(height<12||rect.width<10||right<5){bar.hidden=true;return;}
 const thumb=Math.min(height,Math.max(16,height*el.clientHeight/el.scrollHeight));
 const offset=(height-thumb)*Math.max(0,Math.min(1,el.scrollTop/(el.scrollHeight-el.clientHeight)));
 Object.assign(bar.style,{left:(Math.round(right)-3)+'px',top:Math.round(top+offset)+'px',height:Math.round(thumb)+'px'});bar.hidden=false;};
 function draw(){pending=0;paint(bars[0],list,list);const target=[watch,main,page.querySelector('.tv-layout'),page].find(canScroll);paint(bars[1],target,watch&&watch.getBoundingClientRect().width>0?watch:target);}
 function schedule(){if(!pending)pending=requestAnimationFrame(draw);}
 document.addEventListener('scroll',schedule,{capture:true,passive:true});window.addEventListener('resize',schedule,{passive:true});document.addEventListener('fullscreenchange',schedule);document.addEventListener('transitionend',schedule);document.addEventListener('openiptv:stylechange',schedule);
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(schedule);[page,list,watch,main].filter(Boolean).forEach(el=>ro.observe(el));}
 if(typeof MutationObserver==='function'){const mo=new MutationObserver(schedule);mo.observe(page,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-ui-style','data-channel-panel-visible','data-sidebar-visible']});}
 schedule();
}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
/* Recolor the actual application artwork without replacing it or channel thumbnails. */
(()=>{'use strict';
 function start(){
  const d=document,r=d.documentElement;
  if(!d.querySelector('#appSidebar .brand-icon img')||d.getElementById('oip-brand-filter'))return;
  const ns='http://www.w3.org/2000/svg';
  const svg=d.createElementNS(ns,'svg');svg.id='oip-brand-filter';
  svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  svg.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  svg.innerHTML='<defs><filter id="oip-brand-tint" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="0 1"/><feFuncG type="table" tableValues="0 1"/><feFuncB type="table" tableValues="0 1"/></feComponentTransfer></filter></defs>';
  d.body.append(svg);
  const probe=d.createElement('span');probe.setAttribute('aria-hidden','true');
  probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none;color:var(--oip-brand-accent)';
  d.body.append(probe);
  const ctx=d.createElement('canvas').getContext('2d',{willReadFrequently:true});
  let frame=0,last='';
  function sync(){
   frame=0;
   if(r.dataset.uiStyle==='current'){last='';delete r.dataset.oipBrandTint;return;}
   const color=getComputedStyle(probe).color;
   if(!color||color===last)return;
   let rgb;
   if(ctx){ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);rgb=Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3);}
   else if(/^rgba?\(/.test(color)){rgb=color.match(/[\d.]+/g)?.slice(0,3).map(Number);}
   if(!rgb||rgb.length!==3||rgb.some(x=>!Number.isFinite(x)))return;
   ['R','G','B'].forEach((c,i)=>{const x=rgb[i]/255;svg.querySelector('feFunc'+c).setAttribute('tableValues',[x*.38,x*.68,x,Math.min(1,x*.55+.45),1].join(' '));});
   last=color;r.dataset.oipBrandTint='ready';
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(sync);}
  if(typeof MutationObserver==='function')new MutationObserver(schedule).observe(r,{attributes:true,attributeFilter:['data-ui-style','data-theme','data-custom-accent','style']});
  d.addEventListener('openiptv:stylechange',schedule);d.addEventListener('openiptv:accentchange',schedule);
  sync();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
