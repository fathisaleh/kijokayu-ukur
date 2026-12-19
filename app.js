// Kijo Kayu Ukur Site — app ukur site (dapur, wardrobe, kabinet TV).
// Semua data disimpan dalam phone (IndexedDB). Tiada server.
{
const VERSION='3.1';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const num=v=>{if(v===''||v==null)return null;const n=Number(v);return isNaN(n)?null:n};
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const IC={
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 more:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
 cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 gal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.5"/></svg>',
 pdf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/></svg>',
 trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
 copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
 dapur:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="9" width="18" height="11" rx="1"/><path d="M3 13h18M12 13v7M7 5h3M14 5h3"/><circle cx="8.5" cy="5" r="0" /></svg>',
 wardrobe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18M10 11v2M14 11v2"/></svg>',
 tv:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="10" rx="1"/><rect x="2" y="15" width="20" height="6" rx="1"/><path d="M12 15v6"/></svg>'};
const LOGO='<span class="lg"><img src="logo-mark.png" alt="Kijo Kayu" width="30" height="30"></span>';

/* ================= definisi borang ================= */
const SNAME={pel:'Pelanggan',dnd:'Layout & dinding',wall:'Wall',tt:'Table top',ruang:'Ukuran ruang',pt:'Titik servis',gbr:'Gambar & nota',semak:'Semak & siap'};
const TYPES={
 dapur:{nm:'Dapur',d:'Kabinet dapur: dinding, table top, paip & elektrik',steps:['pel','dnd','wall','tt','pt','gbr','semak'],lay:['I','L','U','S'],pts:['air','buang','soket','hob','hood','ekzos','suis','gas','db','lain']},
 wardrobe:{nm:'Wardrobe',d:'Almari pakaian: ruang, siling, bulkhead, pintu',steps:['pel','dnd','ruang','pt','gbr','semak'],lay:['I','L'],pts:['soket','suis','ac','lampu','lain2']},
 tv:{nm:'Kabinet TV',d:'Kabinet TV: dinding, saiz TV, point TV & soket',steps:['pel','dnd','ruang','pt','gbr','semak'],lay:['I','L'],pts:['soket','tv','lan','suis','ac','lain2']}};
const T=j=>TYPES[j.type]||TYPES.dapur;
const STEPS=j=>T(j).steps;
const LAYOUTS={I:['A'],L:['A','B'],U:['B','A','C'],S:['A','B']};
const LNAME={I:'Lurus',L:'L',U:'U',S:'Selari'};
const PEL=[{id:'nama',l:'Nama pelanggan',txt:1,req:1},{id:'tel',l:'No. telefon',txt:1,tel:1},{id:'alamat',l:'Alamat',txt:1,area:1,req:1},{id:'lokasi',l:'Lokasi / bilik',txt:1,req:1,only:['wardrobe','tv'],ph:'Contoh: Bilik utama, Ruang tamu'},{id:'cb',l:'CB No',txt:1},{id:'designer',l:'Designer',txt:1,req:1},{id:'tarikh',l:'Tarikh ukur',txt:1,date:1,req:1}];
const pelF=j=>PEL.filter(f=>!f.only||f.only.includes(j.type));
const WSUB=['Atas','Tengah','Bawah'];
const SILING={id:'siling',l:'Lantai ke siling',m:['Kiri','Tengah','Kanan'],r:[2100,4000],tol:5,h:'Ukur di 3 tempat sepanjang dinding: kiri, tengah, kanan.'};
const GAP={id:'gap',l:'Jarak antara dinding A dan B',r:[1200,6000],h:'Untuk layout selari: jarak dari dinding A ke dinding B bertentangan.'};
const TKG=tt=>({g:'tk',gl:'Tingkap',na:'Tiada tingkap di dinding ini',f:[
 {id:'l_tk',l:'Lantai ke tingkap',r:[300,2500],h:'Dari lantai ke bawah bingkai tingkap.'},
 ...(tt?[{id:'tt_tk',l:'Table top ke tingkap',r:[0,1600],tt:1,h:'Dari table top ke bawah bingkai tingkap.'}]:[]),
 {id:'tk_t',l:'Saiz tingkap: tinggi (T)',r:[200,2500]},
 {id:'tk_l',l:'Saiz tingkap: lebar (L)',r:[200,4000]},
 {id:'tk_w',l:'Tingkap di dinding mana?',wall:1},
 {id:'tk_x',l:'Jarak tingkap dari penjuru kiri',r:[0,12000],h:'Menghadap dinding, ukur dari penjuru kiri ke tepi bingkai tingkap.'}]});
const PNG={g:'pn',gl:'Pintu',na:'Tiada pintu di dinding ini',f:[
 {id:'pn_t',l:'Tinggi pintu',r:[1800,3000]},
 {id:'pn_l',l:'Lebar pintu',r:[500,2000]},
 {id:'pn_w',l:'Pintu di dinding mana?',wall:1},
 {id:'pn_x',l:'Jarak pintu dari penjuru kiri',r:[0,12000]}]};
const BHG={g:'bh',gl:'Cornice / bulkhead siling',na:'Tiada cornice atau bulkhead',f:[
 {id:'bh_t',l:'Lantai ke bawah bulkhead',r:[1800,3500]},
 {id:'bh_d',l:'Kedalaman bulkhead dari dinding',r:[50,1500]}]};
const SKIRT=[{id:'skirt_t',l:'Tinggi skirting',r:[0,250],h:'Isi 0 jika tiada skirting.'},{id:'skirt_tb',l:'Tebal skirting',r:[0,40],h:'Isi 0 jika tiada skirting.'}];
// Dapur (ikut borang Kijo Kayu)
const FW=[SILING,
 {id:'tt_siling',l:'Table top ke siling',r:[1000,3200],tt:1,h:'Dari permukaan atas table top ke siling.'},
 {g:'bs',gl:'Backsplash',na:'Tiada / belum pasang backsplash',f:[
  {id:'l_bs',l:'Lantai ke backsplash',r:[700,2600],h:'Dari lantai ke hujung atas backsplash.'},
  {id:'tt_bs',l:'Table top ke backsplash',r:[0,1600],tt:1,h:'Dari table top ke hujung atas backsplash.'},
  {id:'bs_tebal',l:'Ketebalan backsplash',r:[2,40],h:'Tebal tiles + simen.'}]},
 TKG(1),
 {g:'dp',gl:'Dapur (hob)',na:'Customer belum pilih hob',f:[{id:'dp_p',l:'Saiz dapur: panjang (P)',r:[250,1200]},{id:'dp_l',l:'Saiz dapur: lebar (L)',r:[250,700]}]},
 {g:'sk',gl:'Sink',na:'Customer belum pilih sink',f:[{id:'sk_p',l:'Saiz sink: panjang (P)',r:[300,1500]},{id:'sk_l',l:'Saiz sink: lebar (L)',r:[300,700]}]},
 PNG];
const FT=[
 {id:'l_tt',l:'Lantai ke table top',r:[750,1000],h:'Dari lantai siap (lepas tiles) ke permukaan atas table top konkrit.'},
 {id:'tt_tebal',l:'Tebal table top',r:[10,120]},
 {id:'skirting',l:'Tebal skirting',r:[0,200]},
 {id:'panel',l:'Tebal panel',m:['Kanan (A)','Kiri (B)'],r:[10,150],h:'Tebal kaki/panel konkrit di hujung kanan dan kiri.'},
 {id:'t_dalam',l:'Tinggi dalam',r:[300,1200],h:'Tinggi ruang kosong di bawah table top konkrit.'},
 {id:'dalam',l:'Kedalaman',r:[300,900],h:'Dari dinding ke depan table top konkrit.'}];
const FI=[{id:'is_p',l:'Island: panjang',r:[600,5000]},{id:'is_l',l:'Island: lebar',r:[400,2000]},{id:'is_x',l:'Jarak island dari kabinet dinding A',r:[700,3000]}];
// Wardrobe
const FWR=[SILING,
 {id:'depan',l:'Ruang lapang depan wardrobe',r:[400,6000],h:'Dari dinding ke halangan terdekat di depan (katil, meja, dinding). Penting untuk pilih pintu swing atau sliding.'},
 ...SKIRT,
 {id:'wd_pintu',l:'Jenis pintu wardrobe dikehendaki',opts:['Swing','Sliding','Belum pasti']},
 BHG,TKG(0),PNG];
// Kabinet TV
const FTV=[SILING,...SKIRT,
 {g:'tvg',gl:'TV',na:'Customer belum tahu saiz TV',f:[
  {id:'tv_in',l:'Saiz TV',u:'inci',r:[24,120]},
  {id:'tv_mount',l:'TV akan dipasang',opts:['Di dinding','Atas kabinet','Belum pasti']},
  {id:'tv_h',l:'Tinggi tengah TV dari lantai',r:[400,2200],opt:1,h:'Isi jika bracket atau point TV dah ada.'},
  {id:'tv_x',l:'Jarak tengah TV dari penjuru kiri',r:[0,12000],opt:1}]},
 BHG,TKG(0),PNG];
const RP={id:'r_p',l:'Panjang ruang',m:['Ukuran 1','Ukuran 2'],r:[1000,15000],tol:10,h:'Ukur lantai dari dinding ke dinding, bahagian yang panjang. Ukur di 2 tempat (dekat dinding & di tengah ruang).'};
const RL={id:'r_l',l:'Lebar ruang',m:['Ukuran 1','Ukuran 2'],r:[1000,15000],tol:10,h:'Ukur lantai dari dinding ke dinding, bahagian yang pendek. Ukur di 2 tempat.'};
const ALLF=[SILING,GAP,RP,RL,...[FW,FT,FI,FWR,FTV].flat().flatMap(x=>x.f||[x])];
const FBY=Object.fromEntries(ALLF.map(f=>[f.id,f]));
const PTD={air:['Air masuk (inlet)','#1e88e5','AM'],buang:['Paip buangan / drain','#795548','PB'],soket:['Soket 13A','#e53935','SK'],hob:['Point hob / oven','#f4511e','HB'],hood:['Point hood','#8e24aa','HD'],ekzos:['Lubang ekzos hood','#546e7a','EK'],suis:['Suis lampu','#c79100','SL'],gas:['Paip / tong gas','#00897b','GS'],db:['DB box / meter','#3949ab','DB'],lain:['Lain-lain (aircond, heater)','#6d6d6d','LL'],
 ac:['Aircond','#0097a7','AC'],lampu:['Point lampu / downlight','#f9a825','LP'],tv:['Point TV / Astro / antena','#5e35b1','TV'],lan:['Internet / LAN','#43a047','LN'],lain2:['Lain-lain','#6d6d6d','LL']};
const ptName=t=>(PTD[t]||['?'])[0],ptCol=t=>(PTD[t]||[0,'#777'])[1];
const COLS=['#ffeb3b','#ff3b30','#33c3ff','#ffffff','#4cd964'];

/* ================= storan dalam phone ================= */
let dbP=null;
function idb(){return dbP||(dbP=new Promise((res,rej)=>{const r=indexedDB.open('kijokayu-ukur',1);r.onupgradeneeded=()=>{r.result.createObjectStore('jobs',{keyPath:'id'});r.result.createObjectStore('ph')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))}
async function tx(store,mode,fn){const d=await idb();return new Promise((res,rej)=>{const t=d.transaction(store,mode);const r=fn(t.objectStore(store));t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
const put=(s,v,k)=>tx(s,'readwrite',st=>k===undefined?st.put(v):st.put(v,k));
const get=(s,k)=>tx(s,'readonly',st=>st.get(k));
const del=(s,k)=>tx(s,'readwrite',st=>st.delete(k));
const all=s=>tx(s,'readonly',st=>st.getAll());

let jobs={},cur=null,step='pel',filter='all',query='',seen=new Set();
const J=()=>jobs[cur];
const timers={};
function save(j){j.updatedAt=Date.now();clearTimeout(timers[j.id]);timers[j.id]=setTimeout(()=>put('jobs',JSON.parse(JSON.stringify(j))).catch(()=>toast('Gagal simpan! Ruang phone penuh?')),300)}
function flushAll(){Object.keys(timers).forEach(id=>{clearTimeout(timers[id]);if(jobs[id])put('jobs',JSON.parse(JSON.stringify(jobs[id])))})}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushAll()});
addEventListener('pagehide',flushAll);
function migrate(j){if(!j.type)j.type='dapur';if(j.ttType==='baru')j.ttType='kosong';if(j.ttType==null)j.ttType='';j.v=j.v||{};j.na=j.na||{};j.ptNa=j.ptNa||{};j.pts=j.pts||[];j.ph=j.ph||{};return j}

/* ================= pembantu ================= */
const walls=j=>T(j).lay.includes(j.layout)?LAYOUTS[j.layout]:[];
const val=(j,id)=>j.v[id]??'';
const multi=(j,f)=>f.m.map((_,i)=>num(j.v[f.id+'_'+i]));
const inR=(n,r)=>n!=null&&(!r||(n>=r[0]&&n<=r[1]));
const good=(j,id)=>{const n=num(val(j,id)),f=FBY[id];return inR(n,f&&f.r)?n:null};
const wallLen=(j,k)=>{const a=[0,1,2].map(i=>num(j.v['w_'+k+'_'+i])).filter(x=>inR(x,[300,12000]));return a.length?Math.min(...a):null};
const minOk=(j,f)=>{const a=multi(j,f).filter(x=>inR(x,f.r));return a.length?Math.min(...a):null};
const ruang=j=>{const p=minOk(j,RP),l=minOk(j,RL);return{p,l,luas:p&&l?p*l/1e6:null}};
const luasTxt=j=>{const R=ruang(j);return R.luas?`${R.luas.toFixed(2)} m² (${(R.luas*10.7639).toFixed(0)} kaki persegi)`:'–'};
const silingMin=j=>{const a=multi(j,SILING).filter(x=>inR(x,SILING.r));return a.length?Math.min(...a):null};
const konkrit=j=>j.type==='dapur'&&j.ttType==='konkrit';
function newJob(type,from){const id=uid();const v={tarikh:today(),designer:ls.get('kk-designer','')};if(from)['nama','tel','alamat','cb','designer'].forEach(k=>{if(from.v[k])v[k]=from.v[k]});
 jobs[id]={id,type,createdAt:Date.now(),updatedAt:Date.now(),status:'draf',layout:type==='tv'?'I':'',island:false,ttType:'',v,na:{},ptNa:{},pts:[],ph:{},nota:'',ackKey:''};save(jobs[id]);return id}
function getArr(j,path){if(path.startsWith('pt:')){const p=j.pts.find(x=>x.id===path.slice(3));return p?(p.ph||(p.ph=[])):[]}return j.ph[path]||(j.ph[path]=[])}
function photoLists(j){const o=[{label:'Keseluruhan',path:'overall'},{label:'Lakaran tangan',path:'sketch'}];
 walls(j).forEach(k=>o.push({label:'Dinding '+k,path:'wall:'+k}));if(konkrit(j))o.push({label:'Table top konkrit',path:'tt'});
 j.pts.forEach((p,i)=>o.push({label:`#${i+1} ${ptName(p.t)}`,path:'pt:'+p.id}));return o.map(x=>({...x,arr:getArr(j,x.path)}))}
const dims=e=>(e.ann||[]).filter(a=>a.t==='dim').length;
// senarai medan aktif bagi langkah "ruang"/"wall"/"tt" (ikut jenis & pilihan)
function ttOk(j,f){return !f.tt||konkrit(j)}
function groupsFor(j,s){if(s==='wall')return FW;if(s==='tt')return konkrit(j)?FT:[];if(s==='ruang')return j.type==='tv'?FTV:FWR;return[]}

/* ================= semakan ================= */
function rangeMsg(f,n){if(!f||!f.r||n==null)return null;const[a,b]=f.r;if(n>=a&&n<=b)return null;const u=f.u||'mm';
 let hint='';if(u==='mm'&&n<a&&n*10>=a&&n*10<=b)hint=' Mungkin ditulis dalam cm? Semua ukuran dalam mm.';else if(u==='mm'&&n<a&&n*1000>=a&&n*1000<=b)hint=' Mungkin ditulis dalam meter? Semua ukuran dalam mm.';
 return `${f.l}: ${n}${u==='mm'?'mm':' '+u} luar julat biasa (${a}–${b}${u==='mm'?'mm':' '+u}).${hint}`}
function chkField(o,s,j,f){
 if(f.wall){if(!val(j,f.id))o.push({s,f:f.id,lvl:'e',m:`${f.l.replace(' mana?','')}: belum dipilih`});return}
 if(f.opts){if(!val(j,f.id))o.push({s,f:f.id,lvl:'e',m:`${f.l}: belum dipilih`});return}
 if(f.txt){if(f.req&&!String(val(j,f.id)).trim())o.push({s,f:f.id,lvl:'e',m:`${f.l} belum diisi`});return}
 if(f.m){const a=multi(j,f);const miss=a.filter(x=>x==null).length;
  if(miss)o.push({s,f:f.id,lvl:'e',m:`${f.l}: ${miss} daripada ${a.length} ukuran belum diisi`});
  a.forEach(n=>{const r=rangeMsg(f,n);if(r)o.push({s,f:f.id,lvl:'w',m:r})});
  const p=a.filter(x=>x!=null);if(f.tol&&p.length>1){const d=Math.max(...p)-Math.min(...p);
   if(d>50)o.push({s,f:f.id,lvl:'w',m:`${f.l}: beza ${d}mm (${p.join(' / ')}). Terlalu besar, mungkin salah ukur atau salah tulis.`});
   else if(d>f.tol)o.push({s,f:f.id,lvl:'w',m:`${f.l}: beza ${d}mm (${p.join(' / ')}). Tak rata, design ikut ukuran paling kecil: ${Math.min(...p)}mm.`})}
  return}
 const n=num(val(j,f.id));if(n==null){if(!f.opt)o.push({s,f:f.id,lvl:'e',m:`${f.l} belum diisi`});return}
 const r=rangeMsg(f,n);if(r)o.push({s,f:f.id,lvl:'w',m:r})}
function chkGroups(o,s,j,list){list.forEach(f=>{if(f.g){if(!j.na[f.g])f.f.filter(x=>ttOk(j,x)).forEach(x=>chkField(o,s,j,x))}else if(ttOk(j,f))chkField(o,s,j,f)})}
function issues(j){
 const o=[];const E=(s,f,m)=>o.push({s,f,lvl:'e',m}),W=(s,f,m)=>o.push({s,f,lvl:'w',m});
 pelF(j).forEach(f=>chkField(o,'pel',j,f));if(!String(val(j,'cb')).trim())W('pel','cb','CB No kosong');
 if(!walls(j).length)E('dnd','layout','Layout belum dipilih');
 walls(j).forEach(k=>{chkField(o,'dnd',j,{id:'w_'+k,l:'Panjang dinding '+k,m:WSUB,r:[300,12000],tol:5});if(!getArr(j,'wall:'+k).length)E('dnd','ph:wall:'+k,`Dinding ${k}: tiada gambar`)});
 if(j.layout==='S')chkField(o,'dnd',j,GAP);
 chkField(o,'dnd',j,RP);chkField(o,'dnd',j,RL);
 {const R=ruang(j),mx=R.p&&R.l?Math.max(R.p,R.l):null;
  if(R.p&&R.l&&R.l>R.p+10)W('dnd','r_l',`Lebar ruang (${R.l}mm) lebih besar dari panjang (${R.p}mm). Mungkin tertukar? Panjang = bahagian yang panjang.`);
  if(mx)walls(j).forEach(k=>{const L=wallLen(j,k);if(L!=null&&L>mx+20)W('dnd','w_'+k,`Dinding ${k} (${L}mm) lebih panjang dari ruang (${mx}mm). Salah satu ukuran mungkin silap.`)});
  if(R.p&&R.l&&j.layout==='L'){const a=wallLen(j,'A'),b=wallLen(j,'B');if(a!=null&&b!=null&&(a>R.p+20||b>R.p+20||Math.min(a,b)>R.l+20))W('dnd','r_l',`Dinding A (${a}) dan B (${b}) tak muat dalam ruang ${R.p}×${R.l}mm. Semak semula.`)}
  const g=good(j,'gap');if(mx&&g!=null&&j.layout==='S'&&g>mx+20)W('dnd','gap',`Jarak antara dinding (${g}mm) lebih besar dari ruang (${mx}mm).`)}
 if(j.type==='dapur'&&j.island)FI.forEach(f=>chkField(o,'dnd',j,f));
 if(j.type==='dapur'){chkGroups(o,'wall',j,FW);
  if(!j.ttType)E('tt','tttype','Pilih keadaan table top: dapur kosong atau konkrit sedia ada');
  if(konkrit(j)){chkGroups(o,'tt',j,FT);const a=getArr(j,'tt');if(!a.length)E('tt','ph:tt','Table top konkrit: tiada gambar');else if(!a.some(e=>dims(e)))E('tt','ph:tt','Table top konkrit: ukuran belum ditanda atas gambar (tekan gambar, pilih "Ukuran")')}}
 else chkGroups(o,'ruang',j,groupsFor(j,'ruang'));
 const s=silingMin(j),st=T(j).steps.includes('wall')?'wall':'ruang';
 if(konkrit(j)){const tt=num(val(j,'l_tt'));
  const sum=(a,b,c,f,lab)=>{const A=num(val(j,a)),B=num(val(j,b));if(tt!=null&&c!=null&&A!=null&&B!=null){const d=Math.abs(A+B-c);if(d>10)W('wall',f,`${lab}: ${A} + ${B} = ${A+B}mm, tapi sepatutnya ${c}mm (beza ${d}mm). Salah satu ukuran mungkin silap.`)}};
  sum('l_tt','tt_siling',s,'tt_siling','Lantai ke table top + table top ke siling tak sama dengan lantai ke siling');
  if(!j.na.bs)sum('l_tt','tt_bs',num(val(j,'l_bs')),'l_bs','Lantai ke table top + table top ke backsplash tak sama dengan lantai ke backsplash');
  if(!j.na.tk)sum('l_tt','tt_tk',num(val(j,'l_tk')),'l_tk','Lantai ke table top + table top ke tingkap tak sama dengan lantai ke tingkap')}
 if(s!=null&&!j.na.tk){const a=num(val(j,'l_tk')),b=num(val(j,'tk_t'));if(a!=null&&b!=null&&a+b>s)E(st,'tk_t',`Tingkap tamat pada ${a+b}mm, lebih tinggi dari siling (${s}mm). Ukur semula.`)}
 if(s!=null&&!j.na.pn){const a=num(val(j,'pn_t'));if(a!=null&&a>s)E(st,'pn_t',`Pintu (${a}mm) lebih tinggi dari siling (${s}mm).`)}
 if(s!=null&&j.type!=='dapur'&&!j.na.bh){const a=num(val(j,'bh_t'));if(a!=null&&a>s)E(st,'bh_t',`Bulkhead (${a}mm) lebih tinggi dari siling (${s}mm).`)}
 [['tk','tk_w','tk_x','tk_l','Tingkap'],['pn','pn_w','pn_x','pn_l','Pintu']].forEach(([g,w,x,l,nm])=>{if(j.na[g])return;const L=wallLen(j,val(j,w)),X=num(val(j,x)),Wd=num(val(j,l));
  if(L!=null&&X!=null&&Wd!=null&&X+Wd>L)E(st,x,`${nm}: ${X} + ${Wd} = ${X+Wd}mm, melebihi panjang dinding ${val(j,w)} (${L}mm).`);
  if(val(j,w)&&!walls(j).includes(val(j,w)))E(st,w,`${nm}: dinding ${val(j,w)} tiada dalam layout sekarang`)});
 T(j).pts.forEach(t=>{if(!j.pts.some(p=>p.t===t)&&!j.ptNa[t])E('pt','ptype:'+t,`${ptName(t)}: tambah titik, atau tekan "Tiada"`)});
 j.pts.forEach((p,i)=>{const nm=`#${i+1} ${ptName(p.t)}`,f='pt:'+p.id;
  if(!p.w||!walls(j).includes(p.w))E('pt',f,`${nm}: dinding belum dipilih`);
  const x=num(p.x),h=num(p.h);if(x==null)E('pt',f,`${nm}: jarak dari penjuru kiri belum diisi`);if(h==null)E('pt',f,`${nm}: tinggi dari lantai belum diisi`);
  const L=p.w?wallLen(j,p.w):null;if(x!=null&&L!=null&&x>L)E('pt',f,`${nm}: jarak ${x}mm melebihi panjang dinding ${p.w} (${L}mm)`);
  if(h!=null&&s!=null&&h>s)E('pt',f,`${nm}: tinggi ${h}mm melebihi siling (${s}mm)`);
  if(!(p.ph||[]).length)E('pt',f,`${nm}: tiada gambar`)});
 const ov=getArr(j,'overall').length;if(ov<2)E('gbr','ph:overall',`Gambar keseluruhan: ${ov} daripada minimum 2`);
 return o}
const warnKey=iss=>iss.filter(x=>x.lvl==='w').map(x=>x.m).join('|');
function status(j){const iss=issues(j),e=iss.filter(x=>x.lvl==='e').length,w=iss.filter(x=>x.lvl==='w').length,acked=!w||j.ackKey===warnKey(iss);
 const ss=STEPS(j).slice(0,-1),done=ss.filter(k=>!iss.some(x=>x.s===k&&x.lvl==='e')).length;
 return{iss,e,w,acked,done,tot:ss.length,pct:Math.round(done/ss.length*100),siap:j.status==='siap'&&!e&&acked}}
const MISS=/belum|tiada gambar|minimum|tambah titik|pilih keadaan/i;

/* ================= pelan 2D ================= */
const GEO={I:{A:[[40,70],[300,70]]},L:{A:[[70,40],[300,40]],B:[[70,210],[70,40]]},U:{B:[[50,210],[50,40]],A:[[50,40],[290,40]],C:[[290,40],[290,210]]},S:{A:[[40,50],[300,50]],B:[[300,200],[40,200]]}};
function plan(j,pr){
 const C=pr?{bg:'#f6f7f2',ink:'#171a12',wood:'#d6ad78',mute:'#62665a',f:'Arial'}:{bg:'var(--soft)',ink:'var(--ink)',wood:'var(--wood)',mute:'var(--mute)',f:'inherit'};
 const g=walls(j).length?GEO[j.layout]:null;let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 250" role="img" aria-label="Pelan"><rect width="340" height="250" fill="${C.bg}"/>`;
 if(!g)return s+`<text x="170" y="128" text-anchor="middle" font-family="${C.f}" font-size="14" fill="${C.mute}">Pilih layout di atas</text></svg>`;
 const info={};
 Object.entries(g).forEach(([k,[p0,p1]])=>{const dx=p1[0]-p0[0],dy=p1[1]-p0[1],L=Math.hypot(dx,dy),d=[dx/L,dy/L],n=[-d[1],d[0]];info[k]={p0,d,n,L};
  const q=(t,o)=>[p0[0]+d[0]*t+n[0]*o,p0[1]+d[1]*t+n[1]*o];
  s+=`<polygon points="${[q(0,0),q(L,0),q(L,26),q(0,26)].map(p=>p.join(',')).join(' ')}" fill="${C.wood}"/><line x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}" stroke="${C.ink}" stroke-width="6" stroke-linecap="square"/>`;
  const m=q(L/2,-16),len=wallLen(j,k);
  s+=`<text x="${m[0]}" y="${m[1]+4}" text-anchor="middle" font-family="${C.f}" font-size="13" font-weight="700" fill="${C.ink}" ${Math.abs(d[1])>.5?`transform="rotate(-90 ${m[0]} ${m[1]})"`:''}>${k} · ${len!=null?len+' mm':'?'}</text>`;
  const c0=q(0,-9);s+=`<circle cx="${c0[0]}" cy="${c0[1]}" r="4" fill="${C.ink}"/>`;
  const seg=(x,w,col,dash)=>{if(len==null||x==null||w==null)return;const a=Math.max(0,Math.min(1,x/len))*L,b=Math.max(0,Math.min(1,(x+w)/len))*L;const A=q(a,0),B=q(b,0);s+=`<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${col}" stroke-width="7" ${dash?'stroke-dasharray="4 3"':''}/>`};
  if(!j.na.tk&&val(j,'tk_w')===k)seg(num(val(j,'tk_x')),num(val(j,'tk_l')),'#33a3e0');
  if(!j.na.pn&&val(j,'pn_w')===k)seg(num(val(j,'pn_x')),num(val(j,'pn_l')),'#a0703c',1)});
 if(j.type==='dapur'&&j.island)s+=`<rect x="120" y="120" width="100" height="44" rx="3" fill="${C.wood}" stroke="${C.ink}" stroke-width="1.5"/><text x="170" y="146" text-anchor="middle" font-family="${C.f}" font-size="12" font-weight="700" fill="${C.ink}">Island ${num(val(j,'is_p'))??'?'}×${num(val(j,'is_l'))??'?'}</text>`;
 j.pts.forEach((p,i)=>{const w=info[p.w];if(!w)return;const len=wallLen(j,p.w),x=num(p.x);const t=len&&x!=null?Math.max(0,Math.min(1,x/len))*w.L:w.L/2;
  const cx=w.p0[0]+w.d[0]*t+w.n[0]*13,cy=w.p0[1]+w.d[1]*t+w.n[1]*13;
  s+=`<circle cx="${cx}" cy="${cy}" r="9" fill="${ptCol(p.t)}" stroke="#fff" stroke-width="1.5"/><text x="${cx}" y="${cy+4}" text-anchor="middle" font-family="${C.f}" font-size="11" font-weight="700" fill="#fff">${i+1}</text>`});
 return s+`<text x="10" y="242" font-family="${C.f}" font-size="11" fill="${C.mute}">● penjuru kiri (titik 0) · biru = tingkap · putus-putus = pintu</text></svg>`}
const layIcon=k=>`<svg viewBox="0 0 340 250" aria-hidden="true">${Object.values(GEO[k]).map(([a,b])=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="currentColor" stroke-width="26" stroke-linecap="square"/>`).join('')}</svg>`;

/* ================= lukisan 3D (isometrik) =================
   Hanya guna ukuran yang lulus semakan julat. Ukuran dinding & siling guna nilai paling kecil. */
function room3d(j){
 const ks=walls(j),L={};ks.forEach(k=>L[k]=wallLen(j,k));const W={},skip=[];
 const gap=good(j,'gap');
 const def={I:{A:[[0,0],[1,0]]},L:{A:[[0,0],[1,0]],B:[[0,L.B],[0,-1]]},U:{B:[[0,L.B],[0,-1]],A:[[0,0],[1,0]],C:[[L.A,0],[0,1]]},S:{A:[[0,0],[1,0]],B:[[L.B,gap],[-1,0]]}}[j.layout]||{};
 ks.forEach(k=>{const g=def[k];if(!g||L[k]==null||g[0].some(v=>v==null||isNaN(v))){skip.push(`Dinding ${k} (panjang${j.layout==='S'&&k==='B'?' atau jarak antara dinding':''} belum lengkap)`);return}
  const[p0,d]=g;W[k]={k,p0,d,n:[-d[1],d[0]],L:L[k]}});
 return{W,skip}}
function iso3d(j){
 const {W,skip}=room3d(j);const ks=Object.keys(W);
 if(!ks.length)return{svg:'',skip:skip.length?skip:['Layout atau panjang dinding belum lengkap']};
 let H=silingMin(j);const Hok=H!=null;if(!Hok){H=2700;skip.push('Tinggi siling belum sah, dilukis 2700mm sebagai anggaran')}
 const P=([x,y],z)=>[(x-y)*0.866,(x+y)*0.5-z];
 const at=(w,t,o,z)=>[w.p0[0]+w.d[0]*t+w.n[0]*o,w.p0[1]+w.d[1]*t+w.n[1]*o,z];
 const shapes=[],labels=[],pts=[];
 const poly=(p3,fill,stroke,extra='')=>shapes.push({p3,fill,stroke,extra});
 const label=(p3,t,col='#171a12',big)=>labels.push({p3,t,col,big});
 // lantai
 let maxX=0,maxY=0;ks.forEach(k=>{const w=W[k];[0,w.L].forEach(t=>{const p=at(w,t,0,0);maxX=Math.max(maxX,p[0]);maxY=Math.max(maxY,p[1])})});
 {const R=ruang(j);if(R.p&&R.l){let X=R.p,Y=R.l;const la=W.A?W.A.L:0;if(la>X+20){X=R.l;Y=R.p}maxX=Math.max(maxX,X);maxY=Math.max(maxY,Y);label([maxX*0.62,maxY*0.62,0],`Ruang ${R.p}×${R.l} mm · ${R.luas.toFixed(2)} m²`,'#3d5a12',1)}else{skip.push('Saiz ruang belum sah, lantai dilukis anggaran');maxX=Math.max(maxX,1500);maxY=Math.max(maxY,j.layout==='I'?1800:1500)}}
 poly([[0,0,0],[maxX,0,0],[maxX,maxY,0],[0,maxY,0]],'#eef0e8','#c9ccc0');
 const vis=w=>w.n[0]+w.n[1]>0;
 const order=[...ks.filter(k=>vis(W[k])),...ks.filter(k=>!vis(W[k]))];
 const rect=(w,t0,t1,z0,z1,o,fill,stroke,extra)=>poly([at(w,t0,o,z0),at(w,t1,o,z0),at(w,t1,o,z1),at(w,t0,o,z1)],fill,stroke,extra);
 const box=(w,t0,t1,o0,o1,z0,z1,top,front,side)=>{poly([at(w,t0,o0,z1),at(w,t1,o0,z1),at(w,t1,o1,z1),at(w,t0,o1,z1)],top,'#6b6a62');rect(w,t0,t1,z0,z1,o1,front,'#6b6a62');
  const e=(w.d[0]+w.d[1]>0)?t1:t0;poly([at(w,e,o0,z0),at(w,e,o1,z0),at(w,e,o1,z1),at(w,e,o0,z1)],side,'#6b6a62')};
 order.forEach(k=>{const w=W[k],v=vis(w);
  rect(w,0,w.L,0,H,0,v?'#f6f1e7':'none',v?'#4a4a44':'#9a9a92',v?'':'stroke-dasharray="40 30"');
  const m=at(w,w.L/2,260,0);label(m,`Dinding ${k}: ${w.L} mm`,'#171a12',1);
  // tingkap
  if(!j.na.tk&&val(j,'tk_w')===k){const x=good(j,'tk_x'),l=good(j,'tk_l'),z=good(j,'l_tk'),h=good(j,'tk_t');
   if(x!=null&&l!=null&&z!=null&&h!=null&&x+l<=w.L&&z+h<=H){rect(w,x,x+l,z,z+h,v?2:0,'#bfe3f7','#2b8fc6');label(at(w,x+l/2,0,z+h+120),`Tingkap ${l}×${h} · ${z} dari lantai`,'#1d6d9a')}else skip.push('Tingkap (ukuran tak lengkap atau luar julat)')}
  // pintu
  if(!j.na.pn&&val(j,'pn_w')===k){const x=good(j,'pn_x'),l=good(j,'pn_l'),h=good(j,'pn_t');
   if(x!=null&&l!=null&&h!=null&&x+l<=w.L&&h<=H){rect(w,x,x+l,0,h,v?2:0,'#e8d3b5','#8a5a2b');label(at(w,x+l/2,0,h+120),`Pintu ${l}×${h}`,'#7a4a1b')}else skip.push('Pintu (ukuran tak lengkap atau luar julat)')}
  // backsplash (dapur konkrit)
  if(konkrit(j)&&!j.na.bs){const a=good(j,'l_tt'),b=good(j,'l_bs');if(a!=null&&b!=null&&b>a&&v)rect(w,0,w.L,a,b,1,'#e4ecf3','#9fb3c4')}
 });
 // ketinggian siling di penjuru
 const w0=W[order[0]];if(w0){const c=at(w0,w0.L,0,0);label([c[0],c[1],H*0.55],`Siling ${Hok?H+' mm':'?'}`,'#171a12',1)}
 // table top konkrit
 if(konkrit(j)){const T0=good(j,'l_tt'),D=good(j,'dalam'),th=good(j,'tt_tebal')||40;
  if(T0!=null&&D!=null){order.filter(k=>vis(W[k])).forEach(k=>{const w=W[k];box(w,0,w.L,0,D,T0-th,T0,'#cfccc2','#aeaba1','#bdbab0')});
   const w=W[order[0]];label(at(w,w.L*0.6,D+150,T0+80),`Table top konkrit · tinggi ${T0} · dalam ${D}`,'#171a12',1)}
  else skip.push('Table top konkrit (tinggi atau kedalaman belum sah)')}
 // bulkhead (wardrobe/tv)
 if(j.type!=='dapur'&&!j.na.bh){const z=good(j,'bh_t'),d=good(j,'bh_d');
  if(z!=null&&d!=null&&z<H){order.filter(k=>vis(W[k])).forEach(k=>{const w=W[k];box(w,0,w.L,0,d,z,H,'#e6e1d6','#d9d3c5','#cfc9ba')});const w=W[order[0]];label(at(w,w.L*0.5,d+100,z-150),`Bulkhead ${z} dari lantai · dalam ${d}`)}
  else skip.push('Bulkhead (ukuran belum sah)')}
 // TV
 if(j.type==='tv'&&!j.na.tvg){const inch=good(j,'tv_in'),h=good(j,'tv_h'),w=W.A;
  if(inch!=null&&h!=null&&w){const tw=Math.round(inch*22.1),thh=Math.round(inch*12.45),cx=good(j,'tv_x')??w.L/2;
   if(cx-tw/2>=0&&cx+tw/2<=w.L){rect(w,cx-tw/2,cx+tw/2,h-thh/2,h+thh/2,3,'#222','#000');label(at(w,cx,0,h+thh/2+120),`TV ${inch}" (±${tw}×${thh}) · tengah ${h} dari lantai`)}else skip.push('TV (kedudukan melebihi dinding)')}
  else if(inch!=null)skip.push('TV (tinggi atau kedudukan belum diisi, tidak dilukis)')}
 // island
 if(j.type==='dapur'&&j.island&&W.A){const p=good(j,'is_p'),l=good(j,'is_l'),x=good(j,'is_x'),D=good(j,'dalam')||600,w=W.A;
  if(p!=null&&l!=null&&x!=null){const t0=Math.max(0,(w.L-p)/2);poly([at(w,t0,D+x,900),at(w,t0+p,D+x,900),at(w,t0+p,D+x+l,900),at(w,t0,D+x+l,900)],'rgba(214,173,120,.35)','#8a6538','stroke-dasharray="40 25"');label(at(w,t0+p/2,D+x+l/2,950),`Island ${p}×${l} (kedudukan anggaran)`)}
  else skip.push('Island (ukuran belum sah)')}
 // titik servis
 j.pts.forEach((p,i)=>{const w=W[p.w];const x=num(p.x),h=num(p.h);if(!w||x==null||h==null||x>w.L||h>H){skip.push(`Titik #${i+1} ${ptName(p.t)} (tak lengkap atau luar dinding)`);return}
  pts.push({p3:at(w,x,vis(w)?20:0,h),n:i+1,c:ptCol(p.t),lab:`${x}/${h}`})});
 // projeksi & skala
 const proj=[...shapes.flatMap(s=>s.p3),...labels.map(l=>l.p3),...pts.map(p=>p.p3)].map(p=>P([p[0],p[1]],p[2]));
 const xs=proj.map(p=>p[0]),ys=proj.map(p=>p[1]);const minX=Math.min(...xs),maxXp=Math.max(...xs),minY=Math.min(...ys),maxYp=Math.max(...ys);
 const span=Math.max(maxXp-minX,maxYp-minY),pad=span*0.1,fs=span/30;
 const vb=[minX-pad*2,minY-pad,maxXp-minX+pad*4,maxYp-minY+pad*2];
 const pp=p=>{const q=P([p[0],p[1]],p[2]);return q[0].toFixed(1)+','+q[1].toFixed(1)};
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(v=>v.toFixed(1)).join(' ')}" font-family="Arial,Helvetica,sans-serif"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#ffffff"/>`;
 shapes.forEach(sh=>{s+=`<polygon points="${sh.p3.map(pp).join(' ')}" fill="${sh.fill}" stroke="${sh.stroke}" stroke-width="${(fs/7).toFixed(1)}" stroke-linejoin="round" ${sh.extra}/>`});
 labels.forEach(l=>{const q=P([l.p3[0],l.p3[1]],l.p3[2]);const f=l.big?fs*1.05:fs*0.95;s+=`<text x="${q[0]}" y="${q[1]}" text-anchor="middle" font-size="${f}" font-weight="700" fill="${l.col}" stroke="#fff" stroke-width="${f/4}" paint-order="stroke" stroke-linejoin="round">${esc(l.t)}</text>`});
 pts.forEach(p=>{const q=P([p.p3[0],p.p3[1]],p.p3[2]);s+=`<circle cx="${q[0]}" cy="${q[1]}" r="${fs*0.75}" fill="${p.c}" stroke="#fff" stroke-width="${fs/6}"/><text x="${q[0]}" y="${q[1]+fs*0.36}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#fff">${p.n}</text>`});
 s+='</svg>';
 return{svg:s,skip:[...new Set(skip)],ratio:vb[2]/vb[3]}}

/* ================= komponen ================= */
const fid=f=>'f_'+String(f).replace(/[^\w-]/g,'_');
const inH=(j,id,sub,u='mm')=>`<div class="in">${sub?`<small>${esc(sub)}</small>`:''}<div><input id="i_${id}" data-f="${id}" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" autocomplete="off" value="${esc(val(j,id))}" aria-label="${esc(sub||id)}"><em>${u}</em></div></div>`;
function fieldH(j,f){
 const hint=f.h?`<p class="hint">${esc(f.h)}</p>`:'',opt=f.opt?' <span style="color:var(--mute);font-weight:500">(pilihan)</span>':'';
 if(f.wall||f.opts){const ch=f.wall?walls(j).map(k=>[k,'Dinding '+k]):f.opts.map(o=>[o,o]);
  return `<div class="fld" id="${fid(f.id)}"><div class="lb">${esc(f.l)}</div>${hint}<div class="seg">${ch.map(([v,l])=>`<button data-act="setv" data-id="${f.id}" data-v="${esc(v)}" class="${val(j,f.id)===v?'on':''}">${esc(l)}</button>`).join('')||'<button disabled>Pilih layout dulu</button>'}</div><div class="msg" data-m="${f.id}"></div></div>`}
 if(f.txt){const v=esc(val(j,f.id));const inp=f.area?`<textarea class="tx" id="i_${f.id}" data-f="${f.id}" rows="3">${v}</textarea>`:`<input class="tx" id="i_${f.id}" data-f="${f.id}" value="${v}" type="${f.date?'date':f.tel?'tel':'text'}" enterkeyhint="next" ${f.ph?`placeholder="${esc(f.ph)}"`:''} ${f.id==='designer'?'autocomplete="name"':''}>`;
  return `<div class="fld" id="${fid(f.id)}"><label for="i_${f.id}">${esc(f.l)}${f.req?'':' <span style="color:var(--mute);font-weight:500">(pilihan)</span>'}</label>${inp}<div class="msg" data-m="${f.id}"></div></div>`}
 return `<div class="fld" id="${fid(f.id)}"><div class="lb">${esc(f.l)}${opt}</div>${hint}<div class="ins ${f.m?'':'one'}">${f.m?f.m.map((sub,i)=>inH(j,f.id+'_'+i,sub)).join(''):inH(j,f.id,'',f.u)}</div><div class="msg" data-m="${f.id}"></div></div>`}
function photosH(j,path,label,min,hint){const arr=getArr(j,path);
 return `<div class="ph" id="${fid('ph:'+path)}"><div class="lb"><span>${esc(label)}</span>${min?`<span class="chip ${arr.length>=min?'ok':'e'}" style="flex:none">${arr.length}/${min} wajib</span>`:''}</div>${hint?`<p class="hint">${hint}</p>`:''}
 <div class="thumbs">${arr.map((e,i)=>`<div class="th"><img data-k="${esc(e.ak||e.k)}" alt="${esc(label)} ${i+1}"><button class="open" data-act="edit" data-path="${esc(path)}" data-i="${i}" aria-label="Buka dan tanda ukuran"></button>${dims(e)?`<span class="tag">✎ ${dims(e)} ukuran</span>`:''}<button class="x" data-act="delph" data-path="${esc(path)}" data-i="${i}" aria-label="Buang gambar">×</button></div>`).join('')}
 <label class="addph">${IC.cam}Kamera<input type="file" accept="image/*" capture="environment" data-addph="${esc(path)}"></label><label class="addph gal">${IC.gal}Galeri<input type="file" accept="image/*" data-addph="${esc(path)}"></label></div>
 <div class="msg" data-m="ph:${esc(path)}"></div></div>`}
const sw=(attr,on,label)=>`<label class="sw"><input type="checkbox" ${attr} ${on?'checked':''}><span>${label}</span></label>`;
const groupsH=(j,list,title)=>`<div class="card"><h2>${title}</h2>${list.filter(f=>!f.g&&ttOk(j,f)).map(f=>fieldH(j,f)).join('')}</div>${list.filter(f=>f.g).map(f=>`<div class="card"><h2>${f.gl}</h2>${sw(`data-na="${f.g}"`,j.na[f.g],f.na)}${j.na[f.g]?'':f.f.filter(x=>ttOk(j,x)).map(x=>fieldH(j,x)).join('')}</div>`).join('')}`;

/* ================= langkah ================= */
const WHINT='Ukur panjang dinding yang sama pada 3 ketinggian: atas ±2000mm, tengah ±900mm, bawah ±100mm (atas skirting). App guna ukuran paling kecil.';
const B={
 pel:j=>`<div class="card"><h2><span class="tchip">${T(j).nm}</span>Maklumat pelanggan</h2>${pelF(j).map(f=>fieldH(j,f)).join('')}</div>`,
 dnd:j=>`<div class="card" id="${fid('layout')}"><h2>Layout</h2><p class="sub">${j.type==='dapur'?'Pilih bentuk susunan kabinet.':'Pilih dinding yang terlibat.'}</p><div class="lay" style="grid-template-columns:repeat(${T(j).lay.length},minmax(0,1fr))">${T(j).lay.map(k=>`<button data-act="layout" data-v="${k}" class="${j.layout===k?'on':''}">${layIcon(k)}${LNAME[k]}</button>`).join('')}</div><div class="msg" data-m="layout"></div>
  ${walls(j).length?`<div class="plan" id="plan" style="margin-top:14px">${plan(j)}</div><p class="hint" style="margin-top:10px">Berdiri <b>menghadap</b> dinding. Semua jarak diukur dari <b>penjuru kiri</b> (titik ● pada pelan).</p>`:''}</div>
  ${walls(j).map(k=>`<div class="card"><div class="wallhd"><b>${k}</b><h2>Dinding ${k}</h2></div>${fieldH(j,{id:'w_'+k,l:'Panjang dinding',m:WSUB,h:WHINT})}${photosH(j,'wall:'+k,'Gambar dinding '+k,1,'Ambil dari depan, nampak penjuru kiri dan kanan.')}</div>`).join('')}
  ${j.layout==='S'?`<div class="card">${fieldH(j,GAP)}</div>`:''}
  <div class="card"><h2>Keluasan ruang</h2><p class="sub">Saiz lantai ${j.type==='dapur'?'dapur':j.type==='tv'?'ruang tamu / bilik':'bilik'} keseluruhan, dari dinding ke dinding.</p>${fieldH(j,RP)}${fieldH(j,RL)}<div class="luas"><span>Luas ruang</span><b id="luas">${luasTxt(j)}</b></div></div>
  ${j.type==='dapur'&&walls(j).length?`<div class="card"><h2>Island</h2>${sw('data-act="island"',j.island,'Ada island')}${j.island?FI.map(f=>fieldH(j,f)).join(''):''}</div>`:''}`,
 wall:j=>groupsH(j,FW,'Wall'),
 ruang:j=>groupsH(j,groupsFor(j,'ruang'),'Ukuran ruang'),
 tt:j=>`<div class="card" id="${fid('tttype')}"><h2>Keadaan table top di site</h2><div class="seg"><button data-act="tttype" data-v="kosong" class="${j.ttType==='kosong'?'on':''}">Dapur kosong</button><button data-act="tttype" data-v="konkrit" class="${j.ttType==='konkrit'?'on':''}">Konkrit sedia ada</button></div><div class="msg" data-m="tttype"></div>
  ${j.ttType==='kosong'?'<p class="hint" style="margin-top:12px">Tiada table top di site. Ukuran table top tidak diperlukan; ketinggian ditentukan designer. Pastikan dinding, siling dan titik servis diukur dengan lengkap.</p>':''}
  ${konkrit(j)?photosH(j,'tt','Gambar table top konkrit',1,'Ambil gambar, kemudian <b>tekan gambar</b> untuk tanda ukuran terus atas gambar (bukaan, tinggi, kedalaman, tebal).'):''}</div>
  ${konkrit(j)?`<div class="card"><h2>Table top konkrit</h2>${FT.map(f=>fieldH(j,f)).join('')}</div>`:''}`,
 pt:j=>`<div class="card"><h2>Titik servis</h2><p class="sub">Setiap jenis mesti ada titik, atau tekan <b>Tiada</b>. Setiap titik perlukan dinding, jarak dari penjuru kiri, tinggi dari lantai dan gambar.</p>${walls(j).length?`<div class="plan" id="plan">${plan(j)}</div>`:''}</div>
  ${T(j).pts.map(t=>{const[nm,col,ab]=PTD[t];const ps=j.pts.map((p,i)=>[p,i]).filter(([p])=>p.t===t);const na=j.ptNa[t]&&!ps.length;
   return `<div class="pt ${na?'none':''}" id="${fid('ptype:'+t)}"><div class="hd"><span class="ico" style="background:${col}">${ab}</span><span class="nm">${nm}</span>${ps.length?`<span class="chip ok">${ps.length} titik</span>`:na?'<span class="chip">Tiada</span>':'<span class="chip e">Belum</span>'}</div>
   <div class="msg" data-m="ptype:${t}" style="margin:0 12px 10px"></div>
   ${ps.map(([p,i])=>`<div class="pc" id="${fid('pt:'+p.id)}"><div class="hd" style="display:flex;align-items:center;gap:8px"><span class="ico" style="background:${col};width:28px;height:28px;border-radius:50%">${i+1}</span><b style="flex:1">Titik #${i+1}</b><button class="btn sm dng" data-act="delpt" data-id="${p.id}">Buang</button></div>
    <div class="fld"><div class="lb">Dinding</div><div class="seg">${walls(j).map(k=>`<button data-act="ptw" data-id="${p.id}" data-v="${k}" class="${p.w===k?'on':''}">${k}</button>`).join('')||'<button disabled>Pilih layout dulu</button>'}</div></div>
    <div class="fld"><div class="grid"><div class="in"><small>Dari penjuru kiri</small><div><input id="p_${p.id}_x" data-p="${p.id}" data-k="x" inputmode="numeric" enterkeyhint="next" value="${esc(p.x??'')}" aria-label="Jarak dari penjuru kiri"><em>mm</em></div></div><div class="in"><small>Tinggi dari lantai</small><div><input id="p_${p.id}_h" data-p="${p.id}" data-k="h" inputmode="numeric" enterkeyhint="next" value="${esc(p.h??'')}" aria-label="Tinggi dari lantai"><em>mm</em></div></div></div></div>
    <div class="fld"><input class="tx" style="margin:0" id="p_${p.id}_n" data-p="${p.id}" data-k="n" placeholder="Nota (pilihan)" value="${esc(p.n??'')}"></div>
    ${photosH(j,'pt:'+p.id,'Gambar titik',1)}<div class="msg" data-m="pt:${p.id}"></div></div>`).join('')}
   <div class="ft"><button class="btn sm" data-act="addpt" data-t="${t}">＋ Tambah titik</button>${ps.length?'':`<button class="btn sm ${na?'pri':''}" data-act="ptna" data-t="${t}">${na?'✓ Tiada':'Tiada'}</button>`}</div></div>`}).join('')}`,
 gbr:j=>`<div class="card"><h2>Gambar</h2>${photosH(j,'overall','Keseluruhan',2,'Ambil dari pintu masuk dan dari sudut bertentangan.')}${photosH(j,'sketch','Lakaran tangan (jika ada)',0)}</div>
  <div class="card"><h2>Note</h2><textarea class="tx" id="i_nota" data-nota="1" rows="4" placeholder="Permintaan customer, keadaan site, perkara perlu ingat…">${esc(j.nota)}</textarea></div>`,
 semak:j=>{const st=status(j),E=st.iss.filter(x=>x.lvl==='e'),W=st.iss.filter(x=>x.lvl==='w');
  const li=x=>`<button class="${x.lvl}" data-act="jump" data-s="${x.s}" data-f="${esc(x.f)}"><span>${esc(x.m)}<small>${SNAME[x.s]}</small></span>${IC.next.replace('<svg','<svg width="18" height="18"')}</button>`;
  const R=40,C=2*Math.PI*R,iso=iso3d(j);
  return `${st.siap?`<div class="card done"><h2 style="font-size:22px">✓ Ukuran lengkap</h2><p>Ditanda siap ${new Date(j.siapAt).toLocaleString('ms-MY')}. Sedia untuk buat design.</p></div>`:''}
  <div class="card"><div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--line)" stroke-width="11"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="${st.e?'var(--amb)':'var(--g2)'}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${C*st.pct/100} ${C}" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" font-size="22" font-weight="800" fill="var(--ink)">${st.pct}%</text></svg>
   <div><h2>${st.siap?'Siap':E.length?`${E.length} perkara belum lengkap`:W.length&&!st.acked?'Sahkan amaran ukuran':'Sedia untuk ditanda siap'}</h2><p class="sub">${st.done} daripada ${st.tot} bahagian lengkap</p></div></div>
   <div class="stat"><div class="e"><b>${E.length}</b>belum lengkap</div><div class="w"><b>${W.length}</b>amaran</div><div><b>${photoLists(j).reduce((a,p)=>a+p.arr.length,0)}</b>gambar</div></div></div>
  ${E.length?`<div class="card"><h2>Mesti dibetulkan</h2><p class="sub">Tekan untuk pergi terus ke tempatnya.</p><div class="iss">${E.map(li).join('')}</div></div>`:''}
  ${W.length?`<div class="card"><h2>Ukur semula sebelum balik</h2><p class="sub">Ukuran ini luar biasa. Semak semula sementara masih di site.</p><div class="iss">${W.map(li).join('')}</div>${sw('data-act="ack"',st.acked,'Saya dah ukur semula, ukuran memang betul')}</div>`:''}
  <div class="card"><h2>Lukisan 3D</h2><p class="sub">Dilukis dari ukuran yang lulus semakan. Juga dimasukkan dalam PDF.</p>${iso.svg?`<div class="iso">${iso.svg}</div>`:''}${iso.skip.length?`<div class="note"><b>Tidak dilukis / anggaran:</b><ul style="margin:4px 0 0;padding-left:18px">${iso.skip.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>`:''}</div>
  <div class="card"><h2>Ringkasan ukuran</h2>${summaryH(j)}</div>`}
};
function rows(j){const R=[];const fmt=f=>f.m?f.m.map((s,i)=>val(j,f.id+'_'+i)||'–').join(' / '):(val(j,f.id)?val(j,f.id)+(f.u&&f.u!=='mm'?' '+f.u:''):'–');
 const lab=f=>f.l+(f.m?' ('+f.m.join(' / ')+')':'');
 const grp=list=>list.forEach(f=>{if(f.g){if(j.na[f.g])R.push([f.gl,f.na]);else f.f.filter(x=>ttOk(j,x)).forEach(x=>R.push([x.l,fmt(x)]))}else if(ttOk(j,f))R.push([lab(f),fmt(f)])});
 R.push(['PELANGGAN']);R.push(['Jenis kerja',T(j).nm]);pelF(j).forEach(f=>R.push([f.l,val(j,f.id)||'–']));
 R.push(['KELUASAN RUANG (mm)']);R.push([lab(RP),fmt(RP)]);R.push([lab(RL),fmt(RL)]);R.push(['Luas ruang',luasTxt(j)]);
 R.push(['LAYOUT & DINDING (mm)']);R.push(['Layout',LNAME[j.layout]||'–']);walls(j).forEach(k=>R.push([`Dinding ${k} (atas / tengah / bawah)`,fmt({id:'w_'+k,m:WSUB})]));
 if(j.layout==='S')R.push([GAP.l,fmt(GAP)]);
 if(j.type==='dapur'&&j.island)FI.forEach(f=>R.push([f.l,fmt(f)]));
 if(j.type==='dapur'){R.push(['WALL (mm)']);grp(FW);R.push(['TABLE TOP (mm)']);R.push(['Keadaan',j.ttType==='konkrit'?'Konkrit sedia ada':j.ttType==='kosong'?'Dapur kosong (tiada table top)':'–']);if(konkrit(j))grp(FT)}
 else{R.push(['UKURAN RUANG (mm)']);grp(groupsFor(j,'ruang'))}
 R.push(['TITIK SERVIS']);j.pts.forEach((p,i)=>R.push([`#${i+1} ${ptName(p.t)}`,`Dinding ${p.w||'?'}, ${p.x||'?'}mm dari kiri, ${p.h||'?'}mm dari lantai${p.n?' ('+p.n+')':''}`]));
 T(j).pts.forEach(t=>{if(j.ptNa[t]&&!j.pts.some(p=>p.t===t))R.push([ptName(t),'Tiada'])});
 if(j.nota)R.push(['NOTE'],['Nota',j.nota]);return R}
const summaryH=j=>`<table>${rows(j).map(r=>r.length===1?`<tr><th colspan="2">${esc(r[0])}</th></tr>`:`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>`;

/* ================= skrin ================= */
let deferredInstall=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;if(!cur)renderList()});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function installCard(){if(standalone())return '';
 return `<div class="card install"><h2>Pasang app ke skrin phone</h2>${deferredInstall?`<p class="sub">Sekali tekan, app jadi ikon macam app biasa dan boleh guna tanpa line.</p><button class="btn pri wide" data-act="install">Pasang app</button>`:isIOS?`<ol><li>Buka link ini dalam <b>Safari</b>.</li><li>Tekan butang <b>Share</b> (petak dengan anak panah ke atas).</li><li>Pilih <b>Add to Home Screen</b>, kemudian <b>Add</b>.</li></ol>`:`<ol><li>Buka link ini dalam <b>Chrome</b>.</li><li>Tekan menu <b>⋮</b> di atas kanan.</li><li>Pilih <b>Install app</b> atau <b>Add to Home screen</b>.</li></ol>`}</div>`}
function renderList(){cur=null;
 $('#top').innerHTML=`<div class="top"><div class="brand">${LOGO}<div>KIJOKAYU<small>Ukur site</small></div></div><button class="ib" data-act="menu-home" aria-label="Menu">${IC.more}</button></div>`;
 $('#stephd').innerHTML='';$('#bottom').innerHTML='';
 const list=Object.values(jobs).filter(j=>!j.deleted).sort((a,b)=>b.updatedAt-a.updatedAt);
 const stats=list.map(j=>[j,status(j)]);const q=query.toLowerCase();
 const shown=stats.filter(([j,st])=>(filter==='all'||(filter==='siap'?st.siap:filter==='draf'?!st.siap:j.type===filter))&&(!q||[val(j,'nama'),val(j,'alamat'),val(j,'cb'),val(j,'designer'),val(j,'lokasi')].join(' ').toLowerCase().includes(q)));
 const nDraf=stats.filter(([,s])=>!s.siap).length;
 $('#app').innerHTML=`<div class="hero"><h2>Ukur site tanpa tertinggal</h2><p>Dapur, wardrobe dan kabinet TV. App ingatkan ukuran, gambar dan titik paip/elektrik yang tertinggal.</p><button class="btn" data-act="new">＋ Ukur site baru</button>${heroArt()}</div>
 ${installCard()}
 ${list.length?`<div class="search"><input id="q" type="search" placeholder="Cari nama, alamat, CB No" value="${esc(query)}" aria-label="Cari"></div>
 <div class="chips">${[['all',`Semua (${list.length})`],['draf',`Draf (${nDraf})`],['siap',`Siap (${list.length-nDraf})`],...Object.entries(TYPES).map(([k,t])=>[k,t.nm])].map(([k,l])=>`<button data-act="filter" data-v="${k}" class="${filter===k?'on':''}">${l}</button>`).join('')}</div>
 ${shown.map(([j,st])=>`<button class="job" data-act="open" data-id="${j.id}"><div class="t"><h3><span class="tchip">${T(j).nm}</span>${esc(val(j,'nama')||'Tanpa nama')}</h3>${st.siap?'<span class="chip ok">✓ Siap</span>':`<span class="chip e">${st.e} belum</span>`}</div><div class="m">${esc(val(j,'alamat')||'Alamat belum diisi')}${val(j,'lokasi')?' · '+esc(val(j,'lokasi')):''}</div><div class="m">${esc(val(j,'tarikh'))}${val(j,'designer')?' · '+esc(val(j,'designer')):''}${val(j,'cb')?' · CB '+esc(val(j,'cb')):''}</div><div class="prog"><i style="width:${st.siap?100:st.pct}%"></i></div></button>`).join('')||'<p class="empty">Tiada kerja yang sepadan.</p>'}`
 :`<div class="empty">${heroArt(1)}<p>Belum ada kerja ukur dalam phone ini.<br>Tekan <b>Ukur site baru</b> untuk mula.</p></div>`}
 <p class="sub" style="text-align:center;margin-top:20px">Data disimpan dalam phone ini sahaja · v${VERSION}</p>`;
 if(query){const qi=$('#q');qi.focus();qi.setSelectionRange(query.length,query.length)}}
function heroArt(e){return `<svg class="${e?'':'art'}" viewBox="0 0 200 160" aria-hidden="true"><rect x="20" y="20" width="160" height="34" rx="4" fill="#d6ad78"/><rect x="20" y="20" width="34" height="120" rx="4" fill="#d6ad78"/><path d="M20 140V20h160" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="square"/><line x1="90" y1="20" x2="140" y2="20" stroke="#33a3e0" stroke-width="7"/><circle cx="70" cy="38" r="9" fill="#1e88e5" stroke="#fff" stroke-width="2"/><circle cx="160" cy="38" r="9" fill="#e53935" stroke="#fff" stroke-width="2"/><circle cx="37" cy="100" r="9" fill="#f4511e" stroke="#fff" stroke-width="2"/></svg>`}
function pickType(from){sheet(Object.entries(TYPES).map(([k,t])=>({l:t.nm,d:t.d,ic:IC[k],f:()=>open(newJob(k,from))})),from?'Ukur item lain untuk '+(val(from,'nama')||'pelanggan ini'):'Apa yang nak diukur?',true)}
function renderJob(){const j=J();if(!j){renderList();return}
 $('#top').innerHTML=`<div class="top"><button class="ib" data-act="list" aria-label="Kembali ke senarai">${IC.back}</button><h1 id="jt">${esc(val(j,'nama')||T(j).nm+' baru')}</h1><button class="ib" data-act="menu-job" aria-label="Menu kerja">${IC.more}</button></div>`;
 renderStep()}
function renderStep(){const j=J();if(!j)return;const S=STEPS(j);if(!S.includes(step))step=S[0];const i=S.indexOf(step);
 $('#stephd').innerHTML=`<div class="stephd"><div class="in"><div class="lbl"><span>${T(j).nm} · Langkah ${i+1} daripada ${S.length}</span><span id="pct"></span></div><h2>${SNAME[step]}</h2><div class="dots" id="dots">${S.map((k,x)=>`<button data-act="step" data-s="${k}" class="${k===step?'on':''}"><i>${x+1}</i>${SNAME[k]}</button>`).join('')}</div></div></div>`;
 $('#app').innerHTML=B[step](j);
 const last=i===S.length-1;
 $('#bottom').innerHTML=`<div class="bottom"><div class="in">${i>0?`<button class="btn back" data-act="prev" aria-label="Langkah sebelum">${IC.back}</button>`:''}${last?`<button class="btn" data-act="pdf">${IC.pdf} PDF</button><button class="btn pri" data-act="siap" id="siapBtn">${IC.check} Tandakan siap</button>`:`<button class="btn pri" data-act="next">Seterusnya: ${SNAME[S[i+1]]} ${IC.next}</button>`}</div></div>`;
 hydrate();updateChecks();$('#dots .on')?.scrollIntoView({inline:'center',block:'nearest'})}
const urls={};
async function srcOf(k){if(!k)return null;if(urls[k])return urls[k];const b=await get('ph',k).catch(()=>null);if(!b)return null;return urls[k]=URL.createObjectURL(b)}
async function hydrate(){for(const im of document.querySelectorAll('img[data-k]')){const s=await srcOf(im.dataset.k);if(s)im.src=s}}
function updateChecks(){const j=J();if(!j)return;const st=status(j),iss=st.iss,S=STEPS(j);
 S.forEach((k,x)=>{const b=document.querySelector(`#dots [data-s="${k}"]`);if(!b)return;const n=iss.filter(y=>y.s===k&&y.lvl==='e').length;const i=b.querySelector('i');
  if(k==='semak'){b.classList.toggle('done',st.siap);i.textContent=st.siap?'✓':x+1;return}
  b.classList.toggle('done',!n);b.classList.toggle('bad',!!n&&seen.has(k));i.textContent=n?(seen.has(k)?n:x+1):'✓'});
 const p=$('#pct');if(p)p.textContent=st.siap?'Siap':st.pct+'% lengkap';
 document.querySelectorAll('[data-m]').forEach(el=>{const f=el.dataset.m;el.innerHTML=iss.filter(x=>x.f===f&&x.s===step&&(seen.has(step)||!MISS.test(x.m))).map(x=>`<div class="${x.lvl}">${esc(x.m)}</div>`).join('')});
 document.querySelectorAll('.in input[data-f]').forEach(inp=>{const id=inp.dataset.f,base=id.replace(/_\d$/,'');const f=FBY[id]||FBY[base]||(base.startsWith('w_')?{l:'',r:[300,12000]}:null);const n=num(inp.value);
  inp.classList.toggle('wn',!!(f&&n!=null&&rangeMsg(f,n)));inp.classList.toggle('ok',!!(n!=null&&!(f&&rangeMsg(f,n))))});
 const pl=$('#plan');if(pl)pl.innerHTML=plan(j);const lu=$('#luas');if(lu)lu.textContent=luasTxt(j);const t=$('#jt');if(t)t.textContent=val(j,'nama')||T(j).nm+' baru';
 const sb=$('#siapBtn');if(sb){sb.disabled=!!st.e||!st.acked||st.siap;sb.innerHTML=st.siap?IC.check+' Sudah siap':IC.check+' Tandakan siap'}}
