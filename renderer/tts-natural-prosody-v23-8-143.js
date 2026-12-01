'use strict';
/* Keep recognized sentences intact. VieNeu/Piper synthesize each piece independently:
   forced 60/105-character cuts make Vietnamese voices stumble at word boundaries. */
(function(root){
 const MAX_CHARS=320; // Below the native VieNeu 360-character hard limit.
 function normalize(value){
  return String(value||'').normalize('NFC').replace(/\s+/gu,' ')
   .replace(/\s+([,.!?;:…])/gu,'$1').trim();
 }
 function split(value){
  let rest=normalize(value);
  if(!rest)return [];
  const parts=[];
  while(rest.length>MAX_CHARS){
   let cut=-1,best=-Infinity;
   // Cut only at a space, prioritizing completed sentences over commas.
   // No punctuation is invented and Vietnamese words are never split.
   for(let i=100;i<=MAX_CHARS&&i<rest.length;i++){
    if(!/\s/u.test(rest[i]))continue;
    const previous=rest.slice(0,i).trimEnd().slice(-1);
    const score=/[.!?…]/u.test(previous)?1000-Math.abs(i-235)
     :/[,;:]/u.test(previous)?600-Math.abs(i-245)
     :100-Math.abs(i-300);
    if(score>best){best=score;cut=i;}
   }
   if(cut<0)cut=rest.lastIndexOf(' ',MAX_CHARS);
   if(cut<1){ // An unusually long token: preserve it rather than cut a word.
    const next=rest.indexOf(' ',MAX_CHARS);
    if(next<0){parts.push(rest);return parts;}
    cut=next;
   }
   parts.push(rest.slice(0,cut).trim());
   rest=rest.slice(cut).trimStart();
  }
  if(rest)parts.push(rest);
  return parts;
 }
 const api=Object.freeze({normalize,split});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(root)root.OpenIPTVTtsProsody=api;
})(typeof globalThis!=='undefined'?globalThis:window);
