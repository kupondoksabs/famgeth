/* Famgeth: pembaruan data otomatis.
   Peserta (?mode=view): data.json dicek tiap 60 detik, saat aplikasi dibuka kembali, dan saat online; perubahan langsung tampil.
   Admin: tombol "Segarkan data" dan, bila token GitHub diisi, data.json dikirim otomatis ke repositori sehingga peserta ikut terbarui. */
(()=>{
const LSM='famgeth-sync',LSC='famgeth-sync-cfg';
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const meta=J(LSM,{}),cfg=J(LSC,{});
/* hash ringan untuk membandingkan isi data */
const H=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)+'.'+s.length};
const hm=()=>new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
const txt=()=>JSON.stringify(S,null,1);
const dirty=()=>H(txt())!==meta.lh;
const b64=s=>btoa(unescape(encodeURIComponent(s))),unb64=s=>decodeURIComponent(escape(atob(s.replace(/\s/g,''))));
const guess=()=>{const h=location.hostname,p=location.pathname.split('/')[1];return /\.github\.io$/.test(h)&&p?h.split('.')[0]+'/'+p:''};
const conf=()=>({token:cfg.token||'',repo:cfg.repo||guess(),branch:cfg.branch||'main',path:cfg.path||'data.json',auto:!!cfg.auto});
let status='',base=null,busy=0,pubBusy=0,seen='',failed='';
const spin=on=>{const b=document.querySelector('.rf');if(b)b.classList.toggle('spin',on)};
const busyUI=()=>{const a=document.activeElement;return !!(a&&a.matches&&a.matches('input,select,textarea,[contenteditable="true"],[contenteditable="plaintext-only"]'))};
const RF='<button class="rf" data-act="sync" aria-label="Segarkan data" title="Segarkan data"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/></svg></button>';

