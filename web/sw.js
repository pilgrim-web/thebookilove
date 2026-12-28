const prefix='thebookilove:'+self.registration.scope+':',key=prefix+'R3JVu1P1hi8Aqu'
const paths=['index.html','manifest.webmanifest','icon180.png','icon192.png','icon512.png'].map(p=>new URL(p,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll(paths.map(p=>new Request(p,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);url.search='';url.hash=''
 const path=url.href===self.registration.scope?paths[0]:url.href
 if(e.request.method==='GET'&&paths.includes(path))e.respondWith(caches.open(key).then(c=>c.match(path)).then(r=>r||fetch(e.request)))
})
