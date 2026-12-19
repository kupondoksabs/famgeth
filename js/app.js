/* Famgeth Trip Planner v4 · statis, tanpa build, data di perangkat (localStorage) */
const $=s=>document.querySelector(s),KEY='famgeth-trip-2026',RO=new URLSearchParams(location.search).get('mode')==='view';
const rp=n=>'Rp'+Math.round(+n||0).toLocaleString('id-ID'),fm=n=>(+n||0).toLocaleString('id-ID');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IC={Rundown:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',Denah:'M3 7h18v10H3zM3 12h18',Anggaran:'M5 3h14v18H5zM9 7h6M9 12h6M9 16h6',Absen:'M5 12l5 5L20 7',Barang:'M6 8h12l1 12H5zM9 8a3 3 0 016 0'};
const TABS=Object.keys(IC);let S,tab=0,sel=null,TH=localStorage.getItem('famgeth-theme')||'auto';
const say=m=>{$('#st').textContent=m;clearTimeout(say.t);say.t=setTimeout(()=>$('#st').textContent='',2200)};
const save=()=>{if(RO)return;try{localStorage.setItem(KEY,JSON.stringify(S));say('Tersimpan')}catch(e){say('Gagal menyimpan')}};
const set=(p,v)=>{const k=p.split('.'),l=k.pop();k.reduce((o,x)=>o[x],S)[l]=v};
const ed=(p,v)=>`<span class="ed" contenteditable="${RO?'false':'plaintext-only'}" data-p="${p}">${esc(v)}</span>`;
const seated=()=>S.veh.reduce((n,v)=>n+v.s.filter(x=>x.trim()).length+(v.d.trim()?1:0),0);
const tot=()=>{let a=0,b=0;S.rab.forEach(r=>{if(!r.sec){a+=r.q*r.a;b+=r.q*r.b}});return[a,b]};
async function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(RO||!S||!S.days)try{const r=await fetch('data.json',{cache:'no-store'});if(r.ok)S=await r.json()}catch(e){}
 if(!S||!S.days){$('#app').innerHTML='<p class="note">Data belum termuat. Buka sekali saat online, lalu muat ulang.</p>';return}
 S.att??={};S.cols??=['Kolom 1','Kolom 2','Kolom 3'];S.chk??=[];S.rab??=[];S.peserta??=46;S.iuran??=100000;S.start??='2026-12-23';S.veh.forEach(v=>v.dp??=true)}
function nowKey(){let cur=null;const b=new Date(S.start+'T00:00');S.days.forEach((d,di)=>d.r.forEach((r,ri)=>{const m=/(\d+)[.:](\d+)/.exec(r[0]);if(!m)return;const t=new Date(b);t.setDate(t.getDate()+di);t.setHours(+m[1],+m[2]);if(t<=Date.now()&&Date.now()-t<36e5*30)cur=di+'.'+ri}));return cur}
function pRundown(){const n=nowKey();return`<p class="note">Jam adalah estimasi. Ketuk teks untuk mengubahnya.</p>`+S.days.map((d,di)=>`<section class="day"><h2>${ed(`days.${di}.t`,d.t)}</h2><div class="tl">${d.r.map((r,ri)=>`<div class="row ${n==di+'.'+ri?'now':''}"><div class="time">${ed(`days.${di}.r.${ri}.0`,r[0])}</div><div class="card"><button class="x del" data-act="rdel" data-i="${di}.${ri}" aria-label="Hapus">×</button><b>${ed(`days.${di}.r.${ri}.1`,r[1])}</b><span class="sub">${ed(`days.${di}.r.${ri}.2`,r[2])}</span><span class="sub">${ed(`days.${di}.r.${ri}.3`,r[3])}</span></div></div>`).join('')}</div><button class="add" data-act="radd" data-i="${di}">+ Tambah kegiatan</button></section>`).join('')}
function pDenah(){const m={};S.veh.forEach(v=>v.s.concat(v.d).forEach(x=>{x=x.trim().toLowerCase();if(x)m[x]=(m[x]||0)+1}));
 return`<p class="note">Ketik nama di kursi. Untuk menukar, ketuk nomor kursi lalu nomor kursi lain. Merah = nama ganda.</p><div class="fleet">`+S.veh.map((v,vi)=>`<div class="card veh"><h3>${ed(`veh.${vi}.n`,v.n)}<span class="occ">${v.s.filter(x=>x.trim()).length} / ${v.s.length}</span></h3><div class="cab" style="grid-template-columns:repeat(${v.c},1fr)">`+v.l.flat().map(c=>{if(c==='.')return'<div></div>';if(c==='D')return`<div class="seat drv"><small>SOPIR</small><input data-p="veh.${vi}.d" value="${esc(v.d)}" placeholder="sopir" aria-label="Sopir"></div>`;const i=c-1,x=(v.s[i]||'').trim().toLowerCase();
 return`<div class="seat ${x?m[x]>1?'dup':'full':''} ${sel&&sel[0]==vi&&sel[1]==i?'sel':''}"><small data-act="sel" data-i="${vi}.${i}">${c}</small><input data-p="veh.${vi}.s.${i}" value="${esc(v.s[i])}" placeholder="kosong" aria-label="Kursi ${c}"></div>`}).join('')+`</div></div>`).join('')+'</div>'}
