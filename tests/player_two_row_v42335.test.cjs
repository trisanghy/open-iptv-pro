'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('fs');
const path=require('path');
const at=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const html=at('renderer/index.html'),css=at('renderer/player-two-row-v42335.css'),features=at('renderer/features.js');
test('v4.23.35 two-row control toolbar links real transport and output controls',()=>{
 const top=html.match(/<div class="control-layout-top">([\s\S]*?)<div class="control-layout-bottom">/)?.[1];
 assert.ok(top,'top row not found');
 for(const id of ['playingTitle','prevBtn','playBtn','stopBtn','nextBtn','castBtn','pipBtn','fullscreenBtn'])assert.ok(top.includes(`id="${id}"`),id);
 for(const id of ['manualStreamSelect','epgCurrent','videoFit','favCurrentBtn'])assert.ok(!top.includes(`id="${id}"`),id+' should be second row');
});
test('v4.23.35 EPG, aspect ratio, backup URL, favorite live on second row',()=>{
 const bottom=html.match(/<div class="control-layout-bottom">([\s\S]*?)<details class="playback-extra"/)?.[1];
 assert.ok(bottom,'second row not found');
 for(const id of ['epgCurrent','epgNowName','epgNowTime','epgNextName','epgNextTime','openGuideBtn','videoFit','manualStreamSelect','favCurrentBtn'])assert.ok(bottom.includes(`id="${id}"`),id);
 assert.ok(bottom.indexOf('id="epgCurrent"')<bottom.indexOf('id="manualStreamSelect"'));
 assert.ok(bottom.indexOf('id="manualStreamSelect"')<bottom.indexOf('id="favCurrentBtn"'));
});
test('v4.23.35 audio, snapshot, ffmpeg remain accessible without covering player',()=>{
 const extra=html.match(/<details class="playback-extra"([\s\S]*?)<div class="video-seekbar"/)?.[1];
 assert.ok(extra,'secondary controls not found');
 for(const id of ['shotBtn','tryFfmpegBtn'])assert.ok(extra.includes(`id="${id}"`),id);
 assert.ok(html.indexOf('id="playerBox"')<html.indexOf('class="player-control-card"'));
 assert.match(css,/#page-tv \.control-layout-top/);
 assert.match(css,/#page-tv \.control-layout-bottom/);
});
test('programme slots use current EPG info and missing-data fallback',()=>{
 const vm=require('node:vm');
 const source=features.slice(features.indexOf(' function programmeDetail('),features.indexOf(' function renderEPG()'));
 assert.ok(source.includes('function renderNow()'));
 const nodes=new Map(),node=id=>{if(!nodes.has(id))nodes.set(id,{});return nodes.get(id);};
 let channel={name:'Test channel'},programme={now:{title:'News',start:0,end:1000,description:'Headlines'},next:{title:'Weather',start:1000,end:2000}};
 const sandbox={ctx:{getCurrent:()=>channel},guide:{},guideLib:{current:(g,c,clock)=>{assert.equal(c,channel);assert.equal(typeof clock,'number');return programme;}},$:(id)=>node(id),today:String,renderLiveProgress(){}};
 vm.runInNewContext(source+';renderNow()',sandbox);
 assert.equal(node('#epgNowName').textContent,'News');
 assert.equal(node('#epgNowDescription').textContent,'Headlines');
 assert.equal(node('#epgNextName').textContent,'Weather');
 programme={now:null,next:null};vm.runInNewContext('renderNow()',sandbox);
 assert.equal(node('#epgNowName').textContent,'Chưa có EPG');
 assert.equal(node('#epgNextName').textContent,'Chưa có lịch tiếp theo');
 assert.equal(node('#epgNowDescription').hidden,true);
 channel=null;vm.runInNewContext('renderNow()',sandbox);
 assert.equal(node('#epgNowName').textContent,'Chưa chọn kênh');
 assert.match(html,/player-two-row-v42335\\.css/);
});
