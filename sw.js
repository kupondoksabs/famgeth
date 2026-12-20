const V='famgeth-v14',SHELL=['./','index.html','css/app.css','css/motion.css','css/keuangan.css','css/capsule.css','js/app.js','js/extra.js','js/pwa.js','js/motion.js','js/keuangan.js','js/nav.js','js/sync.js','data.json','manifest.webmanifest','manifest-view.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png'];
const FONT=['fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('message',e=>{if(e.data==='SKIP')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 /* PENTING: permintaan lintas-origin (api.github.com, open-meteo, dll) TIDAK boleh di-cache.
    Hanya font yang boleh. Sebelumnya respons API GitHub (sha file) tersangkut di cache sehingga kirim data gagal 409/422 dan data server terbaca basi. */
 if(u.origin!==location.origin&&!FONT.includes(u.hostname))return;
 const fresh=u.origin===location.origin&&(u.pathname.endsWith('data.json')||r.mode==='navigate');
 e.respondWith((async()=>{const c=await caches.open(V);
  if(fresh){try{const n=await fetch(r);if(n.ok)c.put(u.pathname.endsWith('data.json')?'data.json':'index.html',n.clone());return n}catch(_){return (await c.match(r,{ignoreSearch:true}))||(await c.match(u.pathname.endsWith('data.json')?'data.json':'index.html'))||Response.error()}}
  const h=await c.match(r);if(h)return h;
  try{const n=await fetch(r);if(n.ok||n.type==='opaque')c.put(r,n.clone());return n}catch(_){return Response.error()}})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l[0]?l[0].focus():clients.openWindow('./')))});
