// Only this app's own caches are touched: other apps share the same github.io address.
const CACHE="cryptic-coach-33d5a02804",FILES=['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'icon-mask.png', 'fonts/newsreader.woff2', 'fonts/libre-franklin.woff2'];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("cryptic-coach-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// If another app on this address clears our saved copy, put it back next time there is signal.
const heal=()=>caches.open(CACHE).then(async c=>{for(const f of FILES)if(!await c.match(f))await c.add(f)}).catch(()=>{});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||!e.request.url.startsWith(self.registration.scope))return;
  const hit=()=>caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true}));
  if(e.request.mode==="navigate"){
    // newest version when there is signal, saved copy after 3 seconds or offline
    const slow=new Promise(r=>setTimeout(r,3000)).then(()=>caches.open(CACHE)).then(c=>c.match("index.html"));
    const net=fetch(e.request).then(r=>{if(!r.ok)throw 0;e.waitUntil(heal());return r});
    e.respondWith(Promise.race([net.catch(()=>caches.open(CACHE).then(c=>c.match("index.html"))),slow.then(r=>r||net)]));
  }else e.respondWith(hit().then(r=>r||fetch(e.request)));
});
