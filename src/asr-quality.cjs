'use strict';
function normalize(text){return String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();}
function knownGhienMiGoHallucination(text){
 const value=normalize(text);
 return /(?:subscribe|subcribe|dang ky kenh)/i.test(value) && /(?:ghien|nghien|chien) mi go\b/i.test(value);
}
module.exports={knownGhienMiGoHallucination};
