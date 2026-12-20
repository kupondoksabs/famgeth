/* Famgeth sync v12.
   Peserta (?mode=view): data.json dicek tiap 60 detik, saat aplikasi dibuka kembali, dan saat online.
   Admin: perubahan tersimpan di perangkat; agar peserta ikut terbarui, kirim ke GitHub (manual atau otomatis dengan token).
   Pengaman: cadangan lokal otomatis sebelum data ditimpa, penanda revisi (_rev) agar salinan lama tidak menimpa yang baru, dan diagnosa. */
(()=>{
const LSM='famgeth-sync',LSC='famgeth-sync-cfg',LSB='famgeth-bak',MY=['sync','pub','auto','tok','diag','bak'];
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const meta=J(LSM,{}),cfg=J(LSC,{});
const H=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)+'.'+s.length};
const hm=()=>new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
const txt=()=>JSON.stringify(S,null,1);
const dirty=()=>H(txt())!==meta.lh;
const b64=s=>btoa(unescape(encodeURIComponent(s))),unb64=s=>decodeURIComponent(escape(atob(s.replace(/\s/g,''))));
const rv=x=>{try{return +JSON.parse(x)._rev||0}catch(e){return 0}};
const guess=()=>{const h=location.hostname,p=location.pathname.split('/')[1];return /\.github\.io$/.test(h)&&p?h.split('.')[0]+'/'+p:''};
const conf=()=>({token:cfg.token||'',repo:cfg.repo||guess(),branch:cfg.branch||'',path:cfg.path||'data.json',auto:!!cfg.auto});
const explain=e=>e&&e.code===401?'Token tidak valid atau sudah kedaluwarsa.'
 :e&&e.code===403?'Token tidak punya izin "Contents: Read and write" untuk repositori ini.'
 :e&&e.code===404?'Repositori atau cabang tidak ditemukan, atau token tidak diberi akses ke repositori ini.'
 :e&&(e.code===409||e.code===422)?'Konflik versi file di GitHub. Coba kirim lagi.'
 :e instanceof TypeError?'Tidak ada koneksi internet.':'Kesalahan: '+(e&&e.message||'tidak diketahui');
let status='',base=null,busy=0,pubBusy=0,seen='',failed='',lastRev=0,lastAt=0,lastErr='';
const spin=on=>{const b=document.querySelector('.rf');if(b)b.classList.toggle('spin',on)};
const busyUI=()=>{const a=document.activeElement;return !!(a&&a.matches&&a.matches('input,select,textarea,[contenteditable="true"],[contenteditable="plaintext-only"]'))};
const RF='<button class="rf" data-act="sync" aria-label="Segarkan data" title="Segarkan data"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/></svg></button>';

