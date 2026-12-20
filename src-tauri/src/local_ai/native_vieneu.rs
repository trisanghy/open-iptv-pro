//! VieNeu v0.2.1 native binary, pinned release SHA-256, no Python.
//! The existing WAV IPC contract is retained until renderer streaming is validated.
use super::*;
const VERSION:&str="v0.2.1";
pub(super) fn home(ai:&LocalAi)->PathBuf{ai.tts_root().join("vieneu-rust-v0.2.1")}
fn binary(ai:&LocalAi)->PathBuf{home(ai).join(exec_name("vieneu"))}
fn asset()->Option<(&'static str,&'static str)>{
    match (std::env::consts::OS,std::env::consts::ARCH){
        ("macos","aarch64")=>Some(("vieneu-macos-arm64.tar.gz","53f71eaf28c02f5b6cadccccb1bf78947d5e417c548fcba1244144aaf7dc58a2")),
        ("macos","x86_64")=>Some(("vieneu-macos-x86_64.tar.gz","79274566201bd6900e46c2af38b21664c493d68c92c042b76569b190915c88e0")),
        ("windows","x86_64")=>Some(("vieneu-windows-x86_64.zip","190a334b90009234bac5c1a3faaf6d27f45a9958ea31195081a7ce2b0a525d51")),
        ("linux","x86_64")=>Some(("vieneu-linux-x86_64.tar.gz","d9b9beb7411c777fade6a7d118430bcf04e7017cf9651c75bf33c9c072d67a")),
        ("linux","aarch64")=>Some(("vieneu-linux-arm64.tar.gz","c5dd9e5af0dffe31f49b6c359bc58b05f8af8c502d76650681c90ecadfcee13a")),
        _=>None
    }
}
pub(super) fn files_ready(ai:&LocalAi)->bool{
    exists(&binary(ai),50_000)&&exists(&home(ai).join("models/vieneu-tts-v3-turbo/gguf/vieneu-v3-turbo-q8_0.gguf"),100_000_000)
        &&exists(&home(ai).join("models/voices_v3_turbo.json"),100)&&exists(&home(ai).join("models/sea_g2p.bin"),100)
}
fn unpack_native(archive:&Path,stage:&Path)->Result<PathBuf,String>{
    fs::create_dir_all(stage).map_err(error)?;
    if archive.to_string_lossy().ends_with(".zip"){
        safe_unzip(archive,stage)?;
        return find_named(stage,&exec_name("vieneu"),0).ok_or("VieNeu executable missing".into());
    }
    let input=fs::File::open(archive).map_err(error)?;
    let mut tar=tar::Archive::new(flate2::read::GzDecoder::new(input));
    let selected=stage.join(exec_name("vieneu"));
    for (i,entry) in tar.entries().map_err(error)?.enumerate(){
        if i>=500{return Err("VieNeu archive entries exceed limit".into());}
        let mut entry=entry.map_err(error)?;
        if !entry.header().entry_type().is_file(){continue;}
        let path=entry.path().map_err(error)?;
        if path.file_name().and_then(|n|n.to_str())!=Some(exec_name("vieneu").as_str()){continue;}
        if entry.size()>100*1024*1024{return Err("VieNeu executable exceeds limit".into());}
        let mut out=fs::OpenOptions::new().create_new(true).write(true).open(&selected).map_err(error)?;
        std::io::copy(&mut entry,&mut out).map_err(error)?;
        return Ok(selected);
    }
    Err("VieNeu executable missing".into())
}
pub(super) async fn install(app:&AppHandle,ai:&LocalAi)->Result<(),String>{
    let home=home(ai);fs::create_dir_all(&home).map_err(error)?;
    if !exists(&binary(ai),50_000){
        let (asset,sha)=asset().ok_or("VieNeu Rust chưa có binary cho kiến trúc này")?;
        let archive=home.join(asset);let stage=home.join(format!("stage-{}",Uuid::new_v4()));
        let _cleanup=ScopedFolder(stage.clone());
        download_verified(app,"tts:event",&format!("https://github.com/vuisme/VieNeu-TTS-Rust/releases/download/{VERSION}/{asset}"),&archive,sha,25*1024*1024).await?;
        let archive_copy=archive.clone();let stage_copy=stage.clone();
        let unpacked=tokio::task::spawn_blocking(move||unpack_native(&archive_copy,&stage_copy)).await.map_err(error)??;
        fs::copy(unpacked,binary(ai)).map_err(error)?;
        #[cfg(unix)]{use std::os::unix::fs::PermissionsExt;fs::set_permissions(binary(ai),fs::Permissions::from_mode(0o700)).map_err(error)?;}
        let mut check=crate::hidden_process::tokio(binary(ai));check.arg("info").arg("--home").arg(&home);
        if let Err(e)=output_timeout(&mut check,60).await{let _=fs::remove_file(binary(ai));return Err(e);}
        let _=fs::remove_file(archive);
    }
    tts_progress(app,"vi","Đang tải VieNeu Rust Turbo Q8 (48 kHz, ~186 MB)…");
    let mut cmd=crate::hidden_process::tokio(binary(ai));
    cmd.args(["download","--model","q8","--backend","candle","--ort","none","--hf-endpoint","https://huggingface.co","--home"]).arg(&home)
       .env_remove("HF_TOKEN").env_remove("HUGGING_FACE_HUB_TOKEN");
    output_timeout(&mut cmd,1800).await?;
    if !files_ready(ai){return Err("VieNeu Q8 download incomplete".into());}
    Ok(())
}
pub(super) fn start(ai:&LocalAi)->Result<NaturalWorker,String>{
    if !files_ready(ai){return Err("VieNeu native chưa cài đủ".into());}
    let mut cmd=crate::hidden_process::tokio(binary(ai));
    cmd.args(["worker","--model","q8","--backend","candle","--idle-timeout","0","--home"]).arg(home(ai))
       .env("HF_HUB_OFFLINE","1").env_remove("HF_TOKEN").env_remove("HUGGING_FACE_HUB_TOKEN")
       .stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::null()).kill_on_drop(true);
    let mut child=cmd.spawn().map_err(error)?;
    let input=child.stdin.take().ok_or("VieNeu stdin unavailable")?;
    let output=BufReader::new(child.stdout.take().ok_or("VieNeu stdout unavailable")?);
    Ok(NaturalWorker{child,input,output})
}
pub(super) async fn request(ai:&LocalAi,worker:&mut NaturalWorker,voice:&str,speech:&str)->Result<Value,String>{
    let dir=home(ai).join("temp").join(Uuid::new_v4().to_string());
    fs::create_dir_all(&dir).map_err(error)?;
    let _cleanup=ScopedFolder(dir.clone());
    let id=Uuid::new_v4().to_string();
    let request=json!({"id":id,"directory":dir.to_string_lossy(),"voice":voice,"stream":false,"scenes":[{"narration":speech,"voice":voice}]}).to_string()+"\n";
    worker.input.write_all(request.as_bytes()).await.map_err(error)?;
    worker.input.flush().await.map_err(error)?;
    let deadline=tokio::time::Instant::now()+Duration::from_secs(180);
    loop{
        let mut line=String::new();
        let remain=deadline.saturating_duration_since(tokio::time::Instant::now());
        if remain.is_zero(){return Err("VieNeu native response timeout".into());}
        let n=tokio::time::timeout(remain,worker.output.read_line(&mut line)).await.map_err(|_|"VieNeu native response timeout")?.map_err(error)?;
        if n==0{return Err("VieNeu native worker exited".into());}
        let Ok(value)=serde_json::from_str::<Value>(&line)else{continue;};
        if value["id"].as_str()!=Some(id.as_str()){continue;}
        match value["event"].as_str(){
            Some("error")=>return Err(value["message"].as_str().unwrap_or("VieNeu native error").chars().take(400).collect()),
            Some("complete")=>{
                let path=dir.join("scene-0.wav");
                let size=fs::metadata(&path).map_err(error)?.len();
                if !(44..=7*1024*1024).contains(&size){return Err("VieNeu audio size invalid".into());}
                let bytes=tokio::fs::read(path).await.map_err(error)?;
                if !bytes.starts_with(b"RIFF")||&bytes[8..12]!=b"WAVE"{return Err("VieNeu audio format invalid".into());}
                return Ok(json!({"mime":"audio/wav","audioBase64":base64::engine::general_purpose::STANDARD.encode(bytes)}));
            },
            _=>{}
        }
    }
}
