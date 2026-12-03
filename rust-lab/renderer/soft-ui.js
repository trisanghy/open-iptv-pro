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
 const top=Math.max(rect.top,0),bottom=Math.min(rect.bottom,innerHeight),height=bottom-top,right=Math.min(rect.right,c.right,innerWidth);
 if(height<12||rect.width<10||right<5){bar.hidden=true;return;}
 const thumb=Math.min(height,Math.max(16,height*el.clientHeight/el.scrollHeight));
 const offset=(height-thumb)*Math.max(0,Math.min(1,el.scrollTop/(el.scrollHeight-el.clientHeight)));
 Object.assign(bar.style,{left:(Math.round(right)-3)+'px',top:Math.round(top+offset)+'px',height:Math.round(thumb)+'px'});bar.hidden=false;};
 function draw(){pending=0;paint(bars[0],list,list);const target=[watch,main,page.querySelector('.tv-layout'),page].find(canScroll);paint(bars[1],target,watch&&watch.getBoundingClientRect().width>0?watch:target);}
 function schedule(){if(!pending)pending=requestAnimationFrame(draw);}
 document.addEventListener('scroll',schedule,{capture:true,passive:true});window.addEventListener('resize',schedule,{passive:true});document.addEventListener('fullscreenchange',schedule);document.addEventListener('openiptv:stylechange',schedule);
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(schedule);[page,list,watch,main].filter(Boolean).forEach(el=>ro.observe(el));}
 if(typeof MutationObserver==='function'){const mo=new MutationObserver(schedule);mo.observe(page,{subtree:true,childList:true});mo.observe(page,{attributes:true,attributeFilter:['class','hidden']});mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-ui-style','data-channel-panel-visible','data-sidebar-visible']});}
 schedule();
}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();