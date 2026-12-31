const C="daily-manna-v7",F=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("daily-manna-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* newest copy when online; the saved copy when offline or if the network is very slow */
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
const saved=()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}));
const net=fetch(u.href,{cache:"no-cache"}).then(async r=>{if(r.ok)await caches.open(C).then(c=>c.put(u.origin+u.pathname,r.clone()));return r});
e.waitUntil(net.catch(()=>{}));
e.respondWith(Promise.race([net,new Promise(s=>setTimeout(s,5000))]).then(r=>r&&r.ok?r:saved().then(m=>m||net),()=>saved().then(m=>m||Response.error())))});
