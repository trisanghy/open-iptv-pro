//! Open IPTV Pro Rust Lab: optional local Whisper / Piper / Argos services.
//! v23.8: fixed Argos MINISBD + real MLX Hy-MT2/Qwen3 port (Electron v4.23.67).
//! Downloads require explicit UI action; pinned SHA-256 and app-private directories.
use std::{fs, path::{Path,PathBuf}, sync::{Arc,atomic::{AtomicBool,AtomicU64,Ordering}}, time::Duration};
use tokio::{process::{Command,Child,ChildStdin}, sync::Mutex, io::{AsyncWriteExt,AsyncBufReadExt,BufReader}, process::ChildStdout};
use std::process::Stdio;
use serde_json::{json,Value};
use sha2::{Digest,Sha256};
use base64::Engine;
use tauri::{AppHandle,Emitter};
use futures_util::StreamExt;
use uuid::Uuid;
mod mlx_ai;
mod native_asr;
#[path = "speech_vad.rs"] mod speech_vad;
#[path = "asr_quality.rs"] mod asr_quality;
// Cancels the capture subprocess on pause, seeking or channel changes.
struct AbortOnDrop(tokio::task::JoinHandle<()>);
impl Drop for AbortOnDrop {fn drop(&mut self){self.0.abort();}}

const VIENEU_VOICES:[&str;25]=[
 "Adam bựa","Trúc Ly","Thiện Minh","Mai Anh","Hải Đăng","Thùy Dung",
 "Thiền Tâm Đức","Ngọc Huyền","Quang Sơn","Ngọc Trân","Minh Đức","Phạm Tuyên",
 "Thái Sơn","Xuân Vĩnh","Thanh Bình","Ngọc Linh","Đoan Trang","Thục Đoan",
 "Minh Triết","Mỹ Duyên","Quỳnh Anh","Đức Trí","Kim Thanh","Adam","Quốc Tuấn"];
