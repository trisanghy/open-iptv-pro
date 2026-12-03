'use strict';
const assert=require('node:assert/strict');
const api=require('./swift-pip-adapter.js')(async()=>{});
(async()=>{
let doc={pictureInPictureEnabled:true},calls=[];
let v={readyState:4,webkitPresentationMode:'inline',webkitSupportsPresentationMode:()=>true,webkitSetPresentationMode(m){calls.push(m);this.webkitPresentationMode=m},requestPictureInPicture(){throw Error('wrong route')}};
assert.equal(await api.enter(v,doc),true);assert.deepEqual(calls,['picture-in-picture']);assert.equal(await api.exit(v,doc),true);assert.equal(v.webkitPresentationMode,'inline');
v={readyState:4,webkitPresentationMode:'inline',webkitSupportsPresentationMode:()=>true,webkitSetPresentationMode(){throw Error('unsupported')},requestPictureInPicture(){doc.pictureInPictureElement=this}};
assert.equal(await api.enter(v,doc),true);assert.equal(doc.pictureInPictureElement,v);
doc={pictureInPictureEnabled:true};v={readyState:4,webkitPresentationMode:'inline',webkitSupportsPresentationMode:()=>false,webkitSetPresentationMode(){throw Error('must not call')},requestPictureInPicture(){doc.pictureInPictureElement=this}};
assert.equal(await api.enter(v,doc),true);assert.equal(doc.pictureInPictureElement,v);
doc={pictureInPictureEnabled:true};v={readyState:4,webkitPresentationMode:'inline',webkitSupportsPresentationMode:()=>true,webkitSetPresentationMode(){},requestPictureInPicture(){}};
await assert.rejects(api.enter(v,doc),/chưa hỗ trợ PiP/);
console.log('Swift PiP adapter: 9 assertions passed');
})().catch(e=>{console.error(e);process.exitCode=1});
