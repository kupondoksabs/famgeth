/* Keuangan: iuran per peserta, realisasi anggaran, buku kas. Data: S.led (transaksi), S.pay (iuran), rab[].id */
(()=>{
const uid=()=>Math.random().toString(36).slice(2,9),today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const D=s=>+String(s||'').replace(/\D/g,'')||0,sum=a=>a.reduce((n,x)=>n+x.a,0);
let F={k:'out',t:today(),r:'',who:'',d:'',a:'',by:''},LF='';
const L=()=>S.led??=[],items=()=>S.rab.filter(r=>r.sec===undefined&&r.id),outs=()=>L().filter(x=>x.k==='out'),inOth=()=>L().filter(x=>x.k==='in'&&!x.who);
const prep=()=>{L();S.rab.forEach(r=>{if(r.sec===undefined&&!r.id)r.id=uid()})};
const real=id=>sum(outs().filter(x=>x.r===id)),ap=()=>S.ppl.filter(x=>x.s!=='Batal'),due=x=>x.k==='Anak'?S.iuranA:S.iuran;
const nm=id=>{const r=items().find(x=>x.id===id);return r?r.n:'Lain-lain'},tal=x=>x.k==='out'&&x.by&&!/^kas/i.test(x.by);
/* ---- Peserta ---- */
const _pt=ptable;ptable=function(){const k=pf.k,kr=k==='Kurang';if(kr)pf.k='';let h=_pt();pf.k=k;
 if(kr)h=h.split('</tr>').filter(r=>r.includes('>Kurang ')).map(r=>r+'</tr>').join('')||'<tr><td colspan="11">Semua sudah lunas.</td></tr>';
 return RO?h:h.replace(/<button class="x" data-act="pdel" data-i="(\d+)"/g,'<button class="ghost" data-act="pay" data-i="$1">Bayar</button> <button class="x" data-act="pdel" data-i="$1"')};
const _ps=psum;psum=function(){const a=ap(),lu=a.filter(x=>(+S.pay[x.n]||0)>=due(x)).length,t=target(),p=t?Math.round(paid()/t*100):0;
 return _ps()+`<div class="card"><span>Sudah lunas</span><b>${lu} / ${a.length}</b></div><div class="card"><span>Terkumpul ${p}%</span><div class="bar"><i style="width:${Math.min(100,p)}%"></i></div></div>`};
function injP(){const f=document.querySelector('.pf');if(f)f.insertAdjacentHTML('beforeend',`<button class="${pf.k==='Kurang'?'':'ghost'}" data-act="pf" data-i="Kurang">Belum lunas</button>`+(RO?'':'<button class="ghost" data-act="tagih">Salin tagihan</button>'))}
/* ---- Anggaran: kolom realisasi ---- */
const _rt=rabTot;rabTot=function(){_rt();fillReal()};
function injR(){const tb=document.querySelector('.tbl');if(!tb)return;
 const th=[...tb.querySelectorAll('th')].find(t=>t.textContent==='Sub max');if(th)th.insertAdjacentHTML('afterend','<th>Realisasi</th><th>Selisih</th>');
 S.rab.forEach((r,i)=>{if(r.sec!==undefined)return;const c=document.getElementById('b'+i);c&&c.insertAdjacentHTML('afterend',`<td class="n" id="r${i}"></td><td class="n" id="s${i}"></td>`)});
 tb.querySelectorAll('.sec td[colspan]').forEach(t=>t.colSpan=10);tb.closest('.sc').insertAdjacentHTML('beforebegin','<p class="note">Kolom Realisasi terisi otomatis dari pengeluaran di tab Kas.</p>')}
function fillReal(){if(tab!==3)return;S.rab.forEach((r,i)=>{if(r.sec!==undefined)return;const R=document.getElementById('r'+i),T=document.getElementById('s'+i);if(!R)return;
  const a=real(r.id),d=qty(r)*r.b-a;R.textContent=a?rp(a):'–';T.textContent=a?rp(d):'';T.className='n'+(d<0?' neg':'')});
 const s=document.getElementById('sum');if(!s||s.querySelector('.rl'))return;const k=sum(outs()),b=tot().k[1];
 s.insertAdjacentHTML('beforeend',`<div class="card rl"><span>Realisasi (buku kas)</span><b>${rp(k)}</b></div><div class="card rl"><span>Sisa anggaran kas</span><b class="${b-k<0?'neg':''}">${rp(b-k)}</b></div>`)}
/* ---- Tab Kas ---- */
function pKas(){prep();const m=paid()+sum(inOth()),k=sum(outs()),bud=tot().k[1],tl=outs().filter(x=>tal(x)&&!x.rb),pc=bud?Math.round(k/bud*100):0,ps=items(),
 c=(a,b,z='')=>`<div class="card"><span>${a}</span><b class="${z}">${b}</b></div>`;
 let h=`<p class="note">Buku kas: catat pemasukan dan pengeluaran. Pengeluaran ber-pos masuk ke kolom Realisasi di Anggaran; iuran peserta ikut tercatat di tab Peserta.</p><div class="sum">`+c('Saldo kas',rp(m-k),m-k<0?'neg':'')+c('Pemasukan',rp(m))+c('Pengeluaran',rp(k))+c('Iuran terkumpul',rp(paid())+' / '+rp(target()))+c('Anggaran kas maks',rp(bud))+c('Talangan belum diganti',rp(sum(tl)),tl.length?'neg':'')+`</div><div class="card"><span>Realisasi ${pc}% dari anggaran kas</span><div class="bar"><i class="${pc>100?'over':''}" data-w="${Math.min(100,pc)}"></i></div></div>`;
 if(!RO)h+=`<h2 class="h2">Catat transaksi</h2><div class="card kf"><label>Jenis<select data-f="k"><option value="out" ${F.k==='out'?'selected':''}>Keluar</option><option value="in" ${F.k==='in'?'selected':''}>Masuk</option></select></label><label>Tanggal<input type="date" data-f="t" value="${F.t}"></label>`+
 (F.k==='out'?`<label>Pos anggaran<select data-f="r"><option value="">Lain-lain</option>${ps.map(r=>`<option value="${r.id}" ${F.r===r.id?'selected':''}>${esc(r.n)}</option>`).join('')}</select></label>`:`<label>Iuran dari<select data-f="who"><option value="">Bukan iuran (donasi dll)</option>${ap().map(x=>`<option ${F.who===x.n?'selected':''}>${esc(x.n)}</option>`).join('')}</select></label>`)+
 `<label>Keterangan<input data-f="d" value="${esc(F.d)}" placeholder="mis. BBM Innova"></label><label>Jumlah (Rp)<input data-f="a" inputmode="numeric" value="${F.a?fm(F.a):''}"></label>`+(F.k==='out'?`<label>Dibayar oleh<input data-f="by" value="${esc(F.by)}" placeholder="kosong = kas"></label>`:'')+`<button data-act="lsave">Simpan</button></div>`;
 const rows=ps.map(r=>[r.n,qty(r)*r.b,real(r.id)]),ids=new Set(ps.map(r=>r.id)),lo=sum(outs().filter(x=>!ids.has(x.r)));if(lo)rows.push(['Lain-lain',0,lo]);
 h+=`<h2 class="h2">Realisasi per pos</h2><div class="sc"><table class="tbl"><tr><th>Pos</th><th>Anggaran maks</th><th>Realisasi</th><th>Selisih</th></tr>${rows.map(x=>`<tr><td>${esc(x[0])}</td><td class="n">${rp(x[1])}</td><td class="n">${x[2]?rp(x[2]):'–'}</td><td class="n ${x[1]-x[2]<0?'neg':''}">${x[2]?rp(x[1]-x[2]):''}</td></tr>`).join('')}</table></div>`;
 if(RO)return h;const ls=L().filter(x=>!LF||x.k===LF);
 return h+`<h2 class="h2">Riwayat (${ls.length})</h2><div class="pf">${[['','Semua'],['in','Masuk'],['out','Keluar']].map(f=>`<button class="${LF===f[0]?'':'ghost'}" data-act="lf" data-i="${f[0]}">${f[1]}</button>`).join('')}<button class="ghost" data-act="lcsv">Ekspor CSV</button><button class="ghost" data-act="lwa">Salin rekap</button></div>`+
 (ls.map(x=>`<div class="card le"><div><b>${esc(x.d||'(tanpa keterangan)')}</b><small>${x.t} · ${x.k==='in'?(x.who?'Iuran':'Pemasukan lain'):esc(nm(x.r))}${tal(x)?' · talangan '+esc(x.by):''}</small>${tal(x)?`<label><input type="checkbox" data-act="lrb" data-i="${x.id}" ${x.rb?'checked':''}> Sudah diganti</label>`:''}</div><b class="${x.k==='in'?'ia':'oa'}">${x.k==='in'?'+':'−'}${rp(x.a)}</b><button class="x" data-act="ldel" data-i="${x.id}" aria-label="Hapus">×</button></div>`).join('')||'<p class="note">Belum ada transaksi.</p>')}
PANES.push(pKas);TABS.push('Kas');IC.Kas='M3 7h18v12H3zM3 11h18M7 15h3';
/* ---- Aksi ---- */
document.addEventListener('input',e=>{const d=e.target.dataset;if(!d.f)return;let v=e.target.value;
 if(d.f==='a'){v=String(D(v)||'');e.target.value=v?fm(v):'';F.a=v;return}F[d.f]=v});
document.addEventListener('change',e=>{if(e.target.dataset.f==='k')render()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||RO)return;const a=b.dataset.act,i=b.dataset.i;let ch=0;prep();
 if(a==='lsave'){const n=D(F.a);if(!n)return alert('Isi jumlah lebih dari 0.');if(F.k==='out'&&!F.d.trim()&&!F.r)return alert('Isi keterangan atau pilih pos.');
  const x={id:uid(),t:F.t||today(),k:F.k,a:n,d:F.d.trim()};
  if(F.k==='out'){x.r=F.r;x.by=F.by.trim()}else if(F.who){x.who=F.who;x.d=x.d||'Iuran '+F.who;S.pay[F.who]=(+S.pay[F.who]||0)+n}else x.d=x.d||'Pemasukan lain';
  L().unshift(x);F.d=F.a='';say('Tercatat');ch=1}
 else if(a==='ldel'){if(!confirm('Hapus transaksi ini?'))return;const k=L().findIndex(x=>x.id===i),x=L()[k];if(!x)return;if(x.k==='in'&&x.who)S.pay[x.who]=Math.max(0,(+S.pay[x.who]||0)-x.a);L().splice(k,1);ch=1}
 else if(a==='lrb'){const x=L().find(x=>x.id===i);if(x){x.rb=x.rb?0:1;ch=1}}
 else if(a==='lf')LF=i;
 else if(a==='pay'){const p=S.ppl[i],v=prompt('Iuran dari '+p.n+' (Rp):',Math.max(0,(p.k==='Anak'?S.iuranA:S.iuran)-(+S.pay[p.n]||0)));if(v===null)return;const n=D(v);if(!n)return;
  S.pay[p.n]=(+S.pay[p.n]||0)+n;L().unshift({id:uid(),t:today(),k:'in',a:n,who:p.n,d:'Iuran '+p.n});say('Tercatat');ch=1}
 else if(a==='tagih'){const t=ap().map(x=>[x.n,due(x)-(+S.pay[x.n]||0)]).filter(x=>x[1]>0);if(!t.length)return say('Semua sudah lunas');
  copy('*Pengingat iuran '+S.title+'*\nBelum lunas:\n'+t.map((x,k)=>(k+1)+'. '+x[0]+' – kurang '+rp(x[1])).join('\n')+'\n\nTotal kurang '+rp(t.reduce((n,x)=>n+x[1],0))+'. Mohon diserahkan ke bendahara.')}
 else if(a==='lcsv'){const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  dl('kas-famgeth.csv',new Blob(['\ufeffTanggal,Jenis,Pos,Keterangan,Jumlah,Dibayar oleh,Peserta\n'+L().slice().reverse().map(x=>[x.t,x.k==='in'?'Masuk':'Keluar',x.k==='in'?'':nm(x.r),x.d,x.a,x.by||'',x.who||''].map(q).join(',')).join('\n')],{type:'text/csv'}))}
 else if(a==='lwa'){const m=paid()+sum(inOth()),k=sum(outs());copy('*Rekap kas '+S.title+'*\nPemasukan: '+rp(m)+'\nPengeluaran: '+rp(k)+'\n*Saldo: '+rp(m-k)+'*\n\nPengeluaran terakhir:\n'+outs().slice(0,8).map(x=>x.t+' '+(x.d||nm(x.r))+' '+rp(x.a)).join('\n'))}
 if(ch){save();render()}});
const _d=draw;draw=function(){prep();_d();if(tab===2)injP();if(tab===3){injR();fillReal()}
 document.querySelectorAll('.bar i[data-w]').forEach(i=>requestAnimationFrame(()=>requestAnimationFrame(()=>i.style.width=i.dataset.w+'%')))};
})();