const NATURAL_PREFIX:&str="vieneu:";
const NATIVE_PREFIX:&str="piper:";
struct NaturalWorker{
 child:Child,
 input:ChildStdin,
 output:BufReader<ChildStdout>,
}
struct OnnxAsrWorker{
 model_id:String,
 _child:Child, // killed on drop with recognition session
 input:ChildStdin,
 output:BufReader<ChildStdout>,
}
struct ScopedFolder(PathBuf);
impl Drop for ScopedFolder {fn drop(&mut self){let _=fs::remove_dir_all(&self.0);}}
pub struct LocalAi {
 pub root: PathBuf,
 pub ffmpeg: Option<String>,
 pub caption: Mutex<Option<tokio::task::JoinHandle<()>>>,
 pub tts: Mutex<Option<tokio::task::AbortHandle>>,
 natural_worker: Mutex<Option<NaturalWorker>>,
 mlx_worker: Mutex<Option<mlx_ai::MlxWorker>>,
 mlx_installing: AtomicBool,
 pub next: AtomicU64,
 pub installing_caption: AtomicBool,
 pub installing_tts: AtomicBool,
}
impl LocalAi {
 pub fn new(root:PathBuf,ffmpeg:Option<String>)->Self{
  Self{root,ffmpeg,caption:Mutex::new(None),tts:Mutex::new(None),natural_worker:Mutex::new(None),mlx_worker:Mutex::new(None),mlx_installing:AtomicBool::new(false),next:AtomicU64::new(0),installing_caption:AtomicBool::new(false),installing_tts:AtomicBool::new(false)}
 }
 fn caption_root(&self)->PathBuf{self.root.join("live-caption")}
 fn tts_root(&self)->PathBuf{self.root.join("local-tts")}
}
fn error<E:std::fmt::Display>(e:E)->String{e.to_string()}
fn exists(path:&Path,min:u64)->bool{fs::metadata(path).is_ok_and(|m|m.is_file()&&m.len()>=min)}
fn exec_name(name:&str)->String{if cfg!(windows){format!("{name}.exe")}else{name.to_owned()}}
fn find_named(dir:&Path,name:&str,depth:u8)->Option<PathBuf>{
 if depth>4{return None;}
 for ent in fs::read_dir(dir).ok()?.flatten(){
  let p=ent.path();
  if p.is_file()&&p.file_name().and_then(|s|s.to_str())==Some(name)&&exists(&p,50_000){return Some(p);}
  if p.is_dir(){if let Some(result)=find_named(&p,name,depth+1){return Some(result);}}
 }
 None
}
fn caption_files(ai:&LocalAi)->(Option<PathBuf>,Option<PathBuf>){
 let root=ai.caption_root();
 let cfg:Value=fs::read(root.join("config.json")).ok().and_then(|d|serde_json::from_slice(&d).ok()).unwrap_or(Value::Null);
 let exe=exec_name("whisper-cli");
 let binary=cfg["binary"].as_str().map(PathBuf::from).filter(|p|exists(p,1))
  .or_else(||std::env::var("OPEN_IPTV_WHISPER_BIN").ok().map(PathBuf::from).filter(|p|exists(p,1)))
  .or_else(||find_named(&root.join("auto/binary"),&exe,0));
 let model=cfg["model"].as_str().map(PathBuf::from).filter(|p|exists(p,1_000_000))
  .or_else(||std::env::var("OPEN_IPTV_WHISPER_MODEL").ok().map(PathBuf::from).filter(|p|exists(p,1_000_000)))
  .or_else(||Some(root.join("auto/ggml-base.bin")).filter(|p|exists(p,1_000_000)));
 (binary,model)
}
pub fn caption_status(ai:&LocalAi)->Value{
 let (bin,model)=caption_files(ai);
 let ff=ai.ffmpeg.is_some();
 json!({"available":ff&&bin.is_some()&&model.is_some(),"ffmpeg":ff,"whisper":bin.is_some(),"model":model.is_some(),
  "modelName":model.as_ref().and_then(|p|onnx_id(ai,p).or_else(||p.file_name().map(|x|x.to_string_lossy().to_string()))).unwrap_or_default(),
  "installing":ai.installing_caption.load(Ordering::SeqCst),"target":"en",
  "reason":if !ff{"Thiếu FFmpeg"}else if bin.is_none(){"Chưa cài whisper-cli"}else if model.is_none(){"Chưa cài mô hình GGML"}else{""}})
}
pub fn caption_choose(ai:&LocalAi,kind:&str,path:&Path)->Result<Value,String>{
 if !matches!(kind,"binary"|"model"){return Err("Loại tệp Whisper không hợp lệ".into());}
 let path=fs::canonicalize(path).map_err(error)?;
 if !exists(&path,if kind=="model"{1_000_000}else{50_000}){return Err("Tệp Whisper không hợp lệ".into());}
 if kind=="model" && path.extension().and_then(|s|s.to_str())!=Some("bin") && onnx_id(ai,&path).is_none(){return Err("Mô hình Whisper phải là .bin".into());}
 if kind=="binary"&&path.file_name().and_then(|s|s.to_str())!=Some(exec_name("whisper-cli").as_str()){return Err("Cần chọn whisper-cli đúng tên".into());}
 let root=ai.caption_root();fs::create_dir_all(&root).map_err(error)?;
 let config=root.join("config.json");
 let mut cfg:Value=fs::read(&config).ok().and_then(|d|serde_json::from_slice(&d).ok()).unwrap_or(json!({}));
 cfg[kind]=json!(path.to_string_lossy().to_string());
 let temp=root.join("config.json.tmp");fs::write(&temp,serde_json::to_vec_pretty(&cfg).map_err(error)?).map_err(error)?;
 fs::rename(temp,config).map_err(error)?;
 Ok(caption_status(ai))
}
fn whisper_asset()->Option<(&'static str,&'static str)>{
 match (std::env::consts::OS,std::env::consts::ARCH){
 ("macos","aarch64")=>Some(("whisper-cpp-darwin-arm64.zip","d033bd3f590cad50f39957bf86354f87b44394cb001e3f78a7b47264358103e3")),
 ("macos","x86_64")=>Some(("whisper-cpp-darwin-x64.zip","f0f2ab6c2e92b7022ac02f0759a7a38f3ea110764e00b05a6f0d6c1dcadd571c")),
 ("windows","x86_64")=>Some(("whisper-cpp-win32-x64-cpu.zip","80f6b6481794825f65043001e408e70aea4257918b15906b7e070d2c7b205da5")),
 _=>None,
 }
}
fn allowed_download_host(host:&str)->bool{
 matches!(host,"github.com"|"release-assets.githubusercontent.com"|"objects.githubusercontent.com"|"huggingface.co"|"releases.astral.sh") || host=="hf.co" || host.ends_with(".hf.co")
}
async fn download_verified(app:&AppHandle,event:&str,url:&str,target:&Path,sha:&str,limit:u64)->Result<(),String>{
 let origin=reqwest::Url::parse(url).map_err(error)?;
 if origin.scheme()!="https"||!origin.host_str().is_some_and(allowed_download_host){return Err("Nguồn tải không nằm trong danh sách cho phép".into());}
 let client=reqwest::Client::builder().redirect(reqwest::redirect::Policy::custom(|attempt|{
  if attempt.previous().len()>8{attempt.error("Too many redirects")}
  else if attempt.url().scheme()!="https"||!attempt.url().host_str().is_some_and(allowed_download_host){attempt.error("Unexpected redirect host")}
  else{attempt.follow()}
 })).connect_timeout(Duration::from_secs(25)).read_timeout(Duration::from_secs(75))
 .timeout(Duration::from_secs(1800)).build().map_err(error)?;
 let resp=client.get(origin).send().await.map_err(error)?.error_for_status().map_err(error)?;
 if resp.content_length().is_some_and(|n|n>limit){return Err("Tệp vượt giới hạn tải".into());}
 let temp=target.with_extension("download-part");
 if let Some(parent)=temp.parent(){tokio::fs::create_dir_all(parent).await.map_err(error)?;}
 let total=resp.content_length().filter(|n|*n>0);
 let filename=target.file_name().map(|v|v.to_string_lossy().to_string()).unwrap_or_else(||"model".to_owned());
 let kind=if event=="caption:event"{"setup-progress"}else{"progress"};
 let result=async{
  let mut file=tokio::fs::File::create(&temp).await.map_err(error)?;
  let mut stream=resp.bytes_stream();let mut hash=Sha256::new();let mut bytes=0u64;let mut last_report=0u64;
  while let Some(chunk)=stream.next().await{
   let chunk=chunk.map_err(error)?;bytes+=chunk.len() as u64;
   if bytes>limit{return Err(format!("{filename}: quá giới hạn tải {limit} byte"));}
   hash.update(&chunk);file.write_all(&chunk).await.map_err(error)?;
   if last_report==0||bytes-last_report>=1024*1024{
    last_report=bytes;let percent=total.map(|n|((bytes.saturating_mul(100)/n).min(100)) as u8);
    let message=match percent{Some(p)=>format!("Tải {filename}: {p}% ({} MB)",bytes/1048576),
     None=>format!("Tải {filename}: {} MB (không biết tổng)",bytes/1048576)};
    let _=app.emit(event,json!({"type":kind,"phase":"download","target":"vi","file":filename,
      "receivedBytes":bytes,"totalBytes":total,"percent":percent,"message":message}));
   }
  }
  file.flush().await.map_err(error)?;drop(file);
  if let Some(n)=total{if n!=bytes{return Err(format!("{filename}: tải thiếu {bytes}/{n} byte"));}}
  let actual=format!("{:x}",hash.finalize());
  if actual!=sha{return Err(format!("{filename}: SHA-256 không khớp (dự kiến {sha}; thực tế {actual})"));}
  tokio::fs::rename(&temp,target).await.map_err(error)?;
  let _=app.emit(event,json!({"type":kind,"phase":"download","target":"vi","file":filename,
    "receivedBytes":bytes,"totalBytes":total,"percent":100,"message":format!("Đã tải và xác minh SHA-256: {filename}")}));
  Ok(())
 }.await;
 if result.is_err(){let _=tokio::fs::remove_file(temp).await;}
 result
}
fn safe_unzip(archive:&Path,out:&Path)->Result<(),String>{
 let f=fs::File::open(archive).map_err(error)?;
 let mut zip=zip::ZipArchive::new(f).map_err(error)?;
 if zip.len()>500{return Err("Tệp nén có quá nhiều mục".into());}
 fs::create_dir_all(out).map_err(error)?;
 let mut total=0u64;
 for i in 0..zip.len(){
  let mut entry=zip.by_index(i).map_err(error)?;
  let path=entry.enclosed_name().ok_or("Tệp nén chứa đường dẫn không an toàn")?;
  if entry.unix_mode().is_some_and(|m|m & 0o170000 == 0o120000){return Err("Không giải nén liên kết tượng trưng".into());}
  total+=entry.size();if total>130*1024*1024{return Err("Dữ liệu giải nén vượt 130MB".into());}
  let dest=out.join(path);
  if entry.is_dir(){fs::create_dir_all(&dest).map_err(error)?;continue;}
  if let Some(p)=dest.parent(){fs::create_dir_all(p).map_err(error)?;}
  let mut output=fs::File::create(dest).map_err(error)?;
  std::io::copy(&mut entry,&mut output).map_err(error)?;
 }
 Ok(())
}
fn normalize_whisper_binary(dir:&Path,asset:&str)->Result<PathBuf,String>{
 // Asset .zip contains an .exe on Windows. Do not separate the CLI from DLLs.
 let packaged=asset.strip_suffix(".zip").ok_or("Tên gói Whisper không hợp lệ")?;
 let actual_name=if cfg!(windows){format!("{packaged}.exe")}else{packaged.to_owned()};
 let source=find_named(dir,&exec_name("whisper-cli"),0)
   .or_else(||find_named(dir,&actual_name,0))
   .or_else(||find_named(dir,packaged,0))
   .ok_or_else(||format!("ZIP {asset} không chứa whisper-cli hoặc {actual_name}"))?;
 let canonical=source.parent().ok_or("Thiếu thư mục bộ chạy Whisper")?.join(exec_name("whisper-cli"));
 if source!=canonical{fs::rename(&source,&canonical).map_err(error)?;}
 #[cfg(unix)]{use std::os::unix::fs::PermissionsExt;fs::set_permissions(&canonical,fs::Permissions::from_mode(0o700)).map_err(error)?;}
 if !exists(&canonical,50_000){return Err(format!("Bộ chạy Whisper không hợp lệ: {}",canonical.display()));}
 Ok(canonical)
}
#[cfg(test)]
mod whisper_package_regression{
 use super::*;
 #[test]
 fn renames_real_release_asset_to_whisper_cli(){
  let dir=std::env::temp_dir().join(format!("openiptv-whisper-test-{}",Uuid::new_v4()));
  fs::create_dir_all(&dir).unwrap();
  let _cleanup=ScopedFolder(dir.clone());
  let asset=if cfg!(windows){"whisper-cpp-win32-x64-cpu.zip"}else{"whisper-cpp-darwin-arm64.zip"};
  let packaged=if cfg!(windows){"whisper-cpp-win32-x64-cpu.exe"}else{"whisper-cpp-darwin-arm64"};
  let nested=dir.join("release").join("bin");fs::create_dir_all(&nested).unwrap();
  fs::write(nested.join(packaged),vec![0u8;60_000]).unwrap();
  fs::write(nested.join("whisper-dependency.dll"),b"preserve").unwrap();
  let found=normalize_whisper_binary(&dir,asset).unwrap();
  assert_eq!(found,nested.join(exec_name("whisper-cli")));
  assert!(exists(&found,50_000));
  assert!(!nested.join(packaged).exists());
  assert!(nested.join("whisper-dependency.dll").exists());
  assert_eq!(normalize_whisper_binary(&dir,asset).unwrap(),found);
 }
}
fn caption_progress(app:&AppHandle,message:&str){let _=app.emit("caption:event",json!({"type":"setup-progress","message":message}));}
fn onnx_models()->Vec<Value>{serde_json::from_str(include_str!("../../renderer/asr-onnx-models.json")).expect("valid ONNX catalog")}
fn onnx_root(ai:&LocalAi)->PathBuf{ai.caption_root().join("asr")}
fn onnx_file(ai:&LocalAi,id:&str)->PathBuf{onnx_root(ai).join(id).join("encoder.int8.onnx")}
fn onnx_ready(ai:&LocalAi,id:&str)->bool{let path=onnx_root(ai).join(id);exists(&path.join(".ready"),1)&&native_asr::model_files_valid(id,&path)}
fn onnx_id(ai:&LocalAi,path:&Path)->Option<String>{
 let actual=fs::canonicalize(path).ok()?;
 onnx_models().iter().filter_map(|m|m["id"].as_str()).find(|id|onnx_ready(ai,id)&&fs::canonicalize(onnx_file(ai,id)).ok().as_ref()==Some(&actual)).map(str::to_owned)
}
fn speech_models()->Vec<Value>{serde_json::from_str(include_str!("../../renderer/whisper-models.json")).expect("valid embedded Whisper catalog")}
fn caption_model_identity(ai:&LocalAi,model:&Path)->(String,String,String){
 let active=onnx_id(ai,model).or_else(||model.file_name().map(|f|f.to_string_lossy().into_owned())).unwrap_or_default();
 if let Some(def)=onnx_models().iter().find(|m|m["id"].as_str()==Some(active.as_str())){
  return (active,def["name"].as_str().unwrap_or("ONNX ASR").to_owned(),"sherpa-onnx".to_owned());
 }
 if let Some(def)=speech_models().iter().find(|m|m["file"].as_str()==Some(active.as_str())){
  return (def["id"].as_str().unwrap_or("whisper").to_owned(),def["name"].as_str().unwrap_or("Whisper").to_owned(),"whisper.cpp".to_owned());
 }
 let name=active.clone();(active,name,"whisper.cpp".to_owned())
}
pub fn caption_model_catalog(ai:&LocalAi)->Value{
 let root=ai.caption_root().join("auto");
 let mut models:Vec<Value>=speech_models().into_iter().map(|mut m|{
  let file=m["file"].as_str().unwrap_or_default();
  let installed=exists(&root.join(file),m["mb"].as_u64().unwrap_or(1)*900_000);
  m["installed"]=json!(installed);m.as_object_mut().unwrap().remove("sha");m.as_object_mut().unwrap().remove("url");m
 }).collect();
 for mut m in onnx_models(){
  let id=m["id"].as_str().unwrap_or_default().to_owned();
  m["installed"]=json!(onnx_ready(ai,&id));m["file"]=json!(id);
  m.as_object_mut().unwrap().remove("sha");m.as_object_mut().unwrap().remove("archive");models.push(m);
 }
 let active=caption_status(ai)["modelName"].as_str().unwrap_or_default().to_owned();
 let selected=models.iter().find(|m|m["file"].as_str()==Some(active.as_str()));
 let active_id=selected.and_then(|m|m["id"].as_str()).unwrap_or_default().to_owned();
 let active_name=selected.and_then(|m|m["name"].as_str()).unwrap_or(active.as_str()).to_owned();
 json!({"models":models,"active":active,"activeId":active_id,"activeName":active_name,
  "installing":ai.installing_caption.load(Ordering::SeqCst)})
}
pub async fn caption_install(app:AppHandle,ai:Arc<LocalAi>)->Result<Value,String>{
 caption_install_inner(app,ai,None,true).await
}
pub async fn caption_install_model(app:AppHandle,ai:Arc<LocalAi>,id:&str)->Result<Value,String>{
 if onnx_models().iter().any(|m|m["id"].as_str()==Some(id)){return install_onnx(app,ai,id).await;}
 caption_install_inner(app,ai,Some(id),true).await
}
async fn install_onnx(app:AppHandle,ai:Arc<LocalAi>,id:&str)->Result<Value,String>{
 let def=onnx_models().into_iter().find(|m|m["id"].as_str()==Some(id)).ok_or("Model ONNX không hợp lệ")?;
 // Preserve the current model; ensure the existing Whisper binary and fallback on first setup.
 if !caption_status(&ai)["available"].as_bool().unwrap_or(false){caption_install_inner(app.clone(),ai.clone(),None,false).await?;}
 if ai.installing_caption.compare_exchange(false,true,Ordering::SeqCst,Ordering::SeqCst).is_err(){return Err("Đang cài model nhận diện".into());}
 let result=async{
  let root=onnx_root(&ai);
  if !onnx_ready(&ai,id){
   let archive_name=def["archive"].as_str().ok_or("Thiếu tên archive")?;
   let archive=root.join(format!("{archive_name}.tar.bz2"));
   let url=format!("https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/{archive_name}.tar.bz2");
   let dest=root.join(id);
   let stage=root.join(format!(".native-stage-{}",Uuid::new_v4()));
   let _cleanup=ScopedFolder(stage.clone());
   let install_result=async{
    download_verified(&app,"caption:event",&url,&archive,def["sha"].as_str().ok_or("Thiếu checksum")?,def["mb"].as_u64().ok_or("Thiếu dung lượng")?*1_200_000).await?;
    let archive_copy=archive.clone();let stage_copy=stage.clone();let prefix=archive_name.to_owned();
    tokio::task::spawn_blocking(move||native_asr::extract_model(&archive_copy,&stage_copy,&prefix)).await.map_err(error)??;
    native_asr_probe(id,&stage).await?;
    fs::write(stage.join(".ready"),b"native-2.0.4").map_err(error)?;
    // Preserve any previous incomplete cache until the new model is verified.
    let backup=root.join(format!(".previous-{id}-{}",Uuid::new_v4()));
    if dest.exists(){fs::rename(&dest,&backup).map_err(error)?;}
    if let Err(e)=fs::rename(&stage,&dest){if backup.exists(){let _=fs::rename(&backup,&dest);}return Err(error(e));}
    let _=fs::remove_dir_all(backup);
    Ok::<(),String>(())
   }.await;
   let _=tokio::fs::remove_file(&archive).await;install_result?;
  }
  if !onnx_ready(&ai,id){return Err("Model ONNX chưa sẵn sàng".into());}
  native_asr_probe(id,&root.join(id)).await?;
  let status=caption_choose(&ai,"model",&onnx_file(&ai,id))?;
  if status["modelName"].as_str()!=Some(id){return Err("Chưa kích hoạt đúng mô hình ONNX đã chọn".into());}
  let name=def["name"].as_str().unwrap_or(id).to_owned();
  Ok(json!({"installed":true,"caption":status,"modelId":id,"modelName":name}))
 }.await;
 if let Ok(ref installed)=result{
  let _=app.emit("caption:event",json!({"type":"setup-progress","phase":"complete","percent":100,
   "modelId":id,"modelName":installed["modelName"],"message":format!("{} đã cài và kích hoạt thành công",installed["modelName"].as_str().unwrap_or(id))}));
 }else if let Err(ref e)=result{
  let _=app.emit("caption:event",json!({"type":"setup-error","phase":"failed","modelId":id,"message":e,"details":e}));
 }
 ai.installing_caption.store(false,Ordering::SeqCst);
 result
}
async fn caption_install_inner(app:AppHandle,ai:Arc<LocalAi>,id:Option<&str>,announce:bool)->Result<Value,String>{
 let def=speech_models().into_iter().find(|m|m["id"].as_str()==Some(id.unwrap_or("base"))).ok_or("Model Whisper không hợp lệ")?;
 let file=def["file"].as_str().ok_or("Thiếu tên model")?;
 let mb=def["mb"].as_u64().ok_or("Thiếu dung lượng model")?;
 if ai.installing_caption.compare_exchange(false,true,Ordering::SeqCst,Ordering::SeqCst).is_err(){return Err("Whisper đang được cài".into());}
 let result=async{
  let (asset,sha)=whisper_asset().ok_or("CPU chưa được hỗ trợ tự cài Whisper")?;
  let root=ai.caption_root().join("auto");tokio::fs::create_dir_all(&root).await.map_err(error)?;
  let (bin,model)=caption_files(&ai);
  if bin.is_none(){
   caption_progress(&app,"Đang tải Whisper.cpp được xác minh SHA-256…");
   let archive=root.join(asset);
   let url=format!("https://github.com/sjoerdteunisse/whisper.cpp/releases/download/v1.0.0/{asset}");
   download_verified(&app,"caption:event",&url,&archive,sha,30*1024*1024).await?;
   caption_progress(&app,"Giải nén Whisper và kiểm tra các DLL đi kèm…");
   let dir=root.join("binary");safe_unzip(&archive,&dir).map_err(|e|format!("Giải nén Whisper lỗi: {e}"))?;
   let exe=normalize_whisper_binary(&dir,asset).map_err(|e|format!("Tìm bộ chạy Whisper lỗi: {e}"))?;
   caption_progress(&app,"Kiểm tra whisper-cli --help…");
   let mut check=crate::hidden_process::tokio(&exe);check.arg("--help");
   output_timeout(&mut check,45).await.map_err(|e|format!("Whisper không chạy được (thiếu DLL hoặc runtime?): {e}"))?;
   let _=tokio::fs::remove_file(archive).await;
  }
  if id.is_some()||model.is_none(){
   let selected=root.join(file);
   if !exists(&selected,mb*900_000){
    caption_progress(&app,&format!("Đang tải {} (~{} MB)…",def["name"].as_str().unwrap_or(file),mb));
    download_verified(&app,"caption:event",def["url"].as_str().ok_or("Thiếu URL")?,&selected,def["sha"].as_str().ok_or("Thiếu checksum")?,mb*1_200_000).await?;
   }
   if id.is_some(){caption_choose(&ai,"model",&selected)?;}
  }
  let status=caption_status(&ai);
  if !status["available"].as_bool().unwrap_or(false){return Err("Công cụ/mô hình chưa sẵn sàng sau cài đặt".into());}
  let catalog=caption_model_catalog(&ai);
  let active_id=catalog["activeId"].as_str().unwrap_or_default().to_owned();
  let active_name=catalog["activeName"].as_str().filter(|s|!s.is_empty()).unwrap_or("Mô hình nhận diện").to_owned();
  if let Some(requested)=id {
   if active_id!=requested{return Err(format!("Đã tải nhưng chưa chọn được đúng mô hình {requested}"));}
  }
  Ok(json!({"installed":true,"caption":status,"modelId":active_id,"modelName":active_name}))
 }.await;
 if announce {
  if let Ok(ref installed)=result {
   let label=installed["modelName"].as_str().unwrap_or("Mô hình nhận diện");
   let requested=installed["modelId"].as_str().unwrap_or_default();
   let _=app.emit("caption:event",json!({"type":"setup-progress","phase":"complete","percent":100,
    "modelId":requested,"modelName":label,"message":format!("{label} đã cài và kích hoạt thành công")}));
  }else if let Err(ref e)=result{
   let _=app.emit("caption:event",json!({"type":"setup-error","phase":"failed","message":e,"details":e}));
  }
 }else if result.is_ok(){
  caption_progress(&app,"Đã chuẩn bị bộ nhận diện Whisper Base dự phòng, tiếp tục cài mô hình đã chọn…");
 }
 ai.installing_caption.store(false,Ordering::SeqCst);
 result
}
fn caption_text(raw:&[u8])->String{
 let input=String::from_utf8_lossy(raw);
 // Ignore whisper timestamps; only show speech text, bounded to protect UI.
 input.lines().filter(|l|!l.trim_start().starts_with('[')).collect::<Vec<_>>().join(" ").trim().chars()
  .filter(|c|!c.is_control()).take(1000).collect()
}
async fn output_timeout(command:&mut Command,duration:u64)->Result<std::process::Output,String>{
 command.kill_on_drop(true);
 let output=tokio::time::timeout(Duration::from_secs(duration),command.output()).await.map_err(|_|"Tiến trình AI quá thời gian")?.map_err(error)?;
 if !output.status.success(){return Err(format!("Lỗi tiến trình (exit={:?}), stderr: {}, stdout: {}",output.status.code(),
 String::from_utf8_lossy(&output.stderr).chars().take(1100).collect::<String>(),
 String::from_utf8_lossy(&output.stdout).chars().take(280).collect::<String>()));}
 Ok(output)
}
pub async fn caption_stop(ai:&LocalAi)->Value{
 if let Some(task)=ai.caption.lock().await.take(){task.abort();}
 json!(true)
}
async fn asr_worker_read(worker:&mut OnnxAsrWorker,id:Option<&str>,seconds:u64)->Result<Value,String>{
 let deadline=tokio::time::Instant::now()+Duration::from_secs(seconds);
 loop{
  let remaining=deadline.saturating_duration_since(tokio::time::Instant::now());
  if remaining.is_zero(){return Err("ASR ONNX quá thời gian phản hồi".into());}
  let mut line=String::new();
  let n=tokio::time::timeout(remaining,worker.output.read_line(&mut line)).await
   .map_err(|_|"ASR ONNX không phản hồi đúng hạn")?.map_err(error)?;
  if n==0{return Err("Tiến trình ASR ONNX đã đóng".into());}
  let Some(payload)=line.trim().strip_prefix("OIPTV_ASR:") else {continue;};
  let value:Value=serde_json::from_str(payload).map_err(error)?;
  if let Some(wanted)=id{if value["id"].as_str()!=Some(wanted){continue;}}
  if let Some(reason)=value["error"].as_str(){return Err(reason.to_owned());}
  return Ok(value);
 }
}
async fn native_asr_probe(model_id:&str,root:&Path)->Result<(),String>{
 let mut cmd=crate::hidden_process::tokio(std::env::current_exe().map_err(error)?);
 cmd.arg("--native-asr-probe").arg(model_id).arg(root);
 output_timeout(&mut cmd,180).await?;Ok(())
}
pub fn native_asr_entry(probe:bool,model_id:&str,root:&Path)->Result<(),String>{native_asr::run(probe,model_id,root)}
async fn asr_worker_start(ai:&LocalAi,model_id:&str)->Result<OnnxAsrWorker,String>{
 let mut cmd=crate::hidden_process::tokio(std::env::current_exe().map_err(error)?);
 cmd.arg("--native-asr-worker").arg(model_id).arg(onnx_root(ai).join(model_id))
   .stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::null()).kill_on_drop(true);
 let mut child=cmd.spawn().map_err(error)?;
 let input=child.stdin.take().ok_or("Thiếu stdin ASR ONNX")?;
 let output=BufReader::new(child.stdout.take().ok_or("Thiếu stdout ASR ONNX")?);
 let mut worker=OnnxAsrWorker{model_id:model_id.to_owned(),_child:child,input,output};
 let ready=asr_worker_read(&mut worker,None,120).await?;
 if ready["ready"]!=true||ready["modelId"].as_str()!=Some(model_id){
  return Err("ASR ONNX chưa nạp đúng mô hình đã chọn".into());
 }
 Ok(worker)
}
async fn asr_worker_infer(worker:&mut OnnxAsrWorker,pcm:&[i16])->Result<Value,String>{
 let call_id=Uuid::new_v4().to_string();
 let bytes:Vec<u8>=pcm.iter().flat_map(|s|s.to_le_bytes()).collect();
 let request=json!({"op":"recognize","id":call_id,"pcm":base64::engine::general_purpose::STANDARD.encode(bytes)}).to_string();
 worker.input.write_all(request.as_bytes()).await.map_err(error)?;
 worker.input.write_all(b"\n").await.map_err(error)?;
 worker.input.flush().await.map_err(error)?;
 asr_worker_read(worker,Some(&call_id),120).await
}
pub async fn caption_start(app:AppHandle,ai:Arc<LocalAi>,url:&str,translate:bool,target:&str,engine:&str,resource_mode:&str)->Result<Value,String>{
 let parsed=reqwest::Url::parse(url).map_err(error)?;
 if !matches!(parsed.scheme(),"http"|"https"){return Err("Chỉ nhận URL http/https".into());}
 let ffmpeg=ai.ffmpeg.clone().ok_or("Thiếu FFmpeg")?;
 let target=if translate{target}else{"en"};
 if translate && !translation_supported(target){return Err("Ngôn ngữ dịch chưa được hỗ trợ".into());}
 if !matches!(engine,"auto"|"argos")&&!mlx_ai::keys().any(|id|id==engine){
  return Err("Bộ dịch không hợp lệ".into());
 }
 if !matches!(resource_mode,"balanced"|"saver"|"quality"){return Err("Chế độ AI không hợp lệ".into());}
 // Stop previous recognition before resolving the newly selected ASR.
 caption_stop(&ai).await;
 let (bin,model)=caption_files(&ai);
 let _bin=bin.ok_or("Chưa cài whisper-cli")?;
 let model=model.ok_or("Chưa cài mô hình nhận diện")?;
 let (initial_model_id,initial_model_name,initial_model_engine)=caption_model_identity(&ai,&model);
 let id=ai.next.fetch_add(1,Ordering::SeqCst)+1;
 let ai_clone=ai.clone();let src=url.to_owned();let target=target.to_owned();let result_language=target.clone();
 let engine=engine.to_owned();let resource_mode=resource_mode.to_owned();
 let task=tokio::spawn(async move{
  let dir=ai_clone.caption_root().join("temp").join(format!("session-{id}-{}",Uuid::new_v4()));
  if let Err(e)=tokio::fs::create_dir_all(&dir).await {let _=app.emit("caption:event",json!({"type":"error","id":id,"message":e.to_string()}));return;}
  let _cleanup=ScopedFolder(dir.clone());
  let wav=dir.join("speech.wav");let mut errors=0;
  // Continuous FFmpeg PCM capture and 800ms Silero speech-boundary detector.
  // Whisper and optional translation process complete utterances independently.
  let (speech_tx,mut speech_rx)=tokio::sync::mpsc::channel(12);
  let _capture_guard=AbortOnDrop(tokio::spawn(speech_vad::capture_source(ffmpeg,src,speech_tx,app.clone(),id)));
  let mut previous_model=String::new();
  let mut onnx_worker:Option<OnnxAsrWorker>=None;
  while let Some(pcm)=speech_rx.recv().await {
   // Report backlog instead of silently swallowing missing captions.
   let backlog=speech_rx.len();
   if backlog>=6 {
    let _=app.emit("caption:event",json!({"type":"status","id":id,
      "message":format!("Bộ nhận diện chậm hơn luồng TV: {backlog} cụm âm thanh đang chờ xử lý.")}));
   }
   // Every completed utterance uses the current model, even if UI restart is missed.
   let (runtime_bin,runtime_model)=caption_files(&ai_clone);
   let Some(model)=runtime_model else {
    let _=app.emit("caption:event",json!({"type":"error","id":id,"message":"Không có mô hình nhận diện đang chọn"}));
    break;
   };
   let (model_id,model_name,model_engine)=caption_model_identity(&ai_clone,&model);
   let _=app.emit("caption:event",json!({"type":"status","id":id,"modelId":model_id,
    "modelName":model_name,"message":format!("Đang nhận diện bằng {model_name} · Silero VAD")}));
   let cycle=async{
    let bin=runtime_bin.ok_or("Thiếu whisper-cli để chạy mô hình đã chọn")?;
    if pcm.len()<3_000{return Err("Cụm âm thanh quá ngắn để nhận diện".to_string());}
    let output_stem=dir.join("recognized");
    let json_file=output_stem.with_extension("json");
    let is_pho=model.file_name().and_then(|n|n.to_str()).is_some_and(|n|n.contains("phowhisper"));
    let alt=onnx_id(&ai_clone,&model);
    let report:Value=if let Some(ref asr)=alt{
     // Keep expensive Qwen3/Zipformer weights in memory across all speech phrases.
     if onnx_worker.as_ref().map(|w|w.model_id.as_str())!=Some(asr.as_str()){
      onnx_worker.take(); // closes previous worker when ASR model changes
      onnx_worker=Some(asr_worker_start(&ai_clone,asr).await?);
     }
     asr_worker_infer(onnx_worker.as_mut().ok_or("Thiếu ONNX worker")?,&pcm).await?
    }else{
     onnx_worker.take();
     tokio::fs::write(&wav,speech_vad::pcm_to_wav(&pcm)).await.map_err(error)?;
     let mut wh=crate::hidden_process::tokio(&bin);
     wh.arg("-m").arg(&model).arg("-f").arg(&wav)
       .args(["-l",if is_pho{"vi"}else{"auto"},"-nt","-np","-t","4","-oj","-of"]).arg(&output_stem);
     output_timeout(&mut wh,70).await?;
     serde_json::from_slice(&tokio::fs::read(&json_file).await.map_err(error)?).map_err(error)?
    };
    let source=if is_pho{"vi".to_owned()}else{report["result"]["language"].as_str().unwrap_or("").to_lowercase()};
    let phrase=report["transcription"].as_array().map(|a|a.iter()
      .filter_map(|row|row["text"].as_str()).collect::<Vec<_>>().join(" ")).unwrap_or_default();
    let phrase=caption_text(phrase.as_bytes());
    if asr_quality::known_ghien_mi_go_outro(&phrase){
     let _=app.emit("caption:event",json!({"type":"status","id":id,
      "message":"Đã lọc câu mẫu YouTube do Whisper tự tạo; không phát giọng giả."}));
     return Ok::<(),String>(());
    }
    if !phrase.is_empty(){
     if source.is_empty()||source=="auto"||!translation_supported(&source){
      let _=app.emit("caption:event",json!({"type":"status","id":id,"message":"Không xác định được ngôn ngữ gốc; chưa dịch để tránh sai"}));
      if !translate{let _=app.emit("caption:event",json!({"type":"segment","id":id,"text":phrase,"originalText":phrase,"sourceLanguage":"unknown","language":"auto","translated":false}));}
     }else{
      let mut route="same".to_string();let mut rendered=phrase.clone();let mut english=String::new();
      if translate&&source!=target{
        let selected=if engine=="auto"{mlx_ai::select_auto(&ai_clone,&resource_mode)}
         else if engine=="argos"{None}else{Some(engine.as_str())};
        if let Some(key)=selected{
         match mlx_ai::translate(&ai_clone,key,&source,&target,&phrase).await{
          Ok(translated)=>{rendered=translated;route=format!("mlx-{key}");},
          Err(reason)=>{
           route="mlx-error".into();
           let _=app.emit("caption:event",json!({"type":"status","id":id,
            "message":format!("MLX {key}: {reason}. {}",if engine=="auto"{"Chuyển Argos offline."}else{"Mở ⚙ để cài/sửa mô hình."})}));
           if engine=="auto"{route="argos-retry".into();}
          }
         }
        }
        if selected.is_none()||route=="argos-retry"{
         let plan=argos_plan(&ai_clone,&source,&target).await?;
         route=plan.clone();
         match plan.as_str(){
          "direct"|"pivot"=>{
           rendered=argos_translate(&ai_clone,&source,&target,&phrase).await?;
          },
          "whisper"=>{
           if !exists(&wav,6_000){tokio::fs::write(&wav,speech_vad::pcm_to_wav(&pcm)).await.map_err(error)?;}
           let mut en=crate::hidden_process::tokio(&bin);
           let english_model=if alt.is_some()||is_pho||model.file_name().and_then(|n|n.to_str()).is_some_and(|n|n.contains("turbo")){
            let base=ai_clone.caption_root().join("auto/ggml-base.bin");
            if !exists(&base,1_000_000){return Err("Model nhận diện này không hỗ trợ dịch trực tiếp. Tải Whisper Base hoặc chọn bộ dịch văn bản.".into());}
            base
           }else{model.clone()};
           en.arg("-m").arg(&english_model).arg("-f").arg(&wav)
             .args(["-l","auto","-nt","-np","-t","4","-tr"]);
           let result=output_timeout(&mut en,70).await?;
           english=caption_text(&result.stdout);
           if english.is_empty(){return Err("Whisper không tạo được bản English dự phòng".into());}
           rendered=if target=="en"{english.clone()}else{
            argos_translate(&ai_clone,"en",&target,&english).await?
           };
          },
          "needs-model"=>{
           let _=app.emit("caption:event",json!({"type":"needs-model","id":id,
            "sourceLanguage":source,"target":target}));
           return Ok::<(),String>(());
          },
          _=>return Err("Không có tuyến dịch offline hợp lệ".into())
         }
        }
       }
      let _=app.emit("caption:event",json!({"type":"segment","id":id,"text":rendered,"originalText":phrase,
       "sourceLanguage":source,"englishText":english,"translated":translate&&source!=target&&route!="mlx-error",
       "language":if translate{target.as_str()}else{source.as_str()},"target":target,"route":route}));
     }
    }
    Ok::<(),String>(())
   }.await;
   let _=tokio::fs::remove_file(&wav).await;
   match cycle{
    Ok(_)=>{
     errors=0;
     // Selection is not proof. Confirm only after inference succeeded.
     if model_id!=previous_model {
      previous_model=model_id.clone();
      let _=app.emit("caption:event",json!({"type":"model-applied","id":id,
       "modelId":model_id,"modelName":model_name,"modelEngine":model_engine}));
     }
    },
    Err(e)=>{errors+=1;onnx_worker.take();let _=app.emit("caption:event",json!({"type":"status","id":id,"message":e}));
     if errors>=3{let _=app.emit("caption:event",json!({"type":"error","id":id,"message":"Không thể nhận diện tiếng sau 3 lần"}));break;}}
   }
  }
  let _=tokio::fs::remove_dir_all(dir).await;
  let _=app.emit("caption:event",json!({"type":"stopped","id":id}));
 });
 *ai.caption.lock().await=Some(task);
 Ok(json!({"running":true,"id":id,"language":if translate{result_language.as_str()}else{"auto"},
  "translated":translate,"modelId":initial_model_id,"modelName":initial_model_name,
  "modelEngine":initial_model_engine}))
}
const LANGS:[(&str,&str);10]=[
 ("vi","vi_VN-25hours_single-low"),("en","en_US-lessac-low"),("es","es_ES-mls_10246-low"),
 ("fr","fr_FR-siwis-low"),("de","de_DE-thorsten-low"),("zh","zh_CN-huayan-x_low"),
 ("pt","pt_BR-edresson-low"),("it","it_IT-riccardo-x_low"),("ru","ru_RU-irina-medium"),
 ("id","id_ID-news_tts-medium")
];
fn lang_voice(lang:&str)->Option<&'static str>{LANGS.iter().find(|(l,_)|*l==lang).map(|(_,m)|*m)}
fn tts_exe(ai:&LocalAi,name:&str)->PathBuf{ai.tts_root().join("python-env").join(if cfg!(windows){"Scripts"}else{"bin"}).join(exec_name(name))}
fn tts_python(ai:&LocalAi)->PathBuf{tts_exe(ai,"python")}
fn tts_voice(ai:&LocalAi,lang:&str)->Result<PathBuf,String>{Ok(ai.tts_root().join("voices").join(format!("{}.onnx",lang_voice(lang).ok_or("Ngôn ngữ chưa được hỗ trợ")?)))}
fn pairs(ai:&LocalAi)->Value{fs::read(ai.tts_root().join("installed-pairs.json")).ok().and_then(|b|serde_json::from_slice(&b).ok()).unwrap_or(json!({}))}
pub fn tts_status(ai:&LocalAi,lang:&str)->Value{
 let Some(model)=lang_voice(lang)else{return json!({"ready":false,"reason":"Ngôn ngữ không được hỗ trợ"})};
 let voice=ai.tts_root().join("voices").join(format!("{model}.onnx"));
 let have_voice=exists(&voice,1_000_000)&&exists(&voice.with_extension("onnx.json"),20);
 let have_piper=exists(&tts_exe(ai,"piper"),1);
 let have_argos=exists(&tts_exe(ai,"argos-translate"),1);
 let have_pair=lang=="en"||pairs(ai)[lang]==true;
 let ready=have_voice&&have_piper; // Same-language speech needs no Argos package.
 let reason=if !have_piper{"Chưa cài Piper TTS"}else if !have_voice{"Chưa cài mô hình giọng đọc"}else{""};
 json!({"ready":ready,"reason":reason,"target":lang,"voiceName":model,"offline":true,
  "piperReady":have_piper,"argosReady":have_argos,"voiceReady":have_voice,"translationReady":have_pair&&have_argos,
  "installing":ai.installing_tts.load(Ordering::SeqCst),"engine":"Piper + Argos","availableLanguages":LANGS.iter().map(|x|x.0).collect::<Vec<_>>()})
}
fn uv_asset()->Option<(&'static str,&'static str)>{
 match (std::env::consts::OS,std::env::consts::ARCH){
 ("macos","aarch64")=>Some(("uv-aarch64-apple-darwin.tar.gz","0c4346de7abdb49495b393b9ec809fe387aa43e586be20fecb972216c1e71732")),
 ("macos","x86_64")=>Some(("uv-x86_64-apple-darwin.tar.gz","4fa82e37cb94767661f532b001e470b67a186c7260e305bd84ddb78fd545c0b6")),
 ("windows","x86_64")=>Some(("uv-x86_64-pc-windows-msvc.zip","7c38608c8a18ee137d748a1773053b07ec8f3a30fab49aebaa6f4e4efeceb019")),
 ("windows","aarch64")=>Some(("uv-aarch64-pc-windows-msvc.zip","4b783bda5cc44bbae0651a837223873a7acee31152381aef5fc86ef6bef25997")),
 _=>None,
 }
}
async fn run_install(app:&AppHandle,cmd:&Path,args:&[&str],lang:&str,root:&Path,limit:u64)->Result<(),String>{
 let step=format!("{} {}",cmd.file_name().map(|v|v.to_string_lossy().to_string()).unwrap_or_else(||"installer".to_owned()),args.join(" "));
 let _=app.emit("tts:event",json!({"type":"progress","target":lang,"phase":"install","percent":null,
  "message":format!("Đang thực thi: {}",step.chars().take(170).collect::<String>())}));
 let mut proc=crate::hidden_process::tokio(cmd);proc.args(args).env("ARGOS_PACKAGES_DIR",root.join("argos-packages"))
  .env("ARGOS_DEVICE_TYPE","cpu").env("UV_CACHE_DIR",root.join("uv-cache"))
  .env("UV_PYTHON_INSTALL_DIR",root.join("python-managed"));
 output_timeout(&mut proc,limit).await.map_err(|e|format!("Cài '{}' thất bại: {e}",step.chars().take(145).collect::<String>()))?;
 Ok(())
}
fn find_small_file(dir:&Path,name:&str,depth:u8)->Option<PathBuf>{
 if depth>4{return None;}
 for entry in fs::read_dir(dir).ok()?.flatten(){let p=entry.path();
  if p.is_file()&&p.file_name().and_then(|v|v.to_str())==Some(name){return Some(p);}
  if p.is_dir(){if let Some(p)=find_small_file(&p,name,depth+1){return Some(p);}}
 }None
}
fn tts_progress(app:&AppHandle,lang:&str,msg:&str){let _=app.emit("tts:event",json!({"type":"progress","target":lang,"message":msg}));}
// Shared Argos runtime: translation captions do not require any Piper voice model.
async fn ensure_shared_uv(app:&AppHandle,ai:&LocalAi,lang:&str)->Result<PathBuf,String>{
 let root=ai.tts_root();tokio::fs::create_dir_all(&root).await.map_err(error)?;
  let uv=root.join("uv").join(exec_name("uv"));
  if !exists(&uv,1){
   let (asset,sha)=uv_asset().ok_or("CPU chưa được hỗ trợ cài tự động")?;
   let archive=root.join("uv").join(asset);
   tts_progress(app,lang,"Tải bộ công cụ uv chính thức (SHA-256)…");
   download_verified(&app,"tts:event",&format!("https://github.com/astral-sh/uv/releases/download/0.12.24/{asset}"),&archive,sha,40*1024*1024).await?;
   let dst=root.join("uv").join("unpacked");tokio::fs::create_dir_all(&dst).await.map_err(error)?;
   if cfg!(windows){safe_unzip(&archive,&dst)?;}else{
    let mut cmd=crate::hidden_process::tokio("tar");cmd.arg("-xzf").arg(&archive).arg("-C").arg(&dst);output_timeout(&mut cmd,90).await?;
   }
   let extracted=find_small_file(&dst,&exec_name("uv"),0).ok_or("Không tìm được uv trong gói")?;
   tokio::fs::copy(extracted,&uv).await.map_err(error)?;
   #[cfg(unix)]{use std::os::unix::fs::PermissionsExt;fs::set_permissions(&uv,fs::Permissions::from_mode(0o700)).map_err(error)?;}
   let _=tokio::fs::remove_file(archive).await;
  }
  Ok(uv)
}
async fn ensure_argos_runtime(app:&AppHandle,ai:&LocalAi,lang:&str)->Result<(),String>{
  let root=ai.tts_root();let uv=ensure_shared_uv(app,ai,lang).await?;
  let venv=root.join("python-env");let python=tts_python(ai);
  let argos=tts_exe(ai,"argos-translate");let pm=tts_exe(ai,"argospm");
  if !exists(&python,1){
   tts_progress(app,lang,"Cài Python 3.11 trong dữ liệu riêng của ứng dụng…");
   run_install(app,&uv,&["python","install","3.11"],lang,&root,500).await?;
   let v=venv.to_string_lossy().into_owned();
   run_install(app,&uv,&["venv",&v,"--python","3.11","--python-preference","only-managed"],lang,&root,240).await?;
  }
  if !exists(&argos,1)||!exists(&pm,1){
   tts_progress(app,lang,"Cài Argos Translate offline…");
   let p=python.to_string_lossy().into_owned();
   run_install(app,&uv,&["pip","install","--python",&p,"argostranslate==1.11.0"],lang,&root,900).await?;
  }
 Ok(())
}
const TRANSLATION_TARGETS:[&str;21]=["en","vi","zh","ja","ko","th","es","fr","de","pt","it","ru","id","ar","hi","tr","nl","pl","uk","sv","ms"];
fn translation_supported(lang:&str)->bool{TRANSLATION_TARGETS.contains(&lang)}
pub fn translation_status(ai:&LocalAi,lang:&str)->Value{
 let supported=translation_supported(lang);
 let ready=supported&&(lang=="en"||(exists(&tts_exe(ai,"argos-translate"),1)&&pairs(ai)[lang]==true));
 json!({"target":lang,"supported":supported,"ready":ready,"offline":true,
   "installing":ai.installing_tts.load(Ordering::SeqCst),
   "availableLanguages":TRANSLATION_TARGETS,
   "reason":if !supported{"Ngôn ngữ chưa được hỗ trợ"}else if ready{""}else{"Chưa cài mô hình dịch offline cho ngôn ngữ này"}})
}
// Canonical, offline-only language router with direct Argos pairs preferred over pivots.
// Installer may contact the official Argos index ONLY after user explicitly enables/install models.
async fn argos_command(ai:&LocalAi,action:&str,source:&str,target:&str,input:Option<&str>)->Result<String,String>{
 let python=tts_python(ai);
 if !exists(&python,1){return Err("Chưa cài Argos offline".into());}
 let script=ai.tts_root().join("argos_direct_router_v23_8.py");
 tokio::fs::create_dir_all(ai.tts_root()).await.map_err(error)?;
 if !exists(&script,100){
  tokio::fs::write(&script,include_str!("../resources/argos_direct_router.py")).await.map_err(error)?;
 }
 let mut cmd=crate::hidden_process::tokio(&python);
 cmd.arg(&script).args([action,source,target])
  .env("ARGOS_PACKAGES_DIR",ai.tts_root().join("argos-packages"))
  .env("ARGOS_DEVICE_TYPE","cpu").env("ARGOS_CHUNK_TYPE","MINISBD").env("ARGOS_MODEL_PROVIDER","OPENNMT");
 let output=if let Some(sentence)=input{
  cmd.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped()).kill_on_drop(true);
  let mut child=cmd.spawn().map_err(error)?;
  let mut stdin=child.stdin.take().ok_or("Argos stdin không sẵn sàng")?;
  stdin.write_all(sentence.as_bytes()).await.map_err(error)?;
  drop(stdin);
  let out=tokio::time::timeout(Duration::from_secs(55),child.wait_with_output()).await
   .map_err(|_|"Argos vượt thời gian dịch")?.map_err(error)?;
  if !out.status.success(){return Err(format!("Argos: {}",String::from_utf8_lossy(&out.stderr).chars().take(250).collect::<String>()));}
  out
 }else{
  output_timeout(&mut cmd,if action=="install"{900}else{55}).await?
 };
 Ok(String::from_utf8_lossy(&output.stdout).trim().to_owned())
}
async fn argos_plan(ai:&LocalAi,source:&str,target:&str)->Result<String,String>{
 if source==target{return Ok("same".into());}
 if !exists(&tts_python(ai),1)||!exists(&tts_exe(ai,"argos-translate"),1){
  return Ok(if target=="en"{"whisper"}else{"needs-model"}.into());
 }
 let output=argos_command(ai,"route",source,target,None).await?;
 let line=output.lines().find_map(|l|l.strip_prefix("OIPTV_ROUTE:"))
  .ok_or("Không nhận được kế hoạch dịch Argos")?;
 let state:Value=serde_json::from_str(line).map_err(error)?;
 let route=state["route"].as_str().ok_or("Tuyến Argos không hợp lệ")?;
 if !matches!(route,"same"|"direct"|"pivot"|"whisper"|"needs-model"){
  return Err("Tuyến Argos không được hỗ trợ".into());
 }
 Ok(route.to_owned())
}
async fn argos_translate(ai:&LocalAi,source:&str,target:&str,sentence:&str)->Result<String,String>{
 if source==target{return Ok(sentence.to_owned());}
 let text=argos_command(ai,"translate",source,target,Some(sentence)).await?;
 if text.is_empty(){return Err("Argos không tạo được bản dịch".into());}
 Ok(text.chars().take(1000).collect())
}
pub async fn translation_install(app:AppHandle,ai:Arc<LocalAi>,target:&str,source:&str)->Result<Value,String>{
 if !translation_supported(target)||!translation_supported(source){return Err("Ngôn ngữ chưa hỗ trợ".into());}
 if target==source{return Ok(json!({"installed":true,"target":target,"source":source,"route":"same","ready":true}));}
 if ai.installing_tts.compare_exchange(false,true,Ordering::SeqCst,Ordering::SeqCst).is_err(){
  return Err("Đang cài mô hình dịch hoặc giọng đọc khác".into());
 }
 let src=source.to_owned();let dst=target.to_owned();
 let result=async{
  caption_progress(&app,&format!("Kiểm tra cặp dịch {src} → {dst}, ưu tiên trực tiếp…"));
  ensure_argos_runtime(&app,&ai,&dst).await?;
  let raw=argos_command(&ai,"install",&src,&dst,None).await?;
  let line=raw.lines().find_map(|l|l.strip_prefix("OIPTV_ROUTE:"))
   .ok_or("Không nhận được kết quả cài mô hình dịch")?;
  let report:Value=serde_json::from_str(line).map_err(error)?;
  if report["ready"]!=true{return Err("Chưa cài được mô hình dịch phù hợp".into());}
  // For legacy English->target TTS settings, keep the stored pair flag only when
  // the installed route actually starts at English; never pretend a direct pair is en->target.
  if src=="en"&&dst!="en"{
   let mut value=pairs(&ai);value[dst.as_str()]=json!(true);
   tokio::fs::write(ai.tts_root().join("installed-pairs.json"),serde_json::to_vec(&value).map_err(error)?).await.map_err(error)?;
  }
  caption_progress(&app,&format!("Sẵn sàng: {src} → {dst} ({})",report["route"].as_str().unwrap_or("offline")));
  Ok(json!({"installed":matches!(report["route"].as_str(),Some("direct"|"pivot")),"target":dst,"source":src,"route":report["route"],"ready":true}))
 }.await;
 ai.installing_tts.store(false,Ordering::SeqCst);
 result
}
/// Probe actual local routes instead of trusting legacy en→target install flags.
pub async fn translation_pair_status(ai:&LocalAi,target:&str,source:&str)->Value{
 let supported=translation_supported(target)&&translation_supported(source);
 if !supported{return json!({"supported":false,"ready":false,"source":source,"target":target,"reason":"Ngôn ngữ chưa được bộ dịch Argos hỗ trợ"});}
 if source==target{return json!({"supported":true,"ready":true,"source":source,"target":target,"route":"same","offline":true});}
 match argos_plan(ai,source,target).await{
  Ok(route)=>{
   let ready=matches!(route.as_str(),"same"|"direct"|"pivot"|"whisper");
   json!({"supported":true,"ready":ready,"source":source,"target":target,
    "route":route,"installed":matches!(route.as_str(),"direct"|"pivot"),
    "installing":ai.installing_tts.load(Ordering::SeqCst),"offline":true,
    "reason":if ready{""}else{"Thiếu bộ dịch offline cho cặp ngôn ngữ này"}})
  },
  Err(e)=>json!({"supported":true,"ready":false,"source":source,"target":target,"reason":e})
 }
}
/// Exercise a real installed Argos text route. Never report success for an unavailable MLX engine.
pub async fn translation_test(app:AppHandle,ai:Arc<LocalAi>,target:&str)->Result<Value,String>{
 if !translation_supported(target){return Err("Ngôn ngữ đích chưa được hỗ trợ".into());}
 let (source,phrase)=if target=="en"{("vi","Xin chào, cảm ơn bạn đã đến.")}else{("en","Hello, welcome to our live channel.")};
 let mut route=argos_plan(&ai,source,target).await?;
 if route=="needs-model"{
  let installed=translation_install(app,ai.clone(),target,source).await?;
  if installed["ready"]!=true{return Err("Không cài được bộ dịch mẫu".into());}
  route=argos_plan(&ai,source,target).await?;
 }
 if !matches!(route.as_str(),"direct"|"pivot"){
  return Err("Dịch thử văn bản cần cặp Argos đã cài. Dự phòng Whisper chỉ áp dụng cho âm thanh đang phát.".into());
 }
 let translated=argos_translate(&ai,source,target,phrase).await?;
 Ok(json!({"sourceLanguage":source,"target":target,"translatedText":translated,"sourceText":phrase,"engine":"argos","route":route}))
}
/// Only inspect app-managed assets; ignore external models and symbolic links.
fn asset_bytes(path:&Path,depth:u8)->u64{
 if depth>12{return 0;}
 let meta=match fs::symlink_metadata(path){Ok(m)=>m,Err(_)=>return 0};
 if meta.file_type().is_symlink(){return 0;}
 if meta.is_file(){return meta.len();}
 if !meta.is_dir(){return 0;}
 fs::read_dir(path).map(|items|items.flatten().take(30000).map(|e|asset_bytes(&e.path(),depth+1)).sum()).unwrap_or(0)
}
fn ai_asset_location(ai:&LocalAi,id:&str)->Result<(PathBuf,&'static str),String>{
 let root=ai.tts_root();
 match id{
  "whisper"=>Ok((ai.caption_root().join("auto"),"Whisper tự động")),
  "argos"=>Ok((root.join("argos-packages"),"Bộ dịch Argos")),
  "piper"=>Ok((root.join("voices"),"Giọng đọc Piper")),
  "vieneu"=>Ok((root.join("huggingface"),"Giọng VieNeu")),
  "runtimes"=>Ok((root.join("python-env"),"Môi trường AI Python")),
  "cache"=>Ok((root.join("uv-cache"),"Bộ nhớ đệm AI")),
  _=>Err("Chỉ được quản lý mô hình trong thư mục riêng Rust Lab".into())
 }
}
pub fn ai_storage_status(ai:&LocalAi)->Value{
 let mut storage=Vec::new();let mut total=0u64;
 for id in ["whisper","argos","piper","vieneu","runtimes","cache"]{
  if let Ok((path,label))=ai_asset_location(ai,id){
   let bytes=asset_bytes(&path,0);total=total.saturating_add(bytes);
   storage.push(json!({"id":id,"label":label,"bytes":bytes,"present":bytes>0}));
  }
 }
 let mlx=mlx_ai::status(ai);
 for id in mlx_ai::keys(){
  let state=&mlx["models"][id];
  let bytes=state["bytes"].as_u64().unwrap_or(0);
  total=total.saturating_add(bytes);
  storage.push(json!({"id":id,"label":state["label"],"bytes":bytes,
   "present":bytes>0,"installed":state["installed"],"runtimeReady":state["runtimeReady"],
   "approxBytes":state["approxBytes"]}));
 }
 json!({"storage":storage,"totalBytes":total,"caption":caption_status(ai),
  "argosInstalled":exists(&tts_exe(ai,"argos-translate"),1),
  "supportedEngines":if mlx_ai::supported(){json!(["auto","argos","hymt18","hymt18q8","hymt7","hymt7q8","qwen06","qwen17","qwen4","qwen8"])}
    else{json!(["auto","argos"])},
  "mlxAvailable":mlx_ai::supported(),"models":mlx["models"],"runtimeReady":mlx["runtimeReady"],
  "hardware":{"platform":if cfg!(target_os="macos"){"darwin"}else if cfg!(windows){"win32"}else{"linux"},
   "arch":if cfg!(target_arch="aarch64"){"arm64"}else{"x64"}}})
}
pub async fn ai_remove_model(ai:&LocalAi,id:&str)->Result<Value,String>{
 if mlx_ai::keys().any(|key|key==id){return mlx_ai::remove(ai,id).await;}
 if ai.installing_caption.load(Ordering::SeqCst)||ai.installing_tts.load(Ordering::SeqCst)||ai.mlx_installing.load(Ordering::SeqCst){
  return Err("Đang cài AI; không thể xóa trong khi tải.".into());
 }
 let (path,_label)=ai_asset_location(ai,id)?;
 if path.symlink_metadata().is_ok_and(|m|m.file_type().is_symlink()){
  return Err("Không xóa đường dẫn liên kết tượng trưng".into());
 }
 caption_stop(ai).await;
 tts_stop(ai).await;
 if id=="vieneu"||id=="runtimes"{
  let mut slot=ai.natural_worker.lock().await;
  if let Some(mut worker)=slot.take(){let _=worker.child.start_kill();}
 }
 let freed=asset_bytes(&path,0);
 if path.exists(){tokio::fs::remove_dir_all(&path).await.map_err(error)?;}
 if id=="argos"||id=="runtimes"{let _=tokio::fs::remove_file(ai.tts_root().join("installed-pairs.json")).await;}
 if id=="vieneu"||id=="runtimes"{let _=tokio::fs::remove_file(ai.tts_root().join("vieneu-ready.json")).await;}
 Ok(json!({"removed":id,"freed":freed,"status":ai_storage_status(ai)}))
}
pub fn mlx_status(ai:&LocalAi)->Value{mlx_ai::status(ai)}
pub async fn mlx_install(app:AppHandle,ai:Arc<LocalAi>,key:&str)->Result<Value,String>{
 mlx_ai::install(app,ai,key).await
}
pub async fn mlx_classify_channel(ai:&LocalAi,key:&str,metadata:&str)->Result<Value,String>{
 let encoded=mlx_ai::classify_channel(ai,key,metadata).await?;
 let labels:Vec<String>=serde_json::from_str(&encoded).unwrap_or_default();
 let label=labels.first().map(String::as_str).unwrap_or("Chưa phân loại");
 Ok(json!({"model":key,"label":label,"labels":labels,"source":"local-mlx-qwen3"}))
}
pub async fn ai_test_translation(app:AppHandle,ai:Arc<LocalAi>,target:&str,engine:&str,mode:&str)->Result<Value,String>{
 if !translation_supported(target){return Err("Ngôn ngữ đích không hỗ trợ".into());}
 if !matches!(engine,"auto"|"argos")&&!mlx_ai::keys().any(|id|id==engine){
  return Err("Mô hình dịch không hợp lệ".into());
 }
 let (source,text)=if target=="en"{("vi","Xin chào, chúc bạn một ngày tốt lành.")}
  else{("en","Hello, welcome to this channel.")};
 let model=if engine=="auto"{mlx_ai::select_auto(&ai,mode)}
  else if engine=="argos"{None}else{Some(engine)};
 if let Some(key)=model{
  let translated=mlx_ai::translate(&ai,key,source,target,text).await?;
  return Ok(json!({"sourceLanguage":source,"target":target,"sourceText":text,
    "translatedText":translated,"engine":key,"route":"mlx"}));
 }
 translation_test(app,ai,target).await
}
async fn speech_translate(ai:&LocalAi,source:&str,target:&str,speech:&str,english_fallback:&str)->Result<String,String>{
 if source==target{return Ok(speech.to_owned());}
 let route=argos_plan(ai,source,target).await?;
 if matches!(route.as_str(),"direct"|"pivot"){
  return argos_translate(ai,source,target,speech).await;
 }
 if !english_fallback.is_empty()&&source!="en"{
  if target=="en"{return Ok(english_fallback.to_owned());}
  return argos_translate(ai,"en",target,english_fallback).await;
 }
 Err(format!("Chưa có mô hình dịch {source} → {target} cho giọng đọc. Hãy cài cặp ngôn ngữ."))
}
pub async fn tts_install(app:AppHandle,ai:Arc<LocalAi>,lang:&str)->Result<Value,String>{
 lang_voice(lang).ok_or("Ngôn ngữ giọng đọc không được hỗ trợ")?;
 if ai.installing_tts.compare_exchange(false,true,Ordering::SeqCst,Ordering::SeqCst).is_err(){return Err("Đang cài mô hình khác".into());}
 let lang=lang.to_owned();
 let result=async{
  let root=ai.tts_root();tokio::fs::create_dir_all(&root).await.map_err(error)?;
  ensure_argos_runtime(&app,&ai,&lang).await?;
  let python=tts_python(&ai);let piper=tts_exe(&ai,"piper");
  let uv=root.join("uv").join(exec_name("uv"));let pm=tts_exe(&ai,"argospm");
  if !exists(&piper,1){
   tts_progress(&app,&lang,"Cài công cụ giọng đọc Piper TTS…");
   let p=python.to_string_lossy().into_owned();
   run_install(&app,&uv,&["pip","install","--python",&p,"piper-tts==1.8.0"],&lang,&root,900).await?;
  }
  let voice=tts_voice(&ai,&lang)?;let voice_cfg=voice.with_extension("onnx.json");
  if !exists(&voice,1_000_000)||!exists(&voice_cfg,20){
   tts_progress(&app,&lang,"Đang tải giọng Piper chính thức…");
   let voice_dir=root.join("voices");tokio::fs::create_dir_all(&voice_dir).await.map_err(error)?;
   let v=voice_dir.to_string_lossy().into_owned();
   run_install(&app,&python,&["-m","piper.download_voices","--data-dir",&v,lang_voice(&lang).unwrap_or("en_US-lessac-low")],&lang,&root,800).await?;
  }
  if lang!="en"&&pairs(&ai)[lang.as_str()]!=true{
   tts_progress(&app,&lang,"Cài mô hình dịch English → ngôn ngữ đã chọn…");
   run_install(&app,&pm,&["update"],&lang,&root,350).await?;
   run_install(&app,&pm,&["install",&format!("translate-en_{lang}")],&lang,&root,800).await?;
   let mut value=pairs(&ai);value[lang.as_str()]=json!(true);
   tokio::fs::write(root.join("installed-pairs.json"),serde_json::to_vec(&value).map_err(error)?).await.map_err(error)?;
  }
  let status=tts_status(&ai,&lang);
  if status["ready"]!=true{return Err("Bộ giọng đọc/dịch chưa được cài hoàn chỉnh".into());}
  tts_progress(&app,&lang,"Giọng đọc và mô hình dịch đã sẵn sàng offline.");
  Ok(json!({"installed":true,"target":lang,"ready":true}))
 }.await;
 if let Err(ref e)=result{let _=app.emit("tts:event",json!({"type":"install-error","phase":"failed","target":lang,"message":e,"details":e}));}
 else{let _=app.emit("tts:event",json!({"type":"progress","phase":"complete","target":lang,"percent":100,"message":"Piper/Argos đã cài xong"}));}
 ai.installing_tts.store(false,Ordering::SeqCst);
 result
}
fn vietnamese_piper_model(voice:&str)->Option<&'static str>{
 match voice{
  "piper:25hours"=>Some("vi_VN-25hours_single-low"),
  "piper:vais1000"=>Some("vi_VN-vais1000-medium"),
  "piper:vivos"=>Some("vi_VN-vivos-x_low"),
  _=>None
 }
}
fn voice_supported(voice:&str)->bool{
 vietnamese_piper_model(voice).is_some() ||
 voice.strip_prefix(NATURAL_PREFIX).is_some_and(|n|VIENEU_VOICES.contains(&n))
}
fn piper_voice_file(ai:&LocalAi,model:&str)->PathBuf{
 ai.tts_root().join("voices").join(format!("{model}.onnx"))
}
fn natural_worker_script(ai:&LocalAi)->PathBuf{ai.tts_root().join("vieneu_worker.py")}
fn natural_ready_file(ai:&LocalAi)->PathBuf{ai.tts_root().join("vieneu-ready.json")}
fn natural_env(cmd:&mut Command,ai:&LocalAi,offline:bool){
 let root=ai.tts_root();
 cmd.env("HF_HOME",root.join("huggingface"))
  .env("HUGGINGFACE_HUB_CACHE",root.join("huggingface/hub"))
  .env("HF_HUB_DISABLE_TELEMETRY","1")
   .env("PYTHONIOENCODING","utf-8");
 if offline{cmd.env("HF_HUB_OFFLINE","1");}
}
pub fn tts_voice_status(ai:&LocalAi,voice:&str)->Value{
 let baseline=tts_status(ai,"vi");
 if !voice_supported(voice){return json!({"ready":false,"reason":"Giọng Việt không được hỗ trợ","voice":voice});}
 let ready=if let Some(model)=vietnamese_piper_model(voice){
  let p=piper_voice_file(ai,model);
  exists(&p,1_000_000)&&exists(&p.with_extension("onnx.json"),20)&&baseline["ready"]==true
 }else{
  let meta=fs::read(natural_ready_file(ai)).ok().and_then(|x|serde_json::from_slice::<Value>(&x).ok()).unwrap_or(Value::Null);
  meta["ready"]==true&&meta["engine"]=="v3turbo"&&exists(&tts_python(ai),1)&&baseline["ready"]==true
 };
 json!({"ready":ready,"voice":voice,"engine":if voice.starts_with(NATURAL_PREFIX){"VieNeu v3 Turbo"}else{"Piper"},
   "installing":ai.installing_tts.load(Ordering::SeqCst),
   "reason":if ready{""}else if baseline["ready"]!=true{"Cần cài mô hình dịch tiếng Việt và giọng đọc nền"}else if voice.starts_with(NATURAL_PREFIX){"Chưa cài VieNeu v3 Turbo (25 giọng)"}else{"Chưa cài mô hình Piper đã chọn"}})
}
async fn natural_read(worker:&mut NaturalWorker,id:Option<&str>,seconds:u64)->Result<Value,String>{
 let deadline=tokio::time::Instant::now()+Duration::from_secs(seconds);
 loop{
  let mut line=String::new();
  let remaining=deadline.saturating_duration_since(tokio::time::Instant::now());
  if remaining.is_zero(){return Err("Giọng VieNeu phản hồi quá lâu".into());}
  let n=tokio::time::timeout(remaining,worker.output.read_line(&mut line)).await
   .map_err(|_|"VieNeu hết thời gian phản hồi")?.map_err(error)?;
  if n==0{return Err("Tiến trình VieNeu đã dừng".into());}
  if let Some(payload)=line.trim().strip_prefix("OIPTV_RESULT:"){
   let v:Value=serde_json::from_str(payload).map_err(error)?;
   if let Some(fatal)=v["fatal"].as_str(){return Err(fatal.to_owned());}
   if let Some(id)=id{if v["id"].as_str()!=Some(id){continue;}}
   if let Some(msg)=v["error"].as_str(){return Err(msg.to_owned());}
   return Ok(v);
  }
 }
}
// Warm the persistent VieNeu model while Whisper is still collecting the first
// segment. The model must already be installed; this never downloads anything.
async fn natural_warmup(ai:&LocalAi)->Result<(),String>{
 let mut slot=ai.natural_worker.lock().await;
 if slot.is_some(){return Ok(());}
 let mut cmd=crate::hidden_process::tokio(tts_python(ai));
 cmd.arg(natural_worker_script(ai)).arg("--stdio")
  .stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::null()).kill_on_drop(true);
 natural_env(&mut cmd,ai,true);
 let mut child=cmd.spawn().map_err(error)?;
 let input=child.stdin.take().ok_or("Không có stdin VieNeu")?;
 let output=BufReader::new(child.stdout.take().ok_or("Không có stdout VieNeu")?);
 let mut worker=NaturalWorker{child,input,output};
 natural_read(&mut worker,None,180).await?;
 *slot=Some(worker);
 Ok(())
}
pub async fn tts_prewarm(ai:&LocalAi,voice:&str)->Result<Value,String>{
 if !voice_supported(voice){return Err("Giọng Việt không được hỗ trợ".into());}
 if tts_voice_status(ai,voice)["ready"]!=true{
  return Ok(json!({"ready":false,"reason":"Giọng chưa cài; không tự tải mô hình"}));
 }
 if voice.starts_with(NATURAL_PREFIX){natural_warmup(ai).await?;}
 Ok(json!({"ready":true,"voice":voice,"warm":true}))
}
async fn natural_request(ai:&LocalAi,voice:&str,speech:&str)->Result<Value,String>{
 natural_warmup(ai).await?;
 let mut slot=ai.natural_worker.lock().await;
 let id=Uuid::new_v4().to_string();
 let request=json!({"id":id,"voice":voice,"text":speech}).to_string()+"\n";
 let result=async{
  let worker=slot.as_mut().ok_or("Không khởi động được VieNeu")?;
  worker.input.write_all(request.as_bytes()).await.map_err(error)?;
  worker.input.flush().await.map_err(error)?;
  natural_read(worker,Some(&id),180).await
 }.await;
 if result.is_err(){
  if let Some(mut worker)=slot.take(){let _=worker.child.start_kill();}
 }
 result
}
pub async fn tts_voice_install(app:AppHandle,ai:Arc<LocalAi>,voice:&str)->Result<Value,String>{
 if !voice_supported(voice){return Err("Giọng Việt không nằm trong danh sách hỗ trợ".into());}
 if tts_voice_status(&ai,voice)["ready"]==true{return Ok(json!({"ready":true,"voice":voice}));}
 // Ensure the existing English->Vietnamese translation chain and app-private uv first.
 if tts_status(&ai,"vi")["ready"]!=true{tts_install(app.clone(),ai.clone(),"vi").await?;}
 if ai.installing_tts.compare_exchange(false,true,Ordering::SeqCst,Ordering::SeqCst).is_err(){
  return Err("Đang cài đặt giọng đọc khác".into());
 }
 let result=async{
  let root=ai.tts_root();let python=tts_python(&ai);
  if let Some(model)=vietnamese_piper_model(voice){
   let wav_model=piper_voice_file(&ai,model);
   if !exists(&wav_model,1_000_000)||!exists(&wav_model.with_extension("onnx.json"),20){
    tts_progress(&app,"vi",&format!("Đang tải giọng Piper {model}…"));
    let data=root.join("voices").to_string_lossy().into_owned();
    run_install(&app,&python,&["-m","piper.download_voices","--data-dir",&data,model],"vi",&root,900).await?;
   }
  }else{
   let uv=root.join("uv").join(exec_name("uv"));
   let pack=python.to_string_lossy().into_owned();
   tts_progress(&app,"vi","Cài VieNeu v3 Turbo ONNX trong thư mục riêng…");
   run_install(&app,&uv,&["pip","install","--python",&pack,"vieneu==3.8.3"],"vi",&root,1200).await?;
   tokio::fs::write(natural_worker_script(&ai),include_str!("../resources/vieneu_worker.py")).await.map_err(error)?;
   tts_progress(&app,"vi","Tải mô hình VieNeu và khởi tạo 25 giọng tự nhiên (lần đầu có thể khá lớn)…");
   let mut cmd=crate::hidden_process::tokio(&python);
   cmd.arg(natural_worker_script(&ai)).arg("--prepare");
   natural_env(&mut cmd,&ai,false);
   let output=output_timeout(&mut cmd,2400).await?;
   let msg=String::from_utf8_lossy(&output.stdout);
   let mut found=false;
   for line in msg.lines(){
    if let Some(payload)=line.strip_prefix("OIPTV_RESULT:"){
     let report:Value=serde_json::from_str(payload).map_err(error)?;
     if report["ready"]==true&&report["voices"].as_array().is_some_and(|a|a.len()>=20){found=true;}
    }
   }
   if !found{return Err("Mô hình VieNeu chưa nạp đủ 25 giọng".into());}
   tokio::fs::write(natural_ready_file(&ai),serde_json::to_vec(&json!({"ready":true,"engine":"v3turbo"})).map_err(error)?).await.map_err(error)?;
  }
  let status=tts_voice_status(&ai,voice);
  if status["ready"]!=true{return Err("Giọng đọc chưa cài đầy đủ".into());}
  Ok(status)
 }.await;
 if let Err(ref e)=result{let _=app.emit("tts:event",json!({"type":"install-error","phase":"failed","target":"vi","voice":voice,"message":e,"details":e}));}
 else{let _=app.emit("tts:event",json!({"type":"progress","phase":"complete","target":"vi","percent":100,"message":"Giọng tiếng Việt đã sẵn sàng"}));}
 ai.installing_tts.store(false,Ordering::SeqCst);
 result
}
pub async fn tts_stop(ai:&LocalAi)->Value{
 if let Some(task)=ai.tts.lock().await.take(){task.abort();}
 json!({"canceled":true})
}
async fn synthesize_internal(app:AppHandle,ai:Arc<LocalAi>,lang:String,phrase:String,voice:String,source_language:String,english_fallback:String)->Result<Value,String>{
 let root=ai.tts_root();
 if tts_status(&ai,&lang)["ready"]!=true{return Err("Chưa cài đủ Piper, Argos hoặc giọng đọc".into());}
 let speech=if source_language==lang{phrase.clone()}else{
  let _=app.emit("tts:event",json!({"type":"status","message":format!("Dịch {source_language} → {lang} nếu cần…")}));
  speech_translate(&ai,&source_language,&lang,&phrase,&english_fallback).await?
 };
 let dir=root.join("temp").join(Uuid::new_v4().to_string());tokio::fs::create_dir_all(&dir).await.map_err(error)?;
 let _cleanup=ScopedFolder(dir.clone());
 let result=async{
  let wav=dir.join("speech.wav");
  let _=app.emit("tts:event",json!({"type":"status","message":"Đang tạo WAV bằng Piper offline…"}));
  let mut cmd=crate::hidden_process::tokio(tts_exe(&ai,"piper"));
  let model=if lang=="vi"{vietnamese_piper_model(&voice).ok_or("Giọng Piper Việt không hợp lệ").map(|m|piper_voice_file(&ai,m))?}else{tts_voice(&ai,&lang)?};
  cmd.arg("--model").arg(model).arg("--output_file").arg(&wav)
   .stdin(Stdio::piped()).stderr(Stdio::piped()).kill_on_drop(true);
  let mut child=cmd.spawn().map_err(error)?;
  if let Some(mut input)=child.stdin.take(){input.write_all(speech.as_bytes()).await.map_err(error)?;input.write_all(b"\n").await.map_err(error)?;}
  let result=tokio::time::timeout(Duration::from_secs(90),child.wait_with_output()).await
    .map_err(|_|"Piper hết thời gian tạo giọng đọc")?.map_err(error)?;
  if !result.status.success(){return Err(format!("Piper: {}",String::from_utf8_lossy(&result.stderr).chars().take(200).collect::<String>()));}
  let bytes=tokio::fs::read(&wav).await.map_err(error)?;
  if bytes.len()<44||bytes.len()>7*1024*1024||!bytes.starts_with(b"RIFF")||&bytes[8..12]!=b"WAVE"{return Err("Piper không tạo WAV hợp lệ".into());}
  Ok(json!({"target":lang,"sourceText":phrase,"translatedText":speech,"mime":"audio/wav",
    "audioBase64":base64::engine::general_purpose::STANDARD.encode(bytes)}))
 }.await;
 let _=tokio::fs::remove_dir_all(dir).await;
 result
}
async fn synthesize_natural_internal(app:AppHandle,ai:Arc<LocalAi>,voice:String,phrase:String,source_language:String,english_fallback:String)->Result<Value,String>{
 if tts_voice_status(&ai,&format!("vieneu:{voice}"))["ready"]!=true{
  return Err("Chưa cài mô hình VieNeu. Nhấn Cài mô hình tự động trước.".into());
 }
 let root=ai.tts_root();
 let speech=if source_language=="vi"{phrase.clone()}else{
  speech_translate(&ai,&source_language,"vi",&phrase,&english_fallback).await?
 };
 let _=app.emit("tts:event",json!({"type":"status","message":format!("VieNeu đang đọc giọng {voice} offline…")}));
 let data=natural_request(&ai,&voice,&speech).await?;
 if data["mime"]!="audio/wav"||data["audioBase64"].as_str().is_none(){return Err("VieNeu không tạo được WAV".into());}
 Ok(json!({"target":"vi","voice":format!("vieneu:{voice}"),"sourceText":phrase,
  "translatedText":speech,"mime":"audio/wav","audioBase64":data["audioBase64"]}))
}
pub async fn tts_synthesize(app:AppHandle,ai:Arc<LocalAi>,value:&Value)->Result<Value,String>{
 let lang=value["target"].as_str().unwrap_or("vi");lang_voice(lang).ok_or("Ngôn ngữ không được hỗ trợ")?;
 let phrase=value["text"].as_str().ok_or("Thiếu đoạn văn cần đọc")?.chars().filter(|c|!c.is_control()).take(361).collect::<String>();
 if phrase.is_empty()||phrase.chars().count()>360{return Err("Văn bản phải dài 1–360 ký tự".into());}
 let voice=if lang=="vi"{value["voice"].as_str().unwrap_or("piper:25hours")}else{"piper:default"};
 if lang=="vi"&&!voice_supported(voice){return Err("Không nhận dạng được giọng Việt".into());}
 if lang=="vi" && tts_voice_status(&ai,voice)["ready"]!=true{
  return Err("Giọng Việt chưa được cài. Nhấn Cài mô hình tự động.".into());
 }
 let source_language=value["sourceLanguage"].as_str().unwrap_or("en");
 if !translation_supported(source_language){return Err("Ngôn ngữ bản gốc không hợp lệ".into());}
 let english_fallback=value["englishFallbackText"].as_str().unwrap_or("").chars().take(1000).collect::<String>();
 tts_stop(&ai).await;
 let task=if let Some(name)=voice.strip_prefix(NATURAL_PREFIX){
  tokio::spawn(synthesize_natural_internal(app,ai.clone(),name.to_owned(),phrase,source_language.to_owned(),english_fallback))
 }else{
  tokio::spawn(synthesize_internal(app,ai.clone(),lang.to_owned(),phrase,voice.to_owned(),source_language.to_owned(),english_fallback))
 };
 *ai.tts.lock().await=Some(task.abort_handle());
 let result=task.await.map_err(|e|format!("TTS bị hủy: {e}"))?;
 *ai.tts.lock().await=None;
 result
}