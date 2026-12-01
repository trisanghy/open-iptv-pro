'use strict';
// Electron's OS-native inhibitor. Only active video blocks idle screen/system sleep.
function createPlaybackSleepBlocker(powerSaveBlocker){
 let id=null;
 function set(active){
  if(active){
   if(id===null||!powerSaveBlocker.isStarted(id)){
    id=powerSaveBlocker.start('prevent-display-sleep');
   }
  }else stop();
  return id!==null&&powerSaveBlocker.isStarted(id);
 }
 function stop(){
  if(id!==null){
   try{if(powerSaveBlocker.isStarted(id))powerSaveBlocker.stop(id);}
   finally{id=null;}
  }
 }
 return Object.freeze({set,stop,status:()=>id!==null&&powerSaveBlocker.isStarted(id)});
}
module.exports={createPlaybackSleepBlocker};
