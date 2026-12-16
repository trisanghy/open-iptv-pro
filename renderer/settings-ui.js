'use strict';
// Compact configuration UX; preserves existing input nodes and event listeners.
(() => {
 const page=document.querySelector('#page-settings'), grid=page?.querySelector('.settings-grid');
 if(!grid)return;
 const titles={uiStyleSettings:'12 phong cách đồng bộ · Compact / Comfort',backupSettings:'Sao lưu, Khôi phục và ảnh Snapshot',languageSettings:'Ngôn ngữ hiển thị',appearanceSettings:'Sáng / Tối / AMOLED · Sidebar · Bảng màu',freezeMonitorSettings:'Giám sát khung hình và link dự phòng',defaultBufferSettings:'Tua lại khi đổi kênh',epgSettingsCard:'Nguồn EPG và tự cập nhật',fullFeatureTools:'Cấu hình kiểm tra, Snapshot và thời gian tua'};
 const sections=[];
 for(const card of Array.from(grid.children)){
  if(!card.matches('article.settings-card'))continue;
  const fold=document.createElement('details');
  for(const attr of Array.from(card.attributes)) fold.setAttribute(attr.name,attr.value);
  fold.classList.add('settings-accordion');
  const summary=document.createElement('summary');summary.className='settings-accordion-heading';
  const h2=card.querySelector(':scope > h2');
  if(h2){summary.appendChild(h2);}
  else{const t=document.createElement('h2');t.textContent='Cài đặt';summary.append(t);}
  const hint=document.createElement('span');hint.className='settings-accordion-hint';
  hint.textContent=titles[card.id]||({ '🎨':'Bánh xe chọn màu, bảng màu sẵn có' })[summary.textContent.slice(0,2)]||'Nhấn để mở các tùy chọn';
  const arrow=document.createElement('span');arrow.className='settings-accordion-chevron';arrow.textContent='⌄';arrow.setAttribute('aria-hidden','true');
  summary.append(hint,arrow);
  const body=document.createElement('div');body.className='settings-accordion-content';
  while(card.firstChild)body.appendChild(card.firstChild);
  fold.append(summary,body);
  card.replaceWith(fold);
  sections.push(fold);
  fold.addEventListener('toggle',()=>{
   if(!fold.open)return;
   for(const other of sections)if(other!==fold)other.open=false;
  });
 }
 // Deliberately collapsed on each visit, but a deep link opens its target.
 function openSection(id){const target=document.getElementById(id);if(!target?.matches('.settings-accordion'))return;
  target.open=true;
  requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'smooth'}));
 }
 window.IPTVSettingsUI={openSection};
 document.getElementById('epgSettingsBtn')?.addEventListener('click',()=>setTimeout(()=>openSection('epgSettingsCard'),0));
 // Color sidebar is part of appearanceSettings, not a separate accordion.
})();