function go(s){seen.add(step);step=s;renderStep();scrollTo({top:0})}
function open(id){cur=id;step='pel';seen=new Set();history.pushState({v:'job'},'');renderJob();scrollTo({top:0})}

/* ================= gambar ================= */
async function shrink(file){try{const bm=await createImageBitmap(file);const s=Math.min(1,2000/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(b=>r(b||file),'image/jpeg',.85))}catch(e){return file}}
async function addPhoto(path,file){const j=J();const blob=await shrink(file);const k=uid();try{await put('ph',blob,k)}catch(e){toast('Gagal simpan gambar. Ruang phone penuh?');return}
 const arr=getArr(j,path);arr.push({k,at:Date.now()});save(j);renderStep();
 if(path==='tt')openEditor(path,arr.length-1)}

/* ================= editor tanda ukuran atas gambar ================= */
const ED={on:false};
const cv=$('#cv'),cx=cv.getContext('2d');
$('#cols').innerHTML=COLS.map(c=>`<button data-col="${c}" style="background:${c}" aria-label="Warna"></button>`).join('');
async function openEditor(path,i){const j=J();const e=getArr(j,path)[i];if(!e)return;const b=await get('ph',e.k).catch(()=>null);if(!b){toast('Gambar asal tak dijumpai');return}
 const img=await createImageBitmap(b);Object.assign(ED,{on:true,path,i,img,objs:JSON.parse(JSON.stringify(e.ann||[])),tool:ED.tool||'dim',col:ED.col||COLS[0],draft:null});
 $('#ed').hidden=false;document.body.style.overflow='hidden';history.pushState({v:'ed'},'');setTool(ED.tool);setCol(ED.col);fit()}
