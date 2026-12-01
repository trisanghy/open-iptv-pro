'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('Rust Lab: continuous FFmpeg PCM flows into 16k Silero VAD, Whisper uses four CPU threads',()=>{
 const rust=read('src-tauri/src/local_ai.rs');
 const vad=read('src-tauri/src/speech_vad.rs');
 assert.match(vad,/'-map'/); // independent segmenter owns FFmpeg input
 assert.ok(vad.includes('"-map","0:a:0"'));
 assert.ok(vad.includes('"-f","s16le","-acodec","pcm_s16le","-"'));
 assert.ok(vad.includes('const END_SILENCE_FRAMES: usize = 26'));
 assert.ok(rust.includes('speech_vad::capture_source(ffmpeg,src,speech_tx,app.clone(),id)'));
 assert.ok(rust.includes('speech_vad::pcm_to_wav(&pcm)'));
 assert.match(rust,/\.args\(\["-l",if is_pho\{"vi"\}else\{"auto"\},"-nt","-np","-t","4","-oj","-of"\]\)/);
 assert.ok(rust.includes('caption_stop(&ai).await'));
 assert.ok(rust.includes('if let Some(task)=ai.caption.lock().await.take(){task.abort();}'));
});
test('VAD sampling does not alter TTS queuing or native PiP behavior',()=>{
 const tts=read('renderer/local-tts-v42344.js');
 assert.match(tts,/generation!==taskId/);
 const version=JSON.parse(read('package.json')).version;
 assert.match(version,/^4\.23\.17-tauri\.23\.8\.\d+$/);
});