function pRab(){let h=`<div class="par"><label>Peserta<input inputmode="numeric" data-p="peserta" data-n value="${fm(S.peserta)}"></label><label>Iuran/orang (Rp)<input inputmode="numeric" data-p="iuran" data-n value="${fm(S.iuran)}"></label></div><div class="sc"><table class="tbl"><tr><th>Komponen</th><th>Jml</th><th>Tarif min</th><th>Tarif max</th><th>Sumber</th><th>Sub min</th><th>Sub max</th><th></th></tr>`;
 S.rab.forEach((r,i)=>h+=r.sec!==undefined?`<tr class="sec"><td colspan="7"><input data-p="rab.${i}.sec" value="${esc(r.sec)}" style="width:100%"></td><td><button class="x" data-act="bdel" data-i="${i}">×</button></td></tr>`:`<tr><td><input data-p="rab.${i}.n" value="${esc(r.n)}"></td><td><input class="q" inputmode="numeric" data-p="rab.${i}.q" data-n value="${fm(r.q)}"></td><td class="n"><input class="num" inputmode="numeric" data-p="rab.${i}.a" data-n value="${fm(r.a)}"></td><td class="n"><input class="num" inputmode="numeric" data-p="rab.${i}.b" data-n value="${fm(r.b)}"></td><td><input data-p="rab.${i}.s" value="${esc(r.s)}" style="width:80px"></td><td class="n" id="a${i}"></td><td class="n" id="b${i}"></td><td><button class="x" data-act="bdel" data-i="${i}">×</button></td></tr>`);
 return h+`</table></div><button class="add" data-act="badd">+ Tambah baris</button><div class="sum" id="sum"></div>`}
