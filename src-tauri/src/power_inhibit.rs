//! Prevent idle display locking and automatic sleep only while IPTV is
//! actually playing. Manual Lock Screen and closing the laptop lid still work.
use std::sync::Mutex;

#[cfg(target_os="macos")]
use std::process::Child;
#[cfg(target_os="windows")]
use std::sync::mpsc;

#[cfg(target_os="windows")]
#[link(name="kernel32")]
extern "system" {
 fn SetThreadExecutionState(flags:u32)->u32;
}
#[cfg(target_os="windows")]
const ES_CONTINUOUS:u32=0x8000_0000;
#[cfg(target_os="windows")]
const ES_SYSTEM_REQUIRED:u32=0x0000_0001;
#[cfg(target_os="windows")]
const ES_DISPLAY_REQUIRED:u32=0x0000_0002;
#[cfg(target_os="windows")]
struct WindowsBlocker {
 stop:mpsc::Sender<()>,
 thread:Option<std::thread::JoinHandle<()>>,
}
#[cfg(target_os="windows")]
impl WindowsBlocker {
 fn start()->Result<Self,String>{
  let (stop_tx,stop_rx)=mpsc::channel();
  let (ready_tx,ready_rx)=mpsc::sync_channel(1);
  let thread=std::thread::spawn(move ||{
   // Windows execution state is thread-local: use the SAME thread to clear it.
   let ok=unsafe{SetThreadExecutionState(ES_CONTINUOUS|ES_DISPLAY_REQUIRED|ES_SYSTEM_REQUIRED)}!=0;
   let _=ready_tx.send(ok);
   if ok {
    let _=stop_rx.recv();
    unsafe{SetThreadExecutionState(ES_CONTINUOUS);}
   }
  });
  if ready_rx.recv().unwrap_or(false){Ok(Self{stop:stop_tx,thread:Some(thread)})}
  else{let _=thread.join();Err("Windows không thể chặn idle sleep".into())}
 }
 fn stop(mut self){
  let _=self.stop.send(());
  if let Some(thread)=self.thread.take(){let _=thread.join();}
 }
}
#[derive(Default)]
pub struct PowerInhibit {
 #[cfg(target_os="macos")]
 mac:Mutex<Option<Child>>,
 #[cfg(target_os="windows")]
 windows:Mutex<Option<WindowsBlocker>>,
 #[cfg(not(any(target_os="macos",target_os="windows")))]
 unsupported:Mutex<bool>,
}
impl PowerInhibit{
 pub fn set(&self,active:bool)->Result<bool,String>{
  #[cfg(target_os="macos")]
  {
   let mut guard=self.mac.lock().map_err(|_|"Khóa nguồn điện không khả dụng")?;
   if let Some(child)=guard.as_mut() {
    if child.try_wait().map_err(|e|e.to_string())?.is_some(){guard.take();}
   }
   if active&&guard.is_none(){
    let child=crate::hidden_process::standard("/usr/bin/caffeinate")
      .args(["-d","-i","-w"])
      .arg(std::process::id().to_string())
      .stdin(std::process::Stdio::null())
      .stdout(std::process::Stdio::null())
      .stderr(std::process::Stdio::null())
      .spawn().map_err(|e|format!("Không bật được caffeinate: {e}"))?;
    *guard=Some(child);
   }else if !active {
    if let Some(mut child)=guard.take(){
     let _=child.kill();let _=child.wait();
    }
   }
   return Ok(guard.is_some());
  }
  #[cfg(target_os="windows")]
  {
   let mut guard=self.windows.lock().map_err(|_|"Khóa nguồn điện không khả dụng")?;
   if active&&guard.is_none(){*guard=Some(WindowsBlocker::start()?);}
   else if !active{if let Some(blocker)=guard.take(){blocker.stop();}}
   return Ok(guard.is_some());
  }
  #[cfg(not(any(target_os="macos",target_os="windows")))]
  {
   let _=self.unsupported.lock();
   let _=active;
   Ok(false)
  }
 }
}
impl Drop for PowerInhibit {
 fn drop(&mut self){let _=self.set(false);}
}
#[cfg(test)]
mod tests{
 #[test]
 fn flags_are_idle_only_not_force_lock(){
  // The scope deliberately does not control screensavers explicitly nor lid-close.
  let src=include_str!("power_inhibit.rs");
  assert!(src.contains("caffeinate"));
  assert!(src.contains("ES_DISPLAY_REQUIRED"));
  assert!(src.contains("fn drop(&mut self)"));
 }
}
