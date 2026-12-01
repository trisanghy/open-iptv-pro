'use strict';
/* Native power guard only when local <video> actively plays; no screen unlock
   or lid-close override. Always release after pause/end/stop/exit. */
(()=>{
 const video=document.getElementById('video'),api=window.streamleaf;
 if(!video||typeof api?.powerPlayback!=='function')return;
 let sent=null,serial=0;
 const playing=()=>!video.paused&&!video.ended&&video.readyState>=2 &&
  Boolean(video.currentSrc||video.src||video.srcObject);
 const update=()=>{
  const active=playing();
  if(active===sent)return;
  sent=active;const request=++serial;
  Promise.resolve(api.powerPlayback(active)).catch(error=>{
   if(request===serial){sent=null;console.warn('Power inhibitor not available:',error);}
  });
 };
 for(const name of ['playing','play','pause','ended','emptied','abort','stalled','loadeddata','canplay','error']){
  video.addEventListener(name,update);
 }
 document.addEventListener('visibilitychange',update);
 window.addEventListener('pagehide',()=>{sent=false;void api.powerPlayback(false);});
 window.addEventListener('beforeunload',()=>{sent=false;void api.powerPlayback(false);});
 setInterval(update,1800);
 update();
})();
