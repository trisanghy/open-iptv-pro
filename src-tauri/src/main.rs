#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
fn main() {
    let args:Vec<_>=std::env::args_os().collect();
    if args.get(1).and_then(|v|v.to_str()).is_some_and(|a|a=="--native-asr-worker"||a=="--native-asr-probe") {
        if args.len()!=4 {std::process::exit(2);}
        let probe=args[1]=="--native-asr-probe";
        let result=open_iptv_pro_tauri_lib::native_asr_entry(probe,&args[2].to_string_lossy(),std::path::Path::new(&args[3]));
        if let Err(e)=result {eprintln!("Native ASR: {e}");std::process::exit(1);}
        return;
    }
    open_iptv_pro_tauri_lib::run();
}
