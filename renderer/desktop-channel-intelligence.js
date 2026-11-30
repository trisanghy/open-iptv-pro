'use strict';
/* Open IPTV Pro Web-only channel hub. The existing IPTVState owns channels,
 * playback, favorites and recent history; this panel never makes copies of
 * playlists or writes its own storage. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root?.document){root.OpenIPTVChannelHub=api;const boot=()=>api.mount(root);if(root.IPTVState)boot();else root.document.addEventListener('openiptv:renderer-ready',boot,{once:true});}
})(typeof window!=='undefined'?window:null,function(){
 const LIMIT=48,BATCH_SIZE=96;
 const sharedSearch=typeof require==='function'?require('./web-channel-search.js'):null;
 const langPack={
 vi:['Chọn kênh','Yêu thích','Xem gần đây','Tìm kênh…','Tất cả','Nhóm','Tất cả nhóm','Sắp xếp','Thứ tự nguồn','Tên A → Z','Tên Z → A','Xem tất cả','Kênh trước','Kênh sau','Chưa có kênh phù hợp.','Chưa có kênh yêu thích.','Chưa có lịch sử xem.','Hiển thị thêm','Dạng lưới','Dạng danh sách','Thêm yêu thích','Bỏ yêu thích','Chọn kênh để xem'],
 en:['Channels','Favorites','Recently watched','Search channels…','All','Group','All groups','Sort','Source order','Name A → Z','Name Z → A','View all','Previous channel','Next channel','No matching channels.','No favorite channels yet.','No recently watched channels.','Show more','Grid','List','Add to favorites','Remove favorite','Choose a channel to watch'],
 es:['Canales','Favoritos','Vistos recientemente','Buscar canales…','Todos','Grupo','Todos los grupos','Ordenar','Orden de origen','Nombre A → Z','Nombre Z → A','Ver todos','Canal anterior','Canal siguiente','No hay canales coincidentes.','Todavía no hay favoritos.','Sin canales recientes.','Mostrar más','Cuadrícula','Lista','Añadir a favoritos','Quitar de favoritos','Elige un canal para ver'],
 'pt-BR':['Canais','Favoritos','Assistidos recentemente','Buscar canais…','Todos','Grupo','Todos os grupos','Ordenar','Ordem da fonte','Nome A → Z','Nome Z → A','Ver todos','Canal anterior','Próximo canal','Nenhum canal encontrado.','Ainda não há favoritos.','Nenhum canal recente.','Mostrar mais','Grade','Lista','Adicionar aos favoritos','Remover dos favoritos','Escolha um canal'],
 'zh-CN':['选择频道','收藏','最近观看','搜索频道…','全部','分组','所有分组','排序','来源顺序','名称 A → Z','名称 Z → A','查看全部','上一个频道','下一个频道','没有匹配的频道。','暂无收藏频道。','暂无观看记录。','显示更多','网格','列表','加入收藏','取消收藏','选择频道观看'],
 th:['เลือกช่อง','รายการโปรด','ดูล่าสุด','ค้นหาช่อง…','ทั้งหมด','กลุ่ม','ทุกกลุ่ม','เรียงลำดับ','ตามแหล่งที่มา','ชื่อ A → Z','ชื่อ Z → A','ดูทั้งหมด','ช่องก่อนหน้า','ช่องถัดไป','ไม่พบช่องที่ตรงกัน','ยังไม่มีรายการโปรด','ไม่มีประวัติการรับชม','แสดงเพิ่มเติม','ตาราง','รายการ','เพิ่มในรายการโปรด','นำออกจากรายการโปรด','เลือกช่องเพื่อรับชม'],
 lo:['ເລືອກຊ່ອງ','ລາຍການມັກ','ເບິ່ງຫຼ້າສຸດ','ຄົ້ນຫາຊ່ອງ…','ທັງໝົດ','ກຸ່ມ','ທຸກກຸ່ມ','ຈັດລຽງ','ຕາມແຫຼ່ງ','ຊື່ A → Z','ຊື່ Z → A','ເບິ່ງທັງໝົດ','ຊ່ອງກ່ອນ','ຊ່ອງຕໍ່ໄປ','ບໍ່ພົບຊ່ອງ','ຍັງບໍ່ມີລາຍການມັກ','ບໍ່ມີປະຫວັດການເບິ່ງ','ສະແດງເພີ່ມ','ຕາຕະລາງ','ລາຍການ','ເພີ່ມລາຍການມັກ','ເອົາອອກຈາກລາຍການມັກ','ເລືອກຊ່ອງເພື່ອເບິ່ງ'],
 km:['ជ្រើសរើសប៉ុស្តិ៍','សំណព្វ','ទើបមើល','ស្វែងរកប៉ុស្តិ៍…','ទាំងអស់','ក្រុម','គ្រប់ក្រុម','តម្រៀប','តាមប្រភព','ឈ្មោះ A → Z','ឈ្មោះ Z → A','មើលទាំងអស់','ប៉ុស្តិ៍មុន','ប៉ុស្តិ៍បន្ទាប់','គ្មានប៉ុស្តិ៍ដែលត្រូវគ្នា។','មិនទាន់មានសំណព្វ។','គ្មានប្រវត្តិមើល។','បង្ហាញបន្ថែម','ក្រឡា','បញ្ជី','បន្ថែមសំណព្វ','ដកចេញពីសំណព្វ','ជ្រើសប៉ុស្តិ៍ដើម្បីមើល'],
 fr:['Choisir une chaîne','Favoris','Vus récemment','Rechercher une chaîne…','Tout','Groupe','Tous les groupes','Trier','Ordre des sources','Nom A → Z','Nom Z → A','Tout voir','Chaîne précédente','Chaîne suivante','Aucune chaîne correspondante.','Aucun favori pour le moment.','Aucune chaîne récente.','Afficher plus','Grille','Liste','Ajouter aux favoris','Retirer des favoris','Choisir une chaîne à regarder'],
 de:['Sender wählen','Favoriten','Zuletzt gesehen','Sender suchen…','Alle','Gruppe','Alle Gruppen','Sortieren','Quellreihenfolge','Name A → Z','Name Z → A','Alle anzeigen','Vorheriger Sender','Nächster Sender','Keine passenden Sender.','Noch keine Favoriten.','Keine zuletzt gesehenen Sender.','Mehr anzeigen','Raster','Liste','Zu Favoriten hinzufügen','Aus Favoriten entfernen','Sender zum Ansehen wählen'],
 it:['Scegli canale','Preferiti','Visti di recente','Cerca canali…','Tutti','Gruppo','Tutti i gruppi','Ordina','Ordine sorgente','Nome A → Z','Nome Z → A','Vedi tutti','Canale precedente','Canale successivo','Nessun canale trovato.','Nessun preferito.','Nessun canale recente.','Mostra altro','Griglia','Elenco','Aggiungi ai preferiti','Rimuovi dai preferiti','Scegli un canale'],
 ja:['チャンネル選択','お気に入り','最近視聴','チャンネルを検索…','すべて','グループ','すべてのグループ','並べ替え','ソース順','名前 A → Z','名前 Z → A','すべて見る','前のチャンネル','次のチャンネル','一致するチャンネルがありません。','お気に入りはまだありません。','視聴履歴はありません。','もっと見る','グリッド','リスト','お気に入りに追加','お気に入りから削除','チャンネルを選択'],
 ko:['채널 선택','즐겨찾기','최근 시청','채널 검색…','전체','그룹','모든 그룹','정렬','소스 순서','이름 A → Z','이름 Z → A','모두 보기','이전 채널','다음 채널','일치하는 채널 없음.','즐겨찾기가 없습니다.','최근 본 채널 없음.','더 보기','격자','목록','즐겨찾기에 추가','즐겨찾기 삭제','시청할 채널 선택'],
 ru:['Выбор канала','Избранное','Недавно смотрели','Поиск каналов…','Все','Группа','Все группы','Сортировка','По источнику','Имя A → Z','Имя Z → A','Показать все','Предыдущий канал','Следующий канал','Совпадений нет.','Нет избранных каналов.','История просмотров пуста.','Показать ещё','Сетка','Список','Добавить в избранное','Убрать из избранного','Выберите канал'],
 id:['Pilih saluran','Favorit','Baru ditonton','Cari saluran…','Semua','Grup','Semua grup','Urutkan','Urutan sumber','Nama A → Z','Nama Z → A','Lihat semua','Saluran sebelumnya','Saluran berikutnya','Tidak ada saluran cocok.','Belum ada favorit.','Belum ada riwayat tontonan.','Tampilkan lagi','Kisi','Daftar','Tambahkan favorit','Hapus favorit','Pilih saluran untuk ditonton'],
 hi:['चैनल चुनें','पसंदीदा','हाल ही में देखा','चैनल खोजें…','सभी','समूह','सभी समूह','क्रमबद्ध','स्रोत क्रम','नाम A → Z','नाम Z → A','सभी देखें','पिछला चैनल','अगला चैनल','कोई चैनल नहीं मिला।','अभी कोई पसंदीदा चैनल नहीं।','हाल में कोई चैनल नहीं देखा।','और दिखाएँ','ग्रिड','सूची','पसंदीदा में जोड़ें','पसंदीदा हटाएँ','देखने के लिए चैनल चुनें'],
 ar:['اختيار القناة','المفضلة','شوهد مؤخرًا','البحث عن قناة…','الكل','المجموعة','كل المجموعات','ترتيب','ترتيب المصادر','الاسم A → Z','الاسم Z → A','عرض الكل','القناة السابقة','القناة التالية','لا توجد قنوات مطابقة.','لا توجد قنوات مفضلة بعد.','لا توجد قنوات شوهدت مؤخرًا.','عرض المزيد','شبكة','قائمة','إضافة إلى المفضلة','إزالة من المفضلة','اختر قناة للمشاهدة']
 };
 const names=['channels','favorites','recent','search','all','group','allGroups','sort','source','az','za','viewAll','prev','next','empty','emptyFav','emptyRecent','more','grid','list','addFav','removeFav','choose'];
 const collapseLabels={vi:'Thu gọn',en:'Collapse',es:'Contraer','pt-BR':'Recolher','zh-CN':'收起',th:'ย่อ',lo:'ຫຍໍ້ລົງ',km:'បង្រួម',fr:'Réduire',de:'Einklappen',it:'Riduci',ja:'折りたたむ',ko:'접기',ru:'Свернуть',id:'Ciutkan',hi:'समेटें',ar:'طيّ'};
 function label(lang,key){
  if(key==='collapse')return collapseLabels[lang]||collapseLabels.en;
  const idx=names.indexOf(key),pack=langPack[lang]||langPack.en;
  return idx<0?'':pack[idx]||langPack.en[idx];
 }
 function norm(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
 function recent(ids,channels){return (Array.isArray(ids)?ids:[]).map(id=>channels.find(c=>c.id===id)).filter(Boolean);}
 function section(channels,tab,store,favCore,recentCore){
  if(tab==='favorites')return favCore?.visible?.(store)||[];
  if(tab==='recent')return recentCore?.visible?.(store,channels,favCore?.key)||recentCore?.select?.(store?.recentChannelIds,channels)||recent(store?.recentChannelIds,channels);
  return channels;
 }
 function category(ch,chip){return chip==='all'||norm(ch?.name).includes(norm(chip))||norm(ch?.group).includes(norm(chip));}
 function group(ch){return String(ch?.group||'Khác').replace(/\s*\|\s*Kiểm tra:.+$/i,'').trim()||'Khác';}
 function visible(channels,expanded=false){return expanded?channels:channels.slice(0,LIMIT);}
 // Only UI-relevant changes invalidate tiles. Playback saves, resize events and
 // health checks must not recreate every image/card.
 function renderSignature(channels,data,controls,language){
  return JSON.stringify([
   controls,language,
   channels.map(ch=>[ch.id,ch.name,ch.group,ch.logo,ch.url]),
   data?.favoriteKeys||[],data?.favorites||[],data?.recentChannelIds||[]
  ]);
 }
 function choose(channels,{tab='channels',search='',chip='all',groupName='',sort='source',store={},favCore,recentCore,guide=null,engine=null}={}){
  let a=section(channels,tab,store,favCore,recentCore);
  a=a.filter(ch=>(chip==='all'||category(ch,chip))&&(!groupName||group(ch)===groupName));
  const term=String(search||'').trim();
  if(term){const searchEngine=engine||(typeof window!=='undefined'?window?.OpenIPTVChannelSearch:null)||sharedSearch;
   a=searchEngine?.search?searchEngine.search(a,term,guide).channels:a.filter(ch=>norm(ch.name+' '+group(ch)).includes(norm(term)));}
  if(sort==='az')a=[...a].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:'base'}));
  else if(sort==='za')a=[...a].sort((a,b)=>b.name.localeCompare(a.name,undefined,{numeric:true,sensitivity:'base'}));
  return a;
 }
 const validImage=value=>typeof value==='string'&&value.length<2048&&/^(?:https?:\/\/|data:image\/(?:png|jpe?g|webp|gif);base64,)/i.test(value);
 const btn=(text,cls)=>{const el=document.createElement('button');el.type='button';el.className=cls||'';el.textContent=text;return el;};
 const span=(text,cls)=>{const el=document.createElement('span');el.className=cls||'';el.textContent=text;return el;};
 // The intelligence module now owns the single desktop renderer for all five
 // tabs. Keep this lightweight shell and the shared selection helpers.
 function mount(root){
  const doc=root.document,quick=doc.getElementById('quickTools');
  if(!quick||doc.getElementById('webChannelHub'))return;
  const hub=doc.createElement('section');hub.id='webChannelHub';hub.className='web-channel-hub web-hub-unified';
  hub.setAttribute('aria-label','Danh sách kênh');
  const main=doc.createElement('div');main.className='web-hub-main';
  const nav=doc.createElement('div');nav.className='web-hub-tabs';nav.setAttribute('role','tablist');
  const locale=root.OpenIPTVI18n?.getLanguage?.()||doc.documentElement.lang||'vi';
  for(const key of ['channels','favorites','recent']){
   const button=doc.createElement('button');button.type='button';button.className='web-hub-tab';
   button.dataset.tab=key;button.textContent=label(locale,key);button.setAttribute('role','tab');
   button.setAttribute('aria-selected',String(key==='channels'));button.classList.toggle('active',key==='channels');nav.append(button);
  }
  main.append(nav);hub.append(main);quick.insertAdjacentElement('afterend',hub);
 }
 return Object.freeze({LIMIT,BATCH_SIZE,visible,choose,category,section,group,label,renderSignature,mount});
});

;
'use strict';
/* Browser-local Naive Bayes channel categories and watch-based recommendations.
 * Uses the Web application's existing playlist/EPG/favorites/recents only. */
