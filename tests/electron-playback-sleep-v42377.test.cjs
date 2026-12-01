'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const {createPlaybackSleepBlocker}=require('../src/playback-sleep-blocker.cjs');
test('Electron prevents DISPLAY and idle sleep only for active playback, no duplicated blockers',()=>{
 const ids=new Set(),types=[],stopped=[];let seq=0;
 const guard=createPlaybackSleepBlocker({
  start:type=>{types.push(type);ids.add(++seq);return seq;},
  isStarted:id=>ids.has(id),
  stop:id=>{stopped.push(id);ids.delete(id);}
 });
 assert.equal(guard.set(true),true);assert.equal(guard.set(true),true);
 assert.deepEqual(types,['prevent-display-sleep']);
 assert.equal(guard.set(false),false);assert.deepEqual(stopped,[1]);
 assert.equal(guard.set(true),true);guard.stop();
 assert.equal(guard.status(),false);assert.deepEqual(stopped,[1,2]);
});
test('Player sleep blocker wires native IPC and resumes on video playing events',()=>{
 const main=read('src/main.cjs'),preload=read('src/preload.cjs'),ui=read('renderer/playback-awake-v1.js');
 assert.ok(main.includes("ipcMain.handle('power:playback'"));
 assert.ok(main.includes('event.sender!==webWindow.webContents'));
 assert.ok(main.includes("app.on('before-quit',()=>{playbackSleep.stop();"));
 assert.ok(preload.includes("powerPlayback:active=>ipcRenderer.invoke('power:playback',active===true)"));
 assert.ok(ui.includes("video.addEventListener(name,update)"));
 assert.ok(ui.includes("'pause','ended'"));
 assert.ok(ui.includes("document.addEventListener('visibilitychange',update)"));
 assert.ok(ui.includes("window.addEventListener('pagehide'"));
});