function closeEditor(){ED.on=false;$('#ed').hidden=true;document.body.style.overflow=''}
function fit(){if(!ED.on)return;const st=$('#stage'),W=st.clientWidth,H=st.clientHeight,r=Math.min(W/ED.img.width,H/ED.img.height),dpr=devicePixelRatio||1;
 const w=Math.round(ED.img.width*r),h=Math.round(ED.img.height*r);cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);draw()}
addEventListener('resize',fit);
function draw(){const s=cv.width/ED.img.width;cx.setTransform(1,0,0,1,0,0);cx.drawImage(ED.img,0,0,cv.width,cv.height);cx.setTransform(s,0,0,s,0,0);drawObjs(cx,ED.draft?[...ED.objs,ED.draft]:ED.objs,ED.img.width)}
function drawObjs(c,objs,W){const lw=Math.max(3,W/320),fs=Math.max(18,W/24);c.lineCap='round';c.lineJoin='round';
 const label=(x,y,t,col)=>{c.font=`700 ${fs}px -apple-system,Segoe UI,Roboto,sans-serif`;const m=c.measureText(t),p=fs*.35;c.fillStyle='rgba(0,0,0,.75)';const bw=m.width+p*2,bh=fs*1.35;c.beginPath();c.roundRect?c.roundRect(x-bw/2,y-bh/2,bw,bh,fs*.3):c.rect(x-bw/2,y-bh/2,bw,bh);c.fill();c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y+1)};
 for(const o of objs){c.strokeStyle=o.c;c.fillStyle=o.c;c.lineWidth=lw;
  if(o.t==='pen'){c.beginPath();o.pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}
  if(o.t==='dim'){const[a,b]=[o.a,o.b],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L*lw*4,ny=dx/L*lw*4,ux=dx/L*lw*4,uy=dy/L*lw*4;
   c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.moveTo(a[0]+nx,a[1]+ny);c.lineTo(a[0]-nx,a[1]-ny);c.moveTo(b[0]+nx,b[1]+ny);c.lineTo(b[0]-nx,b[1]-ny);
   c.moveTo(a[0]+ux+nx*.6,a[1]+uy+ny*.6);c.lineTo(a[0],a[1]);c.lineTo(a[0]+ux-nx*.6,a[1]+uy-ny*.6);c.moveTo(b[0]-ux+nx*.6,b[1]-uy+ny*.6);c.lineTo(b[0],b[1]);c.lineTo(b[0]-ux-nx*.6,b[1]-uy-ny*.6);c.stroke();
   if(o.v!=null)label((a[0]+b[0])/2,(a[1]+b[1])/2,o.v+' mm',o.c)}
  if(o.t==='txt')label(o.p[0],o.p[1],o.s,o.c)}}
