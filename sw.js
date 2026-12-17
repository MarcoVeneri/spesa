const CACHE='spesa-v36-flow-stronger-haptics';
const ASSETS=['./index.html','./styles.css?v=24','./apple-style-2027.css?v=1','./trace-ui.css?v=8','./app.js?v=30','./delete-fix.js?v=4','./manifest.webmanifest?v=20261213-2','./flow-icon-180.png','./flow-icon-192.png','./flow-icon-512.png'];
const scope=new URL(self.registration.scope), HOME=new URL('index.html',scope).href;
const isShell=html=>html.includes('name="trace-ui-build" content="11"');
async function freshShell(){const r=await fetch(HOME,{cache:'no-store'});if(!r.ok||!isShell(await r.clone().text()))throw Error('Updated Spesa shell not yet available');return r;}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.put(HOME,await freshShell());await Promise.allSettled(ASSETS.slice(1).map(async p=>{const u=new URL(p,scope);const r=await fetch(u,{cache:'reload'});if(r.ok)await c.put(u,r)}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith('spesa-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
if(req.mode==='navigate'&&(u.pathname===scope.pathname||u.pathname===scope.pathname+'index.html'||u.pathname===scope.pathname+'spesa-v33.html')){e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await freshShell();await c.put(HOME,r.clone());return r}catch{return await c.match(HOME)||Response.error()}})());return;}
e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(req,{cache:'no-store'});if(r.ok){await c.put(req,r.clone());return r}return await c.match(req)||r}catch{return await c.match(req)||Response.error()}})());});
