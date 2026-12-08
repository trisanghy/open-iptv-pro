'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');

test('Silero VAD is a pinned, local, bundled speech classifier',()=>{
 const cargo=read('src-tauri/Cargo.toml');
 const vad=read('src-tauri/src/speech_vad.rs');
 assert.ok(cargo.includes('silero_vad_rust = { git ='));
 assert.ok(cargo.includes('55a99b3bc6f4f7114c320f3fc49934710b3e356a'));
 assert.ok(vad.includes('use silero_vad_rust::RawDetector'));
 assert.ok(vad.includes('model.predict_f32(&f32_frame)'));
});
test('Exactly one FFmpeg stream captures PCM continuously and closes on pause',()=>{
 const rust=read('src-tauri/src/local_ai.rs');
 const vad=read('src-tauri/src/speech_vad.rs');
 assert.ok(vad.includes('stdout.read_exact(&mut buf)'));
 assert.ok(vad.includes('"-f","s16le","-acodec","pcm_s16le","-"'));
 assert.ok(vad.includes('cmd.kill_on_drop(true)'));
 assert.ok(!rust.includes('"pcm_s16le","-t","10"'));
 assert.ok(rust.includes('AbortOnDrop(tokio::spawn(speech_vad::capture_source('));
 assert.ok(rust.includes('speech_vad::pcm_to_wav(&pcm)'));
 assert.ok(rust.includes('tokio::sync::mpsc::channel(12)'));
 assert.ok(rust.includes('if let Some(task)=ai.caption.lock().await.take(){task.abort();}'));
});
test('VAD uses natural speech silence with bounds and playback remains unchanged',()=>{
 const vad=read('src-tauri/src/speech_vad.rs');
 const ui=read('renderer/local-tts-v42344.js');
 assert.ok(vad.includes('END_SILENCE_FRAMES: usize = 26'));
 assert.ok(vad.includes('MAX_FRAMES: usize = 18 * SAMPLE_RATE / FRAME'));
 assert.ok(vad.includes('PRE_ROLL_FRAMES: usize = 9'));
 assert.ok(vad.includes('tx.try_send(samples)'));
 assert.ok(ui.includes('OpenIPTVTtsProsody?.split(value)'));
 assert.ok(ui.includes('generation!==taskId'));
});
test('Mac packages DMG only, maintaining temporary-run cleanup',()=>{
 const workflow=read('.github/workflows/rustlab-mac-arm64-portable.yml');
 const launch=read('scripts/RUN_RUSTLAB_MAC_LATEST_TEMP.sh');
 assert.ok(workflow.includes('dist/OpenIPTVPro-RustLab-mac-arm64.dmg'));
 assert.ok(!workflow.includes('.app.zip'));
 assert.ok(launch.includes('hdiutil attach -readonly'));
 assert.ok(launch.includes('open -n -W -a "$APP"'));
 assert.ok(launch.includes('trap cleanup EXIT'));
});