const TIPS={dim:'Seret jari dari hujung ke hujung, kemudian masukkan ukuran',txt:'Tekan di mana nak letak tulisan',pen:'Lukis bebas dengan jari'};
function setTool(t){ED.tool=t;document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===t));$('#tip').textContent=TIPS[t]}
function setCol(c){ED.col=c;document.querySelectorAll('[data-col]').forEach(b=>b.classList.toggle('on',b.dataset.col===c))}
const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*ED.img.width,(e.clientY-r.top)/r.height*ED.img.height]};
let down=null;
cv.addEventListener('pointerdown',e=>{if(!ED.on)return;cv.setPointerCapture(e.pointerId);const p=pt(e);down=p;
 if(ED.tool==='dim')ED.draft={t:'dim',a:p,b:p,c:ED.col};if(ED.tool==='pen')ED.draft={t:'pen',pts:[p],c:ED.col};draw()});
cv.addEventListener('pointermove',e=>{if(!down||!ED.draft)return;const p=pt(e);if(ED.draft.t==='dim')ED.draft.b=p;else ED.draft.pts.push(p);draw()});
cv.addEventListener('pointerup',async e=>{if(!down)return;const p=pt(e),d=ED.draft;down=null;ED.draft=null;const scale=ED.img.width/cv.getBoundingClientRect().width;
 if(ED.tool==='dim'&&d){if(Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1])<20*scale){draw();toast('Seret lebih panjang untuk buat garis ukuran');return}
  ED.draft=d;draw();const v=await askNum('Ukuran garis ini');ED.draft=null;if(v!=null){d.v=v;ED.objs.push(d)}draw()}
 else if(ED.tool==='pen'&&d){if(d.pts.length>1)ED.objs.push(d);draw()}
 else if(ED.tool==='txt'){const s=await askText('Tulisan atas gambar');if(s)ED.objs.push({t:'txt',p,s,c:ED.col});draw()}});
