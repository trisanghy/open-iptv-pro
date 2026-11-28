'use strict';
/* Port of Web Online panel motion, commit 64c78b7. No native player snapshots. */
(()=>{
 const $=s=>document.querySelector(s);
 const isMobileChannelPanel=()=>false;
 let panelMotionBusy=false;
 const panelMotionDuration=400;
 function rollPanel(kind,opening,apply,options={}){
   const root=document.documentElement;
   const panel=$(kind==='sidebar'?'#appSidebar':'#page-tv .channel-panel');
   const layout=kind==='channels'?$('#page-tv .tv-layout'):null;
   if(panelMotionBusy)return;
   if(!panel||isMobileChannelPanel()||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.hidden){apply();return;}
   const attr=options.attribute||(kind==='sidebar'?'data-sidebar-visible':'data-channel-panel-visible');
   const destination=String(options.inverted?!opening:opening);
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
     root.setAttribute(attr,destination);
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
       const main=$('#appShell > .main')||$('.app-shell > .main');
       if(main)set(main,'max-width','none');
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

 window.IPTVPanelMotion={rollPanel};
})();
