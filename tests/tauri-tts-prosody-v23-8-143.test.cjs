'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const prosody=require('../renderer/tts-natural-prosody-v23-8-143.js');

test('A Vietnamese ASR window is spoken as one uninterrupted phrase',()=>{
 const words='tôi đang thực hiện nội dung song ca nhức khúc để thực hiện được cái bài này tôi cũng đã tập luyện rất là lâu rồi ạ rất là vinh dự và tự hào khi được tham gia';
 assert.deepEqual(prosody.split(words),[words]);
});
test('Complete short sentences are never split in the middle',()=>{
 const sentence='Đây là câu thứ nhất, đủ dài để nói rõ ý. Đây là câu thứ hai có thêm nhiều chữ và nhiều nội dung.';
 assert.deepEqual(prosody.split(sentence),[sentence]);
});
test('Long speech preserves every word and favors sentence punctuation',()=>{
 const sentence='Đây là câu thứ nhất, đủ dài để nói rõ ý. Đây là câu thứ hai có thêm nhiều chữ và nhiều nội dung.';
 const source=Array(5).fill(sentence).join(' ');
 const chunks=prosody.split(source);
 assert.ok(chunks.length>1);
 assert.equal(chunks.join(' '),prosody.normalize(source));
 assert.ok(chunks.every(c=>c.length<=320));
 assert.ok(chunks[0].endsWith('.'));
});
test('Unpunctuated text is split on spaces, not inside Vietnamese words',()=>{
 const source='Hôm nay chúng tôi giới thiệu một chương trình đang phát sóng trên truyền hình Việt Nam '.repeat(7).trim();
 const chunks=prosody.split(source);
 assert.ok(chunks.length>1);
 assert.equal(chunks.join(' '),prosody.normalize(source));
 assert.ok(chunks.every(c=>c.length<=320));
 assert.deepEqual(prosody.split('   Việt Nam   hôm nay  '),['Việt Nam hôm nay']);
 assert.deepEqual(prosody.split(''),[]);
});
test('Renderer preserves full phrases and VieNeu IPC uses UTF-8 on Windows',()=>{
 const js=read('renderer/local-tts-v42344.js');
 const entry=read('renderer/app-entry.js');
 const rust=read('src-tauri/src/local_ai.rs');
 const worker=read('src-tauri/resources/vieneu_worker.py');
 assert.ok(js.includes('OpenIPTVTtsProsody?.split(value)'));
 assert.ok(!js.includes('parts.length===0?60:105'));
 assert.ok(js.includes('speechChunks(text.slice(0,900))'));
 assert.ok(entry.indexOf('tts-natural-prosody-v23-8-143.js')<entry.indexOf('local-tts-v42344.js'));
 assert.ok(rust.includes('.env("PYTHONIOENCODING","utf-8")'));
 assert.ok(worker.includes('ensure_ascii=True'));
});

test('Live TTS prioritizes a natural first clause, leaving the rest untouched',()=>{
 const src='Hôm nay chương trình thời sự cập nhật các diễn biến quan trọng trên cả nước, trong đó có thông tin về tình hình kinh tế và đời sống người dân tại nhiều địa phương trong ngày.';
 const parts=prosody.splitLive(src);
 assert.ok(parts.length>=2,parts);
 assert.ok(parts[0].endsWith(','),parts);
 assert.equal(parts.join(' '),prosody.normalize(src));
 assert.ok(parts[0].length>=45&&parts[0].length<=145);
});
test('Fast-start leaves short and unpunctuated utterances as natural wholes',()=>{
 const short='Xin chào, đây là chương trình truyền hình trực tiếp.';
 assert.deepEqual(prosody.splitLive(short),[short]);
 const unpunctuated='Chúng tôi đang theo dõi các diễn biến mới nhất trên truyền hình quốc gia và cập nhật thông tin về những vấn đề đang được khán giả quan tâm đặc biệt trong buổi tối ngày hôm nay';
 assert.deepEqual(prosody.splitLive(unpunctuated),[unpunctuated]);
 assert.deepEqual(prosody.splitLive(''),[]);
});
test('Live TTS builds first WAV immediately, prefetched next WAV remains concurrent',()=>{
 const src=read('renderer/local-tts-v42344.js');
 assert.ok(src.includes('OpenIPTVTtsProsody?.splitLive(value)'));
 assert.ok(src.includes('nextAudioResult=synthesizeChunk(chunks[i+1])'));
 assert.ok(src.includes('Đang tổng hợp cụm giọng đầu'));
 assert.ok(src.includes('phản hồi đầu '));
});
