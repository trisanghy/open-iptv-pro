//! Native ASR subprocess: isolate native inference and cancel with process lifetime.
use base64::Engine as _;
use serde_json::{json,Value};
use sherpa_onnx::{OfflineQwen3ASRModelConfig,OfflineRecognizer,OfflineRecognizerConfig,OfflineTransducerModelConfig};
use std::{fs,io::{self,BufRead,Read,Write},path::{Component,Path}};
const MAX_PCM:usize=20*16_000*2;
const MAX_LINE:u64=(MAX_PCM*4/3+8192) as u64;
const MAX_EXTRACT:u64=2_500_000_000;
const QWEN:&str="qwen3-asr-06";
const ZIPFORMER:&str="zipformer-vi";

pub fn model_files_valid(id:&str,root:&Path)->bool{
    let files:&[&str]=match id{
        QWEN=>&["conv_frontend.onnx","encoder.int8.onnx","decoder.int8.onnx"],
        ZIPFORMER=>&["encoder.int8.onnx","decoder.onnx","joiner.int8.onnx","tokens.txt"],
        _=>return false,
    };
    files.iter().all(|name|root.join(name).symlink_metadata().is_ok_and(|m|m.is_file()&&m.len()>0))
        &&(id!=QWEN||root.join("tokenizer").symlink_metadata().is_ok_and(|m|m.is_dir()))
}
pub fn extract_model(archive:&Path,stage:&Path,prefix:&str)->Result<(),String>{
    fs::create_dir(stage).map_err(|e|e.to_string())?;
    let file=fs::File::open(archive).map_err(|e|e.to_string())?;
    let mut tar=tar::Archive::new(bzip2::read::BzDecoder::new(file));
    let mut total=0u64;
    for (idx,entry) in tar.entries().map_err(|e|e.to_string())?.enumerate(){
        if idx>=4096{return Err("Too many model archive entries".into());}
        let mut entry=entry.map_err(|e|e.to_string())?;
        let original=entry.path().map_err(|e|e.to_string())?;
        let mut parts=original.components();
        if !matches!(parts.next(),Some(Component::Normal(s)) if s==prefix){continue;}
        let rest=parts.collect::<Vec<_>>();
        if rest.is_empty()||matches!(rest.first(),Some(Component::Normal(s)) if *s=="test_wavs"){continue;}
        if rest.iter().any(|c|!matches!(c,Component::Normal(s) if !s.to_string_lossy().contains('\\')&&!s.to_string_lossy().contains(':'))){return Err("Unsafe archive entry".into());}
        let mut dest=stage.to_owned();
        for c in rest {if let Component::Normal(s)=c{dest.push(s);}}
        if entry.header().entry_type().is_dir(){fs::create_dir_all(dest).map_err(|e|e.to_string())?;continue;}
        if !entry.header().entry_type().is_file(){return Err("Unsupported archive entry".into());}
        let n=entry.size();
        total=total.checked_add(n).ok_or("Archive size overflow")?;
        if total>MAX_EXTRACT{return Err("Model exceeds extraction limit".into());}
        if let Some(parent)=dest.parent(){fs::create_dir_all(parent).map_err(|e|e.to_string())?;}
        let mut out=fs::OpenOptions::new().create_new(true).write(true).open(dest).map_err(|e|e.to_string())?;
        if io::copy(&mut entry,&mut out).map_err(|e|e.to_string())?!=n{return Err("Truncated model file".into());}
    }
    Ok(())
}
fn recognizer(id:&str,root:&Path)->Result<OfflineRecognizer,String>{
    if !model_files_valid(id,root){return Err("Missing native ASR model files".into());}
    let path=|name:&str|Some(root.join(name).to_string_lossy().into_owned());
    let mut config=OfflineRecognizerConfig::default();
    config.model_config.provider=Some("cpu".into());
    config.model_config.debug=false;
    match id{
        QWEN=>{
            config.model_config.qwen3_asr=OfflineQwen3ASRModelConfig{
                conv_frontend:path("conv_frontend.onnx"),encoder:path("encoder.int8.onnx"),
                decoder:path("decoder.int8.onnx"),tokenizer:path("tokenizer"),
                max_new_tokens:256,..Default::default()
            };
            config.model_config.tokens=Some(String::new());
            config.model_config.num_threads=4;
        },
        ZIPFORMER=>{
            config.model_config.transducer=OfflineTransducerModelConfig{
                encoder:path("encoder.int8.onnx"),decoder:path("decoder.onnx"),joiner:path("joiner.int8.onnx")
            };
            config.model_config.tokens=path("tokens.txt");
            config.model_config.num_threads=2;
        },
        _=>return Err("Unsupported model".into()),
    }
    OfflineRecognizer::create(&config).ok_or("Failed to initialize native recognizer".into())
}
fn language(raw:&str,text:&str)->String{
    let raw=raw.trim().trim_matches(|c|matches!(c,'<'|'>'|'|'|':'|' ')).to_lowercase();
    let map:&[(&str,&str,&str)]=&[
        ("vi","vietnamese","vie"),("en","english","eng"),("zh","chinese","cmn"),("ja","japanese","jpn"),
        ("ko","korean","kor"),("th","thai","tha"),("es","spanish","spa"),("fr","french","fra"),
        ("de","german","deu"),("pt","portuguese","por"),("it","italian","ita"),("ru","russian","rus"),
        ("id","indonesian","ind"),("ar","arabic","ara"),("hi","hindi","hin"),("tr","turkish","tur"),
        ("nl","dutch","nld"),("pl","polish","pol"),("uk","ukrainian","ukr"),("sv","swedish","swe"),("ms","malay","msa")];
    if let Some((code,_,_))=map.iter().find(|(code,name,iso)|raw==*code||raw==*name||raw==*iso){return (*code).into();}
    if raw.is_empty(){if let Some(info)=whatlang::detect(text).filter(|i|i.is_reliable()){
        if let Some((code,_,_))=map.iter().find(|(_,_,iso)|*iso==info.lang().code()){return (*code).into();}
    }}
    String::new()
}
fn pcm_decode(encoded:&str)->Result<Vec<f32>,String>{
    if encoded.len()>MAX_PCM*4/3+4{return Err("PCM request too large".into());}
    let bytes=base64::engine::general_purpose::STANDARD.decode(encoded).map_err(|e|e.to_string())?;
    if bytes.len()<6000||bytes.len()>MAX_PCM||bytes.len()%2!=0{return Err("Invalid PCM16 waveform".into());}
    Ok(bytes.chunks_exact(2).map(|b|i16::from_le_bytes([b[0],b[1]]) as f32/32768.0).collect())
}
fn decode(rec:&OfflineRecognizer,id:&str,req:&Value)->Result<Value,String>{
    if req["op"]!="recognize"{return Err("Invalid worker operation".into());}
    let pcm=pcm_decode(req["pcm"].as_str().ok_or("Missing PCM")?)?;
    let stream=rec.create_stream();
    stream.accept_waveform(16_000,&pcm);
    rec.decode(&stream);
    let result=stream.get_result().ok_or("Empty recognizer result")?;
    let text=result.text.trim().to_owned();
    let lang=if id==ZIPFORMER{"vi".to_owned()}else{language(&result.lang,&text)};
    Ok(json!({"id":req["id"],"result":{"language":lang},"transcription":[{"text":text}]}))
}
fn emit(out:&mut impl Write,value:&Value)->Result<(),String>{
    writeln!(out,"OIPTV_ASR:{value}").and_then(|_|out.flush()).map_err(|e|e.to_string())
}
pub fn run(probe:bool,id:&str,root:&Path)->Result<(),String>{
    let rec=recognizer(id,root)?;
    let mut out=io::stdout().lock();
    emit(&mut out,&json!({"ready":true,"modelId":id,"backend":"sherpa-onnx-rust-2.0.4"}))?;
    if probe{return Ok(());}
    let mut input=io::stdin().lock();
    loop {
        let mut line=String::new();
        let n=input.by_ref().take(MAX_LINE+1).read_line(&mut line).map_err(|e|e.to_string())?;
        if n==0{return Ok(());}
        if n as u64>MAX_LINE||!line.ends_with('\n'){return Err("Worker request exceeds limit".into());}
        let req:Value=serde_json::from_str(&line).map_err(|e|e.to_string())?;
        let result=decode(&rec,id,&req).unwrap_or_else(|error|json!({"id":req["id"],"error":error}));
        emit(&mut out,&result)?;
    }
}
#[cfg(test)]
mod tests{
    use super::*;
    #[test] fn language_codes_and_unsupported(){assert_eq!(language("Vietnamese",""),"vi");assert_eq!(language("<|en|>",""),"en");assert_eq!(language("unsupported","hello"),"");}
    #[test] fn pcm_bounds(){assert!(pcm_decode("").is_err());assert!(pcm_decode(&base64::engine::general_purpose::STANDARD.encode(vec![0;6001])).is_err());assert_eq!(pcm_decode(&base64::engine::general_purpose::STANDARD.encode(vec![0;6000])).unwrap().len(),3000);}
    #[test] fn unknown_model(){assert!(!model_files_valid("unsafe",Path::new(".")));}
}
