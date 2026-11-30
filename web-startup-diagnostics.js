'use strict';
(()=>{
 if(!new URLSearchParams(location.search).has('startupdiag'))return;
 performance.setResourceTimingBufferSize?.(1000);
 const round=n=>Math.round(Number(n)||0);
 const safeName=value=>{try{const u=new URL(value,location.href);if(u.origin===location.origin)return u.pathname.split('/').filter(Boolean).pop()||'index';return u.hostname;}catch{return 'resource';}};
 function report(){
  const nav=performance.getEntriesByType('navigation')[0];
  const v=document.getElementById('video');
  const marks=performance.getEntriesByType('mark').filter(x=>x.name.startsWith('oip:')).map(x=>x.name+' '+round(x.startTime)+' ms');
  const slow=performance.getEntriesByType('resource').filter(x=>x.duration>300).sort((a,b)=>b.duration-a.duration).slice(0,12).map(x=>safeName(x.name)+' '+x.initiatorType+' start '+round(x.startTime)+' ms / '+round(x.duration)+' ms / TTFB '+(x.responseStart>0?round(x.responseStart-x.requestStart):'n/a')+' ms / cache '+(x.transferSize===0&&x.decodedBodySize>0?'yes':'?'));
  const version=[...document.scripts].find(x=>/\/app\.js(?:\?|$)/.test(x.src))?.src.split('?')[1]||'pending';
  const scripts=performance.getEntriesByType('resource').filter(x=>x.initiatorType==='script');
  const ranges=scripts.map(x=>[x.startTime,x.responseEnd]).sort((a,b)=>a[0]-b[0]);
  let busy=0,end=0;for(const [start,finish] of ranges){busy+=Math.max(0,finish-Math.max(start,end));end=Math.max(end,finish);}
  const app=window.IPTVState,store=app?.getStore?.();
  const state=store?'saved '+(store.channels?.length||0)+' / enabled '+(app.getChannels?.()?.length||0)+' / resume '+(store.autoResumeLastChannel!==false?'on':'off'):'not initialized';
  return ['Open IPTV Pro startup diagnostic','Build: '+version,'Elapsed: '+round(performance.now())+' ms','DOM: '+document.readyState,'Channels: '+state,'Script downloads: '+scripts.length+' / first start '+round(ranges[0]?.[0])+' ms / last end '+round(end)+' ms / active network '+round(busy)+' ms','Navigation: '+(nav?['DNS '+round(nav.domainLookupEnd-nav.domainLookupStart),'TCP '+round(nav.connectEnd-nav.connectStart),'TTFB '+round(nav.responseStart-nav.requestStart),'HTML end '+round(nav.responseEnd),'DCL '+round(nav.domContentLoadedEventEnd),'Load '+round(nav.loadEventEnd)].join(' | '):'unavailable'),'Video: '+(v?'readyState '+v.readyState+' / paused '+v.paused+' / '+v.videoWidth+'x'+v.videoHeight:'not created'),...marks,'Slow resources:',...slow].join('\n');
 }

 // Debug-only export: download original bytes, never resize/crop/re-encode.
 function logoExportControls(){
  const known=[
  {
    "name": "VTV1",
    "url": "https://i.postimg.cc/F1FvzstX/V1.png",
    "replacement": "https://upload.wikimedia.org/wikipedia/commons/6/66/VTV1_logo_2013_final.svg"
  },
  {
    "name": "VTV2",
    "url": "https://i.postimg.cc/yDR4tDRm/V2.png",
    "replacement": "https://upload.wikimedia.org/wikipedia/commons/d/d5/VTV2_logo_2013_final.svg"
  },
  {
    "name": "VTV3",
    "url": "https://i.postimg.cc/B8cWZRM0/V3.png",
    "replacement": "https://upload.wikimedia.org/wikipedia/commons/4/48/VTV3_logo_2013_final.svg"
  },
  {
    "name": "VTV5",
    "url": "https://i.postimg.cc/ZC91vWVM/V5.png",
    "replacement": "https://upload.wikimedia.org/wikipedia/commons/9/98/VTV5_logo_2013_final.svg"
  },
  {
    "name": "VTV6",
    "url": "https://i.postimg.cc/t7Jc81QZ/V6.png",
    "replacement": "https://upload.wikimedia.org/wikipedia/commons/b/b0/VTV6_logo_2026_final.svg"
  },
  {
    "name": "VTV7",
    "url": "https://i.postimg.cc/ykSbYwN8/V7.png",
    "replacement": "https://upload.wikimedia.org/wikipedia/commons/c/c4/VTV7_logo_2016_final.svg"
  }
];
  const wrap=document.createElement('div');wrap.style.cssText='margin-top:10px;padding-top:10px;border-top:1px solid #555;display:flex;flex-direction:column;gap:7px';
  const label=document.createElement('label');label.textContent='Logo gốc để kiểm tra (PNG)';label.htmlFor='oipOriginalLogo';
  const select=document.createElement('select');select.id='oipOriginalLogo';select.style.cssText='max-width:100%;width:100%';
  const controls=document.createElement('div');controls.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:center';
  const save=document.createElement('button');save.type='button';save.textContent='Xuất PNG gốc';
  const open=document.createElement('a');open.textContent='Mở ảnh nguồn';open.target='_blank';open.rel='noopener noreferrer';open.style.cssText='color:#b6d7ff;text-decoration:underline';
  const status=document.createElement('small');status.setAttribute('role','status');status.style.cssText='overflow-wrap:anywhere';
  const urlText=document.createElement('small');urlText.style.cssText='overflow-wrap:anywhere;color:#bfc9d8';
  let entries=[];
  function safeURL(raw){
   try{const u=new URL(raw,location.href);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?u.href:'';}catch{return '';}
  }
  function populate(){
   const selected=select.value;
   const app=window.IPTVState;
   const originals=new Map(known.map(x=>[x.replacement,x.url]));
   const seen=new Set();
   entries=[];
   const add=(name,raw)=>{
    const url=safeURL(originals.get(raw)||raw);if(!url||seen.has(url))return;
    seen.add(url);entries.push({name:String(name||'Logo'),url});
   };
   known.forEach(x=>add(x.name+' (PNG trước khi sửa)',x.url));
   const current=app?.getCurrent?.();if(current)add(current.name,current.logo);
   for(const c of app?.getStore?.()?.channels||[])if(c?.logo)add(c.name,c.logo);
   select.replaceChildren(...entries.map(x=>{const option=document.createElement('option');option.value=x.url;option.textContent=x.name;return option;}));
   if(seen.has(selected))select.value=selected;
   sync();
  }
  function sync(){
   const url=safeURL(select.value);
   save.disabled=exporting||!url;
   if(url)open.href=url;else open.removeAttribute('href');
   urlText.textContent=url||'Chưa có ảnh nguồn.';
   status.textContent='';
  }
  select.addEventListener('focus',populate);
  select.addEventListener('change',sync);
  save.addEventListener('click',async()=>{
   const entry=entries.find(x=>x.url===select.value);if(!entry)return;
   save.disabled=true;status.textContent='Đang tải tệp gốc…';
   const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),12000);
   try{
    const response=await fetch(entry.url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
    if(!response.ok)throw Error('HTTP '+response.status);
    const blob=await response.blob();
    const signature=new Uint8Array(await blob.slice(0,8).arrayBuffer());
    const png=signature.length===8&&[137,80,78,71,13,10,26,10].every((n,k)=>signature[k]===n);
    if(!png)throw Error('Nguồn không trả về tệp PNG gốc. Hãy mở ảnh nguồn để kiểm tra định dạng.');
    const filename=(entry.name.replace(/\s*\(PNG trước khi sửa\)$/,'').replace(/[^\p{L}\p{N}._-]+/gu,'-')||'logo')+'-original.png';
    const local=URL.createObjectURL(blob);const link=document.createElement('a');link.href=local;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(local),30000);
    status.textContent='Đã yêu cầu lưu '+filename+' ('+blob.size.toLocaleString('vi-VN')+' byte). Không chỉnh sửa ảnh.';
   }catch(error){
    status.textContent='Không xuất trực tiếp được: '+(error?.message||error)+'. Bấm “Mở ảnh nguồn”, sau đó lưu ảnh gốc từ tab mới (nếu máy chủ cho phép).';
   }finally{clearTimeout(timeout);save.disabled=!select.value;}
  });

  // ZIP STORE: archive exact PNG bytes without compression or image conversion.
  const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=(n&1)?(0xedb88320^(n>>>1)):(n>>>1);return n>>>0;});
  function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
  function makeZip(files){
   const enc=new TextEncoder(),parts=[],central=[];let offset=0,centralSize=0;
   for(const file of files){
    const name=enc.encode(file.name),bytes=file.bytes,crc=crc32(bytes);
    const local=new Uint8Array(30),l=new DataView(local.buffer);
    l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint16(12,33,true);
    l.setUint32(14,crc,true);l.setUint32(18,bytes.length,true);l.setUint32(22,bytes.length,true);l.setUint16(26,name.length,true);
    parts.push(local,name,bytes);
    const header=new Uint8Array(46),h=new DataView(header.buffer);
    h.setUint32(0,0x02014b50,true);h.setUint16(4,20,true);h.setUint16(6,20,true);h.setUint16(8,0x800,true);h.setUint16(14,33,true);
    h.setUint32(16,crc,true);h.setUint32(20,bytes.length,true);h.setUint32(24,bytes.length,true);h.setUint16(28,name.length,true);h.setUint32(42,offset,true);
    central.push(header,name);centralSize+=header.length+name.length;offset+=local.length+name.length+bytes.length;
   }
   const end=new Uint8Array(22),e=new DataView(end.buffer);
   e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
   return new Blob([...parts,...central,end],{type:'application/zip'});
  }
  async function fetchOriginalPNG(url){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
   try{
    const response=await fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
    if(!response.ok)throw Error('HTTP '+response.status);
    const length=Number(response.headers.get('content-length')||0);
    if(length>8*1024*1024)throw Error('Ảnh vượt 8 MB');
    const bytes=new Uint8Array(await response.arrayBuffer());
    if(bytes.length>8*1024*1024)throw Error('Ảnh vượt 8 MB');
    if(bytes.length<24||![137,80,78,71,13,10,26,10].every((n,k)=>bytes[k]===n))throw Error('Không phải PNG gốc');
    return bytes;
   }finally{clearTimeout(timer);}
  }
  function saveZip(blob,filename){
   const local=URL.createObjectURL(blob),link=document.createElement('a');
   link.href=local;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(local),30000);
  }
  const bulk=document.createElement('button');bulk.type='button';bulk.textContent='Xuất tổng PNG (ZIP)';
  const scope=document.createElement('select');scope.setAttribute('aria-label','Phạm vi xuất PNG');
  for(const [value,label] of [['vtv','6 logo VTV cần kiểm tra'],['all','Tất cả logo PNG trong danh sách']]){
   const option=document.createElement('option');option.value=value;option.textContent=label;scope.append(option);
  }
  const failures=document.createElement('div');failures.style.cssText='max-height:150px;overflow:auto;display:flex;flex-direction:column;gap:4px';
  const parallel=document.createElement('select');parallel.setAttribute('aria-label','Số ảnh tải đồng thời');
  for(const n of [16,32,64]){const option=document.createElement('option');option.value=String(n);option.textContent=n+' luồng tải đồng thời';parallel.append(option);}
  parallel.value='32';
  let exporting=false;
  bulk.onclick=async()=>{
   if(exporting)return;
   populate();
   const targets=scope.value==='vtv'?known:entries.filter(x=>{try{return /\.png$/i.test(new URL(x.url).pathname);}catch{return false;}});
   if(!targets.length){status.textContent='Không có URL PNG.';return;}
   if(targets.length>2000){status.textContent='Tối đa 2.000 URL PNG mỗi lần.';return;}
   const concurrency=Math.min(targets.length,Math.max(1,Math.min(64,Number(parallel.value)||32)));
   exporting=true;bulk.disabled=scope.disabled=parallel.disabled=save.disabled=select.disabled=true;failures.replaceChildren();
   status.textContent='Đang tải 0/'+targets.length+' · '+concurrency+' luồng';
   const files=[],results=new Array(targets.length);let next=0,done=0,total=0;
   const limit=96*1024*1024;
   const worker=async()=>{
    for(;;){
     const i=next++;if(i>=targets.length)return;
     const entry=targets[i];let result={name:entry.name,url:entry.url};
     try{
      const bytes=await fetchOriginalPNG(entry.url);
      if(total+bytes.length>limit)throw Error('Đã đạt giới hạn ZIP 96 MB');
      total+=bytes.length;
      const name=(String(i+1).padStart(3,'0')+'-'+(entry.name.replace(/\s*\(PNG trước khi sửa\)$/,'').replace(/[^\p{L}\p{N}._-]+/gu,'-').slice(0,100)||'logo')+'-original.png');
      files.push({name,bytes});result={...result,file:name,bytes:bytes.length,width:new DataView(bytes.buffer).getUint32(16),height:new DataView(bytes.buffer).getUint32(20),status:'ok'};
     }catch(error){result={...result,status:'error',error:String(error?.message||error)};}
     results[i]=result;done++;status.textContent='Đang xuất '+done+'/'+targets.length+' · thành công '+files.length+' · lỗi '+(done-files.length)+' · '+concurrency+' luồng';
    }
   };
   try{
    await Promise.all(Array.from({length:concurrency},worker));
    const good=files.length,bad=targets.length-good;
    files.sort((a,b)=>a.name.localeCompare(b.name));
    files.push({name:'logo-report.json',bytes:new TextEncoder().encode(JSON.stringify({scope:scope.value,concurrency,total:targets.length,success:good,failed:bad,results},null,2))});
    saveZip(makeZip(files),'open-iptv-original-logos-'+scope.value+'.zip');
    status.textContent='Đã yêu cầu lưu ZIP: '+good+'/'+targets.length+' PNG gốc, '+bad+' lỗi. Có báo cáo URL và kích thước ảnh.';
    for(const item of results.filter(x=>x.status==='error')){
     const link=document.createElement('a');link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';link.style.color='#b6d7ff';link.textContent=item.name+' — mở ảnh nguồn ('+item.error+')';failures.append(link);
    }
   }catch(error){status.textContent='Không tạo được ZIP: '+String(error?.message||error);}
   finally{exporting=false;bulk.disabled=scope.disabled=parallel.disabled=select.disabled=false;save.disabled=!select.value;}
  };
  controls.append(save,open);wrap.append(label,select,controls,urlText,scope,parallel,bulk,status,failures);populate();return wrap;
 }
 function show(){
  if(!document.body)return;
  if(document.getElementById('oipStartupDiag'))return;
  const panel=document.createElement('aside');panel.id='oipStartupDiag';panel.style.cssText='position:fixed;bottom:12px;right:12px;max-width:min(520px,94vw);max-height:45vh;overflow:auto;z-index:2147483647;background:#131722;color:#f4f4f4;padding:12px;border:1px solid #666;border-radius:10px;font:12px monospace;box-shadow:0 4px 24px #0008';
  const copy=document.createElement('button');copy.textContent='Copy diagnostic';const close=document.createElement('button');close.textContent='Close';const pre=document.createElement('pre');pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0 0';
  panel.append(copy,close,logoExportControls(),pre);document.body.append(panel);
  const update=()=>{pre.textContent=report();};update();const timer=setInterval(update,1000);
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(report());copy.textContent='Copied';}catch{pre.textContent=report();const range=document.createRange();range.selectNodeContents(pre);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);}};
  close.onclick=()=>{clearInterval(timer);panel.remove();};
 }
 if(document.body)show();else {const t=setInterval(()=>{if(document.body){clearInterval(t);show();}},100);}
})();
