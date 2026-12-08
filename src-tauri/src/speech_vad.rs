//! Streaming Silero VAD for Rust Lab: one continuous FFmpeg PCM pipe, no
//! arbitrary 10-second Whisper capture windows. Audio never leaves the device.
//! Pure-Rust Silero inference embeds trained weights; no Python or ONNX runtime.
use std::{collections::VecDeque, process::Stdio, time::Duration};
use tauri::{AppHandle, Emitter};
use tokio::{io::AsyncReadExt, sync::mpsc};
use silero_vad_rust::RawDetector;

const SAMPLE_RATE: usize = 16_000;
const FRAME: usize = 512; // Silero expects a 32 ms frame at 16 kHz.
const PRE_ROLL_FRAMES: usize = 9; // 288 ms preserves the beginning of words.
const END_SILENCE_FRAMES: usize = 26; // 832 ms avoids mid-sentence breaks.
const MAX_FRAMES: usize = 18 * SAMPLE_RATE / FRAME; // bounded 18-second fallback.
const MIN_VOICED_FRAMES: usize = 6; // reject very short clicks/noise.

struct SpeechGate {
    pre_roll: VecDeque<[i16; FRAME]>,
    captured: Vec<i16>,
    above: usize,
    voiced: usize,
    below: usize,
    active: bool,
}
impl Default for SpeechGate {
    fn default() -> Self {
        Self { pre_roll: VecDeque::new(), captured: Vec::new(),
               above: 0, voiced: 0, below: 0, active: false }
    }
}
impl SpeechGate {
    fn reset(&mut self) {
        self.pre_roll.clear();
        self.captured.clear();
        self.above = 0;
        self.voiced = 0;
        self.below = 0;
        self.active = false;
    }
    fn push(&mut self, frame: [i16;FRAME], probability: f32) -> Option<Vec<i16>> {
        let speaking = probability >= 0.50;
        if !self.active {
            self.pre_roll.push_back(frame);
            while self.pre_roll.len() > PRE_ROLL_FRAMES { self.pre_roll.pop_front(); }
            if speaking { self.above += 1; } else { self.above = 0; }
            if self.above < 3 { return None; }
            self.active = true;
            self.voiced = self.above;
            self.below = 0;
            self.captured = self.pre_roll.iter().flat_map(|f| f.iter().copied()).collect();
            self.pre_roll.clear();
            return None;
        }
        self.captured.extend_from_slice(&frame);
        if probability >= 0.35 {
            self.below = 0;
            self.voiced += 1;
        } else {
            self.below += 1;
        }
        if self.below >= END_SILENCE_FRAMES {
            // Retain 160ms of trailing silence for natural final phonemes.
            let trim_frames = self.below.saturating_sub(5);
            self.captured.truncate(self.captured.len().saturating_sub(trim_frames * FRAME));
            return self.finish();
        }
        if self.captured.len() >= MAX_FRAMES * FRAME { return self.finish(); }
        None
    }
    fn finish(&mut self) -> Option<Vec<i16>> {
        let good = self.voiced >= MIN_VOICED_FRAMES && self.captured.len() >= SAMPLE_RATE / 3;
        let audio = if good { Some(std::mem::take(&mut self.captured)) } else { None };
        self.reset();
        audio
    }
}

pub fn pcm_to_wav(samples:&[i16])->Vec<u8> {
    let data_len = (samples.len() * 2).min(u32::MAX as usize) as u32;
    let mut wav = Vec::with_capacity(44+data_len as usize);
    wav.extend_from_slice(b"RIFF");
    wav.extend_from_slice(&(36+data_len).to_le_bytes());
    wav.extend_from_slice(b"WAVEfmt ");
    wav.extend_from_slice(&16u32.to_le_bytes()); // PCM header length
    wav.extend_from_slice(&1u16.to_le_bytes());  // PCM
    wav.extend_from_slice(&1u16.to_le_bytes());  // mono
    wav.extend_from_slice(&(SAMPLE_RATE as u32).to_le_bytes());
    wav.extend_from_slice(&((SAMPLE_RATE*2) as u32).to_le_bytes());
    wav.extend_from_slice(&2u16.to_le_bytes());  // block align
    wav.extend_from_slice(&16u16.to_le_bytes());
    wav.extend_from_slice(b"data");
    wav.extend_from_slice(&data_len.to_le_bytes());
    for &s in samples.iter().take(data_len as usize/2) { wav.extend_from_slice(&s.to_le_bytes()); }
    wav
}

/// Invoked once per caption session. Worker reads FFmpeg stdout continuously
/// while Whisper / translation consumes completed phrases independently.
/// Bounded queue stores up to 12 completed utterances before overload.
 /// If the recognizer is slower than TV indefinitely, dropping is unavoidable;
 /// report the loss explicitly, never claim every sentence was recognized.