/* Trisanghy five-app ecosystem Credits — generated from ecosystem-credits.json. */
(() => {
 const apps=[{"name":"Open Media Player","repo":"open-media-player","icon":"music.note","vi":"Trình phát nhạc và quản lý thư viện","en":"Media player and library","mac":"/bin/bash -c 'set -e; p=$(mktemp); trap \"rm -f \\\"$p\\\"\" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-media-player/main/open-media-player/install-mac-stable.sh -o \"$p\"; /bin/bash \"$p\"'","win":"powershell.exe -NoProfile -Command \"& ([scriptblock]::Create((Invoke-WebRequest -UseBasicParsing 'https://raw.githubusercontent.com/trisanghy/open-media-player/main/open-media-player/install-windows-stable.ps1').Content))\"","macArch":"Apple Silicon","winArch":"x64"},{"name":"Open IPTV Pro","repo":"open-iptv-pro","icon":"tv","vi":"Xem truyền hình trực tuyến","en":"Online television","mac":"/bin/bash -c 'set -e; p=$(mktemp); trap \"rm -f \\\"$p\\\"\" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-mac-stable.sh -o \"$p\"; /bin/bash \"$p\" electron'","win":"powershell.exe -NoProfile -Command \"& ([scriptblock]::Create((Invoke-WebRequest -UseBasicParsing 'https://raw.githubusercontent.com/trisanghy/open-iptv-pro/main/scripts/install-windows-stable.ps1').Content)) -Edition electron\"","macArch":"Apple Silicon / Intel","winArch":"x64"},{"name":"Keep Screen On","repo":"keep-screen-on-apps-schedule","icon":"display","vi":"Quản lý màn hình và lịch trình","en":"Screen and schedule management","mac":"/bin/bash -c 'set -e; p=$(mktemp); trap \"rm -f \\\"$p\\\"\" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/keep-screen-on-apps-schedule/main/scripts/INSTALL_MAC_STABLE.sh -o \"$p\"; /bin/bash \"$p\"'","win":"powershell.exe -NoProfile -Command \"& ([scriptblock]::Create((Invoke-WebRequest -UseBasicParsing 'https://raw.githubusercontent.com/trisanghy/keep-screen-on-apps-schedule/main/scripts/INSTALL_WINDOWS_STABLE.ps1').Content))\"","macArch":"Apple Silicon / Intel","winArch":"x64 / ARM64"},{"name":"UE BOOM Control","repo":"ue-boom-control","icon":"speaker.wave.2","vi":"Quản lý và điều khiển loa","en":"Speaker control","mac":"/bin/bash -c 'set -e; p=$(mktemp); trap \"rm -f \\\"$p\\\"\" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/ue-boom-control/main/ue-boom-control/scripts/install-mac-stable.sh -o \"$p\"; /bin/bash \"$p\"'","win":null,"macArch":"Apple Silicon","winArch":null},{"name":"Open Clipboard Pro","repo":"open-clipboard-pro","icon":"clipboard","vi":"Lịch sử và đồng bộ clipboard","en":"Clipboard history and sync","mac":"/bin/bash -c 'set -e; p=$(mktemp); trap \"rm -f \\\"$p\\\"\" EXIT; curl -fsSL https://raw.githubusercontent.com/trisanghy/open-clipboard-pro/main/install/macos.sh -o \"$p\"; /bin/bash \"$p\" --stable'","win":"powershell.exe -NoProfile -Command \"& ([scriptblock]::Create((Invoke-WebRequest -UseBasicParsing 'https://raw.githubusercontent.com/trisanghy/open-clipboard-pro/main/install/windows.ps1').Content))\"","macArch":"Apple Silicon / Intel","winArch":"x64 / x86"}];
 const grid=document.querySelector('#page-settings .settings-grid');
 if(!grid||document.getElementById('trisanghy-ecosystem-credits'))return;
 const vi=()=>/^vi/i.test(document.documentElement.lang||navigator.language||'en');
 const t=(v,e)=>vi()?v:e;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const root=el('details');root.id='trisanghy-ecosystem-credits';root.className='settings-card settings-accordion';
 const top=el('summary',t('Credits & Khám phá ứng dụng','Credits & Discover apps'));top.className='settings-accordion-heading';
 top.style.cssText='display:list-item;box-sizing:border-box;width:100%;padding:12px;border-radius:10px;background:rgba(127,127,127,.10);border:1px solid rgba(127,127,127,.16);cursor:pointer';
 root.append(top);
 const body=el('div');body.className='settings-accordion-content';
 body.append(el('p','Developed by Trisanghy'));
 const addLink=(parent,label,url)=>{const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';parent.append(a);};
 const homes={'open-media-player':'/#du-an','open-iptv-pro':'/projects/open-iptv-pro/','keep-screen-on-apps-schedule':'/projects/open-awake/','ue-boom-control':'/ue/','open-clipboard-pro':'/projects/open-clipboard-pro/'};
 const creditsLinks=el('div');creditsLinks.style.cssText='display:flex;gap:16px;flex-wrap:wrap';addLink(creditsLinks,'GitHub','https://github.com/trisanghy');addLink(creditsLinks,t('Trang chủ','Homepage'),'https://trisanghy.github.io/');body.append(creditsLinks);
 const rows=[];
 for(const app of apps){
  const row=el('details');row.style.cssText='padding:4px 0';
  const summary=el('summary',app.name);summary.style.cssText='display:list-item;box-sizing:border-box;width:100%;padding:12px;border-radius:10px;background:rgba(127,127,127,.10);border:1px solid rgba(127,127,127,.16);cursor:pointer';
  const desc=el('small',t(app.vi,app.en));desc.style.cssText='display:block;opacity:.7;padding:3px 0 0 18px';row.append(summary);
  const content=el('div');content.style.cssText='padding:8px 0 4px 18px;display:grid;gap:8px';
  content.append(desc);addLink(content,'GitHub','https://github.com/trisanghy/'+app.repo);addLink(content,t('Trang chủ','Homepage'),'https://trisanghy.github.io'+(homes[app.repo]||'/'));
  if(app.repo==='open-iptv-pro')addLink(content,t('Mở bản Web trên điện thoại','Open mobile Web player'),'https://trisanghy.github.io/open-iptv-pro/');
  if(['ue-boom-control','open-iptv-pro'].includes(app.repo)){
   addLink(content,t('Hướng dẫn cài đặt Android / iOS','Android / iOS installation guide'),'https://github.com/trisanghy/'+app.repo+'/blob/main/'+(app.repo==='ue-boom-control'?'README.md':'docs/MOBILE_ANDROID_IOS.md'));
   content.append(el('small',app.repo==='ue-boom-control'?t('Android 8+: tải APK Stable tương thích trong Releases, mở file và làm theo thông báo hệ thống.','Android 8+: download the compatible Stable APK from Releases, open it and follow system prompts.'):t('Android: bản Mobile Beta dùng APK debug; xem hướng dẫn hoặc sử dụng bản Web.','Android: Mobile Beta uses a debug APK; follow the guide or use the Web player.')));
   content.append(el('small',t('iPhone / iPad: IPA chưa ký, cần ký và provisioning hợp lệ; không thể cài trực tiếp chỉ bằng cách mở file.','iPhone / iPad: the IPA is unsigned and requires valid signing and provisioning; opening the file does not install it.')));
  }
  const mobileHint=el('small',t('Nếu đang dùng điện thoại, hãy gửi lệnh đã sao chép sang máy tính tương ứng trước khi chạy.','If using a phone, transfer the copied command to the appropriate computer before running it.'));mobileHint.style.cssText='line-height:1.5;opacity:.8';content.append(mobileHint);
  for(const [platform,arch,command] of [['macOS · Stable',app.macArch,app.mac],['Windows · Stable',app.winArch,app.win]]){
   const label=el('strong',platform+(arch?' · '+arch:''));content.append(label);
   if(command){
    const code=el('code',command);code.style.cssText='font-size:11px;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text';code.hidden=true;content.append(code);
    const copy=el('button',t('Sao chép lệnh','Copy command'));copy.type='button';
    copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(command);copy.textContent=t('Đã sao chép','Copied');}catch{code.hidden=false;copy.textContent=t('Hãy chọn và sao chép lệnh ở trên','Select and copy the command above');}});
    content.append(copy);
    const help=el('small',platform.startsWith('macOS')?t('1. Nhấn ⌘ + Space, tìm và mở Terminal. 2. Sao chép lệnh, dán bằng ⌘ + V rồi nhấn Return. 3. Làm theo thông báo cài đặt.','1. Open Terminal via ⌘ + Space. 2. Copy the command, paste with ⌘ + V and press Return. 3. Follow the installation prompts.'):t('1. Mở Start, tìm và mở Windows PowerShell. 2. Sao chép lệnh, dán bằng Ctrl + V rồi nhấn Enter. 3. Làm theo thông báo cài đặt.','1. Open Start and search for Windows PowerShell. 2. Copy the command, paste with Ctrl + V and press Enter. 3. Follow the installation prompts.'));
    help.style.cssText='line-height:1.5;opacity:.8;white-space:normal';content.append(help);
   }else{content.append(el('small',t('Chưa phát hành trên nền tảng này','Not released on this platform')));}
  }
  const link=el('a','GitHub Releases');link.href='https://github.com/trisanghy/'+app.repo+'/releases';link.target='_blank';link.rel='noopener noreferrer';content.append(link);row.append(content);body.append(row);rows.push(row);
  row.addEventListener('toggle',()=>{if(row.open)for(const other of rows)if(other!==row)other.open=false;});
 }
 root.addEventListener('toggle',()=>{if(!root.open)for(const row of rows)row.open=false;});root.append(body);grid.append(root);
})();
