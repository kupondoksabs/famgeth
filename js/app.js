/* Famgeth Trip Planner v4 · statis, tanpa build, data di perangkat (localStorage) */
const $=s=>document.querySelector(s),KEY='famgeth-trip-2026',RO=new URLSearchParams(location.search).get('mode')==='view';
const rp=n=>'Rp'+Math.round(+n||0).toLocaleString('id-ID'),fm=n=>(+n||0).toLocaleString('id-ID');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IC={Rundown:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',Denah:'M3 7h18v10H3zM3 12h18',Anggaran:'M5 3h14v18H5zM9 7h6M9 12h6M9 16h6',Absen:'M5 12l5 5L20 7',Barang:'M6 8h12l1 12H5zM9 8a3 3 0 016 0',Peserta:'M16 8a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 8 0 0116 0'};
const TABS=['Rundown','Denah','Peserta','Anggaran','Absen','Barang'];const PANES=[pRundown,pDenah,pPeserta,pRab,pAbsen,pBarang];let S,tab=0,sel=null,TH=localStorage.getItem('famgeth-theme')||'auto';
const say=m=>{$('#st').textContent=m;clearTimeout(say.t);say.t=setTimeout(()=>$('#st').textContent='',2200)};
const save=()=>{if(RO)return;syncC();try{localStorage.setItem(KEY,JSON.stringify(S));say('Tersimpan')}catch(e){say('Gagal menyimpan')}};
const set=(p,v)=>{const k=p.split('.'),l=k.pop();k.reduce((o,x)=>o[x],S)[l]=v};
const ed=(p,v)=>`<span class="ed" contenteditable="${RO?'false':'plaintext-only'}" data-p="${p}">${esc(v)}</span>`;
let pf=Object.assign({q:'',k:'',s:'',d:1},(()=>{try{const o=JSON.parse(localStorage.getItem('famgeth-psort'))||{};return{s:o.s||'',d:o.d<0?-1:1}}catch(e){return{}}})()),CM={};
const psave=()=>{try{localStorage.setItem('famgeth-psort',JSON.stringify({s:pf.s,d:pf.d}))}catch(e){}};
const key=n=>String(n||'').trim().toLowerCase();
/* satu-satunya sumber hitungan: peserta aktif (bukan Batal), Anak = kategori 'Anak', selain itu Dewasa. d + a = t */
const cnt=()=>{const a=S.ppl.filter(x=>x.s!=='Batal'),k=a.filter(x=>x.k==='Anak').length;return{d:a.length-k,a:k,t:a.length,b:S.ppl.length-a.length}};
const syncC=()=>{if(S.auto!=0&&S.ppl.length){const c=cnt();S.dewasa=c.d;S.anak=c.a;S.peserta=c.t}CM={};S.ppl.forEach(p=>{if(p.s!=='Batal')CM[key(p.n)]=p.k})};
const kt=n=>{const c=CM[key(n)];return c==='Anak'?'<span class="kt a" title="Anak">A</span>':c?'<span class="kt d" title="Dewasa">D</span>':''};
const ksum=()=>{const c=cnt();return`<div class="ksum"><span>Total ${c.t}</span><span><span class="kt d">D</span> Dewasa ${c.d}</span><span><span class="kt a">A</span> Anak ${c.a}</span></div>`};
const vc=v=>{let d=0,a=0,u=0;v.s.concat(v.dp?[v.d]:[]).forEach(x=>{if(!String(x||'').trim())return;const c=CM[key(x)];if(c==='Anak')a++;else if(c)d++;else u++});return d+' dewasa · '+a+' anak'+(u?' · '+u+' tak terdaftar/batal':'')};
const so=(p,v,o)=>`<select data-p="${p}">${o.map(x=>`<option ${x==v?'selected':''}>${esc(x)}</option>`).join('')}</select>`;
const seated=()=>S.veh.reduce((n,v)=>n+v.s.filter(x=>x.trim()).length+(v.dp&&v.d.trim()?1:0),0);
const Pn=()=>(+S.dewasa||0)+(+S.anak||0),base=r=>r.l==='P'?Pn():r.l==='D'?+S.dewasa:r.l==='A'?+S.anak:+r.q||0,qty=r=>base(r)*(+r.m||1);
const skipped=r=>S.planB.some(p=>p.on&&p.k&&String(r[1]).toLowerCase().includes(p.k.toLowerCase()));
const tot=()=>{let a=0,b=0,k=[0,0];S.rab.forEach(r=>{if(r.sec!==undefined)return;const q=qty(r);a+=q*r.a;b+=q*r.b;if(/kas/i.test(r.s)){k[0]+=q*r.a;k[1]+=q*r.b}});const x=1+(+S.res||0)/100;return{t:[a,b],k:[k[0]*x,k[1]*x]}};
const paid=()=>Object.values(S.pay).reduce((a,b)=>a+(+b||0),0),target=()=>S.iuran*S.dewasa+S.iuranA*S.anak;
const LK=['ppl','pcat','pay','contacts','planB','safe','dewasa','anak','iuranA','res'];
function mig(){S.days=(S.days||[]).map(d=>{const o=Object.assign({},d),rows=(d.rows||d.r||[]).map(r=>{r=r.slice();if(r.length==4)r.splice(3,0,'—');while(r.length<5)r.push('—');return r});o.title=d.title??d.t??'Hari';o.rows=rows;delete o.t;delete o.r;return o});
 S.veh??=[];S.att??={};S.cols??=[];S.chk??=[];S.rab??=[];S.peserta??=46;S.iuran??=100000;S.start??='2026-12-23';S.anak??=0;S.dewasa??=Math.max(0,S.peserta-S.anak);S.iuranA??=S.iuran;S.res??=0;S.pay??={};S.ppl??=[];S.pcat??=[{n:'Dewasa'},{n:'Anak'}];S.contacts??=[];S.planB??=[];S.safe??='';S.auto??=1;S.veh.forEach(v=>v.dp??=true);syncC()}
const remote=async()=>{try{const r=await fetch('data.json',{cache:'no-store'});return r.ok?await r.json():null}catch(e){return null}};
async function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(RO||!S||!S.days){const j=await remote();if(j)S=j}
 else if(!S.ppl){const j=await remote();if(j)LK.forEach(k=>{if(j[k]!==undefined)S[k]=j[k]})}
 if(!S||!S.days){$('#app').innerHTML='<p class="note">Data belum termuat. Buka sekali saat online, lalu muat ulang.</p>';return}
 mig();save()}