cv.addEventListener('pointercancel',()=>{down=null;ED.draft=null;draw()});
$('#ed').addEventListener('click',async e=>{const t=e.target.closest('[data-tool]');if(t){setTool(t.dataset.tool);return}
 const c=e.target.closest('[data-col]');if(c){setCol(c.dataset.col);return}
 const a=e.target.closest('[data-ed]')?.dataset.ed;if(!a)return;
 if(a==='undo'){ED.objs.pop();draw()}
 if(a==='cancel'){history.back()}
 if(a==='del'){if(await ask('Buang gambar ini?','Gambar dan tanda ukurannya akan dipadam.')){await removePhoto(ED.path,ED.i);history.back()}}
 if(a==='save'){const j=J(),e2=getArr(j,ED.path)[ED.i];if(!e2){history.back();return}
  if(e2.ak){del('ph',e2.ak).catch(()=>{});delete urls[e2.ak];delete e2.ak}
  e2.ann=ED.objs;if(ED.objs.length){const c2=document.createElement('canvas');c2.width=ED.img.width;c2.height=ED.img.height;const x2=c2.getContext('2d');x2.drawImage(ED.img,0,0);drawObjs(x2,ED.objs,ED.img.width);
   const blob=await new Promise(r=>c2.toBlob(r,'image/jpeg',.88));const ak=uid();await put('ph',blob,ak);e2.ak=ak}
  save(j);toast(ED.objs.length?'Tanda ukuran disimpan':'Disimpan');history.back();renderStep()}});
