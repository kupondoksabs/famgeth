/* Animasi interaksi: ripple, haptik, transisi tab, geser antar tab, hapus/tambah, hitungan */
(()=>{
const $$=s=>[...document.querySelectorAll(s)],rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const vib=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};let pt=tab;
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;vib(8);if(rm)return;
 const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height),d=document.createElement('span');d.className='ripple';
 d.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.append(d);setTimeout(()=>d.remove(),600)});
/* hapus: animasikan keluar dulu, lalu jalankan aksi asli */
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||rm)return;if(b.dataset.go){delete b.dataset.go;return}
 if(!/^(rdel|bdel|cdel|kdel|bbdel)$/.test(b.dataset.act)||RO)return;const t=b.closest('.row,tr,.card');if(!t)return;
 e.stopPropagation();e.preventDefault();t.classList.add('out');setTimeout(()=>{b.dataset.go=1;b.click()},200)},true);
function enter(d){if(rm)return;document.body.style.setProperty('--d',d);document.body.classList.add('tn');
 $$('.pane .card,.pane .sum>*,.pane .tbl tr').forEach((el,i)=>el.style.setProperty('--i',Math.min(i,14)));
 clearTimeout(enter.t);enter.t=setTimeout(()=>document.body.classList.remove('tn'),1000)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,i=b.dataset.i;
 if(a==='tab'){enter(tab>=pt?1:-1);pt=tab;vib(12)}
 else if(/add$/.test(a)&&a!=='colAdd'){const bt=document.querySelector(`[data-act="${a}"]`+(i!==undefined?`[data-i="${i}"]`:''));let t=null;
  if(a==='padd')t=document.querySelector('#ptb tr:last-child');else if(a==='badd')t=document.querySelector('.tbl tr:last-child');
  else if(a==='radd')t=bt&&bt.closest('section').querySelector('.row:last-child');else t=bt&&bt.previousElementSibling;
  if(t){t.classList.add('pop');t.scrollIntoView({block:'nearest',behavior:'smooth'})}}});
/* geser kiri/kanan untuk pindah tab */
let sx=null,sy=0;
addEventListener('touchstart',e=>{if(e.target.closest('.sc,input,select,[contenteditable],nav,header')){sx=null;return}sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
addEventListener('touchend',e=>{if(sx==null)return;const p=e.changedTouches[0],dx=p.clientX-sx;if(Math.abs(dx)>80&&Math.abs(p.clientY-sy)<50){const b=document.querySelector(`#nav [data-i="${tab+(dx<0?1:-1)}"]`);b&&b.click()}sx=null},{passive:true});
addEventListener('scroll',()=>document.querySelector('header').classList.toggle('raised',scrollY>4),{passive:true});
/* angka hitung peserta membesar sesaat saat berubah */
const hv={};new MutationObserver(()=>{const o=$$('.hc output');if(!o.length){for(const k in hv)delete hv[k];return}
 o.forEach((x,i)=>{if(hv[i]!==undefined&&hv[i]!==x.textContent&&!rm)x.classList.add('bump');hv[i]=x.textContent})}).observe(document.getElementById('app'),{childList:true,subtree:true});
})();
