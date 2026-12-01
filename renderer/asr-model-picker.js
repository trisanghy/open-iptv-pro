'use strict';
(()=>{
 const api=window.streamleaf;
 function mount(){
  const card=document.getElementById('captionChooseModel')?.closest('.ai-recognition,.rust-ai-recognition');
  if(!card||card.querySelector('.asr-model-picker')||!api?.captionModelCatalog)return;
  const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
  const root=el('div');root.className='asr-model-picker';
  const current=el('p'),list=el('div'),progress=el('p');list.className='asr-model-list';
  progress.setAttribute('role','status');
  root.append(el('h4','Mô hình nhận diện giọng nói offline · Whisper / PhoWhisper / ONNX'),
   el('p','Dung lượng tải xấp xỉ. RAM/luồng CPU là cấu hình tối thiểu đề xuất cho cả ứng dụng; không bảo đảm thời gian thực. GPU tương thích giúp tăng tốc.'),
   current,list,progress);card.append(root);
  let busy=false,revision=0;
  async function refresh(){
   const token=++revision;
   try{
    const data=await api.captionModelCatalog();if(token!==revision)return;
    current.textContent='Đang sử dụng: '+(data.activeName||data.active||'Chưa có mô hình')+
     (data.installing?' · Đang tải…':'');
    list.replaceChildren();
    for(const m of Array.isArray(data.models)?data.models:[]){
     const row=el('div');row.className='asr-model-row';const info=el('div');
     info.append(el('strong',m.name),el('small',m.description+' · '+Number(m.mb).toLocaleString('vi-VN')+
      ' MB · RAM '+m.ram+' GB · CPU '+m.cores+' luồng'));
     const chosen=data.activeId===m.id;
     const button=el('button',chosen?'Đang sử dụng':m.installed?'Sử dụng ngay':'Tải & sử dụng');
     button.type='button';button.disabled=busy||data.installing||chosen;
     button.addEventListener('click',async()=>{
      if(busy)return;
      const downloaded=!!m.installed;
      if(!downloaded&&!window.confirm('Tải '+m.name+' (~'+m.mb+
       ' MB)? Model ONNX có thể cần thêm bộ chạy Python/ONNX và Whisper Base dự phòng.'))return;
      busy=true;list.querySelectorAll('button').forEach(b=>b.disabled=true);
      progress.textContent=(downloaded?'Đang chuyển sang ':'Đang tải và chuẩn bị ')+m.name+'…';
      try{
       const outcome=await api.captionInstallModel(m.id);
       if(!outcome?.installed)throw Error('Chưa cài xong '+m.name);
       // A running Whisper job snapshots its model. Confirm native selection
       // before asking the recognition session to reload, not the entire app.
       const latest=await api.captionModelCatalog();
       if(latest?.activeId!==m.id)throw Error('Mô hình đã tải nhưng chưa được chọn: '+m.name);
       progress.textContent=(downloaded?'Đã chọn ':'Đã tải và chọn ')+m.name+
        ' · đang cập nhật phiên nhận diện, không cần tắt ứng dụng.';
       window.dispatchEvent(new CustomEvent('rustlab:caption-model-changed',
        {detail:{id:m.id,name:m.name,active:latest.active}}));
      }catch(e){progress.textContent='Lỗi '+m.name+': '+String(e.message||e);}
      finally{busy=false;await refresh();}
     });
     row.append(info,button);list.append(row);
    }
   }catch(e){progress.textContent='Không đọc được danh sách mô hình: '+String(e.message||e);}
  }
  api.captionOnEvent?.(e=>{
   if(!busy||!['setup-progress','setup-error'].includes(e?.type))return;
   const label=e.modelName||'';
   progress.textContent=(e.message||'Đang tải mô hình…')+(label&&!String(e.message||'').includes(label)?' · '+label:'');
  });
  window.addEventListener?.('rustlab:asr-runtime-applied',event=>{
   const id=event?.detail?.id,name=String(event?.detail?.name||id||'');
   if(!id||!name)return;
   progress.textContent='Đang chạy thực tế: '+name+' · '+(event.detail.engine||'offline')+
    ' · đã xác nhận từ bộ nhận diện';
   void refresh();
  });
  document.getElementById('liveCaptionSetup')?.addEventListener('click',()=>void refresh());
  void refresh();
 }
 document.addEventListener('openiptv:renderer-ready',mount,{once:true});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