async function pull(){if(!confirm('Ganti data di perangkat ini dengan data.json terbaru dari server? Perubahan lokal yang belum disimpan hilang.'))return;const j=await remote();if(!j||!j.days){alert('Gagal mengambil data.json. Periksa koneksi.');return}S=j;mig();save();render()}
function nowKey(){let cur=null;const b=new Date(S.start+'T00:00');S.days.forEach((d,di)=>d.rows.forEach((r,ri)=>{if(skipped(r))return;const m=/(\d+)[.:](\d+)/.exec(r[0]);if(!m)return;const t=new Date(b);t.setDate(t.getDate()+di);t.setHours(+m[1],+m[2]);if(t<=Date.now()&&Date.now()-t<36e5*30)cur=di+'.'+ri}));return cur}
function pRundown(){const n=nowKey();return`<p class="note">Jam adalah estimasi. Ketuk teks untuk mengubahnya. Tulis OPSIONAL di kegiatan untuk menandai.</p>`+S.days.map((d,di)=>`<section class="day"><h2>${ed(`days.${di}.title`,d.title)}</h2><div class="tl">${d.rows.map((r,ri)=>{const k=`days.${di}.rows.${ri}`,v=x=>x&&x!=='—';return`<div class="row ${n==di+'.'+ri?'now':''} ${skipped(r)?'skip':''} ${/opsional/i.test(r[1])?'opt':''}"><div class="time">${ed(k+'.0',r[0])}</div><div class="card"><button class="x del" data-act="rdel" data-i="${di}.${ri}" aria-label="Hapus">×</button><b>${r[5]==1?'<span class="tag">hitung</span> ':''}${ed(k+'.1',r[1])}</b><span class="sub"><i>Lokasi</i> ${ed(k+'.2',r[2])}</span><span class="sub"><i>Konsumsi</i> ${ed(k+'.3',r[3])}</span><span class="sub"><i>Catatan</i> ${ed(k+'.4',r[4])}</span></div></div>`}).join('')}</div><button class="add" data-act="radd" data-i="${di}">+ Tambah kegiatan</button></section>`).join('')+`<section class="day"><h2>Rencana B</h2><p class="note">Centang untuk mengaktifkan. Kegiatan yang memuat kata kunci akan dicoret dan tidak ditandai "sekarang".</p>${S.planB.map((p,i)=>`<div class="card chk"><input type="checkbox" data-p="planB.${i}.on" ${p.on?'checked':''} aria-label="Aktif"><input type="text" data-p="planB.${i}.j" value="${esc(p.j)}"><input class="pj" type="text" data-p="planB.${i}.k" value="${esc(p.k)}" placeholder="Kata kunci kegiatan"><button class="x" data-act="bbdel" data-i="${i}" aria-label="Hapus">×</button></div>`).join('')}<button class="add" data-act="bbadd">+ Rencana B</button><h2 style="margin-top:20px">Keselamatan pantai</h2><input type="text" style="width:100%" data-p="safe" value="${esc(S.safe)}"></section>`}
function pDenah(){const m={};S.veh.forEach(v=>v.s.concat(v.d).forEach(x=>{x=x.trim().toLowerCase();if(x)m[x]=(m[x]||0)+1}));
 return`<p class="note">Ketik nama di kursi. Untuk menukar, ketuk nomor kursi lalu nomor kursi lain. Merah = nama ganda.</p><div class="fleet">`+S.veh.map((v,vi)=>`<div class="card veh"><h3>${ed(`veh.${vi}.n`,v.n)}<span class="occ">${v.s.filter(x=>x.trim()).length} / ${v.s.length}</span></h3><p class="note" style="margin:-4px 0 8px">${vc(v)}</p><div class="cab" style="grid-template-columns:repeat(${v.c},1fr)">`+v.l.flat().map(c=>{if(c==='.')return'<div></div>';if(c==='D')return`<div class="seat drv"><small>SOPIR</small>${kt(v.d)}<input data-p="veh.${vi}.d" value="${esc(v.d)}" placeholder="sopir" aria-label="Sopir"></div>`;const i=c-1,x=(v.s[i]||'').trim().toLowerCase();
 return`<div class="seat ${x?m[x]>1?'dup':'full':''} ${CM[x]==='Anak'?'kid':''} ${sel&&sel[0]==vi&&sel[1]==i?'sel':''}"><small data-act="sel" data-i="${vi}.${i}">${c}</small>${kt(v.s[i])}<input data-p="veh.${vi}.s.${i}" value="${esc(v.s[i])}" placeholder="kosong" aria-label="Kursi ${c}"></div>`}).join('')+`</div></div>`).join('')+'</div>'}