/* ---------- Cadangan lokal (maks. 5) ---------- */
const bak=()=>J(LSB,[]);
function snap(why){if(RO||!S||!S.days)return;try{const a=bak(),d=txt();if(a[0]&&a[0].d===d)return;a.unshift({t:Date.now(),w:why,d});a.length=Math.min(a.length,5);put(LSB,a)}catch(e){}}
function restore(){
 const a=bak();if(!a.length)return alert('Belum ada cadangan di perangkat ini.');
 const L=a.map((x,i)=>(i+1)+'. '+new Date(x.t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · '+x.w).join('\n');
 const n=parseInt(prompt('Pulihkan data dari cadangan:\n'+L+'\n\nKetik nomor cadangan:'),10);if(!(n>=1&&n<=a.length))return;
 const pick=a[n-1].d;snap('sebelum pulihkan cadangan');S=JSON.parse(pick);mig();save();render();say('Cadangan dipulihkan')}

/* ---------- Ambil data server ---------- */
async function remote(){const r=await fetch('data.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}
function applyRemote(t){const j=JSON.parse(t);if(!j||!j.days||!j.veh)throw new Error('format data tidak dikenali');snap('sebelum ambil data server');const k=S.hcSel;S=j;mig();if(k&&!S.hcSel)S.hcSel=k;save();render()}

async function check(manual){
 if(!S||busy||(!manual&&document.hidden))return;busy=1;spin(1);
 try{
  const t=await remote(),h=H(t),rr=rv(t);
  if(RO){
   if(base===null){base=h;lastRev=rr;lastAt=Date.now();status='Diperbarui '+hm();if(manual)say('Data sudah terbaru')}
   else if(h===base){status='Diperbarui '+hm();if(manual)say('Data sudah terbaru')}
   else if(lastRev&&rr<lastRev&&Date.now()-lastAt<6e5){status='Diperbarui '+hm()/* salinan lama dari cache GitHub Pages: diabaikan */}
   else if(!manual&&busyUI()){/* tunda sampai pengguna selesai mengetik */}
   else{applyRemote(t);base=h;lastRev=rr;lastAt=rr?Date.now():0;status='Diperbarui '+hm();say('Data diperbarui')}
  }else if(h===meta.rh){if(manual)say(dirty()?'Perubahan di perangkat ini belum dikirim ke peserta.':'Data sudah terbaru')}
  else{
   const c=conf();let go=!dirty();
   if(!go){
    if(c.token&&confirm('Ada perubahan di perangkat ini yang belum dikirim, dan data server berbeda.\n\nOK = kirim data perangkat ini ke server (peserta ikut melihatnya)\nBatal = pilihan lain')){publish(true,true);busy=0;spin(0);stats();return}
    go=confirm((c.token?'':'Perubahan di perangkat ini BELUM ada di server.\n')+'Ambil data server dan ganti data di perangkat ini?\nCadangan dibuat otomatis (Menu › Pulihkan cadangan).')}
   if(go){applyRemote(t);meta.rh=h;meta.lh=H(txt());meta.at=hm();put(LSM,meta);say('Data diperbarui')}
  }
 }catch(e){status=navigator.onLine?'Gagal memuat':'Offline';if(manual)say(navigator.onLine?'Gagal memuat data. Coba lagi.':'Tidak ada koneksi internet.')}
 busy=0;spin(0);stats()}

/* ---------- Kirim data ke GitHub (admin) ---------- */
async function gh(c,url,method='GET',body){
 const r=await fetch('https://api.github.com'+url,{method,headers:{Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body:body&&JSON.stringify(body)});
 let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok){const e=new Error(j&&j.message||('HTTP '+r.status));e.code=r.status;throw e}return j}
const branchOf=async c=>{if(c.branch)return c.branch;if(cfg.db)return cfg.db;const j=await gh(c,'/repos/'+c.repo);cfg.db=j.default_branch||'main';put(LSC,cfg);return cfg.db};
async function getFile(c,br){try{return await gh(c,`/repos/${c.repo}/contents/${c.path}?ref=${encodeURIComponent(br)}`)}catch(e){if(e.code===404)return null;throw e}}
function setup(){
 const c=conf(),r=prompt('Repositori GitHub (pemilik/nama), mis. akun/famgeth:',c.repo);if(r===null)return;
 const t=prompt('Tempel token GitHub (fine-grained, hanya untuk repositori ini, izin Contents: Read and write).\nToken hanya disimpan di perangkat ini.',c.token?'(tersimpan, biarkan untuk tetap memakainya)':'');if(t===null)return;
 if(r.trim()!==cfg.repo){delete cfg.db}cfg.repo=r.trim();if(t.trim()&&!t.trim().startsWith('('))cfg.token=t.trim();
 put(LSC,cfg);failed='';say(cfg.token?'Pengaturan tersimpan. Coba Menu › Uji sinkron.':'Token belum diisi');render()}
async function publish(manual,force){
 const c=conf();if(!c.token||!c.repo){if(manual)setup();return}
 if(pubBusy)return;pubBusy=1;spin(1);status='Mengirim…';stats();
 try{
  const br=await branchOf(c),g=await getFile(c,br),cur=g&&g.content?unb64(g.content):null,ch=cur===null?null:H(cur);
  if(!force&&ch!==null&&ch!==meta.rh){
   if(!manual){failed=H(txt());status='Perlu konfirmasi';return}
   if(!confirm(meta.rh?'Data di server berubah sejak sinkron terakhir (mungkin dari perangkat lain). Timpa dengan data di perangkat ini?':'Kirim data perangkat ini ke server? Ini menimpa data.json di repositori.')){status='';return}}
  S._rev=Date.now();save();const mine=txt();
  await gh(c,`/repos/${c.repo}/contents/${c.path}`,'PUT',Object.assign({message:'Perbarui data '+new Date().toISOString().slice(0,16).replace('T',' '),content:b64(mine),branch:br},g?{sha:g.sha}:{}));
  meta.rh=meta.lh=H(mine);meta.at=hm();put(LSM,meta);failed='';lastErr='';status='Terkirim '+meta.at;
  say('Terkirim. Peserta melihat data baru dalam ±1 menit.');
 }catch(e){lastErr=explain(e);status='Gagal kirim';failed=H(txt());if(manual)alert('Gagal mengirim data.\n\n'+lastErr)}
 finally{pubBusy=0;spin(0);stats()}}

/* ---------- Diagnosa ---------- */
async function diag(){
 const c=conf(),L=['Mode: '+(RO?'lihat saja (peserta)':'admin'),'Revisi data di perangkat: '+(S&&S._rev?new Date(S._rev).toLocaleString('id-ID'):'belum ada')];
 if(!RO){L.push('Repositori: '+(c.repo||'(belum diisi)'),'Token: '+(c.token?'terisi':'belum diisi'),'Kirim otomatis: '+(c.auto&&c.token?'aktif':'mati'),'Perubahan belum dikirim: '+(dirty()?'ya':'tidak'),'Sinkron terakhir: '+(meta.at||'belum pernah'))}
 try{const t=await remote(),r=rv(t);L.push('data.json di server: terbaca, revisi '+(r?new Date(r).toLocaleString('id-ID'):'tanpa revisi (belum pernah dikirim dari aplikasi)'))}catch(e){L.push('data.json di server: GAGAL dibaca ('+explain(e)+')')}
 if(!RO&&c.token&&c.repo){
  try{const j=await gh(c,'/repos/'+c.repo);L.push('GitHub: repositori ditemukan, cabang bawaan "'+j.default_branch+'"');
   L.push('Izin menulis: '+(j.permissions?(j.permissions.push?'ya':'TIDAK, ubah izin token'):'tidak dilaporkan'));
   const br=await branchOf(c),f=await getFile(c,br);L.push('File '+c.path+' di cabang "'+br+'": '+(f?'ada':'TIDAK ADA'))}
  catch(e){L.push('GitHub: '+explain(e))}}
 if(lastErr)L.push('Kesalahan terakhir: '+lastErr);
 alert(L.join('\n'))}

/* ---------- Tampilan: tombol segarkan, menu, status ---------- */
const _d=draw;draw=function(){_d();
 const h=document.querySelector('header .in'),m=$('#menu');
 if(h&&!h.querySelector('.rf')){const mn=h.querySelector('.menu');if(mn)mn.insertAdjacentHTML('beforebegin',RF)}
 if(m){const c=conf();m.insertAdjacentHTML('afterbegin','<button data-act="sync">Segarkan data</button>'+(RO?'':'<button data-act="pub">Kirim ke peserta sekarang</button><button data-act="auto">Kirim otomatis: '+(c.auto&&c.token?'aktif':'mati')+'</button><button data-act="tok">Atur token GitHub</button><button data-act="bak">Pulihkan cadangan</button>')+'<button data-act="diag">Uji sinkron</button>')}};
const _s=stats;stats=function(){_s();const e=$('#stats');if(!e||!S)return;let t=status;
 if(!RO){const c=conf();if(/^(Mengirim|Gagal|Perlu)/.test(status))t=status;else if(!c.token&&!meta.rh)t='Hanya di perangkat ini';else t=dirty()?(c.auto&&c.token?'Menunggu kirim':'Belum dikirim'):'Terkirim '+(meta.at||'')}
 if(t)e.insertAdjacentHTML('beforeend','<span class="pill">'+esc(t)+'</span>')};

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(!RO&&(a==='pull'||a==='rst'||a==='imp'))snap('sebelum '+({pull:'ambil data.json',rst:'reset data',imp:'buka cadangan file'})[a]);
 if(!MY.includes(a))return;
 e.stopPropagation();e.preventDefault();const m=$('.menu');if(m)m.open=false;
 if(a==='sync')check(true);
 else if(a==='diag')diag();
 else if(RO)return;
 else if(a==='pub'){failed='';publish(true)}
 else if(a==='auto'){const c=conf();if(!c.token)return setup();cfg.auto=!c.auto;failed='';put(LSC,cfg);say('Kirim otomatis '+(cfg.auto?'aktif':'mati'));render()}
 else if(a==='tok')setup();
 else if(a==='bak')restore()},true);

/* ---------- Otomatis ---------- */
if(RO){setTimeout(()=>check(false),1500);setInterval(()=>check(false),60000)}
else setTimeout(()=>snap('saat dibuka'),3000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&RO)check(false)});
addEventListener('online',()=>{failed='';if(RO)check(false)});
/* admin: kirim otomatis setelah data tidak berubah selama ±4 detik */
setInterval(()=>{if(RO||!S||!S.days)return;const c=conf();if(!c.auto||!c.token||pubBusy||document.hidden)return;
 const h=H(txt());if(h!==seen){seen=h;return}if(h!==meta.lh&&h!==failed)publish(false)},4000);
})();/* Famgeth sync v12.
   Peserta (?mode=view): data.json dicek tiap 60 detik, saat aplikasi dibuka kembali, dan saat online.
   Admin: perubahan tersimpan di perangkat; agar peserta ikut terbarui, kirim ke GitHub (manual atau otomatis dengan token).
   Pengaman: cadangan lokal otomatis sebelum data ditimpa, penanda revisi (_rev) agar salinan lama tidak menimpa yang baru, dan diagnosa. */
