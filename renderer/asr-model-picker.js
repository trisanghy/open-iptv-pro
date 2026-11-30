'use strict';
(()=>{
 const api=window.streamleaf;
 function mount(){
  const card=document.getElementById('captionChooseModel')?.closest('.ai-recognition,.rust-ai-recognition');
  if(!card||card.querySelector('.asr-model-picker')||!api?.captionModelCatalog)return;
  const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
  const root=el('div');root.className='asr-model-picker';
  const current=el('p'),list=el('div'),progress=el('p');list.className='asr-model-list';progress.setAttribute('role','status');
  root.append(el('h4','Mô hình nhận diện giọng nói offline · Whisper / PhoWhisper / ONNX'),el('p','Dung lượng tải xấp xỉ. RAM/luồng CPU là cấu hình tối thiểu đề xuất cho cả ứng dụng; không bảo đảm thời gian thực. GPU tương thích giúp tăng tốc.'),current,list,progress);card.append(root);
  let busy=false,revision=0;
  async function refresh(){
   const token=++revision;
   try{
    const data=await api.captionModelCatalog();if(token!==revision)return;
    current.textContent='Đã chọn: '+(data.active||'Chưa có mô hình')+(data.installing?' · Đang tải…':'');
    list.replaceChildren();
    for(const m of data.models){
     const row=el('div');row.className='asr-model-row';const info=el('div');
     info.append(el('strong',m.name),el('small',m.description+' · '+m.mb.toLocaleString('vi-VN')+' MB · RAM '+m.ram+' GB · CPU '+m.cores+' luồng'));
     const chosen=data.active===m.file,button=el('button',chosen?'Đang chọn':m.installed?'Sử dụng':'Tải & sử dụng');
     button.type='button';button.disabled=busy||data.installing||chosen;
     button.addEventListener('click',async()=>{
      if(busy)return;
      if(!m.installed&&!window.confirm('Tải '+m.name+' (~'+m.mb+' MB)? Model ONNX có thể cần thêm bộ chạy Python/ONNX và Whisper Base dự phòng.'))return;
      busy=true;list.querySelectorAll('button').forEach(b=>b.disabled=true);progress.textContent='Đang chuẩn bị '+m.name+'…';
      try{await api.captionInstallModel(m.id);progress.textContent='Đã chọn '+m.name+'. Tắt rồi bật lại phụ đề / dịch / giọng đọc đang dùng để áp dụng cho phiên mới.';}
      catch(e){progress.textContent='Lỗi: '+String(e.message||e);}
      finally{busy=false;await refresh();}
     });
     row.append(info,button);list.append(row);
    }
   }catch(e){progress.textContent='Không đọc được danh sách model: '+String(e.message||e);}
  }
  api.captionOnEvent?.(e=>{if(busy&&['setup-progress','setup-error'].includes(e.type))progress.textContent=e.message||'Đang tải…';});
  document.getElementById('liveCaptionSetup')?.addEventListener('click',()=>void refresh());void refresh();
 }
 document.addEventListener('openiptv:renderer-ready',mount,{once:true});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