pub async fn capture_source(ffmpeg:String,url:String,tx:mpsc::Sender<Vec<i16>>,app:AppHandle,id:u64) {
    let mut attempts = 0usize;
    loop {
        if tx.is_closed() { break; }
        let mut cmd = crate::hidden_process::tokio(&ffmpeg);
        cmd.kill_on_drop(true);
        cmd.args(["-hide_banner","-nostdin","-loglevel","error",
                  "-rw_timeout","8000000","-user_agent","Mozilla/5.0",
                  "-i",url.as_str(),"-map","0:a:0","-vn","-sn","-dn",
                  "-ac","1","-ar","16000","-f","s16le","-acodec","pcm_s16le","-"])
            .stdout(Stdio::piped()).stderr(Stdio::null());
        let mut child = match cmd.spawn() {
            Ok(child)=>child,
            Err(e)=>{
                let _=app.emit("caption:event",serde_json::json!({"type":"status","id":id,"message":format!("FFmpeg không mở được nguồn âm thanh: {e}")}));
                break;
            }
        };
        let mut stdout = match child.stdout.take() {Some(s)=>s,None=>break};
        let mut model = RawDetector::default();
        let mut gate = SpeechGate::default();
        let mut buf = [0u8;FRAME*2];
        let mut got_audio = false;
        loop {
            let read = tokio::time::timeout(Duration::from_secs(25), stdout.read_exact(&mut buf)).await;
            if !matches!(read,Ok(Ok(_))) { break; }
            got_audio = true;
            attempts = 0;
            let mut pcm = [0i16;FRAME];
            let mut f32_frame = [0f32;FRAME];
            for (i, pair) in buf.chunks_exact(2).enumerate() {
                pcm[i] = i16::from_le_bytes([pair[0],pair[1]]);
                f32_frame[i] = pcm[i] as f32/32768.0;
            }
            // Fall back to zero probability on a detector error (never panic in
            // the player). This cannot invent speech from silence.
            let probability = model.predict_f32(&f32_frame).unwrap_or(0.0);
            if let Some(samples) = gate.push(pcm,probability) {
                if tx.try_send(samples).is_err() {
                    let _=app.emit("caption:event",serde_json::json!({
                        "type":"status","id":id,
                        "message":"ASR đang quá tải: đã bỏ một cụm lời nói mới do hàng đợi đầy. Có thể chọn Zipformer hoặc mô hình nhẹ hơn."
                    }));
                }
            }
        }
        if let Some(last) = gate.finish() { let _ = tx.try_send(last); }
        let _ = child.kill().await;
        let _ = child.wait().await;
        if tx.is_closed() { break; }
        attempts += 1;
        let _=app.emit("caption:event",serde_json::json!({
            "type":"status","id":id,
            "message":if got_audio{"Nguồn âm thanh gián đoạn; đang kết nối lại FFmpeg…"}else{"Nguồn chưa có âm thanh; đang thử lại…"}
        }));
        if attempts >= 5 { break; }
        tokio::time::sleep(Duration::from_secs(2)).await;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn silence_closes_only_after_natural_pause() {
        let mut gate=SpeechGate::default();
        for _ in 0..12 { assert!(gate.push([100;FRAME],0.85).is_none()); }
        for _ in 0..24 { assert!(gate.push([0;FRAME],0.08).is_none()); }
        assert!(gate.push([0;FRAME],0.08).is_none());
        let phrase=gate.push([0;FRAME],0.08).expect("26 quiet frames closes speech");
        assert!(phrase.len()>=SAMPLE_RATE/3);
        assert!(phrase.len()<38*FRAME); // trailing silence trimmed
    }
    #[test]
    fn a_short_pause_does_not_chop_words() {
        let mut gate=SpeechGate::default();
        for _ in 0..12 { gate.push([100;FRAME],0.9); }
        for _ in 0..16 { assert!(gate.push([0;FRAME],0.05).is_none()); }
        for _ in 0..10 { assert!(gate.push([100;FRAME],0.9).is_none()); }
        for _ in 0..26 { if let Some(samples)=gate.push([0;FRAME],0.05) {
            assert!(samples.len()>=SAMPLE_RATE/2);return;
        }}
        panic!("final silence did not finish the phrase");
    }
    #[test]
    fn silence_is_ignored_and_wav_is_valid() {
        let mut gate=SpeechGate::default();
        for _ in 0..100 {assert!(gate.push([0;FRAME],0.02).is_none());}
        let wav=pcm_to_wav(&[0, 100, -100]);
        assert_eq!(&wav[..4],b"RIFF");
        assert_eq!(&wav[8..12],b"WAVE");
        assert_eq!(&wav[36..40],b"data");
        assert_eq!(&wav[40..44],&6u32.to_le_bytes());
        assert_eq!(wav.len(),50);
    }
}
