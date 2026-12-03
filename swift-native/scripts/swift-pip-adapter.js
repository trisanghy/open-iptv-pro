'use strict';
function createSwiftPiP(wait = ms => new Promise(resolve => setTimeout(resolve,ms))) {
  const active=(video,doc)=>doc.pictureInPictureElement===video||video.webkitPresentationMode==='picture-in-picture';
  async function confirm(video,doc,expected) {
    for(let i=0;i<20;i++){if(active(video,doc)===expected)return true;await wait(75);}
    return active(video,doc)===expected;
  }
  async function enter(video,doc) {
    if(active(video,doc))return true;
    if(!video||video.readyState<2||video.ended)throw Error('Chọn và phát một kênh trước khi mở PiP');
    const failures=[];
    let webkit=false;
    try{webkit=typeof video.webkitSetPresentationMode==='function'&&
      (typeof video.webkitSupportsPresentationMode!=='function'||video.webkitSupportsPresentationMode('picture-in-picture'));}catch(e){failures.push(String(e.message||e));}
    if(webkit){
      try{video.webkitSetPresentationMode('picture-in-picture');if(await confirm(video,doc,true))return true;failures.push('WebKit không chuyển sang PiP');}
      catch(e){failures.push(String(e.message||e));}
    }
    if(doc.pictureInPictureEnabled&&typeof video.requestPictureInPicture==='function'){
      try{await video.requestPictureInPicture();if(await confirm(video,doc,true))return true;failures.push('API PiP không mở cửa sổ');}
      catch(e){failures.push(String(e.message||e));}
    }
    throw Error('Video hoặc WebKit hiện chưa hỗ trợ PiP'+(failures.length?' ('+failures.join('; ')+')':''));
  }
  async function exit(video,doc) {
    if(!active(video,doc))return false;
    if(video.webkitPresentationMode==='picture-in-picture'&&typeof video.webkitSetPresentationMode==='function'){
      video.webkitSetPresentationMode('inline');
      if(await confirm(video,doc,false))return true;
    }
    if(doc.pictureInPictureElement===video&&typeof doc.exitPictureInPicture==='function'){
      await doc.exitPictureInPicture();
      if(await confirm(video,doc,false))return true;
    }
    throw Error('Không đóng được cửa sổ PiP');
  }
  return Object.freeze({enter,exit,active});
}
if(typeof module==='object'&&module.exports)module.exports=createSwiftPiP;
else window.SwiftPiP=createSwiftPiP();