(()=>{
const LSM='famgeth-sync',LSC='famgeth-sync-cfg',LSB='famgeth-bak',MY=['sync','pub','auto','tok','diag','bak'];
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const meta=J(LSM,{}),cfg=J(LSC,{});
const H=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)+'.'+s.length};
const hm=()=>new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
const txt=()=>JSON.stringify(S,null,1);
const dirty=()=>H(txt())!==meta.lh;
const b64=s=>btoa(unescape(encodeURIComponent(s))),unb64=s=>decodeURIComponent(escape(atob(s.replace(/\s/g,''))));
const rv=x=>{try{return +JSON.parse(x)._rev||0}catch(e){return 0}};
const guess=()=>{const h=location.hostname,p=location.pathname.split('/')[1];return /\.github\.io$/.test(h)&&p?h.split('.')[0]+'/'+p:''};
const conf=()=>({token:cfg.token||'',repo:cfg.repo||guess(),branch:cfg.branch||'',path:cfg.path||'data.json',auto:!!cfg.auto});
const explain=e=>e&&e.code===401?'Token tidak valid atau sudah kedaluwarsa.'
 :e&&e.code===403?'Token tidak punya izin "Contents: Read and write" untuk repositori ini.'
 :e&&e.code===404?'Repositori atau cabang tidak ditemukan, atau token tidak diberi akses ke repositori ini.'
 :e&&(e.code===409||e.code===422)?'Konflik versi file di GitHub. Coba kirim lagi.'
 :e instanceof TypeError?'Tidak ada koneksi internet.':'Kesalahan: '+(e&&e.message||'tidak diketahui');
