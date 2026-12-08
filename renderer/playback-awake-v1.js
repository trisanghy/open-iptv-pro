'use strict';
/* Desktop-only: keep the monitor awake while a real IPTV video is playing.
   On pause/end/stop/exit immediately release the OS sleep assertion. */
(()=>{
 const video=document.getElementById('video');
 const api=window.streamleaf;
 if(!video||typeof api?.powerPlayback!=='function')return;
 let sent=null,sequence=0;
 const playing=()=>!video.paused&&!video.ended&&video.readyState>=2 &&
   Boolean(video.currentSrc||video.src||video.srcObject);
 const update=()=>{
  const next=playing();
  if(next===sent)return;
  sent=next;
  const seq=++sequence;
  Promise.resolve(api.powerPlayback(next)).catch(error=>{
   if(seq===sequence){sent=null;console.warn('Native display sleep inhibitor:',error);}
  });
 };
 for(const name of ['playing','play','pause','ended','emptied','abort','stalled','loadeddata','canplay','error']){
  video.addEventListener(name,update);
 }
 document.addEventListener('visibilitychange',update); // viewing may continue minimized
 window.addEventListener('pagehide',()=>{sent=false;void api.powerPlayback(false);});
 window.addEventListener('beforeunload',()=>{sent=false;void api.powerPlayback(false);});
 // Verify the actual media element state when events race with HLS source changes.
 setInterval(update,1800);
 update();
})();
