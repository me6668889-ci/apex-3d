/* EL GARAGE service worker.
   Models, thumbnails and fonts are cache-first: they are big and never change under the same
   name. Code and HTML are network-first so a new build is picked up on the next visit, with the
   cached copy as the offline fallback. */
const V = 'elg-v1';
const SHELL = ['./', 'index.html', 'data.js', 'i18n.js', 'mech.js', 'models.json', 'fonts/cairo.css'];

self.addEventListener('install', (e)=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL).catch(()=>{})).then(()=>self.skipWaiting()));
});

self.addEventListener('activate', (e)=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch', (e)=>{
  const req = e.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== location.origin) return;
  const big = /\.(glb|gltf|webp|png|jpg|jpeg|woff2|ttf)$/i.test(url.pathname);
  if(big){
    e.respondWith(caches.open(V).then(async c=>{
      const hit = await c.match(req);
      if(hit) return hit;
      const res = await fetch(req);
      if(res && res.ok) c.put(req, res.clone());
      return res;
    }));
    return;
  }
  e.respondWith((async ()=>{
    const c = await caches.open(V);
    try{
      const res = await fetch(req);
      if(res && res.ok) c.put(req, res.clone());
      return res;
    }catch(err){
      const hit = await c.match(req);
      if(hit) return hit;
      throw err;
    }
  })());
});
