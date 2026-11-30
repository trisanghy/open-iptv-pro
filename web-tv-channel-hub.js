'use strict';
/* Open IPTV Pro Web-only channel hub. The existing IPTVState owns channels,
 * playback, favorites and recent history; this panel never makes copies of
 * playlists or writes its own storage. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root?.document){root.OpenIPTVChannelHub=api;api.mount(root);}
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
  if(tab==='recent')return recentCore?.select?.(store?.recentChannelIds,channels)||recent(store?.recentChannelIds,channels);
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