function psum(){const c=cnt(),t=target(),d=paid(),seat=new Set();S.veh.forEach(v=>v.s.concat(v.d).forEach(x=>x.trim()&&seat.add(key(x))));const no=S.ppl.filter(x=>x.s!=='Batal'&&!seat.has(key(x.n))).length;
return[['Total peserta',c.t+' orang'],['Dewasa',c.d+' orang'],['Anak',c.a+' orang'],['Batal',c.b],['Iuran terkumpul',rp(d)+' / '+rp(t)],['Kekurangan',`<span class="${t-d>0?'neg':''}">${rp(Math.max(0,t-d))}</span>`],['Belum dapat kursi',`<span class="${no?'neg':''}">${no} orang</span>`]].map(x=>`<div class="card"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}
const SORTS=[['','Urutan input'],['n','Nama'],['k','Kategori'],['g','L/P'],['u','Umur'],['f','Keluarga'],['s','Status'],['due','Kekurangan iuran'],['v','Kendaraan']];
const psort=seat=>{if(!pf.s)return()=>0;const dir=pf.d<0?-1:1,col=new Intl.Collator('id',{numeric:true,sensitivity:'base'}),
 val=({x})=>pf.s==='u'?parseInt(x.u,10):pf.s==='due'?(x.s==='Batal'?NaN:(x.k==='Anak'?S.iuranA:S.iuran)-(+S.pay[x.n]||0)):pf.s==='v'?(seat[key(x.n)]||''):String(x[pf.s]??'').trim();
 return(A,B)=>{const a=val(A),b=val(B),ea=a===''||Number.isNaN(a),eb=b===''||Number.isNaN(b);if(ea||eb)return ea&&eb?A.i-B.i:ea?1:-1;/* kosong selalu di bawah */
  const r=typeof a==='number'?a-b:col.compare(a,b);return r?r*dir:A.i-B.i}};
function pwarn(){const w=[],seen={},dup=[];
 S.ppl.forEach(x=>{const k=key(x.n);if(!k)return;if(seen[k]&&!dup.includes(x.n))dup.push(x.n);seen[k]=1;const u=parseInt(x.u,10);
  if(x.s!=='Batal'&&u>=0){if(x.k!=='Anak'&&u<=12)w.push(x.n+': umur '+u+' tetapi kategori Dewasa');else if(x.k==='Anak'&&u>=17)w.push(x.n+': umur '+u+' tetapi kategori Anak')}});
 if(dup.length)w.unshift('Nama ganda (hitungan per kendaraan dan absen bisa keliru): '+dup.join(', '));
 const act=new Set(S.ppl.filter(x=>x.s!=='Batal').map(x=>key(x.n))),bad=new Set();
 S.veh.forEach(v=>v.s.concat(v.dp?[v.d]:[]).forEach(x=>{if(String(x||'').trim()&&!act.has(key(x)))bad.add(String(x).trim())}));
 if(bad.size)w.push('Ada di denah tetapi tidak terdaftar atau Batal: '+[...bad].join(', '));
 return w.length?`<div class="card wn"><b>Perlu dicek (${w.length})</b>${w.map(x=>`<span class="sub">${esc(x)}</span>`).join('')}</div>`:''}
function ptable(){const q=key(pf.q),seat={},cats=S.pcat.map(c=>c.n);S.veh.forEach(v=>v.s.concat(v.d).forEach(x=>{if(x.trim())seat[key(x)]=v.n.trim()}));
return S.ppl.map((x,i)=>({x,i})).filter(({x})=>(!q||key(x.n+' '+x.f+' '+x.a).includes(q))&&(!pf.k||(pf.k==='Batal'?x.s==='Batal':x.k===pf.k&&x.s!=='Batal'))).sort(psort(seat)).map(({x,i})=>{const due=x.s==='Batal'?0:x.k==='Anak'?S.iuranA:S.iuran,py=+S.pay[x.n]||0,sv=seat[key(x.n)],I=(f,w,ex='')=>`<input data-p="ppl.${i}.${f}" value="${esc(x[f])}" style="width:${w}px" ${ex}>`;
return`<tr class="${x.s==='Batal'?'off':''}"><td><span class="kt ${x.k==='Anak'?'a':'d'}">${x.k==='Anak'?'A':'D'}</span> ${I('n',130)}</td><td>${so(`ppl.${i}.k`,x.k,cats)}</td><td>${so(`ppl.${i}.g`,x.g,['','L','P'])}</td><td>${I('u',54,'inputmode="numeric"')}</td><td>${I('h',120,'inputmode="tel"')}</td><td>${I('f',110)}</td><td>${I('a',150,'placeholder="alergi / catatan"')}</td><td>${so(`ppl.${i}.s`,x.s,['Pasti','Batal'])}</td><td class="n"><input class="num" inputmode="numeric" data-y="${encodeURIComponent(x.n)}" value="${py?fm(py):''}">${due?`<br><small class="${py>=due?'':'neg'}">${py>=due?'Lunas':'Kurang '+rp(due-py)}</small>`:''}</td><td>${sv?esc(sv):x.s==='Batal'?'':'<span class="neg">belum</span>'}</td><td><button class="x" data-act="pdel" data-i="${i}" aria-label="Hapus">×</button></td></tr>`}).join('')||'<tr><td colspan="11">Tidak ada peserta yang cocok.</td></tr>'}
const TH2=(k,l)=>`<th class="srt" data-act="ps" data-i="${k}" title="Urutkan menurut ${l}" ${pf.s===k?`aria-sort="${pf.d<0?'descending':'ascending'}"`:''}>${l}</th>`;
function pPeserta(){
return`<p class="note">Database peserta. Kategori Dewasa/Anak menentukan tarif iuran dan jumlah otomatis di Anggaran. Peserta berstatus Batal tidak dihitung.</p><div class="sum" id="psum">${psum()}</div><div id="pwarn">${pwarn()}</div><div class="pf"><input id="pq" type="search" placeholder="Cari nama, keluarga, catatan…" value="${esc(pf.q)}"><select id="psort" aria-label="Urutkan daftar peserta">${SORTS.map(o=>`<option value="${o[0]}" ${pf.s===o[0]?'selected':''}>${o[0]?'Urutkan: ':''}${o[1]}</option>`).join('')}</select><button class="ghost" data-act="psd" aria-label="Balik arah urutan" title="Balik arah urutan" ${pf.s?'':'disabled'}>${pf.d<0?'↓ Z–A / besar':'↑ A–Z / kecil'}</button>${[['','Semua'],['Dewasa','Dewasa'],['Anak','Anak'],['Batal','Batal']].map(f=>`<button class="${pf.k===f[0]?'':'ghost'}" data-act="pf" data-i="${f[0]}">${f[1]}</button>`).join('')}</div><div class="sc"><table class="tbl"><tr>${TH2('n','Nama')}${TH2('k','Kategori')}${TH2('g','L/P')}${TH2('u','Umur')}<th>No. HP</th>${TH2('f','Keluarga')}<th>Alergi / catatan</th>${TH2('s','Status')}${TH2('due','Iuran (Rp)')}${TH2('v','Kendaraan')}<th></th></tr><tbody id="ptb">${ptable()}</tbody></table></div><p><button class="add" data-act="padd">+ Tambah peserta</button></p>
<h2 class="h2">Kontak penting</h2>${S.contacts.map((c,i)=>`<div class="card chk"><input type="text" data-p="contacts.${i}.n" value="${esc(c.n)}" placeholder="Nama"><input type="text" data-p="contacts.${i}.r" value="${esc(c.r)}" placeholder="Peran"><input type="text" inputmode="tel" data-p="contacts.${i}.t" value="${esc(c.t)}" placeholder="No. HP">${c.t?`<a href="tel:${esc(c.t)}">Telepon</a>`:'<span></span>'}<button class="x" data-act="kdel" data-i="${i}" aria-label="Hapus">×</button></div>`).join('')}<button class="add" data-act="kadd">+ Kontak</button>`}
function pRab(){const num=(p,l,x)=>`<label>${l}<input ${x&&S.auto!=0&&S.ppl.length?'disabled':''} inputmode="numeric" data-p="${p}" data-n value="${fm(S[p])}"></label>`,O=[['','manual'],['P','peserta'],['D','dewasa'],['A','anak']];
let h=`<p class="note">Jumlah bisa manual atau otomatis mengikuti jumlah peserta / dewasa / anak, lalu dikali pengali.</p><div class="par"><label>Jumlah otomatis<input type="checkbox" data-p="auto" ${S.auto!=0?'checked':''}></label>${num('dewasa','Dewasa',1)}${num('anak','Anak',1)}${num('iuran','Iuran dewasa (Rp)')}${num('iuranA','Iuran anak (Rp)')}${num('res','Cadangan kas (%)')}</div><div class="sc"><table class="tbl"><tr><th>Komponen</th><th>Jumlah</th><th>×</th><th>Tarif min</th><th>Tarif max</th><th>Sumber</th><th>Sub min</th><th>Sub max</th><th></th></tr>`;
S.rab.forEach((r,i)=>h+=r.sec!==undefined?`<tr class="sec"><td colspan="8"><input data-p="rab.${i}.sec" value="${esc(r.sec)}" style="width:100%"></td><td><button class="x" data-act="bdel" data-i="${i}">×</button></td></tr>`:`<tr><td><input data-p="rab.${i}.n" value="${esc(r.n)}"></td><td class="n">${r.l?`<b id="q${i}"></b> `:`<input class="q" inputmode="numeric" data-p="rab.${i}.q" data-n value="${fm(r.q)}"> `}<select data-p="rab.${i}.l">${O.map(o=>`<option value="${o[0]}" ${(r.l||'')==o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></td><td><input class="q" style="width:50px" inputmode="numeric" data-p="rab.${i}.m" data-n value="${fm(r.m||1)}"></td><td class="n"><input class="num" inputmode="numeric" data-p="rab.${i}.a" data-n value="${fm(r.a)}"></td><td class="n"><input class="num" inputmode="numeric" data-p="rab.${i}.b" data-n value="${fm(r.b)}"></td><td><input data-p="rab.${i}.s" value="${esc(r.s)}" style="width:100px"></td><td class="n" id="a${i}"></td><td class="n" id="b${i}"></td><td><button class="x" data-act="bdel" data-i="${i}">×</button></td></tr>`);
return h+`</table></div><button class="add" data-act="badd">+ Tambah baris</button><div class="sum" id="sum"></div>`}
function rabTot(){S.rab.forEach((r,i)=>{if(r.sec!==undefined)return;const q=qty(r),e=(k,v)=>{const x=$('#'+k+i);if(x)x.textContent=v};e('q',fm(base(r)));e('a',rp(q*r.a));e('b',rp(q*r.b))});const s=$('#sum');if(!s)return;
const t=tot(),P=Pn()||1,inc=target(),d=inc-t.k[1],R=x=>x[0]==x[1]?rp(x[0]):rp(x[0])+' – '+rp(x[1]);
s.innerHTML=[['Total RAB',R(t.t)],['Biaya kas (+cadangan '+S.res+'%)',R(t.k)],['Kas per orang',R([t.k[0]/P,t.k[1]/P])],['Iuran target',rp(inc)],['Iuran terkumpul',rp(paid())],['Selisih target − kas max',`<span class="${d<0?'neg':''}">${rp(d)}</span>`]].map(x=>`<div class="card"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}
const names=()=>{const o=[];S.veh.forEach(v=>{if(v.d.trim())o.push([v.n,v.d.trim(),1]);v.s.forEach(x=>x.trim()&&o.push([v.n,x.trim(),0]))});return o};
function pAbsen(){const L=names();return`<p class="note">Centang saat peserta hadir atau naik kendaraan. Nama diambil dari denah.</p><div class="sum">${S.cols.map((c,k)=>`<div class="card"><span>${ed(`cols.${k}`,c)} <button class="x" data-act="colDel" data-i="${k}" aria-label="Hapus kolom">×</button></span><b>${L.filter(x=>(S.att[x[1]]||[])[k]).length} / ${L.length}</b><span>${(()=>{let d=0,a=0;L.forEach(x=>{if((S.att[x[1]]||[])[k]){CM[key(x[1])]==='Anak'?a++:d++}});return d+' dewasa · '+a+' anak hadir'})()}</span></div>`).join('')}</div><div class="sc"><table class="tbl"><tr><th>Nama</th><th>Kendaraan</th>${S.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>${L.map(x=>`<tr><td>${esc(x[1])}${kt(x[1])}${x[2]?' <small>(sopir)</small>':''}</td><td>${esc(x[0])}</td>${S.cols.map((c,k)=>`<td><input type="checkbox" data-a="${encodeURIComponent(x[1])}|${k}" ${(S.att[x[1]]||[])[k]?'checked':''} aria-label="${esc(c)}"></td>`).join('')}</tr>`).join('')}</table></div><p><button class="add" data-act="colAdd">+ Kolom absensi</button> <button class="ghost edit-only" data-act="areset">Reset absensi</button></p>`}
function pBarang(){return`<p class="note">Centang yang sudah siap dan isi penanggung jawab.</p>`+S.chk.map((c,i)=>`<div class="card chk"><input type="checkbox" data-p="chk.${i}.1" ${c[1]?'checked':''} aria-label="Siap"><input type="text" data-p="chk.${i}.0" value="${esc(c[0])}"><input class="pj" type="text" data-p="chk.${i}.2" value="${esc(c[2])}" placeholder="Penanggung jawab"><button class="x" data-act="cdel" data-i="${i}" aria-label="Hapus">×</button></div>`).join('')+`<button class="add" data-act="cadd">+ Tambah barang</button>`}
function stats(){ const P=Pn(),h=Math.ceil((new Date(S.start+'T05:00')-Date.now())/864e5);
 $('#stats').innerHTML=[RO?'Lihat saja':'',h>0?'H-'+h:'Berlangsung',seated()+' / '+P+' terdata',rp(tot().t[1])+' maks'].filter(Boolean).map(x=>`<span class="pill">${x}</span>`).join('');
}
function render(){try{draw()}catch(e){console.error(e);$('#app').innerHTML=`<div class="card"><b>Tampilan gagal dimuat</b><p class="note">${esc(e.message)}</p><button data-act="rst">Reset data di perangkat ini</button> <button class="ghost" data-act="pull">Ambil data.json terbaru</button></div>`}}
function draw(){syncC();document.documentElement.classList.toggle('ro',RO);document.body.classList.toggle('ro',RO);
 const dark=TH==='dark'||(TH==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.dataset.theme=dark?'dark':'light';
 $('#title').innerHTML=ed('title',S.title);document.title=S.title;
 stats();
 $('#nav').innerHTML=TABS.map((t,i)=>`<button role="tab" aria-selected="${i==tab}" data-act="tab" data-i="${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[t]}"/></svg>${t}</button>`).join('');
 $('#app').innerHTML=`<section class="pane on">${ksum()}${PANES[tab]()}</section>`;rabTot();
 if(RO)document.querySelectorAll('#app input:not(#pq)').forEach(i=>i.disabled=true);
 const mn=[['wa','Salin rundown (WhatsApp)'],['wa2','Salin denah (WhatsApp)'],['print','Cetak / PDF'],['theme','Tema: '+{auto:'otomatis',light:'terang',dark:'gelap'}[TH]]];
 if(!RO)mn.push(['exp','Simpan data (data.json)'],['pull','Ambil data.json terbaru'],['imp','Buka cadangan'],['rst','Kembalikan data awal']);if(window.canInstall&&canInstall())mn.unshift(['inst','Pasang aplikasi']);
 $('#menu').innerHTML=mn.map(m=>`<button data-act="${m[0]}" class="${m[0]=='rst'?'dg':''}">${m[1]}</button>`).join('')}
const copy=t=>(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>say('Disalin. Tempel di WhatsApp.'),()=>prompt('Salin manual:',t));
const dl=(n,b)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),999)};
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;if(t.id==='pq'){pf.q=t.value;$('#ptb').innerHTML=ptable();return}if(RO)return;
 if(d.a){const[n,k]=d.a.split('|'),nm=decodeURIComponent(n);(S.att[nm]??=[0,0,0])[k]=t.checked?1:0;save();return}
if(d.y){S.pay[decodeURIComponent(d.y)]=+t.value.replace(/\D/g,'')||0;t.value=S.pay[decodeURIComponent(d.y)]?fm(S.pay[decodeURIComponent(d.y)]):'';save();const q=$('#psum');if(q)q.innerHTML=psum();return}
 if(!d.p)return;let v=t.type==='checkbox'?(t.checked?1:0):t.isContentEditable?t.textContent.replace(/\n/g,' '):t.value;
 if('n'in d){const dg=t.value.replace(/\D/g,'');v=+dg||0;t.value=dg?(+dg).toLocaleString('id-ID'):''}
const mn=/^ppl\.(\d+)\.n$/.exec(d.p);if(mn){const o=S.ppl[mn[1]].n;if(S.pay[o]!==undefined){S.pay[v]=S.pay[o];delete S.pay[o]}}
 set(d.p,v);save();rabTot();stats();const w=$('#pwarn');if(w)w.innerHTML=pwarn()});
document.addEventListener('change',e=>{if(e.target.id==='psort'){pf.s=e.target.value;pf.d=pf.s==='due'?-1:1;psave();render();return}if(e.target.dataset.p&&/^(veh\.\d+\.(s|d)|planB\.\d+\.(on|k)|rab\.\d+\.l|ppl\.\d+\.[knsg]|auto|dewasa|anak)/.test(e.target.dataset.p)){render()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.isContentEditable){e.preventDefault();e.target.blur()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,i=b.dataset.i;let ch=1;
 if(RO&&!['tab','wa','wa2','print','theme','inst','pf','ps','psd'].includes(a))return;
 if(a==='tab')tab=+i;
 else if(a==='rdel'){const[d,r]=i.split('.');S.days[d].rows.splice(r,1)}
 else if(a==='radd')S.days[i].rows.push(['08.00','Kegiatan baru','Lokasi','—','—']);
 else if(a==='sel'){const[v,s]=i.split('.').map(Number);if(!sel)sel=[v,s];else{const A=S.veh[sel[0]].s,B=S.veh[v].s,x=A[sel[1]];A[sel[1]]=B[s];B[s]=x;sel=null}}

 else if(a==='pdel'){if(!confirm('Hapus peserta ini?'))return;S.ppl.splice(i,1)}
 else if(a==='padd')S.ppl.push({n:'Peserta baru',k:'Dewasa',g:'',u:'',h:'',f:'',a:'',s:'Pasti'});
 else if(a==='psync'){const a2=S.ppl.filter(x=>x.s!=='Batal');S.dewasa=a2.filter(x=>x.k==='Dewasa').length;S.anak=a2.filter(x=>x.k==='Anak').length}
 else if(a==='kadd')S.contacts.push({n:'',r:'',t:''});else if(a==='kdel')S.contacts.splice(i,1);
 else if(a==='bbadd')S.planB.push({j:'Rencana B baru',k:'',on:false});else if(a==='bbdel')S.planB.splice(i,1);
 else if(a==='colAdd')S.cols.push('Kolom '+(S.cols.length+1));
 else if(a==='colDel'){if(!confirm('Hapus kolom ini beserta centangnya?'))return;S.cols.splice(i,1);Object.values(S.att).forEach(x=>x.splice(i,1))}
 else if(a==='bdel')S.rab.splice(i,1);
 else if(a==='badd')S.rab.push({n:'Item baru',q:1,m:1,l:'',a:0,b:0,s:'Kas famgeth'});
 else if(a==='cdel')S.chk.splice(i,1);else if(a==='cadd')S.chk.push(['Barang baru',0,'']);
 else if(a==='areset'){if(!confirm('Hapus semua centang absensi?'))return;S.att={}}
 else if(a==='wa'){copy('*'+S.title+'*\n\n'+S.days.map(d=>'*'+d.title+'*\n'+d.rows.filter(r=>!skipped(r)).map(r=>r[0]+' '+r[1]+(r[2]&&r[2]!=='—'?' ('+r[2]+')':'')).join('\n')).join('\n\n'));ch=0}
 else if(a==='wa2'){copy(S.veh.map(v=>'*'+v.n+'*'+(v.d?' (Sopir: '+v.d+')':'')+'\n'+v.s.map((x,k)=>(k+1)+'. '+(x||'-')).join('\n')).join('\n\n'));ch=0}
 else if(a==='print'){print();ch=0}
 else if(a==='theme'){TH={auto:'light',light:'dark',dark:'auto'}[TH];localStorage.setItem('famgeth-theme',TH)}
 else if(a==='inst'){installApp()}
 else if(a==='exp'){dl('data.json',new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));ch=0}
 else if(a==='imp'){const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=()=>f.files[0].text().then(t=>{try{const j=JSON.parse(t);if(!j.days||!j.veh)throw 0;S=j;save();load2()}catch(x){alert("File tidak valid. Pilih file 'data.json' hasil simpan.")}});f.click();return}
 else if(a==='pull'){pull();return}
 else if(a==='ps'||a==='psd'){if(a==='psd'||pf.s===i)pf.d=-pf.d;else{pf.s=i;pf.d=i==='due'?-1:1}psave();render();ch=0}
 else if(a==='pf')pf.k=i;
 else if(a==='rst'){if(!confirm('Semua perubahan hilang dan kembali ke data awal. Lanjutkan?'))return;localStorage.removeItem(KEY);location.reload();return}
 if(ch){save();render();if(a==='tab')scrollTo(0,0)}
 const m=$('.menu');if(m)m.open=false});
const load2=()=>{mig();render()};
addEventListener('can-install',()=>S&&render());matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>S&&render());
load().then(()=>S&&S.days&&render());
