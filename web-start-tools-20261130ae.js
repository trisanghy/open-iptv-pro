/* Generated startup bundle; original source files remain authoritative. */
/* collector.js 02546aa0a2e1e79575df2c7f5714e62a2b4a8efe */
try { (function(){
'use strict';
// Explicit, local collection workflow. No GitHub writes, no invented stream URLs.
(()=>{
 const ctx=window.IPTVState,lib=window.OpenIPTVCollector,core=window.StreamLeafCore;
 const $=id=>document.getElementById(id);
 const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
 const SOURCE='collector_merged';let busy=false,cancel=false,repoFiles=[],lastRun=0;
 const store=ctx.getStore();
 if(!store.collectorConfig||typeof store.collectorConfig!=='object')store.collectorConfig={enabled:false,periodMinutes:60};
 function rawSources(){return store.sources.filter(s=>s.id!==SOURCE);}
 function enabledInputs(){return rawSources().filter(s=>s.collectEnabled!==false);}
 function msg(message){$('collectorStatus').textContent=message;ctx.textStatus(message);}
 function log(line,cls=''){const e=document.createElement('div');e.className='collector-log '+cls;e.textContent=`${new Date().toLocaleTimeString('vi-VN')}  ${line}`;$('collectorResults').prepend(e);while($('collectorResults').childElementCount>160)$('collectorResults').lastChild.remove();}
 function progress(done,total){$('collectorProgress').style.width=(total?Math.min(100,Math.round(100*done/total)):0)+'%';}
 function setBusy(flag){busy=flag;for(const k of ['collectorRepair','collectorBrowse','collectorRestore','sourceMergeAnalyze','sourceMergeExecute'])$(k).disabled=flag;$('sourceMergeUndo').disabled=flag||!store.collectorBackup;$('collectorCancel').disabled=!flag;for(const cb of $('sourceMergeChoices').querySelectorAll('input'))cb.disabled=flag;}
 function renderInputs(){const root=$('collectorSources');root.replaceChildren();const sources=rawSources();if(!sources.length){root.textContent='Chưa có nguồn. Hãy mở file M3U, thêm URL hoặc nhập repo công khai.';return;}
  for(const s of sources){const line=document.createElement('label');line.className='collector-source';const input=document.createElement('input');input.type='checkbox';input.checked=s.collectEnabled!==false;input.onchange=()=>{s.collectEnabled=input.checked;ctx.save();};const title=document.createElement('span');title.textContent=s.name+' · '+(s.type==='url'?'URL':'File');line.append(input,title);root.append(line);}}
 function confirmInApp(title,message){
  return new Promise(resolve=>{
   const overlay=document.createElement('div');overlay.className='modal-backdrop iptv-confirm-overlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
   overlay.style.zIndex='11000';
   const panel=document.createElement('div');panel.className='modal-box';panel.style.maxWidth='460px';
   const h=document.createElement('h2');h.textContent=title;h.style.margin='0 0 12px';
   const p=document.createElement('p');p.textContent=message;p.style.whiteSpace='pre-line';p.style.marginBottom='20px';
   const buttons=document.createElement('div');buttons.className='modal-footer';
   const no=document.createElement('button');no.className='btn btn-subtle';no.textContent='Hủy';
   const yes=document.createElement('button');yes.className='btn btn-primary';yes.textContent='Gộp và lưu';
   let settled=false;const cleanup=value=>{if(settled)return;settled=true;document.removeEventListener('keydown',onKey,true);overlay.remove();resolve(value);};
   function onKey(e){if(e.key==='Escape'){e.preventDefault();cleanup(false);}}
   no.addEventListener('click',()=>cleanup(false));yes.addEventListener('click',()=>cleanup(true));
   overlay.addEventListener('click',e=>{if(e.target===overlay)cleanup(false);});
   document.addEventListener('keydown',onKey,true);buttons.append(no,yes);panel.append(h,p,buttons);overlay.append(panel);document.body.append(overlay);no.focus();
  });
 }
 function stats(r){$('collectorMetrics').innerHTML=`<span>Tổng nguồn: <b>${rawSources().length}</b></span><span>Kênh gộp: <b>${r?.unique??store.channels.filter(c=>c.sourceId===SOURCE).length}</b></span><span>Trùng: <b>${r?.duplicates??'—'}</b></span><span>Link dự phòng: <b>${r?.alternates??'—'}</b></span>`;}
 // Merge controls live in Quản lý nguồn, using the same collector pipeline & rollback.
 function renderSourceMergeControls(){
  const root=$('sourceMergeChoices');root.replaceChildren();const sources=rawSources();
  if(!sources.length){root.textContent='Hãy nhập ít nhất một file M3U hoặc URL nguồn trước.';return;}
  for(const s of sources){
   const label=document.createElement('label');label.className='collector-source';
   const cb=document.createElement('input');cb.type='checkbox';cb.checked=s.collectEnabled!==false;cb.disabled=busy;
   cb.setAttribute('aria-label','Gộp nguồn '+s.name);
   cb.onchange=()=>{s.collectEnabled=cb.checked;ctx.save();renderInputs();$('sourceMergeSummary').textContent='Đã đổi nguồn chọn, bấm Phân tích để xem lại kết quả.';$('sourceMergeDuplicates').replaceChildren();};
   const t=document.createElement('span');const count=store.channels.filter(c=>c.sourceId===s.id).length;const nameNode=document.createElement('span');nameNode.textContent=s.name;nameNode.setAttribute('data-i18n-ignore','true');const countNode=document.createElement('span');countNode.textContent=` · ${count} kênh · ${s.type==='url'?'URL':'File M3U'}`;t.append(nameNode,countNode);
   label.append(cb,t);root.append(label);
  }
  $('sourceMergeUndo').disabled=busy||!store.collectorBackup;
 }
 function analyzeSourceDuplicates(){
  const sources=enabledInputs();const root=$('sourceMergeDuplicates');root.replaceChildren();
  if(!sources.length){$('sourceMergeSummary').textContent='Chọn ít nhất một nguồn để gộp.';return;}
  const ids=new Set(sources.map(s=>s.id));const cached=store.channels.filter(c=>ids.has(c.sourceId));
  if(!cached.length){$('sourceMergeSummary').textContent='Các nguồn đã chọn chưa có kênh đã tải; hãy tải nguồn trước.';return;}
  const result=lib.merge(cached),counts=new Map();
  for(const c of cached){const key=lib.keyFor(c);if(!counts.has(key))counts.set(key,[]);counts.get(key).push(c);}
  const duplicateGroups=[...counts.values()].filter(group=>group.length>1);
  $('sourceMergeSummary').textContent=`Đã phân tích ${cached.length} kênh của ${sources.length} nguồn: ${result.stats.unique} kênh sau gộp, ${result.stats.duplicates} mục trùng, ${result.stats.alternates} URL dự phòng (chưa kiểm thử luồng).`;
  for(const group of duplicateGroups.slice(0,12)){
   const row=document.createElement('div');row.className='source-duplicate-row';
   const name=document.createElement('b');name.textContent=group[0].name;
   const info=document.createElement('small');info.textContent=`${group.length} mục · ${new Set(group.map(c=>c.url)).size} URL khác nhau`;
   row.append(name,info);root.append(row);
  }
  if(duplicateGroups.length>12){const extra=document.createElement('small');extra.textContent=`…và ${duplicateGroups.length-12} nhóm trùng khác`;root.append(extra);}
 }

 async function discover(){const url=$('collectorRepoURL').value.trim();if(!url)return ctx.toast('Nhập địa chỉ repository GitHub công khai','warn');if(!window.streamleaf?.listRepoPlaylists)return ctx.toast('Tìm playlist trong repo chỉ hoạt động ở bản desktop','warn');
  setBusy(true);msg('Đang đọc danh sách file M3U công khai…');$('collectorRepoFiles').replaceChildren();
  try{const reply=await window.streamleaf.listRepoPlaylists(url);repoFiles=reply.files;const root=$('collectorRepoFiles');const title=document.createElement('p');title.textContent=`${reply.owner}/${reply.repo} · nhánh ${reply.branch}: ${repoFiles.length} file M3U (tối đa 25)`;root.append(title);
   repoFiles.forEach((f,i)=>{const label=document.createElement('label');label.className='collector-source';const cb=document.createElement('input');cb.type='checkbox';cb.value=String(i);cb.checked=i===0;const span=document.createElement('span');span.textContent=f.path;label.append(cb,span);root.append(label);});
   const add=document.createElement('button');add.className='btn btn-primary';add.textContent='＋ Thêm các playlist đã chọn';add.onclick=async()=>{const nums=[...root.querySelectorAll('input:checked')].map(x=>Number(x.value));if(!nums.length)return ctx.toast('Chọn ít nhất một file','warn');if(!(await window.OpenIPTVSourceConsent?.requestImport?.('url')))return;let count=0;for(const i of nums){const f=repoFiles[i];if(store.sources.some(s=>s.origin===f.url))continue;store.sources.push({id:'repo_'+Date.now().toString(36)+'_'+i,name:f.path.split('/').at(-1),origin:f.url,type:'url',enabled:true,collectEnabled:true,addedAt:new Date().toISOString()});count++;}ctx.save();renderInputs();ctx.render();stats();log(`Đã thêm ${count} URL playlist từ repository (chưa thu thập luồng).`);};root.append(add);msg('Đã tìm xong file playlist; chọn file để thêm nguồn.');
  }catch(e){msg('Không đọc được repo: '+e.message);log('Repo: '+e.message,'error');}finally{setBusy(false);}}
 async function loadSource(s){const cached=store.channels.filter(c=>c.sourceId===s.id),origin=s.origin||'';
  if(s.type!=='url')return {channels:cached,stale:false};
  try{const txt=await ctx.readSourceURL(origin);
   const next=core.parseM3U(txt,s.id);if(!next.length)throw Error('M3U không có kênh');if(cached.length>=20&&next.length<cached.length*.5)throw Error('Số kênh giảm hơn 50%, giữ dữ liệu đã có');
   const states=new Map(cached.map(c=>[c.url,{status:c.status,checkedAt:c.checkedAt,reason:c.reason}]));next.forEach(c=>Object.assign(c,states.get(c.url)||{}));return {channels:next,stale:false};
  }catch(e){if(cached.length)return {channels:cached,stale:true,error:e.message};throw e;}
 }
 async function collect(auto=false){if(busy)return;const selected=enabledInputs();if(!selected.length){ctx.toast('Chưa chọn nguồn thu thập','warn');return;}
  setBusy(true);cancel=false;progress(0,selected.length);msg('Đang thu thập các nguồn đã chọn…');const loaded=[],failures=[];
  let committed=false,rollback=null;
  try{for(let i=0;i<selected.length;i++){if(cancel)break;const s=selected[i];try{const got=await loadSource(s);loaded.push(...got.channels);log(`${s.name}: ${got.channels.length} kênh${got.stale?' (bản lưu vì tải lỗi: '+got.error+')':''}`);}catch(e){failures.push(s.name);log(s.name+': '+e.message,'error');}progress(i+1,selected.length);}
   if(cancel){msg('Đã hủy; không thay đổi playlist.');return;}if(!loaded.length){msg('Không có nguồn hợp lệ; playlist cũ được giữ lại.');return;}
   const merged=lib.merge(loaded);if(!merged.channels.length)throw Error('Không có URL phát hợp lệ');
   stats(merged.stats);const bad=failures.length;if(bad&&loaded.length<2){log('Có nguồn tải lỗi; chỉ sử dụng kênh đã tải thành công','warn');}
   const old=store.channels.filter(c=>c.sourceId===SOURCE),oldFav=new Set(store.favorites),sameSource=store.sources.find(s=>s.id===SOURCE);
   // Always require explicit acceptance for a manual destructive view change. Automatic refresh keeps last good list on severe shrinkage.
   if(auto&&old.length&&merged.channels.length<old.length*.7){msg('Nguồn giảm quá 30%; giữ playlist đã xác minh trước đó.');return;}
   if(!auto){const approved=await confirmInApp('Xác nhận áp dụng playlist gộp',`Gộp ${loaded.length} mục thành ${merged.channels.length} kênh, có ${merged.stats.alternates} link dự phòng?\n\nNguồn ban đầu được giữ lại nhưng tạm ẩn khỏi mục Xem TV. Không xóa kênh cũ.`);if(!approved||cancel){stats();$('sourceMergeSummary').textContent='Đã hủy áp dụng; dữ liệu cũ được giữ nguyên.';msg('Đã hủy áp dụng; playlist không đổi.');return;}}
   rollback={channels:store.channels,sources:store.sources.map(s=>({...s})),favorites:[...store.favorites],
    hadBackup:Object.prototype.hasOwnProperty.call(store,'collectorBackup'),collectorBackup:store.collectorBackup};
   // The original playlist rows already remain in store.channels. Copying every
   // selected source into collectorBackup doubled the data stored by Safari and
   // exceeded its localStorage quota during otherwise valid merges.
   // Keep source rows EXACTLY as they were; fresh URL data is used only to build
   // the merged view. Older v1 backups remain readable by restore().
   store.collectorBackup={version:2,channels:old,sourceEnabled:rawSources().map(s=>[s.id,s.enabled]),hadMerged:!!sameSource,mergedWasEnabled:!!sameSource?.enabled};
   const previous=new Map(old.map(c=>[lib.keyFor(c),c]));
   for(const c of merged.channels){const oldC=previous.get(lib.keyFor(c));if(oldC){c.id=oldC.id;c.status=oldC.status;c.checkedAt=oldC.checkedAt;c.reason=oldC.reason;if(oldFav.has(oldC.url)&&oldC.url!==c.url)store.favorites.push(c.url);}}
   store.favorites=[...new Set(store.favorites)];store.channels=store.channels.filter(c=>c.sourceId!==SOURCE).concat(merged.channels);
   if(!sameSource)store.sources.push({id:SOURCE,name:'⧉ Playlist đã hợp nhất',origin:'Các nguồn được chọn trong Thu thập',type:'file',enabled:true,collectEnabled:false});
   else sameSource.enabled=true;
   const mergedIds=new Set(selected.map(s=>s.id));rawSources().forEach(s=>{if(mergedIds.has(s.id))s.enabled=false;});
   if(!ctx.save())throw Error('Không lưu được playlist gộp. Danh sách trước đó được giữ lại.');
   committed=true;
   window.IPTVProAdvanced?.setAlternatesBatch?.(merged.channels.map(c=>[c.id,c.alternates||[]]));
   ctx.refreshManualLinks?.();
   ctx.render();renderInputs();renderSourceMergeControls();stats(merged.stats);lastRun=Date.now();$('sourceMergeSummary').textContent=`Đã gộp ${loaded.length} thành ${merged.channels.length} kênh và ${merged.stats.alternates} link dự phòng. Có thể hoàn tác trong Quản lý nguồn.`;
   msg(`Đã gộp ${merged.channels.length} kênh, ${merged.stats.alternates} dự phòng; link chưa được kiểm tra sẽ ở trạng thái Chưa xác minh.`);log(`Áp dụng danh sách gộp (${merged.channels.length} kênh). Các nguồn cũ vẫn được giữ.`);
  }catch(e){
   if(!committed&&rollback){
    store.channels=rollback.channels;store.sources=rollback.sources;store.favorites=rollback.favorites;
    if(rollback.hadBackup)store.collectorBackup=rollback.collectorBackup;else delete store.collectorBackup;
    try{ctx.render();renderInputs();renderSourceMergeControls();stats();}catch(_){}
   }
   log('Thu thập lỗi: '+e.message,'error');
   msg(committed?'Playlist đã lưu, nhưng giao diện chưa cập nhật. Hãy tải lại trang.':'Thu thập thất bại; dữ liệu cũ được giữ lại.');
  }finally{progress(1,1);setBusy(false);}}
 async function repair(){if(busy)return;const channels=store.channels.filter(c=>c.sourceId===SOURCE);if(!channels.length)return ctx.toast('Hãy bấm Thu thập & gộp kênh trước','warn');
  if(!window.streamleaf?.check)return ctx.toast('Kiểm tra phát thực nhiều vòng yêu cầu bản desktop','warn');setBusy(true);cancel=false;msg('Kiểm tra luồng thực và chọn link dự phòng đã xác minh…');
  const n=Number(store.checkConcurrency);
  const workers=Math.min(Number.isInteger(n)&&n>=1&&n<=32?n:4,channels.length);
  let done=0,live=0,dead=0,uncertain=0,replaced=0;progress(0,channels.length);
  msg(`Đang kiểm tra và sửa ${channels.length} kênh với ${workers} luồng song song…`);
  if(window.streamleaf?.batchStart&&channels.length<=1000){
   let batch,offset=0,lastUI=0,lastSave=Date.now(),cancelSent=false,alternateChanges=[];
   try{
    batch=await window.streamleaf.batchStart('repair',channels.map(ch=>({url:ch.url,label:ch.name,alternates:ch.alternates||[]})),workers);
    while(true){
     if(cancel&&!cancelSent){cancelSent=true;await window.streamleaf.batchCancel(batch.id);}
     const state=await window.streamleaf.batchStatus(batch.id,offset);
     if(state.error)throw Error(state.error);
     for(const item of state.results){
      const ch=channels[item.index],before=ch.url,results=item.ok?item.value:[{url:ch.url,status:'uncertain',reason:item.error||'Lỗi kiểm tra'}];
      if(ch.lastPlayableUrl===ch.url&&ch.lastPlaybackAt&&Date.now()-Date.parse(ch.lastPlaybackAt)<5*60*1000){
       const old=results.find(r=>r.url===ch.url);if(old){old.status='alive';old.reason='Đã phát được gần đây trong trình phát';old.positiveEvidence=true;}
      }
      const fixed=lib.repaired(ch,results);Object.assign(ch,fixed);
      if(ch.status==='alive')live++;else if(ch.status==='dead')dead++;else uncertain++;
      if(ch.url!==before){replaced++;if(store.favorites.includes(before))store.favorites.push(ch.url);if(store.snapshots[before]&&!store.snapshots[ch.url])store.snapshots[ch.url]=store.snapshots[before];}
      alternateChanges.push([ch.id,ch.alternates||[]]);
      window.IPTVProAdvanced?.onCheck?.(ch,results.find(r=>r.url===ch.url)||{status:ch.status});
      done++;
      if(ch.url!==before||ch.status==='dead'||done%20===0)log(`${ch.status==='alive'?'SỐNG':ch.status==='dead'?'DIE':'CHƯA RÕ'} · ${ch.name}${ch.url!==before?' · đã đổi link':''}`);
     }
     offset=state.nextOffset;
     const now=Date.now();
     if(now-lastUI>250||state.finished){progress(done,channels.length);$('collectorStatus').textContent=`${done}/${channels.length} · Sống ${live} · Die ${dead} · Chưa rõ ${uncertain} · Đổi link ${replaced}`;lastUI=now;}
     if(now-lastSave>4500){window.IPTVProAdvanced?.setAlternatesBatch?.(alternateChanges.splice(0));ctx.save();ctx.renderList(true);lastSave=now;}
     if(offset<state.done)continue;
     if(state.finished)break;
     await new Promise(resolve=>setTimeout(resolve,220));
    }
    window.IPTVProAdvanced?.setAlternatesBatch?.(alternateChanges.splice(0));ctx.save();ctx.render();msg(`${cancel?'Đã dừng':'Đã kiểm tra'} ${done} kênh: ${live} sống, ${dead} lỗi, ${uncertain} chưa rõ; đổi ${replaced} link đã xác minh.`);
   }catch(e){log('Kiểm tra lỗi: '+e.message,'error');msg('Lỗi kiểm tra. Kết quả đã chạy được giữ lại.');}
   finally{window.IPTVProAdvanced?.setAlternatesBatch?.(alternateChanges.splice(0));ctx.save();setBusy(false);}
   return;
  }
  try{const jobs=channels.slice();async function worker(){while(jobs.length&&!cancel){const ch=jobs.shift(),before=ch.url,candidates=[...new Set([ch.url,...(ch.alternates||[])])].slice(0,6),results=[];
    for(const url of candidates){if(cancel)break;try{const res=await window.streamleaf.check(url);results.push({url,...res});if(res.status==='alive')break;}catch(e){results.push({url,status:'uncertain',reason:e.message});}}
    if(cancel)break;
    // Proof from a real playback session is stronger than a failed HTTP probe.
    if(ch.lastPlayableUrl===ch.url&&ch.lastPlaybackAt&&Date.now()-Date.parse(ch.lastPlaybackAt)<5*60*1000){
     const old=results.find(r=>r.url===ch.url);if(old){old.status='alive';old.reason='Đã phát được gần đây trong trình phát';old.positiveEvidence=true;}
    }
    const fixed=lib.repaired(ch,results);Object.assign(ch,fixed);if(ch.status==='alive')live++;else if(ch.status==='dead')dead++;else uncertain++;
    if(ch.url!==before){replaced++;if(store.favorites.includes(before))store.favorites.push(ch.url);if(store.snapshots[before]&&!store.snapshots[ch.url])store.snapshots[ch.url]=store.snapshots[before];}
    window.IPTVProAdvanced?.setAlternates?.(ch.id,ch.alternates);window.IPTVProAdvanced?.onCheck?.(ch,results.find(r=>r.url===ch.url)||{status:ch.status});
    done++;progress(done,channels.length);$('collectorStatus').textContent=`${done}/${channels.length} · Sống ${live} · Die ${dead} · Chưa rõ ${uncertain} · Đổi link ${replaced}`;log(`${ch.status==='alive'?'SỐNG':ch.status==='dead'?'DIE':'CHƯA RÕ'} · ${ch.name}${ch.url!==before?' · đã chọn link dự phòng':''}`);if(done%4===0){ctx.save();ctx.renderList(true);}
   }}
   await Promise.all(Array.from({length:workers},worker));ctx.save();ctx.render();msg(`Đã kiểm tra ${done} kênh: ${live} sống, ${dead} lỗi, ${uncertain} chưa rõ; đổi ${replaced} link đã xác minh.`);
  }catch(e){log('Kiểm tra lỗi: '+e.message,'error');msg('Lỗi kiểm tra. Kết quả đã chạy được giữ lại.');}finally{setBusy(false);}}
 async function restore(){
  if(busy)return;
  const backup=store.collectorBackup;
  if(!backup)return ctx.toast('Chưa có phiên gộp trước để hoàn tác','warn');
  if(!await confirmInApp('Xác nhận hoàn tác','Khôi phục nguồn đang hiển thị và playlist gộp trước lần áp dụng gần nhất?'))return;
  const previous={channels:store.channels,sources:store.sources.map(s=>({...s})),backup};
  try{
   store.channels=store.channels.filter(c=>c.sourceId!==SOURCE).concat(backup.channels||[]);
   // Compatibility for saved backups made before compact collectorBackup v2.
   for(const original of backup.originalSources||[]){
    store.channels=store.channels.filter(c=>c.sourceId!==original.id).concat(original.channels||[]);
   }
   for(const [id,enabled] of backup.sourceEnabled||[]){
    const src=store.sources.find(s=>s.id===id);
    if(src)src.enabled=enabled;
   }
   const mergedSource=store.sources.find(s=>s.id===SOURCE);
   if(!backup.hadMerged){
    // This merge created a new source; remove only that synthetic entry.
    store.sources=store.sources.filter(s=>s.id!==SOURCE);
   }else if(mergedSource){
    mergedSource.enabled=backup.version===2?!!backup.mergedWasEnabled:true;
   }
   delete store.collectorBackup;
   if(!ctx.save())throw Error('Không đủ bộ nhớ lưu thao tác hoàn tác.');
  }catch(e){
   store.channels=previous.channels;
   store.sources=previous.sources;
   store.collectorBackup=previous.backup;
   log('Hoàn tác lỗi: '+e.message,'error');
   msg('Không thể hoàn tác vì chưa lưu được. Danh sách trước đó được giữ nguyên.');
   try{ctx.render();renderInputs();renderSourceMergeControls();stats();}catch(_){}
   return;
  }
  ctx.stopPlayer();
  ctx.render();renderInputs();stats();renderSourceMergeControls();
  $('sourceMergeSummary').textContent='Đã hoàn tác; các nguồn và kênh cũ được khôi phục.';
  msg('Đã hoàn tác lần gộp; nguồn cũ hiển thị trở lại.');
 }
 function exportClean(){const channels=store.channels.filter(c=>c.sourceId===SOURCE&&c.status==='alive');if(!channels.length)return ctx.toast('Chưa có kênh nào đã được xác minh sống','warn');const text=core.exportM3U(channels);const name='iptv_verified.m3u';
  if(window.streamleaf?.export){window.streamleaf.export(name,text).then(dest=>{if(dest)ctx.toast('Đã xuất '+dest);}).catch(e=>ctx.toast(e.message,'warn'));return;}
  const a=document.createElement('a');const url=URL.createObjectURL(new Blob([text],{type:'audio/x-mpegurl'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);
 }
 $('collectorBrowse').onclick=discover;$('sourceMergeAnalyze').onclick=analyzeSourceDuplicates;$('sourceMergeExecute').onclick=()=>collect(false);$('sourceMergeUndo').onclick=restore;$('collectorRepair').onclick=repair;$('collectorRestore').onclick=restore;$('collectorExport').onclick=exportClean;$('collectorCancel').onclick=()=>{cancel=true;msg('Đã yêu cầu hủy sau lượt đang kiểm tra.');};
 $('collectorAuto').checked=!!store.collectorConfig.enabled;$('collectorAuto').onchange=e=>{store.collectorConfig.enabled=e.target.checked;ctx.save();ctx.toast(e.target.checked?'Tự thu thập mỗi 60 phút khi app đang mở':'Đã tắt tự thu thập');};
 setInterval(()=>{if(!document.hidden&&store.collectorConfig.enabled&&!busy&&Date.now()-lastRun>=60*60000){lastRun=Date.now();collect(true);}},60000);
 setInterval(()=>{if(!busy&&$('page-sources').classList.contains('active-page'))renderInputs();},25000);renderInputs();renderSourceMergeControls();stats();
 window.IPTVCollectorUI={refresh:()=>{renderInputs();renderSourceMergeControls();stats();},collect,repair,analyze:analyzeSourceDuplicates,restore};
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* doctor-v2.js b3bb7890989741903c99358a7069c8936d2456f0 */
try { (function(){
'use strict';
/* Opt-in local visual analysis: compares stored snapshots. Does not upload or
 * automatically merge channels based on one frame. */
(()=>{
 const ctx=window.IPTVState,core=window.OpenIPTVDoctorV2;
 const $=id=>document.getElementById(id);
 const channels=()=>ctx.getChannels();
 const settingsKey='open-iptv-doctor-v2-settings';
 const undoKey='open-iptv-doctor-v2-undo';
 let config={freezeMonitor:true,autoFailoverOnFreeze:false,maxSnapshots:400};
 try{config={...config,...JSON.parse(localStorage.getItem(settingsKey)||'{}')}}catch{}
 const saveSettings=()=>localStorage.setItem(settingsKey,JSON.stringify(config));
 const btn=$('doctorVisualScan'),info=$('doctorVisualStatus'),root=$('doctorVisualMatches');
 let matches=[],report=null,running=false;
 const safe=val=>String(val??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 async function imageFeature(s){
  const src=s?.data||((s?.file&&window.__snapshotBase)?window.__snapshotBase+encodeURIComponent(s.file):'');
  if(!src)return null;
  const img=new Image();img.crossOrigin='anonymous';img.decoding='async';img.src=src;
  await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Hết thời gian đọc ảnh')),6000))]);
  const canvas=document.createElement('canvas');canvas.width=90;canvas.height=80;
  const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(img,0,0,90,80);
  const d=context.getImageData(0,0,90,80);return core.features(d.data,90,80);
 }
 function hasOwnProperty(obj,key){return Object.prototype.hasOwnProperty.call(obj,key);}
 function renderMatches(){
  root.replaceChildren();if(!matches.length){root.textContent='Chưa tìm thấy cặp Snapshot giống nhau đủ rõ. Có thể chụp thêm ảnh rồi thử lại.';return;}
  for(const m of matches.slice(0,75)){
   const row=document.createElement('article');row.className='doctor-v2-match';
   row.innerHTML=`<div><strong>${safe(m.aName)} ↔ ${safe(m.bName)}</strong><small>${safe(m.reason)}</small><small>Khoảng cách hình ${m.visualDistance}/64 · Sai khác màu ${m.colorDistance}</small></div><span class="doctor-v2-score">${m.score}/100</span>`;
   const a=channels().find(c=>c.id===m.a),b=channels().find(c=>c.id===m.b);
   if(m.metadataMatch && a&&b&&b.status==='alive'&&b.checkedAt&&Date.now()-Date.parse(b.checkedAt)<86400000&&a.url!==b.url){
    const add=document.createElement('button');add.type='button';add.className='btn btn-subtle';add.textContent='Đề xuất URL dự phòng';
    add.onclick=()=>offerBackup(a,b);row.append(add);
   }
   root.append(row);
  }
  if(matches.length>75){const p=document.createElement('p');p.className='hint';p.textContent=`Đang hiển thị 75/${matches.length} gợi ý có điểm cao nhất.`;root.append(p);}
 }
 function saveUndo(data){localStorage.setItem(undoKey,JSON.stringify(data));}
 function offerBackup(a,b){
  if(!confirm(`Đề xuất thêm link của “${b.name}” làm dự phòng cho “${a.name}”?\n\nHai ảnh có thể giống nhau vì đang phát cùng nội dung. Link sẽ CHỈ được thêm nếu kênh nguồn đã được xác minh Sống; không xóa/gộp kênh và không thay link chính.`))return;
  const alts=ctx.getStore().alternates||{};
  const old=Array.isArray(alts[a.id])?[...alts[a.id]]:[];
  saveUndo({kind:'backup',id:a.id,previous:old,createdAt:new Date().toISOString()});
  const next=[...new Set([...old,b.url])].filter(x=>x!==a.url).slice(0,15);
  window.IPTVProAdvanced?.setAlternates?.(a.id,next);ctx.toast('Đã thêm dự phòng; có thể Hoàn tác trong Doctor 2.0');
 }
 function restore(){let data;try{data=JSON.parse(localStorage.getItem(undoKey)||'null')}catch{}
  if(!data)return ctx.toast('Chưa có thao tác để hoàn tác','warn');
  if(!confirm('Khôi phục thay đổi gần nhất của Doctor 2.0?'))return;
  if(data.kind==='backup')window.IPTVProAdvanced?.setAlternates?.(data.id,data.previous||[]);
  else if(data.kind==='review-status'){const c=ctx.getStore().channels.find(c=>c.id===data.id);if(c){c.status=data.previous;ctx.save();ctx.renderList(true);}}
  localStorage.removeItem(undoKey);ctx.toast('Đã hoàn tác thay đổi của Doctor 2.0');
 }
 async function scan(){if(running)return;running=true;btn.disabled=true;root.textContent='Đang tính dấu vân tay hình ảnh…';
  try{
   const existing=channels().filter(c=>ctx.getStore().snapshots[c.url]);
   const max=Math.min(600,Math.max(25,Number(config.maxSnapshots)||400));const selected=existing.slice(0,max);
   if(!selected.length){info.textContent='Không có Snapshot. Hãy vào Ảnh chụp kênh để chụp trước.';root.replaceChildren();return;}
   let index=0,ok=0,skipped=0;const images=[];
   async function worker(){while(index<selected.length){const c=selected[index++];try{
    const feature=await imageFeature(ctx.getStore().snapshots[c.url]);if(feature?.useful){images.push({channel:c,feature});ok++;}else skipped++;
   }catch{skipped++;}const done=ok+skipped;if(done%8===0||done===selected.length){info.textContent=`Đọc ${done}/${selected.length} ảnh · ${ok} ảnh đủ chi tiết · ${skipped} bỏ qua`;await new Promise(r=>setTimeout(r,0));}}}
   await Promise.all(Array.from({length:Math.min(4,selected.length)},worker));
   matches=core.visualMatches(images,200);renderMatches();
   info.textContent=`${matches.length} cặp cần xem lại từ ${ok} ảnh; ${skipped} ảnh đen/trơn/lỗi bị bỏ qua.${existing.length>max?' Chỉ quét '+max+'/'+existing.length+' ảnh trong lượt này.':''} Không tự gộp.`;
   report=core.recommendations(channels(),loadHealth(),matches);
   renderSuggestions();
  }finally{running=false;btn.disabled=false;}
 }
 function loadHealth(){try{return JSON.parse(localStorage.getItem('open-iptv-pro-advanced-v1')||'{}').health||{}}catch{return {};}}
 function renderSuggestions(){
  const div=$('doctorV2Suggestions');div.replaceChildren();const issues=report||core.recommendations(channels(),loadHealth(),matches);
  $('doctorV2Summary').textContent=`${issues.length} đề xuất (không áp dụng tự động). Điểm là độ ưu tiên xem xét, không phải chứng nhận kênh trùng.`;
  for(const i of issues.slice(0,70)){
   const row=document.createElement('div');row.className='doctor-v2-suggestion';
   row.innerHTML=`<div><strong>${safe(i.name)}</strong><small>${safe(i.action)} · ${safe(i.reason)}</small></div><span class="doctor-v2-score">${i.score}/100</span>`;
   if(i.type==='false-dead'){
    const b=document.createElement('button');b.className='btn btn-subtle';b.textContent='Đưa về Chưa rõ';
    b.onclick=()=>{const c=ctx.getStore().channels.find(c=>c.id===i.channelId);if(!c)return;if(!confirm(`Chuyển trạng thái ${c.name} từ Die về Chưa rõ để kiểm tra lại?`))return;saveUndo({kind:'review-status',id:c.id,previous:c.status});c.status='uncertain';ctx.save();ctx.renderList(true);ctx.toast('Đã đổi sang Chưa rõ, chưa xác nhận Sống');report=null;renderSuggestions();};row.append(b);
   }div.append(row);
  }
 }
 function exportReport(){const payload={schema:'doctor-2.0',at:new Date().toISOString(),note:'Chỉ đề xuất; không tự nhận diện/gộp kênh',visualMatches:matches,issues:report||core.recommendations(channels(),loadHealth(),matches)};
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='open-iptv-doctor-v2-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1800);
 }
 $('doctorVisualScan').onclick=scan;
 $('doctorV2Undo').onclick=restore;
 $('doctorRun').addEventListener('click',()=>{report=core.recommendations(channels(),loadHealth(),matches);renderSuggestions();});
 window.IPTVDoctor2=Object.freeze({exportReport,refreshSuggestions:()=>{report=core.recommendations(channels(),loadHealth(),matches);renderSuggestions();}});
 $('doctorVisualMax').value=String(config.maxSnapshots);
 $('doctorVisualMax').onchange=e=>{config.maxSnapshots=Math.min(600,Math.max(25,Number(e.target.value)||400));saveSettings();};
 $('freezeAutoFailover').checked=!!config.autoFailoverOnFreeze;
 $('freezeAutoFailover').onchange=e=>{config.autoFailoverOnFreeze=e.target.checked;saveSettings();};
 $('freezeMonitorEnabled').checked=config.freezeMonitor!==false;
 $('freezeMonitorEnabled').onchange=e=>{config.freezeMonitor=e.target.checked;saveSettings();freeze.reset();$('freezeMonitorStatus').textContent=config.freezeMonitor?'Đang giám sát kênh đang phát':'Đã tắt giám sát';};
 // Monitor only the main, currently playing video. No 32-stream frame analysis.
 const freeze=core.createFreezeDetector();let lastChannelId='',lastAlert=0,lastReportState='',canvas=document.createElement('canvas');canvas.width=90;canvas.height=80;
 const context=canvas.getContext('2d',{willReadFrequently:true});
 const freezeStatus=$('freezeMonitorStatus');
 async function checkFreeze(){
  const c=ctx.getCurrent(),v=ctx.player;
  if(c?.id!==lastChannelId){freeze.reset();lastChannelId=c?.id||'';lastReportState='';}
  if(!config.freezeMonitor||!c||v.paused||v.readyState<2||!v.videoWidth||ctx.getPlayMode?.()!=='live'){freeze.reset();return;}
  let f;try{context.drawImage(v,0,0,90,80);f=core.features(context.getImageData(0,0,90,80).data,90,80);}catch{freezeStatus.textContent='Không đọc được ảnh video (luồng/CORS), vẫn có thể dùng kiểm tra link';return;}
  const quality=v.getVideoPlaybackQuality?.();const outcome=freeze.feed({now:Date.now(),mediaTime:v.currentTime,decodedFrames:quality?.totalVideoFrames,frame:f,paused:v.paused,ready:true});
  if(outcome.state==='healthy'){if(lastReportState!=='healthy')freezeStatus.textContent='Khung hình có chuyển động; chưa phát hiện lỗi';lastReportState='healthy';return;}
  if(['black-warning','freeze-confirmed','freeze-suspected'].includes(outcome.state)){
   freezeStatus.textContent=(outcome.state==='freeze-confirmed'?'Cảnh báo đứng hình':outcome.state==='black-warning'?'Cảnh báo màn hình tối':'Nghi khung hình tĩnh')+': '+outcome.reason;
   if(outcome.state!==lastReportState&&Date.now()-lastAlert>60000){
    lastAlert=Date.now();window.IPTVProAdvanced?.recordHealth?.(c,{type:'freeze',status:'uncertain',reason:outcome.reason,level:outcome.state});
    if(outcome.state==='freeze-confirmed'){ctx.toast('Kênh nghi đứng hình: '+c.name+'; kiểm tra link dự phòng nếu lỗi kéo dài','warn');if(config.autoFailoverOnFreeze){const did=ctx.tryNextLink?.();if(did)freezeStatus.textContent='Đang thử link dự phòng sau khi xác nhận đứng hình';}}
   }
  }
  lastReportState=outcome.state;
 }
 setInterval(checkFreeze,3000);
 window.IPTVDoctorV2UI={scan,restore,renderSuggestions};
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* web-smart-discovery.js 07e6e35d774c3a968625beb8c8903f70dc023a44 */
try { (function(){
'use strict';
/* Browser-only Smart Discovery. Catalog requests are allow-listed and never
   proxied. Video checks are best-effort: CORS/geoblocks are NOT evidence of death.
   All calls are initiated by smart-discovery-ui.js after explicit legal consent. */
(function(root,factory){
 const api=factory(root);
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.OpenIPTVWebSmartDiscovery=api;
})(typeof window==='undefined'?null:window,function(root){
 const ORIGIN='https://iptv-org.github.io';
 const FREE_TV='https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8';
 const CATALOGS={country:'countries',category:'categories',language:'languages'};
 const MAX_BYTES=3000000,GLOBAL_MAX_BYTES=12000000;
 function spec(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Chọn bộ sưu tập hợp lệ');
  const kind=String(input.kind||'').toLowerCase();
  const code=String(input.code||'').trim();
  if(kind==='country'){
   if(!/^[a-z]{2}$/i.test(code))throw Error('Mã quốc gia không hợp lệ');
   return {kind,code:code.toUpperCase(),url:ORIGIN+'/iptv/countries/'+code.toLowerCase()+'.m3u',provider:'iptv-org · quốc gia'};
  }
  if(kind==='category'){
   if(!/^[a-z][a-z-]{1,31}$/.test(code))throw Error('Mã thể loại không hợp lệ');
   return {kind,code,url:ORIGIN+'/iptv/categories/'+code+'.m3u',provider:'iptv-org · thể loại'};
  }
  if(kind==='language'){
   if(!/^[a-z]{3}$/.test(code))throw Error('Mã ngôn ngữ không hợp lệ');
   return {kind,code,url:ORIGIN+'/iptv/languages/'+code+'.m3u',provider:'iptv-org · ngôn ngữ'};
  }
  if(kind==='global')return {kind,code:'ALL',url:ORIGIN+'/iptv/index.m3u',provider:'iptv-org · toàn cầu'};
  if(kind==='freetv')return {kind,code:'ALL',url:FREE_TV,provider:'Free-TV/IPTV · chọn lọc'};
  throw Error('Bộ sưu tập không được hỗ trợ');
 }
 function safeStreamURL(raw){
  let url;
  try{url=new URL(String(raw||''));}catch{throw Error('URL luồng không hợp lệ');}
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error('Luồng phải dùng HTTP(S) và không chứa tài khoản');
  const host=url.hostname.toLowerCase().replace(/\.$/,'').replace(/^\[|\]$/g,'');
  if(!host||host.includes(':')||!host.includes('.')||/(^|\.)((localhost|local|internal|test|invalid|example))$/.test(host))
   throw Error('Không kiểm tra địa chỉ nội bộ/không công khai');
  if(/^\d+\.\d+\.\d+\.\d+$/.test(host)){
   const parts=host.split('.').map(Number),a=parts[0],b=parts[1],c=parts[2];
   if(parts.some(x=>x<0||x>255)||a===0||a===10||a===127||a>=224||
      (a===169&&b===254)||(a===172&&b>=16&&b<=31)||
      (a===192&&b===168)||(a===100&&b>=64&&b<=127)||
      (a===198&&(b===18||b===19))||
      (a===192&&b===0&&c===0)||(a===192&&b===0&&c===2)||
      (a===198&&b===51&&c===100)||(a===203&&b===0&&c===113))
    throw Error('Không kiểm tra IP riêng, dành riêng hoặc nội bộ');
  }
  return url.href;
 }
 function isSafeStreamURL(raw){try{safeStreamURL(raw);return true;}catch{return false;}}
 async function fetchCatalog(url,maxBytes,options={}){
  const known=(url.startsWith(ORIGIN+'/api/')||url.startsWith(ORIGIN+'/iptv/')||url===FREE_TV);
  if(!known)throw Error('Địa chỉ danh mục ngoài danh sách cho phép');
  const fetcher=options.fetchImpl||root?.fetch||((...args)=>fetch(...args));
  const controller=new AbortController();
  const onAbort=()=>controller.abort();
  options.signal?.addEventListener('abort',onAbort,{once:true});
  if(options.signal?.aborted)controller.abort();
  const timer=setTimeout(()=>controller.abort(),Math.min(45000,Math.max(1000,options.timeoutMs||25000)));
  try{
   const response=await fetcher(url,{method:'GET',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:controller.signal});
   if(!response?.ok)throw Error('Danh mục trả HTTP '+(response?.status||'không xác định'));
   if(response.url&&response.url!==url)throw Error('Danh mục chuyển hướng ngoài URL đã chọn');
   if(Number(response.headers?.get?.('content-length')||0)>maxBytes)throw Error('Danh mục vượt giới hạn '+maxBytes+' byte');
   let content='';
   if(response.body?.getReader){
    const reader=response.body.getReader(),decoder=new TextDecoder();let size=0;
    try{
     while(true){
      const part=await reader.read();if(part.done)break;
      size+=part.value?.byteLength||0;
      if(size>maxBytes){controller.abort();throw Error('Danh mục quá lớn');}
      content+=decoder.decode(part.value,{stream:true});
     }
     content+=decoder.decode();
    }finally{try{await reader.cancel();}catch{}try{reader.releaseLock();}catch{}}
   }else{
    content=await response.text();
    if(new TextEncoder().encode(content).length>maxBytes)throw Error('Danh mục quá lớn');
   }
   return content.replace(/^\uFEFF/,'');
  }catch(e){
   if(options.signal?.aborted)throw Object.assign(Error('Đã hủy'),{name:'AbortError'});
   if(e?.name==='AbortError')throw Error('Tải danh mục quá thời gian');
   if(e instanceof TypeError||/Failed to fetch|Load failed|network/i.test(String(e?.message||'')))
    throw Error('Trình duyệt không tải được nguồn (CORS hoặc mạng). Không dùng proxy không rõ nguồn gốc.');
   throw e;
  }finally{clearTimeout(timer);options.signal?.removeEventListener('abort',onAbort);}
 }
 async function catalogOptions(kind,options={}){
  if(!Object.prototype.hasOwnProperty.call(CATALOGS,kind))return [];
  const url=ORIGIN+'/api/'+CATALOGS[kind]+'.json';
  const raw=JSON.parse(await fetchCatalog(url,300000,options));
  if(!Array.isArray(raw)||raw.length>2500)throw Error('Danh mục bộ lọc không hợp lệ');
  const used=new Set(),output=[];
  for(const item of raw){
   if(!item||typeof item.name!=='string')continue;
   const code=String(kind==='country'?item.code:kind==='language'?item.code:item.id||'').trim();
   const valid=kind==='country'?/^[A-Z]{2}$/.test(code):
    kind==='language'?/^[a-z]{3}$/.test(code):/^[a-z][a-z-]{1,31}$/.test(code);
   if(!valid||used.has(code))continue;
   used.add(code);output.push({code,name:item.name.slice(0,100),flag:String(item.flag||'').slice(0,8)});
   if(output.length>=500)break;
  }
  return output;
 }
 async function load(input,options={}){
  const item=spec(input);
  const max=item.kind==='global'||item.kind==='freetv'?GLOBAL_MAX_BYTES:MAX_BYTES;
  const content=await fetchCatalog(item.url,max,options);
  if(!/^\s*#EXTM3U(?:\s|$)/i.test(content.slice(0,100)))throw Error('Danh mục không phải playlist M3U');
  if(!/^#EXTINF:/im.test(content))throw Error('Danh mục không có thông tin kênh');
  return {...item,content,fetchedAt:new Date().toISOString()};
 }
 async function check(url,options={}){
  try{safeStreamURL(url);}catch(e){return {status:'uncertain',reason:e.message,positiveEvidence:false,blocked:true};}
  const checker=options.checkChannelImpl||root?.OpenIPTVWebChannelCheck?.checkChannel;
  if(typeof checker!=='function')return {status:'uncertain',reason:'Thiếu module kiểm tra Web',positiveEvidence:false};
  const getVideo=options.makeVideo||(()=>root?.document?.createElement?.('video'));
  const fetcher=options.fetchImpl||root?.fetch||((...args)=>fetch(...args));
  const guardedFetch=(value,params)=>{
   safeStreamURL(value);
   return fetcher(value,{...params,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
  };
  const result=await checker({url},{links:[url],signal:options.signal,timeoutMs:6500,makeVideo:getVideo,fetch:guardedFetch});
  return {...result,positiveEvidence:result.status==='alive'&&result.confirmedAlive===true,
   confirmedDead:result.status==='dead'&&result.confirmedDead===true};
 }
 return Object.freeze({spec,safeStreamURL,isSafeStreamURL,catalogOptions,load,check});
});

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* smart-discovery-ui.js 30aa61829f3898758d66a136f9b43ee904a6990b */
try { (function(){
'use strict';
(()=>{
 const ctx=window.IPTVState,core=window.StreamLeafCore,$=id=>document.getElementById(id);
 if(!ctx||!core)return;
 let discovery=null,candidates=[],busy=false,stop=false,selectionLabel='VN',catalogKind='country',generation=0,visibleRows=150;
 let loadingController=null,checkingController=null;
 const labels={unchecked:'Chưa kiểm tra',alive:'Sống',dead:'Die',uncertain:'Chưa rõ'};
 const say=s=>{$('smartStatus').textContent=s;$('smartStatus').title=s;};
 function updateAdvancedSummary(){
  const select=$('smartLimit'),workers=$('smartWorkers'),summary=$('smartAdvancedSummary');
  if(summary)summary.textContent=(select?.value==='all'?'Tất cả':select?.selectedOptions?.[0]?.textContent||select?.value||'Tất cả')+' · '+(workers?.value||3)+' luồng';
 }
 function controls(isBusy){busy=isBusy;
  for(const id of ['smartFind','smartVerify','smartImportAlive','smartImportAll','smartCountry','smartLimit','smartCatalog','smartWorkers'])$(id).disabled=isBusy;
  $('smartVerify').disabled=isBusy||!candidates.length;
  $('smartImportAlive').disabled=isBusy||!candidates.some(c=>c.status==='alive'&&c.proof);
  $('smartImportAll').disabled=isBusy||!candidates.length;
  $('smartCancel').disabled=!isBusy;
 }
 function metrics(){
  const totals={alive:0,dead:0,uncertain:0,unchecked:0};
  for(const c of candidates)totals[c.status]=(totals[c.status]||0)+1;
  const el=$('smartMetrics');el.replaceChildren();
  for(const [name,n,key] of [['Tổng',candidates.length,'total'],['Sống',totals.alive,'alive'],['Die',totals.dead,'dead'],['Chưa rõ',totals.uncertain,'uncertain'],['Chưa KT',totals.unchecked,'unchecked']]){
   const badge=document.createElement('span');badge.dataset.status=key;
   const title=document.createElement('small');title.textContent=name;
   const value=document.createElement('strong');value.textContent=n.toLocaleString('vi-VN');
   badge.append(title,value);el.append(badge);
  }
 }
 function renderRows(){
  window.IPTVProAdvanced?.closePreview?.();
  const root=$('smartResults');root.replaceChildren();
  const text=($('smartSearch')?.value||'').trim().toLocaleLowerCase();
  const filter=$('smartStatusFilter')?.value||'all';
  let matched=0,displayed=0;
  for(const c of candidates){
   if(filter!=='all'&&c.status!==filter)continue;
   if(text&&!(c.name+' '+(c.group||'')+' '+(c.url||'')).toLocaleLowerCase().includes(text))continue;
   matched++;if(displayed>=visibleRows)continue;displayed++;
   const row=document.createElement('article');row.className='smart-row';const details=document.createElement('div');
   const strong=document.createElement('strong');strong.textContent=c.name;
   const hint=document.createElement('small');
   const group=String(c.group||'').trim();
   hint.textContent=(group&&group.toLowerCase()!=='undefined'?group:'Khác')+' · '+(c.reason||c.url);
   hint.title=hint.textContent;
   details.append(strong,hint);const pill=document.createElement('span');pill.className='smart-pill '+c.status;pill.textContent=labels[c.status]||labels.unchecked;
   row.append(details,pill);
   // Preview from the live candidate URL; this does not import the channel,
   // mark it verified or modify any saved playlist.
   row.title='Rê chuột để xem trước không tiếng · '+c.name;
   window.IPTVProAdvanced?.decorateRow?.(c,row);
   root.append(row);
  }
  if(matched>displayed){
   const more=document.createElement('button');more.type='button';more.className='btn btn-subtle smart-more';
   more.textContent=`Hiển thị thêm 150 kênh (${displayed}/${matched} kết quả phù hợp)`;
   more.addEventListener('click',()=>{visibleRows+=150;renderRows();});root.append(more);
  }
 }
 function render(){metrics();renderRows();controls(false);}
 async function choices(){
  // No third-party catalog retrieval before explicit Smart Discovery consent.
  if(!window.OpenIPTVSourceConsent?.isSmartAccepted?.())return;
  const kind=$('smartCatalog')?.value||'country';catalogKind=kind;
  const wrap=$('smartCountryWrap');if(wrap)wrap.hidden=kind==='global'||kind==='freetv';
  if(kind==='global'||kind==='freetv')return;
  const picker=$('smartCountry');const last=picker.value;
  try{
   let items=[];
   if(window.streamleaf?.smartCatalogOptions)items=await window.streamleaf.smartCatalogOptions(kind);
   else if(kind==='country'&&window.streamleaf?.smartCountries)items=await window.streamleaf.smartCountries();
   else if(window.OpenIPTVWebSmartDiscovery?.catalogOptions)items=await window.OpenIPTVWebSmartDiscovery.catalogOptions(kind);
   if(catalogKind!==kind||!Array.isArray(items)||!items.length)return;
   picker.replaceChildren();for(const item of items){const option=document.createElement('option');option.value=item.code;option.textContent=(item.flag||'')+' '+item.name+' ('+item.code+')';picker.append(option);}
   const preferred=kind==='country'?'VN':kind==='language'?'vie':'news';
   picker.value=items.some(x=>x.code===last)?last:items.some(x=>x.code===preferred)?preferred:items[0].code;
  }catch(e){say('Không tải được danh sách bộ lọc: '+e.message);}
 }
 async function find(){
  if(busy)return;
  if(window.IPTVProAdvanced?.canEdit?.()===false)return ctx.toast('Hồ sơ trẻ em không được nhập nguồn','warn');
  if(!(await window.OpenIPTVSourceConsent?.requireSmart?.())){say('Cần tích xác nhận điều khoản, quyền sử dụng và trách nhiệm cá nhân trước khi khám phá nguồn.');return;}
  const web=!window.streamleaf?.smartLoad&&!window.streamleaf?.smartCountry?window.OpenIPTVWebSmartDiscovery:null;
  if(!window.streamleaf?.smartLoad&&!window.streamleaf?.smartCountry&&!web?.load){say('Thiếu module Smart Discovery cho Web. Hãy tải lại trang.');return;}
  await choices();
  controls(true);stop=false;discovery=null;candidates=[];visibleRows=150;const seq=++generation;
  const kind=$('smartCatalog')?.value||'country',code=$('smartCountry').value;
  loadingController=web?new AbortController():null;
  say('Đang tải danh mục nguồn công khai…');$('smartProgressBar').style.width='0%';
  try{
   const result=window.streamleaf?.smartLoad?await window.streamleaf.smartLoad({kind,code}):
    window.streamleaf?.smartCountry?await window.streamleaf.smartCountry(code):
    await web.load({kind,code},{signal:loadingController?.signal});
   if(stop||seq!==generation){say('Đã hủy lượt tìm');return;}
   discovery=result;
   const catalogChannels=core.parseM3U(result.content,'smart-preview');
   const parsed=catalogChannels.filter(c=>web?web.isSafeStreamURL(c.url):/^https?:\/\//i.test(c.url)&&!/^https?:\/\/[^/]*@/i.test(c.url));
   const seen=new Set();candidates=parsed.filter(c=>{if(seen.has(c.url))return false;seen.add(c.url);return true;}).map(c=>({...c,status:'unchecked',proof:false}));
   selectionLabel=kind==='country'?code:kind==='global'?'Toàn cầu':kind==='freetv'?'Free-TV':`${kind}/${code}`;
   say(`Đã tìm ${candidates.length} luồng từ ${result.provider||selectionLabel}. Chọn “Kiểm tra luồng” để xác minh trước khi nhập.`+(web&&parsed.length!==catalogChannels.length?' Đã loại bỏ liên kết không công khai hoặc không an toàn.':''));
  }catch(e){say(stop?'Đã hủy tải danh mục.':'Không tải được nguồn: '+e.message);}finally{loadingController=null;render();}
 }
 async function verify(){
  const web=!window.streamleaf?.smartCheck?window.OpenIPTVWebSmartDiscovery:null;
  if(busy||!candidates.length||(!window.streamleaf?.smartCheck&&!web?.check))return;
  if(!(await window.OpenIPTVSourceConsent?.requireSmart?.())){say('Chưa chấp nhận điều khoản Smart Discovery.');return;}
  controls(true);stop=false;checkingController=web?new AbortController():null;
  const range=String($('smartLimit').value||'all');
  // All = every discovered channel, not a hidden 1000-channel cap.
  // Bounded selections let users scan quickly without altering the full mode.
  const all=range==='all';
  const limit=all?null:Math.max(1,Math.min(1000,Number(range)||50));
  const concurrency=Math.max(1,Math.min(8,Number($('smartWorkers')?.value)||3));
  const unchecked=candidates.filter(c=>c.status==='unchecked');
  const pool=unchecked.length?unchecked:candidates.filter(c=>c.status!=='alive');
  const selected=all?(unchecked.length?unchecked:candidates):pool.slice(0,limit);let next=0,done=0,alive=0,dead=0;
  const bar=$('smartProgressBar');bar.style.width='0%';
  say(`Đang kiểm tra ${selected.length} luồng${all?' (tất cả, không giới hạn)':''}, tối đa ${concurrency} kết nối đồng thời. Có thể hủy bất cứ lúc nào.`);
  async function worker(){while(!stop){
   const i=next++;if(i>=selected.length)return;const c=selected[i];
   try{const started=Date.now(),res=window.streamleaf?.smartCheck?
    await window.streamleaf.smartCheck(c.url):await web.check(c.url,{signal:checkingController?.signal});
    if(stop)return;
    // Never infer Sống from HTTP 200 alone; require actual media evidence.
    c.status=res.status==='alive'&&res.positiveEvidence===true?'alive':res.status==='dead'&&res.confirmedDead===true?'dead':'uncertain';
    c.proof=c.status==='alive';c.latencyMs=Date.now()-started;c.reason=res.reason||'';
   }catch(e){if(stop||e?.name==='AbortError')return;c.status='uncertain';c.proof=false;c.reason='Lỗi kiểm tra: '+e.message;}
   if(c.status==='alive')alive++;if(c.status==='dead')dead++;done++;
   if(done%5===0||done===selected.length||stop){
    const percent=Math.round(done/Math.max(1,selected.length)*100);bar.style.width=percent+'%';
    say(`Đã kiểm tra ${done.toLocaleString('vi-VN')}/${selected.length.toLocaleString('vi-VN')} (${percent}%) · Sống ${alive} · Die ${dead} · Chưa rõ ${done-alive-dead}.`);
   }
   if(done%25===0){metrics();}
   // Yield periodically so renderer can update status smoothly for large batches.
   if(done%20===0)await new Promise(resolve=>setTimeout(resolve,0));
  }}
  try{await Promise.all(Array.from({length:Math.min(concurrency,selected.length)},worker));
   bar.style.width=(selected.length?Math.round(done/selected.length*100):0)+'%';
   say(stop?`Đã hủy sau ${done}/${selected.length} kênh, giữ kết quả đã kiểm tra.`:`Hoàn tất ${done} kênh: ${alive} Sống, ${dead} Die, ${done-alive-dead} chưa rõ.`);
  }finally{checkingController=null;render();}
 }
 async function add(onlyAlive){if(busy||!discovery)return;
  if(window.IPTVProAdvanced?.canEdit?.()===false)return ctx.toast('Hồ sơ trẻ em không được nhập nguồn','warn');
  const chosen=onlyAlive?candidates.filter(c=>c.status==='alive'&&c.proof):candidates;
  if(!chosen.length)return ctx.toast('Không có kênh đã xác minh Sống','warn');
  const label=onlyAlive?'đã xác minh Sống':'chưa kiểm tra đầy đủ';
  if(!(await window.OpenIPTVSourceConsent?.requestSmartImport?.(`Bạn sắp nhập ${chosen.length} kênh ${label} từ ${selectionLabel}. Danh sách hiện tại được giữ nguyên; bạn tự chịu trách nhiệm về quyền sử dụng nguồn.`))){say('Đã hủy nhập Smart Discovery do chưa xác nhận điều khoản.');return;}
  const origin=onlyAlive?discovery.url+'#verified':discovery.url;
  if(ctx.getStore().sources.some(s=>s.origin===origin))return ctx.toast('Nguồn này đã được nhập. Vào Quản lý nguồn để cập nhật hoặc xóa trước khi nhập lại.','warn');
  try{
   // Browser imports an exact reviewed snapshot, never an auto-refreshed remote URL.
   ctx.importSource(`Smart Discovery ${selectionLabel} · ${label}`,origin,core.exportM3U(chosen),window.streamleaf?.smartLoad?(onlyAlive?'file':'url'):'file');
   const data=ctx.getStore(),added=data.sources.find(s=>s.origin===origin);
   if(added){
    added.collectEnabled=false;added.discoveryCountry=selectionLabel;added.discoveryCatalog=discovery.kind||'country';
    // Both variants import the exact previewed channels; no silent auto-refresh.
    const proofByUrl=new Map(chosen.filter(c=>c.proof&&c.status==='alive').map(c=>[c.url,c]));
    for(const channel of data.channels.filter(c=>c.sourceId===added.id)){
     const checked=proofByUrl.get(channel.url);if(!checked)continue;
     channel.status='alive';channel.checkedAt=new Date().toISOString();channel.reason='Có bằng chứng video từ Smart Discovery khi nhập';
     window.IPTVProAdvanced?.onCheck?.(channel,{status:'alive',positiveEvidence:true,reason:channel.reason,latencyMs:checked.latencyMs??null});
    }
    ctx.save();ctx.render();
   }
   say(`Đã nhập ${chosen.length} kênh; không xóa hoặc sửa nguồn cũ.`);
  }catch(e){ctx.toast('Không thể nhập danh sách: '+e.message,'error');}
 }
 $('smartFind').addEventListener('click',find);
 $('smartVerify').addEventListener('click',verify);
 $('smartCancel').addEventListener('click',()=>{stop=true;loadingController?.abort();checkingController?.abort();say('Đang hủy các yêu cầu mạng; giữ lại kết quả đã hoàn tất…');});
 $('smartImportAlive').addEventListener('click',()=>add(true));
 $('smartImportAll').addEventListener('click',()=>add(false));
 $('smartCatalog')?.addEventListener('change',()=>{
  // A filter change invalidates the previous preview; do not import it under
  // the newly selected catalog label by accident.
  discovery=null;candidates=[];visibleRows=150;$('smartProgressBar').style.width='0%';
  say('Đã đổi danh mục. Nhấn Khám phá nguồn để tải danh sách mới.');render();void choices();
 });
 $('smartLimit')?.addEventListener('change',updateAdvancedSummary);
 $('smartWorkers')?.addEventListener('change',updateAdvancedSummary);
 updateAdvancedSummary();
 $('smartSearch')?.addEventListener('input',()=>{visibleRows=150;renderRows();});
 $('smartStatusFilter')?.addEventListener('change',()=>{visibleRows=150;renderRows();});
 window.IPTVSmartDiscovery={find,verify};
 if(window.OpenIPTVSourceConsent?.isSmartAccepted?.())void choices();
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* doctor-v3.js 189494c8b611fa34ebc49496cd621c0685a45c5e */
try { (function(){
'use strict';
(()=>{
 const ctx=window.IPTVState,core=window.OpenIPTVDoctorV3,$=id=>document.getElementById(id);
 if(!ctx||!core)return;
 let run=false,stop=false,lastReport=null;
 const $store=()=>ctx.getStore();
 const health=()=>{try{return JSON.parse(localStorage.getItem('open-iptv-pro-advanced-v1')||'{}').health||{};}catch{return {};}};
 const undoKey='open-iptv-doctor-v3-undo';
 const say=s=>{$('doctor3Status').textContent=s;};
 function metrics(data){const root=$('doctor3Metrics');root.replaceChildren();const ranked=data.ranked;const counters=[['Tổng kênh',ranked.length],['Đã xác minh gần đây',ranked.filter(x=>x.metric.recentAlive).length],['Chưa đủ bằng chứng',ranked.filter(x=>x.metric.confidence==='insufficient').length],['Đề xuất',data.actions.length]];
  for(const [label,num] of counters){const span=document.createElement('span');span.textContent=label+': '+num;root.append(span);}
 }
 function canChange(){return window.IPTVProAdvanced?.canEdit?.()!==false;}
 function makeRow(name,description,status,cls=''){const row=document.createElement('article');row.className='smart-row';const block=document.createElement('div');const strong=document.createElement('strong');strong.textContent=name;const small=document.createElement('small');small.textContent=description;block.append(strong,small);const pill=document.createElement('span');pill.className='smart-pill '+cls;pill.textContent=status;row.append(block,pill);return row;}
 function render(){const data=core.suggestions(ctx.getChannels(),health());lastReport=data;metrics(data);
  const ranking=$('doctor3Ranking');ranking.replaceChildren();for(const {channel,metric} of data.ranked.slice(0,80)){
   ranking.append(makeRow(channel.name,`${metric.label} · ${metric.sampleCount} mẫu · ${metric.latencyMs===null?'Chưa đo độ trễ':metric.latencyMs+'ms trung bình'} · ${metric.stalls} lần khựng theo nhật ký`,`${metric.score}/100`,metric.recentAlive?'alive':'uncertain'));
  }
  const root=$('doctor3Suggestions');root.replaceChildren();for(const issue of data.actions.slice(0,55)){
   const ch=ctx.getChannels().find(c=>c.id===issue.channelId);if(!ch)continue;
   const target=ctx.getChannels().find(c=>c.id===issue.targetId);
   const row=makeRow(ch.name,issue.reason,issue.kind==='backup'?'Link dự phòng':issue.kind==='recheck'?'Cần kiểm tra':'Metadata');
   if(issue.kind==='backup'&&target){const add=document.createElement('button');add.type='button';add.className='btn btn-subtle';add.textContent='Đề xuất thêm';
    add.onclick=()=>addBackup(ch,target);row.append(add);
   }
   root.append(row);
  }
  if(!data.actions.length)root.textContent='Chưa có đề xuất ưu tiên. Có thể kiểm tra thêm để tăng lượng bằng chứng.';
  $('doctor3Undo').disabled=!localStorage.getItem(undoKey);return data;
 }
 function alternates(){try{return JSON.parse(localStorage.getItem('open-iptv-pro-advanced-v1')||'{}').alternates||{};}catch{return {};}}
 function addBackup(ch,target){if(!canChange())return ctx.toast('Hồ sơ trẻ em không được thay đổi link','warn');
  const check=core.suggestions(ctx.getChannels(),health()).actions.some(i=>i.kind==='backup'&&i.channelId===ch.id&&i.targetId===target.id);
  if(!check||!core.sameChannel(ch,target)||!core.validURL(target.url))return ctx.toast('Đề xuất không còn hợp lệ. Hãy phân tích lại.','warn');
  const previous=alternates()[ch.id]||[];
  if(previous.includes(target.url))return ctx.toast('URL này đã nằm trong dự phòng','warn');
  if(!confirm(`Thêm URL của “${target.name}” làm dự phòng cho “${ch.name}”?\n\nChỉ thêm URL dự phòng. Không thay URL đang phát, không xóa kênh. Có thể hoàn tác.`))return;
  try{const expected=[...new Set([...previous,target.url])].slice(0,15);
   if(typeof window.IPTVProAdvanced?.setAlternates!=='function')throw Error('Không có bộ lưu link dự phòng');
   window.IPTVProAdvanced.setAlternates(ch.id,expected);
   localStorage.setItem(undoKey,JSON.stringify({id:ch.id,previous,expected,at:new Date().toISOString()}));
   ctx.toast('Đã thêm URL dự phòng; có thể hoàn tác');render();}
  catch(e){ctx.toast('Không lưu được URL dự phòng: '+e.message,'error');}
 }
 function undo(){if(!canChange())return ctx.toast('Hồ sơ trẻ em không được thay đổi link','warn');
  let item;try{item=JSON.parse(localStorage.getItem(undoKey)||'null');}catch{}
  if(!item)return ctx.toast('Chưa có thay đổi để hoàn tác','warn');
  const current=alternates()[item.id]||[];if(JSON.stringify(current)!==JSON.stringify(item.expected||[]))return ctx.toast('Danh sách dự phòng đã thay đổi sau lần thêm; không tự ghi đè. Hãy kiểm tra thủ công.','warn');
  if(!confirm('Hoàn tác link dự phòng mà Doctor 3.0 vừa thêm?'))return;
  window.IPTVProAdvanced?.setAlternates?.(item.id,item.previous||[]);localStorage.removeItem(undoKey);render();ctx.toast('Đã hoàn tác link dự phòng');
 }
 async function verify(){
  if(run)return;
  if(!window.streamleaf?.check)return say('Cần ứng dụng desktop để kiểm tra luồng');
  if(!canChange())return ctx.toast('Hồ sơ trẻ em không được kiểm tra nguồn','warn');
  // A full scan has NO channel-count cap. A bounded worker pool limits network
  // pressure; the shorter choices only change how many channels are selected.
  const scope=String($('doctor3Limit').value||'unverified');
  const all=ctx.getChannels().slice();
  const history=health();
  const needsCheck=ch=>!core.grade(ch,history[ch.url]).recentAlive;
  const stale=all.filter(needsCheck).sort((a,b)=>(Date.parse(a.checkedAt||'')||0)-(Date.parse(b.checkedAt||'')||0));
  const limit=scope==='all'||scope==='unverified'?null:Math.min(1000,Math.max(1,Number(scope)||25));
  const candidates=scope==='all'?all:scope==='unverified'?stale:stale.slice(0,limit);
  if(!candidates.length){say(scope==='all'?'Chưa có kênh để kiểm tra.':'Không có kênh cần xác minh trong phạm vi đã chọn.');return;}
  const concurrency=Math.min(4,candidates.length);
  run=true;stop=false;
  $('doctor3Verify').disabled=true;$('doctor3Refresh').disabled=true;$('doctor3Cancel').disabled=false;
  $('doctor3Limit').disabled=true;
  const progress=$('doctor3ProgressBar');if(progress)progress.style.width='0%';
  let cursor=0,done=0,alive=0,dead=0;
  const now=()=>new Date().toISOString();
  let healthErrorReported=false;
  say(`Đang kiểm tra ${candidates.length.toLocaleString('vi-VN')} kênh, ${concurrency} kết nối đồng thời…`);
  function tick(){
   const percent=Math.round(100*done/candidates.length);
   if(progress)progress.style.width=percent+'%';
   say(`Đã kiểm tra ${done.toLocaleString('vi-VN')}/${candidates.length.toLocaleString('vi-VN')} (${percent}%) · Sống ${alive} · Die ${dead} · Chưa rõ ${done-alive-dead}`);
  }
  async function worker(){
   while(!stop){
    const n=cursor++;if(n>=candidates.length)return;
    const ch=candidates[n];let res;
    try{
     const start=Date.now();res=await window.streamleaf.check(ch.url);
     res={...res,latencyMs:Date.now()-start};
    }catch(e){res={status:'uncertain',reason:'Lỗi kiểm tra: '+(e?.message||String(e))};}
    // Cancellation prevents starting another check but keeps completed results.
    // Do not overwrite a channel which was deleted/refreshed during a scan.
    if(!ctx.getChannels().includes(ch)){done++;if(done%5===0||done===candidates.length||stop)tick();continue;}
    const positive=res.status==='alive'&&res.positiveEvidence===true;
    const confirmedDead=res.status==='dead'&&res.confirmedDead===true;
    ch.status=positive?'alive':confirmedDead?'dead':'uncertain';
    ch.checkedAt=now();ch.reason=res.reason||'Không đủ bằng chứng xác minh video';
    try{window.IPTVProAdvanced?.onCheck?.(ch,{...res,status:ch.status,positiveEvidence:positive,confirmedDead});}
    catch(e){if(!healthErrorReported){healthErrorReported=true;ctx.toast('Không lưu được nhật ký Doctor: '+(e.message||e),'warn');}}
    if(ch.status==='alive')alive++;else if(ch.status==='dead')dead++;
    done++;
    if(done%5===0||done===candidates.length||stop){ctx.save();tick();}
    if(done%25===0)await new Promise(resolve=>setTimeout(resolve,0));
   }
  }
  try{
   await Promise.all(Array.from({length:concurrency},worker));
   ctx.save();ctx.renderList(true);
   tick();
   say(stop?`Đã hủy sau ${done}/${candidates.length} kênh; giữ kết quả đã hoàn tất.`:`Hoàn tất ${done} kênh: ${alive} Sống, ${dead} Die, ${done-alive-dead} Chưa rõ. Không thay URL.`);
   render();
  }catch(e){ctx.save();say('Tác vụ kiểm tra bị gián đoạn: '+(e.message||e));}
  finally{run=false;$('doctor3Verify').disabled=false;$('doctor3Refresh').disabled=false;$('doctor3Cancel').disabled=true;$('doctor3Limit').disabled=false;}
 }
 function exportReport(){const data=core.suggestions(ctx.getChannels(),health());
  const clean=data.ranked.map(x=>({channelId:x.channel.id,name:x.channel.name,metric:x.metric}));
  const report={schema:'doctor-3.0',generatedAt:new Date().toISOString(),note:'Điểm là thứ hạng heuristic, không phải phần trăm thời gian sống; không sửa kênh tự động',ranked:clean,actions:data.actions};
  const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='open-iptv-doctor-v3.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
 }
 $('doctor3Refresh').onclick=()=>{render();say('Đã phân tích lịch sử kiểm tra và bằng chứng phát. Không sửa dữ liệu nguồn.');};
 $('doctor3Verify').onclick=verify;
 $('doctor3Cancel').onclick=()=>{stop=true;say('Đang hủy sau khi các yêu cầu đang chạy kết thúc…');};
 $('doctor3Export').onclick=exportReport;
 $('doctor3Undo').onclick=undo;
 $('doctorRun').addEventListener('click',()=>{render();say('Đã cập nhật Doctor 3.0 cùng Doctor 2.0.');});
 window.IPTVDoctor3=Object.freeze({analyze:render,verify});
 render();
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* backup-ui.js 5dad53ce391696f092e8ca20bde94cf45baf714b */
try { (function(){
'use strict';
/* Backup / Restore: renderer supplies only namespaced localStorage values.
 * Electron main owns file dialogs and snapshot-file access. */
(()=>{
 const ctx=window.IPTVState,api=window.streamleaf;
 const $=id=>document.getElementById(id);
 const exportBtn=$('backupExportBtn'),importBtn=$('backupImportBtn'),status=$('backupStatus');
 if(!exportBtn||!importBtn||!status)return;
 const owned=k=>k.startsWith('open-iptv-pro-')||(k.startsWith('open-iptv-doctor-v2-')||k.startsWith('open-iptv-doctor-v3-'))||k==='streamleaf-3';
 const collect=()=>{
  const entries=[];
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);if(k&&owned(k))entries.push([k,localStorage.getItem(k)]);
  }
  return Object.fromEntries(entries);
 };
 const busy=s=>{exportBtn.disabled=s;importBtn.disabled=s;};
 const message=(s,isError=false)=>{status.textContent=s;status.classList.toggle('backup-error',isError);};
 const canRun=()=>{
  if(window.IPTVProAdvanced?.canEdit?.()===false){message('Hồ sơ trẻ em không có quyền Backup / Restore.',true);return false;}
  const checkRunning=ctx?.isBusy?.();
  // Snapshot/channel check tasks can update persistent data while restore runs.
  if(checkRunning){message('Hãy hủy tác vụ đang chạy trước khi khôi phục.',true);return false;}
  return true;
 };
 if(!api?.backupExport||!api?.backupInspect||!api?.backupRestore){
  busy(true);message('Backup / Restore chỉ dùng trong ứng dụng Windows hoặc macOS.');return;
 }
 function format(bytes){return (bytes/(1024*1024)).toFixed(1)+' MB';}
 exportBtn.addEventListener('click',async()=>{
  if(!canRun())return;
  busy(true);message('Đang chuẩn bị bản sao lưu…');
  try{
   ctx.save();
   const result=await api.backupExport(collect(),$('backupIncludeSnapshots').checked);
   if(result.canceled){message('Đã hủy thao tác sao lưu.');return;}
   message(`Đã sao lưu ${result.sourceCount} nguồn, ${result.channelCount} kênh, ${result.images} ảnh (${format(result.bytes)}).${result.missingImages?' Bỏ qua '+result.missingImages+' ảnh không còn trên máy.':''}`);
   ctx.toast('Đã tạo bản sao lưu thành công');
  }catch(e){message('Không sao lưu được: '+e.message,true);ctx.toast('Sao lưu thất bại: '+e.message,'error');}
  finally{busy(false);}
 });
 importBtn.addEventListener('click',async()=>{
  if(!canRun())return;
  busy(true);message('Đang kiểm tra file sao lưu…');
  let finishToken=null;
  try{
   const preview=await api.backupInspect();
   if(preview.canceled){message('Đã hủy chọn file.');return;}
   const time=preview.createdAt?new Date(preview.createdAt).toLocaleString():'Không rõ';
   message(`Đã kiểm tra: ${preview.sourceCount} nguồn, ${preview.channelCount} kênh, ${preview.images} ảnh • ${preview.recordingSchedules??0} lịch ghi tương lai • ${format(preview.bytes)}.`);
   if(!(await (api.confirmBackupRestore?api.confirmBackupRestore(`KHÔI PHỤC DỮ LIỆU OPEN IPTV PRO?\n\nNgày sao lưu: ${time}\nPhiên bản: ${preview.appVersion||'Không rõ'}\nNguồn: ${preview.sourceCount} | Kênh: ${preview.channelCount} | Ảnh Snapshot: ${preview.images}\nLịch ghi tương lai: ${preview.recordingSchedules??0} (chỉ khi file Backup hỗ trợ)\n\nToàn bộ playlist, kênh yêu thích, hồ sơ, thiết lập và dữ liệu hiện tại sẽ bị THAY THẾ.\n\nHãy sao lưu dữ liệu hiện tại trước khi tiếp tục.\n\nBạn đồng ý khôi phục và khởi động lại giao diện?`):Promise.resolve(confirm(`Bạn đồng ý khôi phục và khởi động lại giao diện?`))))){
    message('Đã hủy khôi phục, dữ liệu hiện tại không thay đổi.');return;
   }
   message('Đang nhập ảnh Snapshot và dữ liệu…');
   const restored=await api.backupRestore(preview.token);
   finishToken=restored.finishToken;
   const previous=collect();
   window.__openIPTVRestoringBackup=true; // Prevent beforeunload/pending autosaves from overwriting restored data.
   try{
    for(const k of Object.keys(previous))localStorage.removeItem(k);
    for(const [k,v] of Object.entries(restored.storage)){
     if(!owned(k)||typeof v!=='string')throw Error('Khóa cài đặt không hợp lệ.');
     localStorage.setItem(k,v);
    }
    const committed=await api.backupFinish(finishToken,true);
    if(!committed)throw Error('Không thể xác nhận dữ liệu đã khôi phục.');
    finishToken=null;
    message('Khôi phục thành công. Đang tải lại giao diện…');
    window.location.reload();
   }catch(e){
    for(const k of Object.keys(collect()))localStorage.removeItem(k);
    for(const [k,v] of Object.entries(previous))localStorage.setItem(k,v);
    window.__openIPTVRestoringBackup=false;
    throw e;
   }
  }catch(e){
   if(finishToken)await api.backupFinish(finishToken,false).catch(()=>{});
   message('Không thể khôi phục: '+e.message,true);
   ctx.toast('Khôi phục thất bại; đã giữ lại dữ liệu trước đó','error');
  }finally{busy(false);}
 });
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }

/* dvr-ui.js 9980de43178fce4ce314036ec110f87ce80af4d5 */
try { (function(){
'use strict';
/** Safe DVR controls: job execution, paths and persisted schedules live in Electron main. */
(()=>{
 const api=window.streamleaf,ctx=window.IPTVState;
 const $=id=>document.getElementById(id);
 const panel=$('dvrPanel');if(!panel)return;
 const fmt=t=>new Date(t).toLocaleString(undefined,{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
 const fmtBytes=n=>n>0?(n/(1024*1024)).toFixed(1)+' MB':'';
 const v=ms=>{const d=new Date(ms),local=new Date(ms-d.getTimezoneOffset()*60000);return local.toISOString().slice(0,16);};
 const statuses={scheduled:'Đã hẹn',recording:'Đang ghi',finalizing:'Đang hoàn tất MP4',completed:'Hoàn tất',missed:'Bỏ lỡ',cancelled:'Đã hủy',interrupted:'Bị gián đoạn',failed:'Ghi lỗi'};
 let busy=false,loaded=false,channelSignature='',refreshPending=null;
 const notice=(message,isError=false)=>{const el=$('dvrStatus');el.textContent=message;el.classList.toggle('dvr-error',!!isError);};
 function usable(){if(!api?.dvrList){notice('Hẹn giờ ghi hình chỉ hoạt động trong ứng dụng Windows/macOS đã đóng gói.',true);return false;}
  if(window.IPTVProAdvanced?.canEdit?.()===false){notice('Hồ sơ trẻ em không thể đặt hoặc hủy lịch ghi.',true);return false;}return true;}
 function updateChannels(){
  const channels=ctx.getChannels().filter(c=>c?.id&&c?.url&&/^https?:\/\//i.test(c.url));
  const signature=channels.map(c=>c.id+'|'+c.name).join('\u001e');if(channelSignature===signature)return;
  channelSignature=signature;
  const input=$('dvrChannel'),previous=input.value;input.replaceChildren();
  for(const c of channels){const opt=document.createElement('option');opt.value=c.id;opt.textContent=c.name;input.append(opt);}
  if(channels.some(c=>c.id===previous))input.value=previous;
 }
 function setDefaults(){const current=Date.now()+5*60_000;$('dvrStart').value=v(current);$('dvrEnd').value=v(current+60*60_000);}
 function quickDefaults(){const start=Date.now()+5*60_000;$('dvrQuickStart').value=v(start);$('dvrQuickEnd').value=v(start+60*60_000);}
 function currentChannel(){const current=ctx.getCurrent?.();if(!current?.id)return null;return ctx.getChannels().find(c=>c.id===current.id&&/^https?:\/\//i.test(c.url))||null;}
 function quickCurrent(){const channel=currentChannel();$('dvrQuickChannel').textContent=channel?'Kênh: '+channel.name:'Chưa chọn kênh phát trực tiếp';return channel;}
 function showQuickStatus(value,kind=''){
  const el=$('dvrQuickStatus');if(el.textContent!==value)el.textContent=value;el.classList.remove('recording','scheduled','error');if(kind)el.classList.add(kind);
 }
 function summarizeQuick(jobs){
  const current=Array.isArray(jobs)?jobs:[];
  const finalizing=current.filter(j=>j.status==='finalizing');if(finalizing.length){showQuickStatus('⏳ Đang hoàn tất MP4: '+(finalizing[0].channelName||finalizing[0].title),'recording');return;}
  const active=current.filter(j=>j.status==='recording');const pending=current.filter(j=>j.status==='scheduled');
  if(active.length){const j=active[0];showQuickStatus(`● ĐANG GHI: ${j.channelName||j.title} · đến ${fmt(j.endAt)}${pending.length?' · '+pending.length+' lịch tiếp theo':''}`,'recording');return;}
  if(pending.length){pending.sort((a,b)=>a.startAt-b.startAt);const next=pending[0];showQuickStatus(`✓ Đã hẹn ${pending.length} lịch · tiếp theo: ${next.channelName||next.title} (${fmt(next.startAt)})`,'scheduled');return;}
  showQuickStatus('● Chưa ghi · Chưa có lịch sắp tới');
 }
 function createElement(tag,className,content){const e=document.createElement(tag);if(className)e.className=className;if(content!==undefined)e.textContent=String(content);return e;}
 function listJobs(list){const box=$('dvrJobs');box.replaceChildren();
  const sorted=[...(list?.jobs||[])].sort((a,b)=>{const pa=['recording','finalizing'].includes(a.status)?0:a.status==='scheduled'?1:2;const pb=['recording','finalizing'].includes(b.status)?0:b.status==='scheduled'?1:2;return pa-pb||(pa===2?b.startAt-a.startAt:a.startAt-b.startAt);});if(!sorted.length){box.append(createElement('p','hint','Chưa có lịch ghi hình. Chọn chương trình EPG hoặc thêm lịch thủ công.'));return;}
  for(const j of sorted.slice(0,100)){
   const card=createElement('article','dvr-job dvr-'+j.status);
   const head=createElement('div','dvr-job-heading');
   const userTitle=createElement('strong','',j.title);userTitle.setAttribute('data-i18n-ignore','true');head.append(userTitle);head.append(createElement('span','dvr-pill',statuses[j.status]||j.status));card.append(head);
   card.append(createElement('div','dvr-job-meta',`${j.channelName} • ${fmt(j.startAt)} – ${fmt(j.endAt)}${j.bytes?' • '+fmtBytes(j.bytes):''}`));
   if(j.status==='recording'||j.status==='finalizing'){
    card.append(createElement('small','dvr-running-warning',j.status==='finalizing'?'Đang hoàn thiện MP4; không thoát ứng dụng để tránh lỗi file.':'Đang ghi nền; vẫn có thể xem kênh khác. Không thoát ứng dụng hoặc cho máy ngủ.'));
    const progress=createElement('progress','dvr-job-progress');progress.max=100;progress.value=Math.max(0,Math.min(100,Math.round(100*(Date.now()-j.startAt)/(j.endAt-j.startAt))));card.append(progress);
   }
   if(j.lateMs>1500)card.append(createElement('small','hint','Bắt đầu trễ '+Math.ceil(j.lateMs/1000)+' giây so với lịch.'));
   if(j.error)card.append(createElement('small','dvr-job-error',j.error));
   const buttons=createElement('div','dvr-job-actions');
   if(['scheduled','recording'].includes(j.status)){
    const cancel=createElement('button','btn btn-subtle',j.status==='recording'?'■ Dừng ghi':'Hủy lịch');cancel.type='button';
    cancel.addEventListener('click',async()=>{
     if(!usable()||busy)return;
     if(!confirm(j.status==='recording'?'Dừng ghi ngay? Dữ liệu tạm sẽ được giữ dưới dạng .partial.ts (chưa phải MP4).':'Bạn muốn hủy lịch ghi này?'))return;
     busy=true;cancel.disabled=true;
     try{await api.dvrStop(j.id);notice('Đã gửi yêu cầu dừng/hủy.');await refresh(true);}
     catch(e){notice('Không hủy được: '+e.message,true);}finally{busy=false;cancel.disabled=false;}
    });buttons.append(cancel);
   }
   if(j.file){
    const reveal=createElement('button','btn btn-subtle','Hiển thị file');reveal.type='button';
    reveal.addEventListener('click',async()=>{try{await api.dvrReveal(j.id);}catch(e){notice('Không tìm thấy file: '+e.message,true);}});
    if(api?.dvrReveal)buttons.append(reveal);
    buttons.append(createElement('small','hint','File: '+j.file.split(/[\\/]/).pop()));
   }
   card.append(buttons);box.append(card);
  }
 }
 async function refresh(force=false){
  if(!api?.dvrList)return;
  if(refreshPending){if(!force)return refreshPending;try{await refreshPending;}catch{}}
  const operation=(async()=>{
   try{const list=await api.dvrList();$('dvrDirectory').textContent=list.directory||'Chưa chọn thư mục';$('dvrDirectory').title=list.directory||'';listJobs(list);summarizeQuick(list.jobs);
    if(!loaded){loaded=true;notice('Sẵn sàng đặt lịch ghi. Ứng dụng cần đang mở đúng giờ; chỉ hỗ trợ luồng bạn có quyền ghi.');}
   }catch(e){notice('Không thể tải lịch ghi: '+e.message,true);showQuickStatus('Không tải được trạng thái DVR: '+e.message,'error');}
  })();
  refreshPending=operation;
  try{return await operation;}finally{if(refreshPending===operation)refreshPending=null;}
 }
 function epgTitleFor(channel,start,end){
  if(!channel||!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return '';
  const guide=window.IPTVExtras?.getGuide?.(),find=window.IPTVGuide?.find;
  if(!guide||typeof find!=='function')return '';
  try{
   const matches=find(guide,channel).filter(p=>p?.title&&p.end>start&&p.start<end);
   matches.sort((a,b)=>Math.max(0,Math.min(end,b.end)-Math.max(start,b.start))-Math.max(0,Math.min(end,a.end)-Math.max(start,a.start)));
   return String(matches[0]?.title||'').trim().slice(0,220);
  }catch{return '';}
 }
 async function requestSchedule(c,startAt,endAt,title){
  if(!usable()||busy)return;
  const job={channelId:c.id,channelName:c.name,url:c.url,startAt,endAt,title};
  if(!confirm(`Hẹn ghi chương trình?\n\n${title}\nKênh: ${c.name}\nBắt đầu: ${fmt(startAt)}\nKết thúc: ${fmt(endAt)}\n\nPhải để Open IPTV Pro đang chạy và máy không ngủ. Ghi tối đa 1 chương trình cùng lúc.`))return;
  busy=true;$('dvrAdd').disabled=true;$('dvrQuickSubmit').disabled=true;
  try{const added=await api.dvrCreate(job);notice('Đặt lịch thành công: '+fmt(added.startAt)+' – '+fmt(added.endAt));ctx.toast('Đã lưu lịch ghi hình '+title);await refresh(true);return true;}
  catch(e){notice('Không đặt được lịch: '+e.message,true);ctx.toast('Lịch ghi không hợp lệ: '+e.message,'warn');return false;}
  finally{busy=false;$('dvrAdd').disabled=false;$('dvrQuickSubmit').disabled=false;}
 }
 function scheduleFromEPG(channel,programme){
  if(!channel||!programme)return;
  const now=Date.now(),start=Math.max(now+2500,Number(programme.start)||0),end=Number(programme.end)||0;
  if(end-start<60_000){notice('Chương trình còn dưới 1 phút nên không thể đặt ghi.',true);return;}
  // EPG timestamps are already corrected using the configured timezone offset.
  requestSchedule(channel,start,end,programme.title||channel.name);
 }
 $('dvrQuickToggle').addEventListener('click',()=>{
  if(!usable())return;
  const form=$('dvrQuickForm'),willOpen=form.classList.contains('hidden');
  if(willOpen){quickCurrent();quickDefaults();}
  form.classList.toggle('hidden',!willOpen);$('dvrQuickToggle').setAttribute('aria-expanded',String(willOpen));
 });
 $('dvrQuickManage').addEventListener('click',()=>{
  ctx.setPage('epg');requestAnimationFrame(()=>{const panel=$('dvrPanel');panel?.scrollIntoView({block:'start',behavior:'smooth'});});
 });
 $('dvrQuickForm').addEventListener('submit',async event=>{
  event.preventDefault();if(busy)return;
  const channel=quickCurrent();if(!channel){notice('Chọn kênh đang phát trước khi hẹn giờ ghi.',true);ctx.toast('Chọn kênh trước khi hẹn giờ ghi','warn');return;}
  const start=new Date($('dvrQuickStart').value).getTime(),end=new Date($('dvrQuickEnd').value).getTime();
  if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start){ctx.toast('Giờ kết thúc phải sau giờ bắt đầu','warn');return;}
  if(await requestSchedule(channel,start,end,epgTitleFor(channel,start,end)||channel.name)){
   $('dvrQuickForm').classList.add('hidden');$('dvrQuickToggle').setAttribute('aria-expanded','false');
  }
 });
 $('dvrForm').addEventListener('submit',e=>{
  e.preventDefault();updateChannels();const c=ctx.getChannels().find(c=>c.id===$('dvrChannel').value);
  if(!c){notice('Vui lòng chọn kênh hợp lệ.',true);return;}
  const start=new Date($('dvrStart').value).getTime(),end=new Date($('dvrEnd').value).getTime();
  if(!Number.isFinite(start)||!Number.isFinite(end)){notice('Ngày giờ không hợp lệ.',true);return;}
  const typed=$('dvrTitle').value.trim();requestSchedule(c,start,end,(typed&&typed!==c.name)?typed:(epgTitleFor(c,start,end)||typed||c.name));
 });
 $('dvrChannel').addEventListener('change',()=>{if(!$('dvrTitle').value.trim()){const c=ctx.getChannels().find(x=>x.id===$('dvrChannel').value);$('dvrTitle').value=c?.name||'';}});
 $('dvrChooseDir').addEventListener('click',async()=>{if(!usable()||busy)return;busy=true;try{const dir=await api.dvrChooseDirectory();if(dir){notice('Đã chọn thư mục ghi: '+dir);await refresh(true);}}catch(e){notice('Không chọn được nơi lưu: '+e.message,true);}finally{busy=false;}});
 $('dvrOpenDir').addEventListener('click',async()=>{if(!usable())return;try{const error=await api.dvrOpenDirectory();if(error)notice('Không mở được thư mục: '+error,true);}catch(e){notice('Không mở được thư mục: '+e.message,true);}});
 if(!api?.dvrList){$('dvrAdd').disabled=true;$('dvrChooseDir').disabled=true;$('dvrQuickToggle').disabled=true;$('dvrQuickSubmit').disabled=true;notice('Hẹn giờ ghi hình chỉ hoạt động trên Windows/macOS (Electron).',true);showQuickStatus('DVR không khả dụng (cần chạy ứng dụng desktop)','error');}
 else{updateChannels();setDefaults();quickDefaults();void refresh();setInterval(()=>{if($('page-tv')?.classList.contains('active-page')||$('page-epg')?.classList.contains('active-page')){if($('page-epg')?.classList.contains('active-page'))updateChannels();void refresh();}},5000);}
 window.IPTVDVR=Object.freeze({scheduleFromEPG,onPage:p=>{if(p==='epg'){updateChannels();void refresh();}if(p==='tv'){quickCurrent();void refresh();}}});
})();

}).call(window); } catch(error) { if(typeof window.reportError==='function')window.reportError(error);else setTimeout(()=>{throw error;},0); }
