/* Famgeth v7: kapsul navigasi (Rundown, Peserta, Kas, Hitung, Lainnya), lembar Lainnya, label tabel HP, geser antar tab */
(()=>{
const ORDER=[0,1,2,7,3,4,5,6],MORE=[3,1,4,5],
 DESC={3:'RAB, tarif, dan realisasi',1:'Kursi tiap kendaraan',4:'Kehadiran per titik',5:'Daftar barang bawaan'};
IC.Lainnya='M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z';
const ico=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`,
 due=()=>S.ppl.filter(x=>x.s!=='Batal'&&(+S.pay[x.n]||0)<(x.k==='Anak'?S.iuranA:S.iuran)).length;
/* tautan pintas ?tab=7 (Kas) */
{const q=new URLSearchParams(location.search).get('tab');if(q!==null&&+q>=0&&+q<TABS.length)tab=+q}

function build(){
 const nav=$('#nav');if(!nav||!S)return;
 const inMore=MORE.includes(tab),d=due();
 const b=i=>`<button class="${i===7?'fab':''}" data-act="tab" data-i="${i}" ${tab===i?'aria-current="page"':''} aria-label="${TABS[i]}"><span class="ic">${ico(TABS[i])}${i===2&&d?`<i class="bd" aria-label="${d} belum lunas">${d}</i>`:''}</span><span class="lb">${TABS[i]}</span></button>`;
 nav.innerHTML=[0,2,7,6].map(b).join('')+`<button data-nv="more" aria-haspopup="dialog" ${inMore?'aria-current="page"':''}><span class="ic">${ico('Lainnya')}</span><span class="lb">${inMore?TABS[tab]:'Lainnya'}</span></button>`;
 let sh=$('#sheet');
 if(!sh){document.body.insertAdjacentHTML('beforeend','<div id="sheetbg" data-nv="close"></div><div id="sheet" role="dialog" aria-modal="true" aria-label="Menu lainnya"></div>');sh=$('#sheet')}
 const t=(i,c='')=>`<button class="tile ${c}" data-act="tab" data-i="${i}" ${tab===i?'aria-current="page"':''}><span class="ic">${ico(TABS[i])}</span><span><b>${TABS[i]}</b><small>${DESC[i]}</small></span></button>`;
 sh.innerHTML=`<div class="grip"></div><h2>Keuangan</h2><div class="grid">${t(3,'fin')}</div><h2>Perjalanan</h2><div class="grid">${[1,4,5].map(i=>t(i)).join('')}</div>`}

/* label kolom untuk tampilan kartu di HP */
function lab(){document.querySelectorAll('.tbl').forEach(t=>{
 const rows=[...t.querySelectorAll('tr')],hr=rows.find(r=>r.querySelector('th')),h=hr?[...hr.querySelectorAll('th')].map(x=>x.textContent.trim()):[];
 if(t.querySelector('#ptb'))t.classList.add('stack','pp');else if(tab===3)t.classList.add('stack');else if(tab===4)t.classList.add('abs');
 rows.forEach(r=>{if(r.querySelector('th')){r.classList.add('hd');return}if(r.classList.contains('sec'))return;[...r.children].forEach((c,i)=>c.dataset.label=h[i]||'')})})}
function dec(){const p=$('.pane');if(p)p.dataset.tab=tab;lab()}

const _d=draw;draw=function(){_d();try{build();dec()}catch(e){console.error(e)}};
let raf=0;new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(lab)}).observe($('#app'),{childList:true,subtree:true});

/* buka/tutup lembar */
const shut=()=>document.body.classList.remove('sh');
document.addEventListener('click',e=>{const n=e.target.closest('[data-nv]');
 if(n){document.body.classList.toggle('sh',n.dataset.nv==='more'&&!document.body.classList.contains('sh'));return}
 if(e.target.closest('[data-act="tab"]'))shut()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});

/* geser kiri/kanan mengikuti urutan kapsul (menggantikan geser bawaan motion.js) */
let sx=null,sy=0;
addEventListener('touchstart',e=>{if(e.target.closest('.sc,input,select,[contenteditable],nav,header,#sheet'))sx=null;else{sx=e.touches[0].clientX;sy=e.touches[0].clientY}},{passive:true,capture:true});
addEventListener('touchend',e=>{e.stopImmediatePropagation();if(sx==null||document.body.classList.contains('sh'))return;
 const p=e.changedTouches[0],dx=p.clientX-sx;sx=null;if(Math.abs(dx)<80||Math.abs(p.clientY-sy)>50)return;
 const j=ORDER.indexOf(tab)+(dx<0?1:-1);if(ORDER[j]===undefined)return;
 const b=document.querySelector(`[data-act="tab"][data-i="${ORDER[j]}"]`);b&&b.click()},{passive:true,capture:true});
})();
