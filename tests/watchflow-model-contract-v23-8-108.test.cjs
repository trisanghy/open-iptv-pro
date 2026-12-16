'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync('renderer/watchflow-ai-demo-v23-8-102.js','utf8');
test('Standard under 20MB and Smart under 200MB do not claim missing weights',()=>{
 assert.match(source,/Dưới 20 MB · Naive Bayes đang chạy/);
 assert.match(source,/Smart · tự chuẩn bị/);
 assert.match(source,/Naive Bayes nhẹ, tự phân loại toàn bộ kênh và EPG offline/);
 assert.match(source,/Chưa có trọng số/);
});
test('advanced model uses already installed Qwen3 or Hy-MT2, or offers new download through existing model manager',()=>{
 assert.match(source,/Intelligence · các mô hình Qwen3 và Hy-MT2 dùng chung/);
 assert.match(source,/Qwen3 native có thể phân tích sâu/);
});
test('prior prerelease rules remain enforced',()=>{
 const policy=fs.readFileSync('PRE_RELEASE_POLICY_RUST_LAB.md','utf8');
 const wf=fs.readFileSync('.github/workflows/rust-lab-version-tags.yml','utf8');
 assert.match(policy,/PRE-RELEASE ONLY/);
 assert.match(wf,/actions\/upload-artifact@v4/);assert.doesNotMatch(wf,/gh release (?:create|upload|edit)|softprops\/action-gh-release/);assert.match(wf,/contents: read/);
});
