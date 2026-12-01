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
 // Optimize first-audio latency without returning to arbitrary character cuts.
 // If a paragraph contains a natural clause boundary, synthesize that clause
 // immediately while the remainder is prepared during playback. Short utterances
 // remain a single WAV and words are never cut apart.
 function splitLive(value){
  const full=normalize(value);
  if(!full)return [];
  const chunks=[];
  for(const piece of split(full)){
   let remaining=piece;
   while(remaining.length>145){
    // Search complete punctuation boundaries, not individual character offsets.
    // Prefer the earliest meaningful clause at roughly 60–115 characters.
    const marks=/[,;:!?…](?=\\s|$)|\\.(?=\\s|$)/gu;
    let match,cut=0,score=Infinity;
    while((match=marks.exec(remaining))){
     const end=match.index+match[0].length;
     if(end<45||end>145)continue;
     // Avoid splitting decimal numbers and arbitrary phrases with no pauses.
     const weight=/[.!?…]/u.test(match[0])?-16:0;
     const rank=Math.abs(end-94)+weight;
     if(rank<score){score=rank;cut=end;}
    }
    if(!cut)break; // Leave unpunctuated speech intact for natural prosody.
    chunks.push(remaining.slice(0,cut).trim());
    remaining=remaining.slice(cut).trimStart();
   }
   if(remaining)chunks.push(remaining);
  }
  return chunks;
 }
 const api=Object.freeze({normalize,split,splitLive});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(root)root.OpenIPTVTtsProsody=api;
})(typeof globalThis!=='undefined'?globalThis:window);