async function removePhoto(path,i){const j=J();const arr=getArr(j,path);const e=arr[i];if(!e)return;arr.splice(i,1);save(j);[e.k,e.ak].forEach(k=>{if(k){del('ph',k).catch(()=>{});delete urls[k]}});renderStep()}

/* ================= dialog & sheet ================= */
function dialog({title,msg,input,ok='OK',cancel='Batal',dng}){return new Promise(res=>{const d=$('#dlg'),I=$('#dlgI');$('#dlgT').textContent=title;$('#dlgM').textContent=msg||'';$('#dlgM').hidden=!msg;
 I.hidden=!input;I.value='';if(input){I.inputMode=input==='num'?'numeric':'text';I.placeholder=input==='num'?'0':'';I.type='text'}
 const Y=$('#dlgYes'),N=$('#dlgNo');Y.textContent=ok;N.textContent=cancel;Y.className='btn '+(dng?'dng':'pri');
 const done=v=>{d.close();Y.onclick=N.onclick=I.onkeydown=null;res(v)};
 Y.onclick=()=>done(input?(input==='num'?num(I.value.replace(/[^\d]/g,'')):I.value.trim()||null):true);N.onclick=()=>done(input?null:false);
 I.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();Y.click()}};d.oncancel=e=>{e.preventDefault();N.click()};
 d.showModal();if(input)setTimeout(()=>I.focus(),50)})}