/* ---------- Ambil data server ---------- */
async function remote(){const r=await fetch('data.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('http');return r.text()}
function applyRemote(t){const j=JSON.parse(t);if(!j||!j.days||!j.veh)throw new Error('format');const k=S.hcSel;S=j;mig();if(k&&!S.hcSel)S.hcSel=k;save();render()}

async function check(manual){
 if(!S||busy||(!manual&&document.hidden))return;busy=1;spin(1);
 try{
  const t=await remote(),h=H(t);
  if(RO){
   if(base===null||h===base){base=h;status='Diperbarui '+hm();if(manual)say('Data sudah terbaru')}
   else if(!manual&&busyUI()){/* tunda sampai pengguna selesai mengetik */}
   else{applyRemote(t);base=h;status='Diperbarui '+hm();say('Data diperbarui')}
  }else if(h===meta.rh){if(manual)say('Data sudah terbaru')}
  else if(dirty()&&!confirm('Data di server berbeda dari data di perangkat ini. Ganti data perangkat dengan data server?\nPerubahan yang belum dikirim akan hilang.')){}
  else{applyRemote(t);meta.rh=h;meta.lh=H(txt());meta.at=hm();put(LSM,meta);say('Data diperbarui')}
 }catch(e){status=navigator.onLine?'Gagal memuat':'Offline';if(manual)say(navigator.onLine?'Gagal memuat data. Coba lagi.':'Tidak ada koneksi internet.')}
 busy=0;spin(0);stats()}

/* ---------- Kirim data ke GitHub (admin) ---------- */
async function api(c,method,body,q=''){
 const r=await fetch(`https://api.github.com/repos/${c.repo}/contents/${c.path}${q}`,{method,headers:{Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body:body&&JSON.stringify(body)});
 if(r.status===404&&method==='GET')return null;
 if(!r.ok){const e=new Error('gh');e.code=r.status;throw e}return r.json()}
function setup(){
 const c=conf(),r=prompt('Repositori GitHub (pemilik/nama), mis. akun/famgeth:',c.repo);if(r===null)return;
 const t=prompt('Tempel token GitHub (fine-grained, hanya untuk repositori ini, izin Contents: Read and write).\nToken hanya disimpan di perangkat ini.',c.token?'(tersimpan, biarkan untuk tetap memakainya)':'');if(t===null)return;
 cfg.repo=r.trim();if(t.trim()&&!t.trim().startsWith('('))cfg.token=t.trim();
 put(LSC,cfg);failed='';say(cfg.token?'Pengaturan tersimpan':'Token belum diisi');render()}
async function publish(manual){
 const c=conf();if(!c.token||!c.repo){if(manual)setup();return}
 if(pubBusy)return;pubBusy=1;spin(1);status='Mengirim…';stats();const mine=txt();
 try{
  const g=await api(c,'GET',null,'?ref='+encodeURIComponent(c.branch)),cur=g&&g.content?unb64(g.content):null,ch=cur===null?null:H(cur);
  if(ch!==null&&ch!==meta.rh){
   if(!manual){failed=H(mine);status='Perlu konfirmasi';return}
   if(!confirm(meta.rh?'Data di server berubah sejak sinkron terakhir (mungkin dari perangkat lain). Timpa dengan data di perangkat ini?':'Kirim data perangkat ini ke server? Ini menimpa data.json di repositori.')){status='';return}}
  if(ch!==H(mine))await api(c,'PUT',Object.assign({message:'Perbarui data '+new Date().toISOString().slice(0,16).replace('T',' '),content:b64(mine),branch:c.branch},g?{sha:g.sha}:{}));
  meta.rh=meta.lh=H(mine);meta.at=hm();put(LSM,meta);failed='';status='Terkirim '+meta.at;
  say('Terkirim. Peserta melihat data baru dalam ±1 menit.');
 }catch(e){status=e.code===401||e.code===403?'Token ditolak':'Gagal kirim';failed=H(mine);if(manual)say(e.code===401||e.code===403?'Token ditolak. Periksa token dan izinnya.':'Gagal mengirim. Coba lagi.')}
 finally{pubBusy=0;spin(0);stats()}}

/* ---------- Tampilan: tombol segarkan, menu, status ---------- */
const _d=draw;draw=function(){_d();
 const h=document.querySelector('header .in'),m=$('#menu');
 if(h&&!h.querySelector('.rf')){const mn=h.querySelector('.menu');if(mn)mn.insertAdjacentHTML('beforebegin',RF)}
 if(m){const c=conf();m.insertAdjacentHTML('afterbegin','<button data-act="sync">Segarkan data</button>'+(RO?'':'<button data-act="pub">Kirim ke peserta sekarang</button><button data-act="auto">Kirim otomatis: '+(c.auto&&c.token?'aktif':'mati')+'</button><button data-act="tok">Atur token GitHub</button>'))}};
const _s=stats;stats=function(){_s();const e=$('#stats');if(!e||!S)return;let t=status;
 if(!RO){const c=conf();if(!c.token&&!meta.rh)t='';else if(!/^(Mengirim|Gagal|Token|Perlu)/.test(status))t=dirty()?(c.auto&&c.token?'Menunggu kirim':'Belum dikirim'):'Terkirim '+(meta.at||'')}
 if(t)e.insertAdjacentHTML('beforeend','<span class="pill">'+esc(t)+'</span>')};

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;if(!['sync','pub','auto','tok'].includes(a))return;
 e.stopPropagation();e.preventDefault();const m=$('.menu');if(m)m.open=false;
 if(a==='sync')check(true);
 else if(RO)return;
 else if(a==='pub'){failed='';publish(true)}
 else if(a==='auto'){const c=conf();if(!c.token)return setup();cfg.auto=!c.auto;failed='';put(LSC,cfg);say('Kirim otomatis '+(cfg.auto?'aktif':'mati'));render()}
 else if(a==='tok')setup()},true);

/* ---------- Otomatis ---------- */
if(RO){setTimeout(()=>check(false),1500);setInterval(()=>check(false),60000)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&RO)check(false)});
addEventListener('online',()=>{failed='';if(RO)check(false)});
/* admin: kirim otomatis setelah data tidak berubah selama ±4 detik */
setInterval(()=>{if(RO||!S||!S.days)return;const c=conf();if(!c.auto||!c.token||pubBusy||document.hidden)return;
 const h=H(txt());if(h!==seen){seen=h;return}if(h!==meta.lh&&h!==failed)publish(false)},4000);
})();