let status='',base=null,busy=0,pubBusy=0,seen='',failed='',lastRev=0,lastAt=0,lastErr='';
const spin=on=>{const b=document.querySelector('.rf');if(b)b.classList.toggle('spin',on)};
const busyUI=()=>{const a=document.activeElement;return !!(a&&a.matches&&a.matches('input,select,textarea,[contenteditable="true"],[contenteditable="plaintext-only"]'))};
const RF='<button class="rf" data-act="sync" aria-label="Segarkan data" title="Segarkan data"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/></svg></button>';

/* ---------- Cadangan lokal (maks. 5) ---------- */
const bak=()=>J(LSB,[]);
function snap(why){if(RO||!S||!S.days)return;try{const a=bak(),d=txt();if(a[0]&&a[0].d===d)return;a.unshift({t:Date.now(),w:why,d});a.length=Math.min(a.length,5);put(LSB,a)}catch(e){}}
function restore(){
 const a=bak();if(!a.length)return alert('Belum ada cadangan di perangkat ini.');
 const L=a.map((x,i)=>(i+1)+'. '+new Date(x.t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · '+x.w).join('\n');
 const n=parseInt(prompt('Pulihkan data dari cadangan:\n'+L+'\n\nKetik nomor cadangan:'),10);if(!(n>=1&&n<=a.length))return;
 const pick=a[n-1].d;snap('sebelum pulihkan cadangan');S=JSON.parse(pick);mig();save();render();say('Cadangan dipulihkan')}

/* ---------- Ambil data server ---------- */
async function remote(){const r=await fetch('data.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}
function applyRemote(t){const j=JSON.parse(t);if(!j||!j.days||!j.veh)throw new Error('format data tidak dikenali');snap('sebelum ambil data server');const k=S.hcSel;S=j;mig();if(k&&!S.hcSel)S.hcSel=k;save();render()}

async function check(manual){
 if(!S||busy||(!manual&&document.hidden))return;busy=1;spin(1);
 try{
  const t=await remote(),h=H(t),rr=rv(t);
  if(RO){
   if(base===null){base=h;lastRev=rr;lastAt=Date.now();status='Diperbarui '+hm();if(manual)say('Data sudah terbaru')}
   else if(h===base){status='Diperbarui '+hm();if(manual)say('Data sudah terbaru')}
   else if(lastRev&&rr<lastRev&&Date.now()-lastAt<6e5){status='Diperbarui '+hm()/* salinan lama dari cache GitHub Pages: diabaikan */}
   else if(!manual&&busyUI()){/* tunda sampai pengguna selesai mengetik */}
   else{applyRemote(t);base=h;lastRev=rr;lastAt=rr?Date.now():0;status='Diperbarui '+hm();say('Data diperbarui')}
  }else if(h===meta.rh){if(manual)say(dirty()?'Perubahan di perangkat ini belum dikirim ke peserta.':'Data sudah terbaru')}
  else{
   const c=conf();let go=!dirty();
   if(!go){
    if(c.token&&confirm('Ada perubahan di perangkat ini yang belum dikirim, dan data server berbeda.\n\nOK = kirim data perangkat ini ke server (peserta ikut melihatnya)\nBatal = pilihan lain')){publish(true,true);busy=0;spin(0);stats();return}
    go=confirm((c.token?'':'Perubahan di perangkat ini BELUM ada di server.\n')+'Ambil data server dan ganti data di perangkat ini?\nCadangan dibuat otomatis (Menu › Pulihkan cadangan).')}
   if(go){applyRemote(t);meta.rh=h;meta.lh=H(txt());meta.at=hm();put(LSM,meta);say('Data diperbarui')}
  }
 }catch(e){status=navigator.onLine?'Gagal memuat':'Offline';if(manual)say(navigator.onLine?'Gagal memuat data. Coba lagi.':'Tidak ada koneksi internet.')}
 busy=0;spin(0);stats()}

/* ---------- Kirim data ke GitHub (admin) ---------- */
async function gh(c,url,method='GET',body){
 const r=await fetch('https://api.github.com'+url,{method,headers:{Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body:body&&JSON.stringify(body)});
 let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok){const e=new Error(j&&j.message||('HTTP '+r.status));e.code=r.status;throw e}return j}
const branchOf=async c=>{if(c.branch)return c.branch;if(cfg.db)return cfg.db;const j=await gh(c,'/repos/'+c.repo);cfg.db=j.default_branch||'main';put(LSC,cfg);return cfg.db};
async function getFile(c,br){try{return await gh(c,`/repos/${c.repo}/contents/${c.path}?ref=${encodeURIComponent(br)}`)}catch(e){if(e.code===404)return null;throw e}}
function setup(){
 const c=conf(),r=prompt('Repositori GitHub (pemilik/nama), mis. akun/famgeth:',c.repo);if(r===null)return;
 const t=prompt('Tempel token GitHub (fine-grained, hanya untuk repositori ini, izin Contents: Read and write).\nToken hanya disimpan di perangkat ini.',c.token?'(tersimpan, biarkan untuk tetap memakainya)':'');if(t===null)return;
 if(r.trim()!==cfg.repo){delete cfg.db}cfg.repo=r.trim();if(t.trim()&&!t.trim().startsWith('('))cfg.token=t.trim();
 put(LSC,cfg);failed='';say(cfg.token?'Pengaturan tersimpan. Coba Menu › Uji sinkron.':'Token belum diisi');render()}
async function publish(manual,force){
 const c=conf();if(!c.token||!c.repo){if(manual)setup();return}
 if(pubBusy)return;pubBusy=1;spin(1);status='Mengirim…';stats();
 try{
  const br=await branchOf(c),g=await getFile(c,br),cur=g&&g.content?unb64(g.content):null,ch=cur===null?null:H(cur);
  if(!force&&ch!==null&&ch!==meta.rh){
   if(!manual){failed=H(txt());status='Perlu konfirmasi';return}
   if(!confirm(meta.rh?'Data di server berubah sejak sinkron terakhir (mungkin dari perangkat lain). Timpa dengan data di perangkat ini?':'Kirim data perangkat ini ke server? Ini menimpa data.json di repositori.')){status='';return}}
  S._rev=Date.now();save();const mine=txt();
  await gh(c,`/repos/${c.repo}/contents/${c.path}`,'PUT',Object.assign({message:'Perbarui data '+new Date().toISOString().slice(0,16).replace('T',' '),content:b64(mine),branch:br},g?{sha:g.sha}:{}));
  meta.rh=meta.lh=H(mine);meta.at=hm();put(LSM,meta);failed='';lastErr='';status='Terkirim '+meta.at;
  say('Terkirim. Peserta melihat data baru dalam ±1 menit.');
 }catch(e){lastErr=explain(e);status='Gagal kirim';failed=H(txt());if(manual)alert('Gagal mengirim data.\n\n'+lastErr)}
 finally{pubBusy=0;spin(0);stats()}}

/* ---------- Diagnosa ---------- */
async function diag(){
 const c=conf(),L=['Mode: '+(RO?'lihat saja (peserta)':'admin'),'Revisi data di perangkat: '+(S&&S._rev?new Date(S._rev).toLocaleString('id-ID'):'belum ada')];
 if(!RO){L.push('Repositori: '+(c.repo||'(belum diisi)'),'Token: '+(c.token?'terisi':'belum diisi'),'Kirim otomatis: '+(c.auto&&c.token?'aktif':'mati'),'Perubahan belum dikirim: '+(dirty()?'ya':'tidak'),'Sinkron terakhir: '+(meta.at||'belum pernah'))}
 try{const t=await remote(),r=rv(t);L.push('data.json di server: terbaca, revisi '+(r?new Date(r).toLocaleString('id-ID'):'tanpa revisi (belum pernah dikirim dari aplikasi)'))}catch(e){L.push('data.json di server: GAGAL dibaca ('+explain(e)+')')}
 if(!RO&&c.token&&c.repo){
  try{const j=await gh(c,'/repos/'+c.repo);L.push('GitHub: repositori ditemukan, cabang bawaan "'+j.default_branch+'"');
   L.push('Izin menulis: '+(j.permissions?(j.permissions.push?'ya':'TIDAK, ubah izin token'):'tidak dilaporkan'));
   const br=await branchOf(c),f=await getFile(c,br);L.push('File '+c.path+' di cabang "'+br+'": '+(f?'ada':'TIDAK ADA'))}
  catch(e){L.push('GitHub: '+explain(e))}}
 if(lastErr)L.push('Kesalahan terakhir: '+lastErr);
 alert(L.join('\n'))}

/* ---------- Tampilan: tombol segarkan, menu, status ---------- */
const _d=draw;draw=function(){_d();
 const h=document.querySelector('header .in'),m=$('#menu');
 if(h&&!h.querySelector('.rf')){const mn=h.querySelector('.menu');if(mn)mn.insertAdjacentHTML('beforebegin',RF)}
 if(m){const c=conf();m.insertAdjacentHTML('afterbegin','<button data-act="sync">Segarkan data</button>'+(RO?'':'<button data-act="pub">Kirim ke peserta sekarang</button><button data-act="auto">Kirim otomatis: '+(c.auto&&c.token?'aktif':'mati')+'</button><button data-act="tok">Atur token GitHub</button><button data-act="bak">Pulihkan cadangan</button>')+'<button data-act="diag">Uji sinkron</button>')}};
const _s=stats;stats=function(){_s();const e=$('#stats');if(!e||!S)return;let t=status;
 if(!RO){const c=conf();if(/^(Mengirim|Gagal|Perlu)/.test(status))t=status;else if(!c.token&&!meta.rh)t='Hanya di perangkat ini';else t=dirty()?(c.auto&&c.token?'Menunggu kirim':'Belum dikirim'):'Terkirim '+(meta.at||'')}
 if(t)e.insertAdjacentHTML('beforeend','<span class="pill">'+esc(t)+'</span>')};

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(!RO&&(a==='pull'||a==='rst'||a==='imp'))snap('sebelum '+({pull:'ambil data.json',rst:'reset data',imp:'buka cadangan file'})[a]);
 if(!MY.includes(a))return;
 e.stopPropagation();e.preventDefault();const m=$('.menu');if(m)m.open=false;
 if(a==='sync')check(true);
 else if(a==='diag')diag();
 else if(RO)return;
 else if(a==='pub'){failed='';publish(true)}
 else if(a==='auto'){const c=conf();if(!c.token)return setup();cfg.auto=!c.auto;failed='';put(LSC,cfg);say('Kirim otomatis '+(cfg.auto?'aktif':'mati'));render()}
 else if(a==='tok')setup();
 else if(a==='bak')restore()},true);

/* ---------- Otomatis ---------- */
if(RO){setTimeout(()=>check(false),1500);setInterval(()=>check(false),60000)}
else setTimeout(()=>snap('saat dibuka'),3000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&RO)check(false)});
addEventListener('online',()=>{failed='';if(RO)check(false)});
/* admin: kirim otomatis setelah data tidak berubah selama ±4 detik */
setInterval(()=>{if(RO||!S||!S.days)return;const c=conf();if(!c.auto||!c.token||pubBusy||document.hidden)return;
 const h=H(txt());if(h!==seen){seen=h;return}if(h!==meta.lh&&h!==failed)publish(false)},4000);
})();