const ask=(t,m)=>dialog({title:t,msg:m,ok:'Ya, buang',dng:1});
const askNum=t=>dialog({title:t,input:'num',ok:'Simpan',msg:'Dalam milimeter (mm)'});
const askText=t=>dialog({title:t,input:'text',ok:'Letak'});
function sheet(items,title,big){const s=document.createElement('div');s.className='sheet';
 s.innerHTML=`<div class="pane">${title?`<h3 style="font-size:18px;margin:0 4px 10px">${esc(title)}</h3>`:''}${big?`<div class="types">${items.map((it,i)=>`<button data-i="${i}"><span class="ti">${it.ic}</span><span><b>${esc(it.l)}</b><small>${esc(it.d||'')}</small></span></button>`).join('')}</div>`:items.map((it,i)=>`<button data-i="${i}" class="${it.dng?'dng':''}">${it.ic||''}${esc(it.l)}</button>`).join('')}<button data-i="-1" style="justify-content:center;color:var(--mute);margin-top:6px">Tutup</button></div>`;
 s.onclick=e=>{const b=e.target.closest('button');if(e.target===s||b){s.remove();if(b&&+b.dataset.i>=0)items[+b.dataset.i].f()}};document.body.append(s)}
let tT;function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(tT);tT=setTimeout(()=>t.hidden=true,2600)}