(function(root,build){
 const api=build();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root?.document){root.OpenIPTVChannelIntelligence=api;const boot=()=>api.mount(root);if(root.IPTVState)boot();else root.document.addEventListener('openiptv:renderer-ready',boot,{once:true});}
})(typeof window!=='undefined'?window:null,function(){
 const themes=['Tin tức','Thể thao','Phim','Giải trí','Thiếu nhi','Âm nhạc','Khoa học','Du lịch','Tổng hợp'];
 const sharedSearch=typeof require==='function'?require('./web-channel-search.js'):null;
 const examples={
  'Tin tức':['tin tuc thoi su ban tin','news world breaking headlines','kinh te tai chinh chung khoan','chinh tri xa hoi quoc hoi'],
  'Thể thao':['the thao bong da tennis','sports football champions league','nba bong ro dua xe','fifa world cup giai dau'],
  'Phim':['phim truyen dien anh','movie cinema drama','film action romance series','phim bo tap tinh cam'],
  'Giải trí':['giai tri gameshow showbiz','entertainment reality show','talkshow hai kich comedy','truyen hinh thuc te variety'],
  'Thiếu nhi':['thieu nhi hoat hinh tre em','kids cartoon disney','animation children nickelodeon','anime cho be'],
  'Âm nhạc':['am nhac ca nhac karaoke','music concert pop rock','mtv vpop kpop','bolero nhac tre'],
  'Khoa học':['khoa hoc cong nghe','science discovery documentary','giao duc vu tru thien nhien','education technology history'],
  'Du lịch':['du lich kham pha','travel destination tourism','am thuc van hoa dia phuong','journey travel world'],
  'Tổng hợp':['truyen hinh tong hop','general local television','vtv htv vtc channel','chuong trinh tong hop']
 };
 const skip=new Set(['kenh','channel','tv','hd','fhd','uhd','truyen','hinh','nguon','source','live']);
 const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
 const tokens=v=>(normalize(v).match(/[a-z0-9]+/g)||[]).filter(w=>w.length>1&&!skip.has(w)).slice(0,45);
 const model=(()=>{
  const vocab=new Set(),classes=new Map();
  for(const theme of themes){
   const frequencies=new Map();let count=0;
   for(const phrase of examples[theme])for(const word of tokens(phrase)){
    frequencies.set(word,(frequencies.get(word)||0)+1);vocab.add(word);count++;
   }
   classes.set(theme,{frequencies,count});
  }
  return {classes,size:vocab.size};
 })();
 function predict(text){
  const words=tokens(text);if(!words.length)return {category:'Tổng hợp',confidence:0};
  const scored=themes.map(category=>{
   const data=model.classes.get(category);let score=0;
   for(const word of words)score+=Math.log(((data.frequencies.get(word)||0)+1)/(data.count+model.size));
   return {category,score};
  }).sort((a,b)=>b.score-a.score);
  const peak=scored[0].score,total=scored.reduce((n,row)=>n+Math.exp(row.score-peak),0);
  return {category:scored[0].category,confidence:1/total};
 }
 function explicit(group){
  const text=normalize(group);
  const rules=[
   ['Tin tức',/\b(tin tuc|thoi su|news)\b/],['Thể thao',/\b(the thao|sport|sports|bong da|football)\b/],
   ['Phim',/\b(phim|movie|cinema)\b/],['Giải trí',/\b(giai tri|gameshow|entertainment)\b/],
   ['Thiếu nhi',/\b(thieu nhi|kids|cartoon)\b/],['Âm nhạc',/\b(am nhac|music|karaoke)\b/],
   ['Khoa học',/\b(khoa hoc|science|discovery|giao duc)\b/],['Du lịch',/\b(du lich|travel)\b/]
  ];
  return rules.find(([,re])=>re.test(text))?.[0]||'';
 }
 function analyse(channels,{guide=null,favorites=[],recentIds=[],clock=Date.now()}={}){
  const list=Array.isArray(channels)?channels:[];
  const current=new Map();
  if(Array.isArray(guide?.programmes))for(const p of guide.programmes){
   if(!p||typeof p.id!=='string'||!(p.start<=clock+3600000&&p.end>clock))continue;
   const previous=current.get(p.id);
   if(!previous||(p.start<=clock&&p.end>clock&&!(previous.start<=clock&&previous.end>clock)))current.set(p.id,p);
  }
  const tidy=v=>normalize(v).replace(/[^a-z0-9]/g,'').replace(/(hd|fhd)$/,'');
  const rows=list.map((channel,index)=>{
   const id=guide?.manualMappings?.[channel.id]||guide?.names?.[tidy(channel.tvgId)]||guide?.names?.[tidy(channel.name)]||channel.tvgId;
   const p=current.get(id),description=p?String(p.title||'')+' '+String(p.description||'').slice(0,80):'';
   const category=explicit(channel.group)||predict(String(channel.name||'')+' '+String(channel.name||'')+' '+String(channel.group||'')+' '+description).category;
   return {channel,index,category,hasEPG:!!p};
  });
  const byId=new Map(rows.map(r=>[String(r.channel.id),r]));
  const favIds=new Set(favorites.map(c=>String(typeof c==='string'?c:c?.id))),recent=new Map(recentIds.map((id,i)=>[String(id),i]));
  const interest=new Map();let signals=0;
  function preference(id,weight){
   const row=byId.get(String(id));if(!row)return;
   interest.set(row.category,(interest.get(row.category)||0)+weight);signals++;
  }
  for(const id of favIds)preference(id,3);
  recentIds.forEach((id,i)=>preference(id,2/(1+i*.2)));
  const recommended=rows.map(row=>{
   const id=String(row.channel.id),recentIndex=recent.get(id);
   const score=(interest.get(row.category)||0)*2+(favIds.has(id)?1.5:0)+(recentIndex===undefined?0:1/(1+recentIndex*.2))+(row.hasEPG?.25:0);
   return {...row,score};
  }).sort((a,b)=>b.score-a.score||a.index-b.index);
  return {classified:rows.slice().sort((a,b)=>themes.indexOf(a.category)-themes.indexOf(b.category)||a.index-b.index),
   recommended,byId,coldStart:signals===0};
 }
 
 // All Web channel search surfaces share the same typo, accent and EPG engine.
 // Scope by category, then retain personalized recommendation ordering.
 function filterRows(rows,{query='',selected='Tất cả',guide=null,engine=null,clock=Date.now()}={}){
  const scoped=(Array.isArray(rows)?rows:[]).filter(row=>selected==='Tất cả'||row.category===selected);
  const term=String(query||'').trim();
  if(!term)return {rows:scoped,matches:new Map(),approximate:false,usedEPG:false};
  const searchEngine=engine||(typeof window!=='undefined'?window?.OpenIPTVChannelSearch:null)||sharedSearch;
  if(!searchEngine?.search)return {rows:[],matches:new Map(),approximate:false,usedEPG:false};
  const byId=new Map(scoped.map(row=>[String(row.channel.id),row]));
  const found=searchEngine.search(scoped.map(row=>row.channel),term,guide,{
   clock,categoryFor:channel=>byId.get(String(channel.id))?.category||''
  });
  const matching=new Set(found.channels.map(channel=>String(channel.id)));
  return {rows:scoped.filter(row=>matching.has(String(row.channel.id))),
   matches:found.matches,approximate:found.approximate,usedEPG:found.usedEPG};
 }
 function rowsForTab(analysis,tab,channels,store,hub,favCore,recentCore){
  if(tab==='classification')return analysis.classified;
  if(tab==='recommended')return analysis.recommended;
  const scoped=hub.section(channels,tab,store,favCore,recentCore);
  const available=new Set(channels.map(c=>String(c.id)));
  return scoped.filter(c=>available.has(String(c.id))).map(c=>{
   const row=analysis.byId.get(String(c.id));return {...row,channel:c,category:row?.category||'Tổng hợp'};
  });
 }
 const HUB_VIEW_KEY='openiptv-web-hub-view-v1';
 const HUB_TABS=['channels','favorites','recent','recommended'];
 function cleanHubView(value){
  const v=value&&typeof value==='object'?value:{};
  return {category:themes.includes(v.category)?v.category:'Tất cả',group:typeof v.group==='string'?v.group.slice(0,512):'',sort:['source','az','za'].includes(v.sort)?v.sort:'source',view:v.view==='list'?'list':'grid',search:typeof v.search==='string'?v.search.slice(0,300):'',limit:Math.max(48,Math.min(10000,Math.floor((Number(v.limit)||48)/48)*48)),top:Math.max(0,Math.min(1000000,Number(v.top)||0)),options:v.options===true};
 }
 function readHubView(storage){
  let raw={};try{raw=JSON.parse(storage.getItem(HUB_VIEW_KEY)||'{}')||{};}catch{}
  return {tab:HUB_TABS.includes(raw.tab)?raw.tab:'channels',tabs:Object.fromEntries(HUB_TABS.map(key=>[key,cleanHubView(key==='channels'&&raw.tab==='classification'?raw.tabs?.classification||raw.tabs?.channels:raw.tabs?.[key])]))};
 }
 // Reconcile by stable node identity; don't detach cards already in place.
 function reconcileNodes(host,desired){
  const wanted=new Set(desired);
  for(const node of [...host.children])if(!wanted.has(node))node.remove();
  let cursor=host.firstElementChild;
  for(const node of desired){
   if(node===cursor){cursor=cursor.nextElementSibling;continue;}
   host.insertBefore(node,cursor);
  }
 }
 // Custom themed listbox avoids native select popovers competing with
 // fullscreen spatial navigation. The native select remains a hidden model.
 function createFilterPicker(root,hub,select,closeOthers){
  const doc=root.document,wrap=doc.createElement('div'),trigger=doc.createElement('button'),menu=doc.createElement('div');
  wrap.className='web-hub-select-wrap';trigger.type='button';trigger.className='web-hub-select-trigger';
  trigger.setAttribute('aria-label',select.getAttribute('aria-label')||'Bộ lọc');
  trigger.setAttribute('role','combobox');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
  menu.className='web-hub-select-menu';menu.id=select.id?select.id+'Menu':'webHubViewMenu';menu.setAttribute('role','listbox');menu.setAttribute('aria-label',trigger.getAttribute('aria-label'));menu.hidden=true;
  trigger.setAttribute('aria-controls',menu.id);
  select.hidden=true;select.tabIndex=-1;wrap.append(select,trigger);hub.append(menu);
  let opened=false,index=0,choices=[];
  function sync(){
   const opt=select.options[select.selectedIndex],label=opt?.textContent||'';
   if(trigger.textContent!==label)trigger.textContent=label;
  }
  function highlight(){
   for(let i=0;i<menu.children.length;i++){const el=menu.children[i];el.classList.toggle('highlight',i===index);el.setAttribute('aria-selected',String(choices[i]?.value===select.value));}
   const el=menu.children[index];if(el){trigger.setAttribute('aria-activedescendant',el.id);const a=el.getBoundingClientRect(),b=menu.getBoundingClientRect();if(a.top<b.top)menu.scrollTop+=a.top-b.top;else if(a.bottom>b.bottom)menu.scrollTop+=a.bottom-b.bottom;}
  }
  function position(){
   const a=trigger.getBoundingClientRect(),b=hub.getBoundingClientRect();
   const roomBelow=Math.max(0,b.bottom-a.bottom-6),roomAbove=Math.max(0,a.top-b.top-6),above=roomBelow<150&&roomAbove>roomBelow;
   const height=Math.max(42,Math.min(260,above?roomAbove:roomBelow)),width=Math.min(Math.max(150,a.width),Math.max(0,b.width-12));
   menu.style.width=width+'px';menu.style.maxHeight=height+'px';
   menu.style.left=Math.max(6,Math.min(a.left-b.left,b.width-width-6))+'px';
   menu.style.top=above?'auto':(a.bottom-b.top+4)+'px';menu.style.bottom=above?(b.bottom-a.top+4)+'px':'auto';
  }
  function close(restore=false){
   if(!opened)return;opened=false;menu.hidden=true;trigger.dataset.hubSelectOpen='false';trigger.setAttribute('aria-expanded','false');trigger.removeAttribute('aria-activedescendant');if(restore)trigger.focus({preventScroll:true});hub.dispatchEvent(new Event('openiptv:filter-picker-closed'));
  }
  function choose(i){
   const option=choices[i];if(!option)return;
   close(true);
   if(select.value!==option.value){select.value=option.value;sync();select.dispatchEvent(new Event('change',{bubbles:true}));}
  }
  function open(){
   closeOthers();choices=[...select.options].filter(o=>!o.disabled);if(!choices.length)return;
   index=Math.max(0,choices.findIndex(o=>o.value===select.value));
   const fragment=doc.createDocumentFragment();
   for(const [i,opt] of choices.entries()){const el=doc.createElement('div');el.id=menu.id+'-'+i;el.className='web-hub-select-option';el.setAttribute('role','option');el.textContent=opt.textContent;el.addEventListener('click',()=>choose(i));fragment.append(el);}
   menu.replaceChildren(fragment);opened=true;trigger.dataset.hubSelectOpen='true';trigger.setAttribute('aria-expanded','true');menu.hidden=false;position();trigger.focus({preventScroll:true});highlight();
  }
  trigger.addEventListener('click',()=>opened?close():open());
  // Window capture runs before the fullscreen document capture and player shortcuts,
  // even on browsers that retarget key events to body in fullscreen.
  let suppressSpaceUp=false;
  root.addEventListener('keydown',e=>{
   if(!opened||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
   if(e.key==='Tab'){close();return;}
   if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End','Enter',' ','Escape'].includes(e.key))return;
   e.preventDefault();e.stopImmediatePropagation();
   if(e.key==='Escape'||e.key==='ArrowLeft'||e.key==='ArrowRight'){close(true);return;}
   if(e.key==='Enter'||e.key===' '){if(!e.repeat){suppressSpaceUp=e.key===' ';choose(index);}return;}
   index=e.key==='Home'?0:e.key==='End'?choices.length-1:Math.max(0,Math.min(choices.length-1,index+(e.key==='ArrowDown'?1:-1)));highlight();
  },true);
  root.addEventListener('keyup',e=>{if(e.key===' '&&suppressSpaceUp){suppressSpaceUp=false;e.preventDefault();e.stopImmediatePropagation();}},true);
  menu.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault();});
  doc.addEventListener('pointerdown',e=>{if(opened&&!wrap.contains(e.target)&&!menu.contains(e.target))close();},true);
  doc.addEventListener('focusin',e=>{if(opened&&!wrap.contains(e.target)&&!menu.contains(e.target))close();});
  root.addEventListener('resize',()=>{if(opened)position();},{passive:true});
  return {wrap,sync,close,isOpen:()=>opened};
 }
 function mount(root){
  const doc=root.document,hub=doc.getElementById('webChannelHub'),nav=hub?.querySelector('.web-hub-tabs');
  const main=hub?.querySelector('.web-hub-main');
  if(!hub||!nav||!main||doc.getElementById('webChannelIntelligence'))return;
  const button=(value,cls)=>{const el=doc.createElement('button');el.type='button';el.className=cls;el.textContent=value;return el;};
  const hubCore=root.OpenIPTVChannelHub;if(!hubCore)return;
  const tabs=Object.fromEntries([...nav.querySelectorAll('[data-tab]')].map(b=>[b.dataset.tab,b]));
  for(const [key,title] of [['recommended','Kênh gợi ý']]){
   const b=button(title,'web-hub-tab');tabs[key]=b;b.dataset.tab=key;b.setAttribute('role','tab');b.setAttribute('aria-selected','false');nav.append(b);
  }
  const panel=doc.createElement('section');panel.id='webChannelIntelligence';panel.className='web-ai-panel';panel.hidden=false;
  const hint=doc.createElement('p');hint.className='web-ai-hint';
  const info=doc.createElement('div');info.className='web-hub-info';
  const count=doc.createElement('small');count.className='web-hub-count';count.setAttribute('role','status');info.append(hint,count);
  const bar=doc.createElement('div');bar.className='web-ai-bar';
  const search=doc.createElement('input');search.type='search';search.placeholder='Tìm kênh / chương trình EPG…';search.setAttribute('aria-label','Tìm kênh không dấu, sửa lỗi gõ và tìm chương trình EPG');search.setAttribute('aria-describedby','webAiSearchFeedback');search.autocomplete='off';
  bar.append(search);
  const feedback=doc.createElement('small');feedback.id='webAiSearchFeedback';feedback.className='web-ai-search-feedback';feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
  const chips=doc.createElement('div');chips.className='web-ai-chips';
  const options=doc.createElement('details');options.className='web-hub-options';
  const summary=doc.createElement('summary');summary.textContent='Bộ lọc khác';
  const controls=doc.createElement('div');controls.className='web-hub-controls';
  const groups=doc.createElement('select');groups.id='webHubGroup';groups.setAttribute('aria-label','Nhóm M3U');
  const sortSelect=doc.createElement('select');sortSelect.id='webHubSort';sortSelect.setAttribute('aria-label','Sắp xếp');
  for(const key of ['source','az','za']){const o=doc.createElement('option');o.value=key;sortSelect.append(o);}
  const viewSelect=doc.createElement('select');viewSelect.setAttribute('aria-label','Kiểu hiển thị');
  for(const key of ['grid','list']){const o=doc.createElement('option');o.value=key;viewSelect.append(o);}
  const filterPickers=[];
  const closeFilterPickers=()=>{for(const p of filterPickers)p.close();};
  for(const select of [groups,sortSelect,viewSelect]){
   const p=createFilterPicker(root,hub,select,closeFilterPickers);filterPickers.push(p);controls.append(p.wrap);
  }
  options.append(summary,controls);
  const grid=doc.createElement('div');grid.className='web-ai-grid';
  const more=button('Hiển thị thêm','web-hub-more');
  panel.append(info,bar,feedback,chips,options,grid,more);main.append(panel);
  const state=()=>root.IPTVState,store=()=>state()?.getStore?.()||{};
  const favorites=()=>root.OpenIPTVFavorites?.visible?.(store())||[];
  let active='channels',selected='Tất cả',limit=48,analysis=null,timer=null,version='',renderSerial=0,inputTimer=null,lastGuide=null,lastRenderKey='',groupName='',sort='source',view='grid';
  const remembered=readHubView({getItem:key=>root.localStorage.getItem(key)});
  let restoreTop=null,scrollSaveTimer=null,lastCardsKey='',lastChipsKey='',lastGroupsKey='';
  const cardCache=new Map();
  function applyRemembered(tab){
   const v=remembered.tabs[tab];active=tab;selected=v.category;groupName=v.group;sort=v.sort;view=v.view;search.value=v.search;limit=v.limit;options.open=v.options;restoreTop=v.top;
  }
  function remember(){
   remembered.tab=active;
   remembered.tabs[active]=cleanHubView({category:selected,group:groupName,sort,view,search:search.value,limit,top:restoreTop??grid.scrollTop,options:options.open});
   try{root.localStorage.setItem(HUB_VIEW_KEY,JSON.stringify(remembered));}catch{}
  }
  function resetScroll(){restoreTop=0;grid.scrollTop=0;}
  applyRemembered(remembered.tab);
  const locale=()=>root.OpenIPTVI18n?.getLanguage?.()||doc.documentElement.lang||'vi';
  function tabText(key){if(key!=='classification'&&key!=='recommended')return hubCore.label(locale(),key);return locale()==='vi'?(key==='classification'?'Phân loại kênh':'Kênh gợi ý'):(key==='classification'?'AI categories':'Recommended');}
  function syncTabState(){
   panel.hidden=false;
   for(const [key,b]of Object.entries(tabs)){const label=tabText(key);if(b.textContent!==label)b.textContent=label;b.classList.toggle('active',active===key);b.setAttribute('aria-selected',String(active===key));}

  }
  function activate(next){
   if(!tabs[next]||active===next)return;
   closeFilterPickers();remember();++renderSerial;
   if(timer){root.clearTimeout(timer);timer=null;}
   if(inputTimer){root.clearTimeout(inputTimer);inputTimer=null;}
   applyRemembered(next);lastRenderKey='';grid.scrollTop=0;remember();
   grid.removeAttribute('aria-busy');
   syncTabState();
   if(active)render();
  }
  nav.addEventListener('click',event=>{
   const tab=event.target.closest('[data-tab]');if(tab)activate(tab.dataset.tab);
  });
  const visible=()=>!doc.hidden&&(!!hub.closest('#fsChannelsPanel:not([hidden])')||(doc.getElementById('page-tv')?.classList.contains('active-page')));
  function invalidate(){++renderSerial;lastRenderKey='';grid.removeAttribute('aria-busy');if(timer){root.clearTimeout(timer);timer=null;}if(inputTimer){root.clearTimeout(inputTimer);inputTimer=null;}}
  function schedule(){
   if(!visible()||timer||filterPickers.some(p=>p.isOpen()))return;
   timer=root.setTimeout(()=>{timer=null;render();},60);
  }
  function card(row,match=null){
   const c=row.channel,id=String(c.id),signature=JSON.stringify([c.name,c.logo]);
   let cached=cardCache.get(id);
   if(cached&&cached.signature===signature){
    const {tile,category,play,star}=cached;
    cached.channel=c;category.textContent!==row.category&&(category.textContent=row.category);
    const marked=!!root.OpenIPTVFavorites?.has?.(store(),c);
    const glyph=marked?'★':'☆';if(star.textContent!==glyph)star.textContent=glyph;
    star.classList.toggle('marked',marked);star.setAttribute('aria-pressed',String(marked));
    const text=match?.programme?'EPG: '+match.programme+(match.type==='near-epg'?' · gần đúng':''):'';
    if(text){if(!cached.epg){cached.epg=doc.createElement('small');cached.epg.className='web-ai-programme';play.append(cached.epg);}if(cached.epg.textContent!==text){cached.epg.textContent=text;cached.epg.title=text;}}
    else if(cached.epg){cached.epg.remove();cached.epg=null;}
    tile.classList.toggle('current',c.id===state()?.getCurrent?.()?.id);return tile;
   }
   const tile=doc.createElement('div');tile.className='web-hub-tile web-ai-tile';tile.dataset.channelId=String(c.id);tile.classList.toggle('current',c.id===state()?.getCurrent?.()?.id);
   const play=button('','web-hub-play');play.setAttribute('aria-label','Phát '+c.name);
   const art=doc.createElement('span');art.className='web-hub-art';art.textContent=String(c.name||'TV').slice(0,3).toUpperCase();
   if(typeof c.logo==='string'&&/^https?:\/\//i.test(c.logo)){
    const img=doc.createElement('img');img.alt='';img.loading='eager';img.decoding='async';img.referrerPolicy='no-referrer';
    img.onerror=()=>{if(img.parentNode===art)art.textContent=String(c.name||'TV').slice(0,3).toUpperCase();};
    art.replaceChildren(img);img.src=c.logo;
   }
   const name=doc.createElement('span');name.className='web-hub-name';name.textContent=c.name;
   const category=doc.createElement('small');category.className='web-ai-category';category.textContent=row.category;
   play.append(art,name,category);
   let epg=null;if(match?.programme){epg=doc.createElement('small');epg.className='web-ai-programme';epg.textContent='EPG: '+match.programme+(match.type==='near-epg'?' · gần đúng':'');epg.title=epg.textContent;play.append(epg);}
   play.addEventListener('click',()=>{void state()?.playChannel?.(c.id);doc.dispatchEvent(new CustomEvent('openiptv:hub-channel-selected',{detail:{id:c.id}}));});
   tile.append(play);
   const isFav=()=>root.OpenIPTVFavorites?.has?.(store(),cardCache.get(id)?.channel||c);
   const marked=!!isFav();const star=button(marked?'★':'☆','web-hub-favorite'+(marked?' marked':''));
   star.setAttribute('aria-label','Yêu thích '+c.name);star.setAttribute('aria-pressed',String(marked));star.addEventListener('click',()=>{
    const f=root.OpenIPTVFavorites,s=store(),beforeKeys=[...(s.favoriteKeys||[])],beforeURLs=[...(s.favorites||[])];
    if(!f?.toggle||!Array.isArray(s.favoriteKeys))return;
    f.toggle(s,cardCache.get(id)?.channel||c);
    if(state()?.save?.()===false){s.favoriteKeys=beforeKeys;s.favorites=beforeURLs;return;}
    state()?.render?.(true);schedule();
   });
   tile.append(star);cardCache.set(id,{signature,channel:c,tile,play,category,star,epg});return tile;
  }
  function render(){
   if(!visible()||filterPickers.some(p=>p.isOpen()))return;
   syncTabState();
   const channels=state()?.getChannels?.()||[],s=store(),guide=root.IPTVExtras?.getGuide?.()||null,history=(root.OpenIPTVRecentChannels?.visible?.(s,channels,root.OpenIPTVFavorites?.key)||[]).map(c=>c.id);
   const fav=favorites(),programmes=guide?.programmes||[];
   const key=JSON.stringify([channels.map(c=>[c.id,c.name,c.group,c.tvgId,c.logo]),fav.map(c=>c.id),history,
    programmes.length,programmes[0]?.title,programmes[programmes.length-1]?.title,guide?.manualMappings,guide?.offsetMinutes,Math.floor(Date.now()/1800000)]);
   if(!analysis||version!==key||lastGuide!==guide){
    analysis=analyse(channels,{guide,favorites:fav,recentIds:history});version=key;lastGuide=guide;lastRenderKey='';
   }
   const renderKey=JSON.stringify([key,active,selected,limit,search.value,locale(),groupName,sort,view]);
   if(renderKey===lastRenderKey){
    for(const tile of grid.querySelectorAll('[data-channel-id]'))tile.classList.toggle('current',tile.dataset.channelId===String(state()?.getCurrent?.()?.id));
    if(restoreTop!==null&&!grid.hasAttribute('aria-busy')&&grid.querySelector('.web-hub-play')){grid.scrollTop=restoreTop;restoreTop=null;remember();}
    doc.dispatchEvent(new CustomEvent('openiptv:hub-rendered'));return;
   }
   lastRenderKey=renderKey;
   hint.textContent=active==='channels'?'Chọn kênh để phát · Tìm theo tên kênh hoặc chương trình EPG.':active==='favorites'?'Các kênh đã đánh dấu yêu thích.':active==='recent'?'Các kênh đã xem gần đây.':active==='classification'?'Naive Bayes phân loại theo tên kênh, nhóm M3U và chương trình EPG.':
    analysis.coldStart?'Gợi ý khám phá · Chưa đủ lịch sử xem và yêu thích để cá nhân hóa.':'Kênh đề xuất dựa trên yêu thích, lịch sử xem và chủ đề tương tự.';
   let rows=rowsForTab(analysis,active,channels,s,hubCore,root.OpenIPTVFavorites,root.OpenIPTVRecentChannels);
   const groupNames=[...new Set(rows.map(row=>hubCore.group(row.channel)))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
   if(rows.length&&!groupNames.includes(groupName))groupName='';
   const groupsKey=JSON.stringify([locale(),groupNames]);if(groupsKey!==lastGroupsKey){lastGroupsKey=groupsKey;const fragment=doc.createDocumentFragment();for(const key of ['',...groupNames]){const o=doc.createElement('option');o.value=key;o.textContent=key||hubCore.label(locale(),'allGroups');fragment.append(o);}groups.replaceChildren(fragment);}
   groups.value=groupName;sortSelect.value=sort;viewSelect.value=view;
   for(const opt of [...sortSelect.options,...viewSelect.options]){const label=hubCore.label(locale(),opt.value);if(opt.textContent!==label)opt.textContent=label;}
   for(const p of filterPickers)p.sync();
   if(groupName)rows=rows.filter(row=>hubCore.group(row.channel)===groupName);
   if(sort!=='source')rows=[...rows].sort((a,b)=>(sort==='az'?1:-1)*String(a.channel.name).localeCompare(String(b.channel.name),undefined,{numeric:true,sensitivity:'base'}));
   if(rows.length&&selected!=='Tất cả'&&!rows.some(row=>row.category===selected))selected='Tất cả';
   grid.classList.toggle('list-mode',view==='list');
   const chipItems=['Tất cả',...themes.filter(t=>rows.some(r=>r.category===t))],chipsKey=JSON.stringify(chipItems);
   if(chipsKey!==lastChipsKey){lastChipsKey=chipsKey;chips.replaceChildren();
   for(const item of chipItems){
    const chip=button(item,'web-hub-chip'+(item===selected?' active':''));
    chip.setAttribute('aria-pressed',String(item===selected));chip.addEventListener('click',()=>{selected=item;limit=48;resetScroll();remember();render();});
    chip.dataset.category=item;chips.append(chip);
   }}
   for(const chip of chips.children){const on=chip.dataset.category===selected;chip.classList.toggle('active',on);chip.setAttribute('aria-pressed',String(on));}
   const matches=filterRows(rows,{query:search.value,selected,guide,engine:root.OpenIPTVChannelSearch});
   const filtered=matches.rows;
   count.textContent=Math.min(limit,filtered.length)+' / '+filtered.length+' '+(locale()==='vi'?'kênh':'channels');
   feedback.textContent=search.value.trim()?(matches.approximate?'Đã sửa lỗi gõ · Kết quả gần đúng.':matches.usedEPG?'Tìm thấy chương trình trong EPG.':filtered.length?'':(programmes.length?'Không có kết quả phù hợp.':'Chưa có EPG khớp; chỉ tìm được theo tên kênh và nhóm.')):'';
   const prevTop=restoreTop??grid.scrollTop;
   const displayed=filtered.slice(0,limit);
   const favIds=new Set(fav.map(ch=>String(ch.id)));
   const cardsKey=JSON.stringify([active,displayed.map(row=>[row.channel.id,row.channel.name,row.channel.logo,row.category,favIds.has(String(row.channel.id)),matches.matches.get(String(row.channel.id))]),view]);
   grid.dataset.totalChannels=String(filtered.length);
   more.hidden=filtered.length<=limit;more.textContent='Hiển thị thêm ('+Math.min(48,Math.max(0,filtered.length-limit))+')';
   if(cardsKey===lastCardsKey&&!grid.hasAttribute('aria-busy')){
    for(const tile of grid.querySelectorAll('[data-channel-id]'))tile.classList.toggle('current',tile.dataset.channelId===String(state()?.getCurrent?.()?.id));
    if(restoreTop!==null){grid.scrollTop=prevTop;restoreTop=null;remember();}
    doc.dispatchEvent(new CustomEvent('openiptv:hub-rendered'));return;
   }
   restoreTop=prevTop;
   const desired=[];
   if(!filtered.length){
    const empty=doc.createElement('p');empty.className='web-hub-empty';
    empty.textContent=channels.length?'Không có kênh phù hợp.':'Chưa có kênh. Hãy nhập danh sách M3U để bắt đầu.';desired.push(empty);
   }
   const token=++renderSerial;let index=0,end=Math.min(limit,filtered.length);
   grid.setAttribute('aria-busy',String(end>0));
   function batch(){
    if(token!==renderSerial||!visible())return;
    const stop=Math.min(index+48,end);
    for(;index<stop;index++)desired.push(card(filtered[index],matches.matches.get(String(filtered[index].channel.id))));
    if(index<end)root.requestAnimationFrame?root.requestAnimationFrame(batch):root.setTimeout(batch,0);
    else{
     const previousFocus=doc.activeElement?.closest('.web-hub-tile')?.dataset.channelId;
     const restoreFocus=previousFocus&&grid.contains(doc.activeElement);
     reconcileNodes(grid,desired);lastCardsKey=cardsKey;
     if(cardCache.size>1600){for(const [id,entry] of cardCache){if(!entry.tile.isConnected)cardCache.delete(id);if(cardCache.size<=1600)break;}}
     for(const tile of grid.querySelectorAll('[data-channel-id]'))tile.classList.toggle('current',tile.dataset.channelId===String(state()?.getCurrent?.()?.id));
     grid.scrollTop=prevTop;grid.removeAttribute('aria-busy');
     if(restoreFocus){const target=[...grid.querySelectorAll('[data-channel-id]')].find(x=>x.dataset.channelId===previousFocus)?.querySelector('.web-hub-play');(target||grid.querySelector('.web-hub-play'))?.focus({preventScroll:true});}
     if(filtered.length){restoreTop=null;remember();}
     doc.dispatchEvent(new CustomEvent('openiptv:hub-rendered'));
    }
   }
   batch();
  }
  search.addEventListener('input',()=>{limit=48;resetScroll();remember();if(inputTimer)root.clearTimeout(inputTimer);inputTimer=root.setTimeout(()=>{inputTimer=null;render();},110);});
  more.addEventListener('click',()=>{limit+=48;remember();render();});
  groups.addEventListener('change',()=>{groupName=groups.value;limit=48;resetScroll();remember();render();});
  sortSelect.addEventListener('change',()=>{sort=sortSelect.value;limit=48;resetScroll();remember();render();});
  viewSelect.addEventListener('change',()=>{view=viewSelect.value;resetScroll();remember();render();});
  hub.addEventListener('openiptv:filter-picker-closed',schedule);
  options.addEventListener('toggle',()=>{if(!options.open)closeFilterPickers();remember();});
  grid.addEventListener('scroll',()=>{if(restoreTop!==null||grid.hasAttribute('aria-busy')||!visible())return;if(scrollSaveTimer!==null)root.clearTimeout(scrollSaveTimer);scrollSaveTimer=root.setTimeout(()=>{scrollSaveTimer=null;if(restoreTop===null&&visible())remember();},120);},{passive:true});
  root.addEventListener('pagehide',remember);
  doc.addEventListener('openiptv:hub-before-move',()=>{closeFilterPickers();if(visible()&&restoreTop===null){restoreTop=grid.scrollTop;remember();}});
  doc.addEventListener('openiptv:hub-location',()=>{if(!visible()){invalidate();return;}if(grid.hasAttribute('aria-busy'))invalidate();render();});
  doc.addEventListener('openiptv:local-saved',schedule);
  root.addEventListener('openiptv:favorites-changed',schedule);
  doc.addEventListener('openiptv:languagechange',()=>{syncTabState();schedule();});
  doc.addEventListener('openiptv:routechange',e=>{if(e.detail?.page==='tv')schedule();else{closeFilterPickers();invalidate();}});
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden){closeFilterPickers();invalidate();}else schedule();});
  root.addEventListener('resize',()=>{if(visible())schedule();else invalidate();},{passive:true});
  root.setInterval(()=>{if(visible())schedule();},60000);
  syncTabState();schedule();
 }
 return Object.freeze({themes,normalize,tokens,predict,explicit,analyse,filterRows,rowsForTab,cleanHubView,readHubView,reconcileNodes,createFilterPicker,mount});
});

