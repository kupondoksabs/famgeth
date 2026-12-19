/* PWA: service worker + pembaruan, pasang (Android/iOS), offline, tautan pintas, wake lock, bagikan */
const _q=new URLSearchParams(location.search),_t=_q.get('tab'),sa=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
if(_t!==null&&!isNaN(+_t))tab=Math.min(+_t,6);
if(_q.get('mode')==='view')document.querySelector('link[rel=manifest]').href='manifest-view.webmanifest';
const bn=(id,msg,lbl,fn)=>{if(document.getElementById(id))return;const e=document.createElement('div');e.id=id;e.className='bn';
 e.innerHTML=`<span>${msg}</span><span><button data-bn="x">Nanti</button> <button data-bn="ok">${lbl}</button></span>`;
 e.onclick=v=>{const k=v.target.dataset.bn;if(!k)return;if(k==='ok')fn();e.classList.add('out');setTimeout(()=>e.remove(),220)};document.body.append(e)};
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;let rl=0;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||rl)return;rl=1;location.reload()});
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>{
  const ask=()=>bn('upd','Versi baru tersedia.','Perbarui',()=>r.waiting&&r.waiting.postMessage('SKIP'));
  if(r.waiting&&had)ask();
  r.addEventListener('updatefound',()=>{const n=r.installing;n&&n.addEventListener('statechange',()=>{if(n.state==='installed'&&had)ask()})});
  document.addEventListener('visibilitychange',()=>document.visibilityState==='visible'&&r.update().catch(()=>{}));
 }).catch(()=>{}))}
let ip=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;window.dispatchEvent(new Event('can-install'))});
addEventListener('appinstalled',()=>{ip=null;say('Aplikasi terpasang')});
window.installApp=async()=>{if(!ip)return false;ip.prompt();await ip.userChoice;ip=null;return true};
window.canInstall=()=>!!ip;
if(/iphone|ipad|ipod/i.test(navigator.userAgent)&&!sa&&!localStorage.getItem('famgeth-ios'))
 setTimeout(()=>bn('ios','Pasang di iPhone: ketuk Bagikan, lalu “Tambah ke Layar Utama”.','Mengerti',()=>localStorage.setItem('famgeth-ios','1')),2500);
/* offline */
const net=document.createElement('div');net.id='net';net.textContent='Offline · memakai data tersimpan';document.body.append(net);
const nu=()=>net.classList.toggle('on',!navigator.onLine);addEventListener('online',()=>{nu();say('Kembali online')});addEventListener('offline',nu);nu();
/* minta penyimpanan permanen agar data tidak dihapus browser */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
/* layar tetap menyala di tab Hitung */
let wl=null;const wk=async()=>{try{if(tab===6&&document.visibilityState==='visible'&&!wl&&navigator.wakeLock){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null)}else if(tab!==6&&wl){wl.release();wl=null}}catch(e){}};
document.addEventListener('visibilitychange',wk);
const _d=draw;draw=function(){_d();wk();const m=$('#menu');if(m&&!RO)m.insertAdjacentHTML('afterbegin','<button data-act="vlink">Bagikan tautan peserta</button>')};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act="vlink"]');if(!b)return;
 const u=location.origin+location.pathname+'?mode=view';
 try{navigator.share?await navigator.share({title:S.title,text:'Rencana perjalanan Famgeth (hanya lihat)',url:u}):copy(u)}catch(x){}
 const m=$('.menu');if(m)m.open=false});