function rabTot(){S.rab.forEach((r,i)=>{if(r.sec!==undefined)return;const a=$('#a'+i),b=$('#b'+i);if(a)a.textContent=rp(r.q*r.a);if(b)b.textContent=rp(r.q*r.b)});const s=$('#sum');if(!s)return;
 const[a,b]=tot(),P=S.peserta||1,inc=S.iuran*S.peserta,d=inc-b;s.innerHTML=[['Total RAB',a==b?rp(a):rp(a)+' – '+rp(b)],['Per orang',rp(a/P)+' – '+rp(b/P)],['Iuran terkumpul (target)',rp(inc)],['Selisih terhadap max',`<span class="${d<0?'neg':''}">${rp(d)}</span>`]].map(x=>`<div class="card"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}
const names=()=>{const o=[];S.veh.forEach(v=>{if(v.d.trim())o.push([v.n,v.d.trim(),1]);v.s.forEach(x=>x.trim()&&o.push([v.n,x.trim(),0]))});return o};
function pAbsen(){const L=names();return`<p class="note">Centang saat peserta hadir atau naik kendaraan. Nama diambil dari denah.</p><div class="sum">${S.cols.map((c,k)=>`<div class="card"><span>${ed(`cols.${k}`,c)}</span><b>${L.filter(x=>(S.att[x[1]]||[])[k]).length} / ${L.length}</b></div>`).join('')}</div><div class="sc"><table class="tbl"><tr><th>Nama</th><th>Kendaraan</th>${S.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>${L.map(x=>`<tr><td>${esc(x[1])}${x[2]?' <small>(sopir)</small>':''}</td><td>${esc(x[0])}</td>${S.cols.map((c,k)=>`<td><input type="checkbox" data-a="${encodeURIComponent(x[1])}|${k}" ${(S.att[x[1]]||[])[k]?'checked':''} aria-label="${esc(c)}"></td>`).join('')}</tr>`).join('')}</table></div><p><button class="ghost edit-only" data-act="areset">Reset absensi</button></p>`}
function pBarang(){return`<p class="note">Centang yang sudah siap dan isi penanggung jawab.</p>`+S.chk.map((c,i)=>`<div class="card chk"><input type="checkbox" data-p="chk.${i}.1" ${c[1]?'checked':''} aria-label="Siap"><input type="text" data-p="chk.${i}.0" value="${esc(c[0])}"><input class="pj" type="text" data-p="chk.${i}.2" value="${esc(c[2])}" placeholder="Penanggung jawab"><button class="x" data-act="cdel" data-i="${i}" aria-label="Hapus">×</button></div>`).join('')+`<button class="add" data-act="cadd">+ Tambah barang</button>`}
function stats(){ const P=S.peserta,h=Math.ceil((new Date(S.start+'T05:00')-Date.now())/864e5);
 $('#stats').innerHTML=[RO?'Lihat saja':'',h>0?'H-'+h:'Berlangsung',seated()+' / '+P+' terdata',rp(tot()[1])+' maks'].filter(Boolean).map(x=>`<span class="pill">${x}</span>`).join('');
}
function render(){document.documentElement.classList.toggle('ro',RO);document.body.classList.toggle('ro',RO);
 const dark=TH==='dark'||(TH==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.dataset.theme=dark?'dark':'light';
 $('#title').innerHTML=ed('title',S.title);document.title=S.title;
 stats();
 $('#nav').innerHTML=TABS.map((t,i)=>`<button role="tab" aria-selected="${i==tab}" data-act="tab" data-i="${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[t]}"/></svg>${t}</button>`).join('');
 $('#app').innerHTML=`<section class="pane on">${[pRundown,pDenah,pRab,pAbsen,pBarang][tab]()}</section>`;rabTot();
 if(RO)document.querySelectorAll('#app input').forEach(i=>i.disabled=true);
 const mn=[['wa','Salin rundown (WhatsApp)'],['wa2','Salin denah (WhatsApp)'],['print','Cetak / PDF'],['theme','Tema: '+{auto:'otomatis',light:'terang',dark:'gelap'}[TH]]];
 if(!RO)mn.push(['exp','Simpan data (data.json)'],['imp','Buka cadangan'],['rst','Kembalikan data awal']);if(window.canInstall&&canInstall())mn.unshift(['inst','Pasang aplikasi']);
 $('#menu').innerHTML=mn.map(m=>`<button data-act="${m[0]}" class="${m[0]=='rst'?'dg':''}">${m[1]}</button>`).join('')}
const copy=t=>(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>say('Disalin. Tempel di WhatsApp.'),()=>prompt('Salin manual:',t));
const dl=(n,b)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),999)};
document.addEventListener('input',e=>{if(RO)return;const t=e.target,d=t.dataset;
 if(d.a){const[n,k]=d.a.split('|'),nm=decodeURIComponent(n);(S.att[nm]??=[0,0,0])[k]=t.checked?1:0;save();return}
 if(!d.p)return;let v=t.type==='checkbox'?(t.checked?1:0):t.isContentEditable?t.textContent.replace(/\n/g,' '):t.value;
 if('n'in d){const dg=t.value.replace(/\D/g,'');v=+dg||0;t.value=dg?(+dg).toLocaleString('id-ID'):''}
 set(d.p,v);save();rabTot();stats()});
document.addEventListener('change',e=>{if(e.target.dataset.p&&/^veh\.\d+\.(s|d)/.test(e.target.dataset.p)){render()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.isContentEditable){e.preventDefault();e.target.blur()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,i=b.dataset.i;let ch=1;
 if(RO&&!['tab','wa','wa2','print','theme','inst'].includes(a))return;
 if(a==='tab')tab=+i;
 else if(a==='rdel'){const[d,r]=i.split('.');S.days[d].r.splice(r,1)}
 else if(a==='radd')S.days[i].r.push(['08.00','Kegiatan baru','Lokasi','']);
 else if(a==='sel'){const[v,s]=i.split('.').map(Number);if(!sel)sel=[v,s];else{const A=S.veh[sel[0]].s,B=S.veh[v].s,x=A[sel[1]];A[sel[1]]=B[s];B[s]=x;sel=null}}
 else if(a==='bdel')S.rab.splice(i,1);
 else if(a==='badd')S.rab.push({n:'Item baru',q:1,a:0,b:0,s:'Kas'});
 else if(a==='cdel')S.chk.splice(i,1);else if(a==='cadd')S.chk.push(['Barang baru',0,'']);
 else if(a==='areset'){if(!confirm('Hapus semua centang absensi?'))return;S.att={}}
 else if(a==='wa'){copy('*'+S.title+'*\n\n'+S.days.map(d=>'*'+d.t+'*\n'+d.r.map(r=>r[0]+' '+r[1]+(r[2]?' ('+r[2]+')':'')).join('\n')).join('\n\n'));ch=0}
 else if(a==='wa2'){copy(S.veh.map(v=>'*'+v.n+'*'+(v.d?' (Sopir: '+v.d+')':'')+'\n'+v.s.map((x,k)=>(k+1)+'. '+(x||'-')).join('\n')).join('\n\n'));ch=0}
 else if(a==='print'){print();ch=0}
 else if(a==='theme'){TH={auto:'light',light:'dark',dark:'auto'}[TH];localStorage.setItem('famgeth-theme',TH)}
 else if(a==='inst'){installApp()}
 else if(a==='exp'){dl('data.json',new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));ch=0}
 else if(a==='imp'){const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=()=>f.files[0].text().then(t=>{try{const j=JSON.parse(t);if(!j.days||!j.veh)throw 0;S=j;save();load2()}catch(x){alert("File tidak valid. Pilih file 'data.json' hasil simpan.")}});f.click();return}
 else if(a==='rst'){if(!confirm('Semua perubahan hilang dan kembali ke data awal. Lanjutkan?'))return;localStorage.removeItem(KEY);location.reload();return}
 if(ch){save();render();if(a==='tab')scrollTo(0,0)}
 const m=$('.menu');if(m)m.open=false});
const load2=()=>{S.att??={};render()};
addEventListener('can-install',()=>S&&render());matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>S&&render());
load().then(()=>S&&S.days&&render());
