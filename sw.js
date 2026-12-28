// Con internet usa siempre la última versión; sin internet (o muy lento) usa la copia guardada.
const CACHE='mesociclo-app';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return;
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{
    if(r.ok){ const c=await caches.open(CACHE); await c.put(e.request.url,r.clone()); }
    return r;
  });
  e.waitUntil(net.catch(()=>{}));
  const saved=()=>caches.open(CACHE).then(c=>c.match(e.request.url,{ignoreSearch:true}));
  const slow=new Promise(ok=>setTimeout(ok,3000)).then(saved).then(r=>r||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>saved().then(r=>r||Response.error())));
});