;(()=>{if(typeof window==='undefined')return;const w=window,doc=w.document,$=id=>doc.getElementById(id);
 function spatialIndex(rects,index,key){
  if(!rects.length)return -1;
  if(index<0||index>=rects.length)return 0;
  const a=rects[index],horizontal=key==='ArrowLeft'||key==='ArrowRight',sign=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
  const aw=a.width||a.height||1,ah=a.height||1;
  const candidates=[];
  for(let i=0;i<rects.length;i++){
   if(i===index)continue;
   const b=rects[i],bw=b.width||b.height||1,bh=b.height||1,dx=b.x-a.x,dy=b.y-a.y;
   const primary=(horizontal?dx:dy)*sign;
   if(primary<2)continue;
   const cross=Math.abs(horizontal?dy:dx);
   const crossHalf=horizontal?(ah+bh)/2:(aw+bw)/2;
   if(horizontal&&cross>=crossHalf-1)continue;
   // Up/down prefers the immediately adjacent visual row, even if its
   // controls are narrower than the channel grid or the full-width search.
   const gap=Math.max(0,primary-(horizontal?aw+bw:ah+bh)/2);
   candidates.push({i,gap,primary,cross,overlap:cross<crossHalf});
  }
  if(!candidates.length)return index;
  const minGap=Math.min(...candidates.map(x=>x.gap));
  const row=candidates.filter(x=>x.gap<=minGap+10);
  row.sort((x,y)=>Number(y.overlap)-Number(x.overlap)||x.cross-y.cross||x.primary-y.primary||x.i-y.i);
  return row[0].i;
 }

function boot(){const box=$('playerBox'),bar=$('fullscreenUX'),epg=$('fsWebEPG')||$('fsEPG');if(!box||!bar||!epg||$('fsChannelsBtn'))return;
const active=()=>doc.fullscreenElement===box;
const channel=doc.createElement('button');channel.type='button';channel.id='fsChannelsBtn';channel.className='fs-web-button fs-web-action';channel.textContent='Chuyển kênh';channel.setAttribute('aria-expanded','false');channel.setAttribute('aria-controls','fsChannelsPanel');epg.after(channel);
const group=epg.closest('.fs-web-actions');if(group)group.before(epg);epg.classList.add('desktop-fs-epg');epg.setAttribute('aria-label','EPG · Lịch phát sóng');epg.innerHTML='<span class="fs-epg-now"><b id="fsEpgNowName">Chưa có EPG</b><span id="fsEpgNowTime"></span></span><span id="fsEpgLiveProgress" hidden><progress id="fsEpgLiveTrack" max="100" value="0"></progress><span class="fs-epg-labels"><span id="fsEpgLiveElapsed"></span><span id="fsEpgLiveRemaining"></span></span></span><small id="fsEpgNextName" hidden></small>';
const update=()=>{
 if(!active())return;
 const text=(...ids)=>ids.map(id=>$(id)?.textContent||'').find(Boolean)||'';
 const set=(id,value)=>{const el=$(id);if(el&&el.textContent!==value)el.textContent=value;};
 const currentName=text('epgNowName','ipvpNowTitle'),nextName=text('epgNextName','ipvpNextTitle');
 const title=(name,detail)=>[name,detail].filter(Boolean).join(' · ');
 set('fsEpgNowName',title(currentName,text('epgNowDescription'))||'Chưa có EPG');
 set('fsEpgNowTime',text('epgNowTime','ipvpNowTime'));
 set('fsEpgNextName',nextName?'Tiếp: '+title(nextName,text('epgNextDescription')):'');
 const track=$('epgLiveTrack'),p=$('epgLiveProgress');
 $('fsEpgLiveProgress').hidden=!track||!p||p.hidden;$('fsEpgLiveTrack').value=Number(track?.value)||0;
 $('fsEpgNextName').hidden=!nextName||text('epgNextTime','ipvpNextTime')==='—';
 let item=null;try{const guide=w.IPTVExtras?.getGuide?.(),ch=w.IPTVState?.getCurrent?.();if(guide&&ch)item=w.IPTVGuide?.current?.(guide,ch,Date.now())?.now;}catch{}
 const now=Date.now(),valid=item&&Number.isFinite(item.start)&&Number.isFinite(item.end)&&item.start<=now&&now<item.end;
 const format=minutes=>minutes>=60?Math.floor(minutes/60)+' giờ '+minutes%60+' phút':minutes+' phút';
 set('fsEpgLiveElapsed',valid?'Đã phát '+format(Math.floor((now-item.start)/60000)):'');
 set('fsEpgLiveRemaining',valid?'Còn '+format(Math.ceil((item.end-now)/60000)):'');
};
if(typeof MutationObserver==='function'){const ob=new MutationObserver(update);for(const id of ['epgNowName','epgNowTime','epgNowDescription','epgLiveProgress','epgNextName','epgNextDescription','ipvpNowTitle','ipvpNowTime','ipvpNextTitle','ipvpNextTime']){const el=$(id);if(el)ob.observe(el,{childList:true,subtree:true,characterData:true,attributes:true});}}
doc.addEventListener('fullscreenchange',update);doc.addEventListener('openiptv:media-info',update);w.setInterval(update,15000);update();
const picker=doc.createElement('section');picker.id='fsChannelsPanel';picker.hidden=true;picker.className='fs-channel-dialog';picker.setAttribute('role','dialog');picker.setAttribute('aria-modal','true');picker.setAttribute('aria-label','Chuyển kênh');picker.innerHTML='<div class="fs-channel-dialog-inner"><header><b>Chuyển kênh</b><button id="fsChannelsClose" type="button" aria-label="Đóng">×</button></header><div id="fsChannelHubHost"></div></div>';box.append(picker);const host=$('fsChannelHubHost');let home=null,focusPending=false,editing=null;
  const focusInGrid=target=>{
   if(!target)return;target.focus({preventScroll:true});
   for(const area of [target.closest('.web-ai-grid'),target.closest('#webChannelIntelligence'),target.closest('.web-ai-chips'),target.closest('.web-hub-tabs')]){
    if(!area)continue;
    const a=target.getBoundingClientRect(),b=area.getBoundingClientRect();
    if(a.top<b.top)area.scrollTop+=a.top-b.top;
    else if(a.bottom>b.bottom)area.scrollTop+=a.bottom-b.bottom;
    if(a.left<b.left)area.scrollLeft+=a.left-b.left;
    else if(a.right>b.right)area.scrollLeft+=a.right-b.right;
   }
  };
  const focusCard=()=>{
   if(picker.hidden||!focusPending)return;
   const grid=host.querySelector('.web-ai-grid'),bounds=grid?.getBoundingClientRect();
   const cards=[...host.querySelectorAll('.web-hub-play')].filter(b=>{const r=b.getBoundingClientRect();return bounds&&r.bottom>bounds.top&&r.top<bounds.bottom;});
   const target=cards.find(b=>b.closest('.current'))||cards[0]||host.querySelector('.web-hub-play');
   if(target){focusPending=false;focusInGrid(target);}
   else host.querySelector('.web-hub-tab.active')?.focus({preventScroll:true});
  };
  const sizePicker=()=>{picker.style.setProperty('--fs-toolbar-reserve',Math.ceil(bar.getBoundingClientRect().height+10)+'px');};
  function moveHub(open){
   const hub=$('webChannelHub');if(!hub||!host)return;
   const grid=hub.querySelector('.web-ai-grid'),top=grid?.scrollTop||0;
   doc.dispatchEvent(new CustomEvent('openiptv:hub-before-move'));
   if(open&&!home){home=doc.createComment('channel hub home');hub.before(home);host.append(hub);}
   else if(!open&&home){home.replaceWith(hub);home=null;}
   if(grid)grid.scrollTop=top;
   doc.dispatchEvent(new CustomEvent('openiptv:hub-location',{detail:{fullscreen:open}}));
  }

function closeOrOpen(name){const wasOpen=!picker.hidden;if(name!=='fsChannelsPanel'&&home){focusPending=false;editing=null;doc.dispatchEvent(new CustomEvent('openiptv:hub-before-move'));picker.hidden=true;moveHub(false);}picker.hidden=name!=='fsChannelsPanel';channel.setAttribute('aria-expanded',String(!picker.hidden));if(!picker.hidden&&!home){sizePicker();focusPending=true;moveHub(true);focusCard();}else if(wasOpen&&picker.hidden&&active())channel.focus({preventScroll:true});box.classList.remove('player-idle');}
channel.addEventListener('click',()=>{if(!active())return;closeOrOpen(picker.hidden?'fsChannelsPanel':'');});$('fsChannelsClose').addEventListener('click',()=>closeOrOpen(''));picker.addEventListener('click',e=>{if(e.target===picker)closeOrOpen('');});doc.addEventListener('openiptv:hub-channel-selected',()=>{if(!picker.hidden)closeOrOpen('');});doc.addEventListener('fullscreenchange',()=>{if(!active()&&!picker.hidden)closeOrOpen('');});doc.addEventListener('pointerdown',e=>{if(!picker.hidden&&!picker.contains(e.target)&&!channel.contains(e.target))closeOrOpen('');});doc.addEventListener('openiptv:hub-rendered',focusCard);w.addEventListener('resize',()=>{if(!picker.hidden)sizePicker();},{passive:true});
  const editControl=el=>el?.matches?.('input,select,textarea,[contenteditable=true]');
  const focusables=(includeStars=false)=>[...picker.querySelectorAll('button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter(el=>{
   if(el.disabled||el.tabIndex<0||el.closest('[hidden]')||!el.getClientRects().length)return false;
   if(!includeStars&&el.matches('.web-hub-favorite'))return false;
   const style=w.getComputedStyle(el);return style.visibility!=='hidden'&&style.display!=='none';
  });
  picker.addEventListener('pointerdown',e=>{const el=e.target.closest('input,select,textarea,[contenteditable=true]');editing=el||null;focusPending=false;});
  picker.addEventListener('focusout',e=>{if(e.target===editing)editing=null;});
  doc.addEventListener('keydown',e=>{
   if(!picker.hidden&&active()){
    const target=doc.activeElement,inPicker=picker.contains(target),key=e.key;
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    // The open filter listbox owns its own navigation and Escape; Tab
    // still uses the dialog focus trap and closes the listbox on focusout.
    if(inPicker&&target?.dataset?.hubSelectOpen==='true'&&key!=='Tab')return;
    if(key==='Escape'&&editing===target&&inPicker){
     editing=null;e.stopImmediatePropagation();if(target.tagName!=='SELECT')e.preventDefault();return;
    }
    if(key==='Tab'){
     const all=focusables(true);if(!all.length)return;
     e.preventDefault();e.stopImmediatePropagation();editing=null;focusPending=false;
     const index=all.indexOf(target),next=index<0?(e.shiftKey?all.length-1:0):(index+(e.shiftKey?-1:1)+all.length)%all.length;
     focusInGrid(all[next]);return;
    }
    if(inPicker&&editControl(target)){
     if(key==='Enter'){
      e.stopImmediatePropagation();
      if(target.tagName==='SELECT'){
       editing=target;return; // keep native select/Enter behavior
      }
      e.preventDefault();editing=editing===target?null:target;return;
     }
     if(editing===target||key.length===1||key==='Backspace'||key==='Delete'){
      editing=target;e.stopImmediatePropagation();return;
     }
    }
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(key)){
     e.preventDefault();e.stopImmediatePropagation();focusPending=false;
     if(key==='Enter'){
      if(inPicker&&target.matches('button,summary')&&!e.repeat)target.click();
      else if(!inPicker)focusInGrid(focusables()[0]);
      return;
     }
     editing=null;
     const controls=focusables();if(!controls.length)return;
     const from=target?.closest('.web-hub-favorite')?target.closest('.web-hub-tile')?.querySelector('.web-hub-play'):target;
     const index=controls.indexOf(from);
     const rects=controls.map(el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,width:r.width,height:r.height};});
     focusInGrid(controls[spatialIndex(rects,index,key)]);return;
    }
   }
   if(e.key==='Escape'&&active()&&!picker.hidden){
    e.preventDefault();e.stopImmediatePropagation?.();closeOrOpen('');
   }
  },true);

}
if($('fsWebEPG')||($('fsEPG')&&$('fullscreenUX')?.dataset.webFullscreenReady==='true'))boot();else doc.addEventListener('openiptv:renderer-ready',boot,{once:true});})();
