/* Cuaca (Open-Meteo), tautan peta, mode hitung peserta, pengingat/notifikasi */
(()=>{
const DEFWX=[{n:'Tangkuban Perahu',lat:-6.77,lon:107.6,day:0},{n:'Bandung Timur',lat:-6.94,lon:107.75,day:0},{n:'Pantai Santolo',lat:-7.7,lon:107.68,day:1,sea:true}];
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const wd=x=>{const d=new Date(S.start+'T00:00');d.setDate(d.getDate()+x.day);return d};
const schedT=(di,r)=>{const m=/(\d+)[.:](\d+)/.exec(r[0]);if(!m)return null;const t=new Date(S.start+'T00:00');t.setDate(t.getDate()+di);t.setHours(+m[1],+m[2],0,0);return +t};
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
/* ---------- Pengingat ---------- */
let fired={};try{fired=JSON.parse(ls('famgeth-fired')||'{}')}catch(e){}
const rOn=()=>ls('famgeth-ntf')==='1',canSys=()=>window.Notification&&Notification.permission==='granted';
function banner(t,b){let e=$('#al');if(!e){e=document.createElement('div');e.id='al';document.body.append(e)}e.innerHTML=`<b>${esc(t)}</b><br>${esc(b)}<div><button class="ghost" data-act="alx">Tutup</button></div>`;try{navigator.vibrate&&navigator.vibrate([250,120,250])}catch(x){}}
async function notify(t,b,tag){banner(t,b);if(!canSys())return;try{const r=await navigator.serviceWorker.ready;await r.showNotification(t,{body:b,tag,icon:'icons/icon-192.png',badge:'icons/icon-192.png',vibrate:[200,100,200]})}catch(e){try{new Notification(t,{body:b,tag})}catch(x){}}}
async function toggleN(){if(rOn()){ls('famgeth-ntf','0');say('Pengingat mati')}else{let p='';try{p=await Notification.requestPermission()}catch(e){}ls('famgeth-ntf','1');say(p==='granted'?'Pengingat aktif':'Pengingat aktif (hanya di dalam aplikasi)')}render()}
function tick(){if(!rOn()||!S||!S.days)return;const now=Date.now(),lead=(+S.hcLead||10)*6e4;
 S.days.forEach((d,di)=>d.rows.forEach((r,ri)=>{if(skipped(r)||!(r[5]==1||ri===0))return;const t=schedT(di,r);if(t==null||now>=t||now<t-lead)return;const k=S.start+'|'+di+'|'+r[0]+'|'+r[1];if(fired[k])return;fired[k]=1;ls('famgeth-fired',JSON.stringify(fired));
  notify(r[5]==1?'Hitung peserta · '+r[0]:'Segera mulai · '+r[0],r[1]+' ('+Math.max(1,Math.round((t-now)/6e4))+' menit lagi)',k)}))}
window.famTick=tick;setInterval(tick,20000);document.addEventListener('visibilitychange',tick);
/* ---------- Cuaca ---------- */
let WX=null,wxT=0,busy=0;try{const c=JSON.parse(ls('famgeth-wx')||'null');if(c&&Date.now()-c.t<18e5){WX=c.d;wxT=c.t}}catch(e){}
const wmo=c=>c>=95?'Badai petir':c>=80?'Hujan lebat lokal':c>=61?'Hujan':c>=51?'Gerimis':c>=45?'Kabut':c==3?'Berawan':c>=1?'Cerah berawan':'Cerah';
async function wxGet(x){const d=ymd(wd(x)),r={d},q=`latitude=${x.lat}&longitude=${x.lon}&timezone=Asia%2FJakarta&start_date=${d}&end_date=${d}`;
 try{const f=(await(await fetch('https://api.open-meteo.com/v1/forecast?'+q+'&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,windspeed_10m_max')).json()).daily;
  r.code=f.weathercode[0];r.tmax=f.temperature_2m_max[0];r.tmin=f.temperature_2m_min[0];r.pp=f.precipitation_probability_max[0];r.sum=f.precipitation_sum[0];r.wind=f.windspeed_10m_max[0];if(r.code==null)r.err=1;
  if(x.sea&&!r.err)try{r.wave=(await(await fetch('https://marine-api.open-meteo.com/v1/marine?'+q+'&daily=wave_height_max')).json()).daily.wave_height_max[0]}catch(e){}}catch(e){r.err=1}
 r.w=[];if(r.pp>=60||r.sum>=20)r.w.push('hujan');if(r.wind>=40)r.w.push('angin kencang');if(r.wave>=2)r.w.push('ombak tinggi');if(r.code>=95)r.w.push('badai petir');return r}
function wxDraw(){const el=$('#wx');if(!el)return;if(!WX){el.textContent='Memuat prakiraan cuaca…';return}
 el.innerHTML='<b>Prakiraan cuaca</b>'+S.wx.map((x,i)=>{const r=WX[i];if(!r)return'';const dn=wd(x).toLocaleDateString('id-ID',{day:'numeric',month:'short'});
  if(r.err)return`<span class="wxc" data-wx="${i}"><b>${esc(x.n)}</b> ${dn}: data belum tersedia</span>`;
  return`<span class="wxc ${r.w.length?'bad':''}" data-wx="${i}"><b>${esc(x.n)}</b> ${dn}: ${wmo(r.code)}, ${Math.round(r.tmin)}–${Math.round(r.tmax)}°C, hujan ${r.pp??'-'}% (${r.sum??0} mm)${r.wave!=null?', ombak maks '+r.wave.toFixed(1)+' m':''}${r.w.length?'. Waspada: '+r.w.join(', ')+'. Pertimbangkan Rencana B.':''}</span>`}).join('')+`<small>Sumber Open-Meteo, diperbarui ${new Date(wxT).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}. Ketuk baris untuk mengubah koordinat.</small>`}
function wxLoad(force){if(busy||(WX&&!force&&Date.now()-wxT<18e5))return;busy=1;if(force)WX=null;
 Promise.all(S.wx.map(wxGet)).then(r=>{WX=r;wxT=Date.now();busy=0;ls('famgeth-wx',JSON.stringify({t:wxT,d:r}));wxDraw();
  if(rOn())r.forEach((x,i)=>{const k='wx|'+x.d+'|'+S.wx[i].n;if(x.w&&x.w.length&&!fired[k]){fired[k]=1;ls('famgeth-fired',JSON.stringify(fired));notify('Waspada cuaca · '+S.wx[i].n,x.w.join(', ')+' pada '+x.d+'. Pertimbangkan Rencana B.',k)}})})}
/* ---------- Mode hitung ---------- */
const pts=()=>{const o=[];S.days.forEach((d,di)=>d.rows.forEach((r,ri)=>{if(r[5]==1&&!skipped(r))o.push([di+'.'+ri,'Hari '+(di+1)+' · '+r[0]+' '+r[1]])}));return o};
function pHitung(){const P=pts();if(!P.length)return'<p class="note">Belum ada titik hitung. Tandai kegiatan dengan angka 1 pada kolom ke-6 di data.json.</p>';S.hc??={};
 let k=S.hcSel;if(!P.some(x=>x[0]===k))k=P[0][0];S.hcSel=k;const c=S.hc[k]??={};let got=0,exp=0;
 const cards=S.veh.map((v,vi)=>{const e=v.s.filter(x=>x.trim()).length+(v.dp&&v.d.trim()?1:0),n=+c[vi]||0,d=e-n;got+=n;exp+=e;
  return`<div class="card hc ${d===0?'ok':d>0?'bad':'warn'}"><div><b>${esc(v.n)}</b><small>${vc(v)} · terdata ${e}</small></div><div class="ctr"><button data-act="hc" data-i="${vi}|-1" aria-label="Kurangi">−</button><output>${n}</output><button data-act="hc" data-i="${vi}|1" aria-label="Tambah">+</button></div><div class="st">${d===0?'Lengkap':d>0?'Kurang '+d:'Lebih '+(-d)}</div></div>`}).join('');
 return`<div class="par"><label>Titik hitung<select data-p="hcSel">${P.map(x=>`<option value="${x[0]}" ${x[0]===k?'selected':''}>${esc(x[1])}</option>`).join('')}</select></label><label>Pengingat (menit sebelum)<input inputmode="numeric" data-p="hcLead" data-n value="${S.hcLead||10}"></label></div><div class="sum"><div class="card"><span>Total terhitung</span><b class="${got===exp?'':'neg'}">${got} / ${exp}</b></div></div>${cards}<p><button class="ghost edit-only" data-act="hcr">Reset hitungan titik ini</button></p>`}
PANES.push(pHitung);TABS.push('Hitung');IC.Hitung='M9 11l3 3 6-6M4 4h16v16H4z';
/* ---------- Pengait tampilan ---------- */
const od=draw;draw=function(){S.wx??=DEFWX;od();const m=$('#menu');
 if(m)m.insertAdjacentHTML('afterbegin',`<button data-act="ntf">Pengingat: ${rOn()?'aktif':'mati'}</button><button data-act="ntt">Coba notifikasi</button>`);
 if(tab!==0)return;
 document.querySelectorAll('#app .row .del').forEach(b=>{const[di,ri]=b.dataset.i.split('.'),loc=String(S.days[di].rows[ri][2]||'');if(!loc||loc==='—')return;const e=encodeURIComponent,p=loc.split('→').map(x=>x.split('/')[0].trim()),
  u=p.length>1?`https://www.google.com/maps/dir/?api=1&origin=${e(p[0])}&destination=${e(p[p.length-1])}&travelmode=driving`:`https://www.google.com/maps/search/?api=1&query=${e(p[0])}`;
  b.closest('.card').insertAdjacentHTML('beforeend',`<a class="mp" target="_blank" rel="noopener" href="${u}">${p.length>1?'Navigasi':'Lihat peta'}</a>`)});
 const k=document.querySelector('#app .ksum');if(k){k.insertAdjacentHTML('afterend','<div id="wx" class="card wxb"></div>');wxDraw();wxLoad()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act],[data-wx]');if(!b)return;const a=b.dataset.act;
 if(b.dataset.wx!==undefined){if(RO)return;const x=S.wx[+b.dataset.wx],v=prompt('Koordinat '+x.n+' (lat,lon):',x.lat+','+x.lon);if(!v)return;const p=v.split(',').map(parseFloat);if(p.length<2||p.some(isNaN))return alert('Format: -6.76,107.61');x.lat=p[0];x.lon=p[1];save();wxLoad(1);return}
 if(a==='alx'){const x=$('#al');if(x)x.remove()}
 else if(a==='ntf'){toggleN()}
 else if(a==='ntt'){notify('Uji pengingat','Pengingat berfungsi di perangkat ini.','tes')}
 else if(a==='hc'&&!RO){const[vi,dl]=b.dataset.i.split('|'),c=S.hc[S.hcSel]??={};c[vi]=Math.max(0,(+c[vi]||0)+ +dl);save();render()}
 else if(a==='hcr'&&!RO){S.hc[S.hcSel]={};save();render()}
 if(a==='ntf'||a==='ntt'){const m=$('.menu');if(m)m.open=false}});
document.addEventListener('change',e=>{if(e.target.dataset.p==='hcSel')render()});
})();
