const CACHE='spesa-v31-neutral-trash';
const ASSETS=['./','./index.html','./styles.css?v=24','./apple-style-2027.css?v=1','./trace-ui.css?v=5','./app.js?v=27','./delete-fix.js?v=3','./manifest.webmanifest?v=20261213-2','./flow-icon-180.png','./flow-icon-192.png','./flow-icon-512.png'];

const FAST_CACHE=CACHE+"-fast1";
const scope=new URL(self.registration.scope);
const keyFor=req=>req.mode==="navigate"?new URL("index.html",scope).href:req;
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const c=await caches.open(FAST_CACHE);
 await Promise.allSettled(ASSETS.map(async path=>{const url=new URL(path,scope);const res=await fetch(url,{cache:"reload"});if(res.ok){await c.put(url,res.clone());if(url.pathname===scope.pathname||url.pathname===scope.pathname+"index.html")await c.put(new URL("index.html",scope),res.clone());}}));
 await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith("spesa-")&&k!==FAST_CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=="GET"||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const data=/\\.json$/i.test(u.pathname);
 const key=data?u.origin+u.pathname:keyFor(req);
 const c=caches.open(FAST_CACHE);
 const live=c.then(async cache=>{const res=await fetch(req,{cache:data?"no-store":"no-cache"});if(res.ok)await cache.put(key,res.clone());return res;});
 const cached=c.then(cache=>cache.match(key));
 if(req.mode==='navigate'){e.respondWith(live.catch(async()=>await cached||Response.error()));return;}
 if(data){e.respondWith(live.catch(async()=>await cached||Response.error()));return;}
 e.waitUntil(live.then(()=>{},()=>{}));
 e.respondWith(cached.then(hit=>hit||live).catch(()=>Response.error()));
});