/* ================= kongsi fail ================= */
async function shareFile(blob,name,title){const f=new File([blob],name,{type:blob.type||'application/octet-stream'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title});return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Fail dimuat turun: '+name)}
const fname=j=>T(j).nm.replace(/\s/g,'')+'_'+(val(j,'nama')||'site').replace(/[^\w]+/g,'_')+'_'+val(j,'tarikh');

/* ================= PDF ================= */
function loadJsPDF(){return new Promise((res,rej)=>{if(window.jspdf)return res();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=res;s.onerror=()=>rej(new Error('Perlu internet sekali untuk muat turun pembuat PDF'));document.head.append(s)})}
async function jpeg(k,max,blob){const b=blob||await get('ph',k);if(!b)throw 0;const bm=await createImageBitmap(b);const s=Math.min(1,max/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);const cx2=c.getContext('2d');cx2.fillStyle='#fff';cx2.fillRect(0,0,c.width,c.height);cx2.drawImage(bm,0,0,c.width,c.height);return{d:c.toDataURL('image/jpeg',.8),w:c.width,h:c.height}}
async function svgImg(svg,w,h,type='image/png'){const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);return c.toDataURL(type,.92)}
async function makePdf(j){
 toast('Menyediakan PDF…');await loadJsPDF();
 const {jsPDF}=window.jspdf;const d=new jsPDF({unit:'mm',format:'a4'});const W=210,M=12;let y;
 let logo=null;try{logo=(await jpeg(null,600,await (await fetch('logo.png')).blob())).d}catch(_){}
 const head=()=>{if(logo)d.addImage(logo,'JPEG',M,3,20.2,11,'logo','FAST');else{d.setFont('helvetica','bold');d.setFontSize(13);d.text('KIJOKAYU',M,10.5)}
  d.setTextColor(40);d.setFont('helvetica','bold');d.setFontSize(10);d.text(`Pengukuran Site: ${T(j).nm}`,W-M,8,{align:'right'});d.setFont('helvetica','normal');d.setFontSize(9);d.text(`${val(j,'nama')||''}  |  ${val(j,'tarikh')}`,W-M,12.5,{align:'right'});
  d.setDrawColor(92,124,28);d.setLineWidth(.8);d.line(M,16,W-M,16);d.setLineWidth(.2);d.setTextColor(20);y=24};
 const need=h=>{if(y+h>285){d.addPage();head()}};
 head();const st=status(j);
 d.setFont('helvetica','bold');d.setFontSize(16);d.text(`${T(j).nm}: ${val(j,'nama')||'Tanpa nama'}`,M,y+2);d.setFontSize(10);if(st.siap)d.setTextColor(60,120,30);else d.setTextColor(190,40,30);d.text(st.siap?'SIAP DISEMAK':`DRAF: ${st.e} perkara belum lengkap`,W-M,y+2,{align:'right'});d.setTextColor(20);y+=9;
 if(walls(j).length)d.addImage(await svgImg(plan(j,true),1020,750,'image/jpeg'),'JPEG',M,y,102,75);
 let yy=y+3;d.setFontSize(9);pelF(j).filter(f=>f.id!=='nama').forEach(f=>{d.setFont('helvetica','bold');d.text(f.l,120,yy);d.setFont('helvetica','normal');const t=d.splitTextToSize(String(val(j,f.id)||'-'),78);d.text(t,120,yy+4.5);yy+=5+t.length*4.2});
 y=Math.max(y+80,yy+4);
 // lukisan 3D
 const iso=iso3d(j);
 if(iso.svg){const w=W-2*M,h=Math.min(150,w/iso.ratio),ww=h*iso.ratio;need(h+22);
  d.setFillColor(92,124,28);d.rect(M,y,W-2*M,7,'F');d.setTextColor(255);d.setFont('helvetica','bold');d.setFontSize(9.5);d.text('LUKISAN 3D (DARI UKURAN YANG LULUS SEMAKAN)',M+2,y+4.9);d.setTextColor(20);y+=10;
  const px=1600;d.addImage(await svgImg(iso.svg,px,Math.round(px/iso.ratio),'image/jpeg'),'JPEG',M+(w-ww)/2,y,ww,h);y+=h+3;
  d.setFont('helvetica','normal');d.setFontSize(8.5);d.setTextColor(90);
  const nt=d.splitTextToSize('Dinding & siling ikut ukuran paling kecil. Nombor bulat = titik servis (lihat senarai). '+(iso.skip.length?'Tidak dilukis / anggaran: '+iso.skip.join('; ')+'.':''),W-2*M);d.text(nt,M,y);y+=nt.length*3.8+4;d.setTextColor(20)}
 for(const r of rows(j).filter(r=>r[0]!=='PELANGGAN'&&r[0]!=='Jenis kerja'&&!PEL.some(f=>f.l===r[0]))){
  if(r.length===1){need(14);d.setFillColor(92,124,28);d.rect(M,y,W-2*M,7,'F');d.setTextColor(255);d.setFont('helvetica','bold');d.setFontSize(9.5);d.text(r[0],M+2,y+4.9);d.setTextColor(20);y+=11;continue}
  const t=d.splitTextToSize(String(r[1]),90);need(t.length*4.4+3);d.setFont('helvetica','normal');d.setFontSize(9.5);d.text(String(r[0]),M+2,y);d.setFont('helvetica','bold');d.text(t,W-M-2,y,{align:'right'});y+=t.length*4.4;d.setDrawColor(215);d.line(M,y-1.6,W-M,y-1.6);y+=3}
 const ws=st.iss.filter(x=>x.lvl==='w');
 if(ws.length){need(14);d.setFillColor(143,95,0);d.rect(M,y,W-2*M,7,'F');d.setTextColor(255);d.setFont('helvetica','bold');d.text(st.acked?'AMARAN (DESIGNER SAHKAN UKURAN BETUL)':'AMARAN BELUM DISAHKAN',M+2,y+4.9);d.setTextColor(20);y+=11;d.setFont('helvetica','normal');ws.forEach(x=>{const t=d.splitTextToSize('- '+x.m,W-2*M-4);need(t.length*4.4+2);d.text(t,M+2,y);y+=t.length*4.4+1.5})}
 const ph=photoLists(j).flatMap(p=>p.arr.map((e,i)=>({e,l:p.label+(p.arr.length>1?` (${i+1})`:'')})));
 if(ph.length){d.addPage();head();d.setFont('helvetica','bold');d.setFontSize(12);d.text('Gambar site',M,y);y+=6;
  const cw=(W-2*M-6)/2,ch=78;let c=0;
  for(const p of ph){if(c%2===0&&c>0)y+=ch+6;if(c%2===0&&y+ch>285){d.addPage();head()}const x=M+(c%2)*(cw+6);
   try{const im=await jpeg(p.e.ak||p.e.k,1400);const s=Math.min(cw/im.w,(ch-7)/im.h);d.addImage(im.d,'JPEG',x,y,im.w*s,im.h*s)}catch(_){d.setFontSize(9);d.text('(gambar tak dijumpai)',x,y+10)}
   d.setFont('helvetica','normal');d.setFontSize(9);d.text(p.l+(dims(p.e)?`  [${dims(p.e)} ukuran ditanda]`:''),x,y+ch-1);c++}}
 return d.output('blob')}
async function pdf(j){try{const b=await makePdf(j);await shareFile(b,'Ukur_'+fname(j)+'.pdf','Ukuran site '+(val(j,'nama')||''))}catch(e){toast('PDF gagal: '+(e&&e.message||'cuba lagi'))}}

/* ================= backup ================= */
const b64=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
async function backup(ids){toast('Menyediakan backup…');const list=ids.map(id=>jobs[id]).filter(Boolean);const photos={};
 for(const j of list)for(const p of photoLists(j))for(const e of p.arr)for(const k of [e.k,e.ak])if(k){const b=await get('ph',k).catch(()=>null);if(b)photos[k]=await b64(b)}
 const blob=new Blob([JSON.stringify({app:'kijokayu-ukur',v:1,at:Date.now(),jobs:list,photos})],{type:'application/json'});
 await shareFile(blob,`KijoKayu_backup_${list.length===1?fname(list[0]):today()}.json`,'Backup ukur site')}
async function restore(file){try{const d=JSON.parse(await file.text());if(d.app!=='kijokayu-ukur')throw new Error('Bukan fail backup Kijo Kayu');
 for(const [k,u] of Object.entries(d.photos||{})){const r=await fetch(u);await put('ph',await r.blob(),k)}
 let n=0;for(const j of d.jobs||[]){migrate(j);const l=jobs[j.id];if(!l||(j.updatedAt||0)>(l.updatedAt||0)){jobs[j.id]=j;await put('jobs',j);n++}}
 toast(`${n} kerja dipulihkan`);renderList()}catch(e){toast('Gagal pulih: '+(e.message||'fail rosak'))}}
function pickFile(accept,cb){const i=document.createElement('input');i.type='file';i.accept=accept;i.onchange=()=>i.files[0]&&cb(i.files[0]);i.click()}

/* ================= events ================= */
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='q'){query=t.value;renderList();return}
 const j=J();if(!j)return;
 if(t.dataset.f){let v=t.value;if(t.closest('.in')){v=v.replace(/[^\d]/g,'');if(v!==t.value)t.value=v}j.v[t.dataset.f]=v;if(t.dataset.f==='designer')ls.set('kk-designer',v);if(j.status==='siap')j.status='draf';save(j);updateChecks();return}
 if(t.dataset.p){const p=j.pts.find(x=>x.id===t.dataset.p);if(!p)return;let v=t.value;if(t.dataset.k!=='n'){v=v.replace(/[^\d]/g,'');if(v!==t.value)t.value=v}p[t.dataset.k]=v;save(j);updateChecks();return}
 if(t.dataset.nota){j.nota=t.value;save(j)}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.matches('input[enterkeyhint=next]'))return;e.preventDefault();const ins=[...document.querySelectorAll('#app input:not([type=file]):not([type=checkbox]),#app textarea')];const i=ins.indexOf(e.target);if(ins[i+1])ins[i+1].focus();else e.target.blur()});
document.addEventListener('change',async e=>{const t=e.target,j=J();if(!j)return;
 if(t.dataset.na){j.na[t.dataset.na]=t.checked;save(j);renderStep();return}
 if(t.dataset.addph&&t.files&&t.files[0]){const f=t.files[0];t.value='';await addPhoto(t.dataset.addph,f);toast('Gambar disimpan')}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||b.closest('#ed'))return;const a=b.dataset.act,j=J();
 if(a==='new'){pickType();return}
 if(a==='open'){open(b.dataset.id);return}
 if(a==='list'){history.back();return}
 if(a==='filter'){filter=b.dataset.v;renderList();return}
 if(a==='install'&&deferredInstall){deferredInstall.prompt();await deferredInstall.userChoice.catch(()=>{});deferredInstall=null;renderList();return}
 if(a==='menu-home'){sheet([{l:'Backup semua kerja',ic:IC.share,f:()=>backup(Object.values(jobs).filter(x=>!x.deleted).map(x=>x.id))},{l:'Pulih dari fail backup',ic:IC.copy,f:()=>pickFile('.json,application/json',restore)}]);return}
 if(!j)return;
 if(a==='menu-job'){sheet([{l:'Kongsi PDF (WhatsApp, emel…)',ic:IC.pdf,f:()=>pdf(j)},{l:'Ukur item lain untuk pelanggan ini',ic:IC.plus,f:()=>{history.back();setTimeout(()=>pickType(j),50)}},{l:'Kongsi fail kerja ini',ic:IC.share,f:()=>backup([j.id])},{l:'Padam kerja ini',ic:IC.trash,dng:1,f:async()=>{if(await ask('Padam kerja ini?',`"${val(j,'nama')||'Tanpa nama'}" dan semua gambarnya akan dipadam dari phone ini.`)){j.deleted=true;save(j);for(const p of photoLists(j))for(const x of p.arr)[x.k,x.ak].forEach(k=>k&&del('ph',k).catch(()=>{}));history.back();toast('Kerja dipadam')}}}]);return}
 if(a==='step'){go(b.dataset.s);return}
 const S=STEPS(j),i=S.indexOf(step);
 if(a==='next'&&i<S.length-1){go(S[i+1]);return}
 if(a==='prev'&&i>0){go(S[i-1]);return}
 if(a==='layout'){j.layout=b.dataset.v;save(j);renderStep();return}
 if(a==='island'){j.island=b.checked;save(j);renderStep();return}
 if(a==='tttype'){j.ttType=b.dataset.v;save(j);renderStep();return}
 if(a==='setv'){j.v[b.dataset.id]=b.dataset.v;if(j.status==='siap')j.status='draf';save(j);b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));updateChecks();return}
 if(a==='ptw'){const p=j.pts.find(x=>x.id===b.dataset.id);if(p){p.w=b.dataset.v;save(j);b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));updateChecks()}return}
 if(a==='addpt'){const p={id:uid(),t:b.dataset.t,w:walls(j).length===1?walls(j)[0]:'',x:'',h:'',n:'',ph:[]};j.pts.push(p);j.ptNa[p.t]=false;save(j);renderStep();document.getElementById(fid('pt:'+p.id))?.scrollIntoView({block:'center'});return}
 if(a==='ptna'){j.ptNa[b.dataset.t]=!j.ptNa[b.dataset.t];save(j);renderStep();document.getElementById(fid('ptype:'+b.dataset.t))?.scrollIntoView({block:'center'});return}
 if(a==='delpt'){if(!await ask('Buang titik ini?','Titik dan gambarnya akan dipadam.'))return;const p=j.pts.find(x=>x.id===b.dataset.id);(p?.ph||[]).forEach(x=>[x.k,x.ak].forEach(k=>k&&del('ph',k).catch(()=>{})));j.pts=j.pts.filter(x=>x.id!==b.dataset.id);save(j);renderStep();return}
 if(a==='edit'){openEditor(b.dataset.path,+b.dataset.i);return}
 if(a==='delph'){if(await ask('Buang gambar ini?'))removePhoto(b.dataset.path,+b.dataset.i);return}
 if(a==='jump'){go(b.dataset.s);const el=document.getElementById(fid(b.dataset.f));if(el){el.scrollIntoView({block:'center'});el.querySelector('input:not([type=file]),textarea')?.focus({preventScroll:true})}return}
 if(a==='ack'){j.ackKey=b.checked?warnKey(issues(j)):'';save(j);renderStep();return}
 if(a==='siap'){j.status='siap';j.siapAt=Date.now();save(j);renderStep();scrollTo({top:0});toast('Kerja ditanda siap');navigator.vibrate?.(30);return}
 if(a==='pdf'){pdf(j);return}});
addEventListener('popstate',()=>{if(ED.on){closeEditor();return}document.querySelector('.sheet')?.remove();if(cur){flushAll();renderList();scrollTo({top:0})}});

/* ================= mula ================= */
(async()=>{try{(await all('jobs')).forEach(j=>jobs[j.id]=migrate(j))}catch(e){toast('Storan phone tak dapat dibuka')}
 navigator.storage?.persist?.().catch(()=>{});
 history.replaceState({v:'list'},'');renderList();
 if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{})})();
}
