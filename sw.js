const VERSION='yggtree-5d3c4d9444264c';
const SHELL=["index.html","manifest.webmanifest","app.css","study.css","books.css","app.js","visual.js","visual.css","assets/sagas.webp","assets/baldr.webp","assets/scene-ash.webp","assets/scene-wall.webp","assets/scene-mead.webp","assets/scene-apples.webp","assets/scene-sword.webp","assets/scene-fishing.webp","assets/scene-net.webp","assets/scene-lights.webp","assets/scene-norns.webp","assets/scene-duel.webp","assets/golos-text-latin.woff2","assets/golos-text-cyrillic.woff2","assets/literata-latin.woff2","assets/literata-cyrillic.woff2","assets/cormorant-garamond-latin.woff2","assets/cormorant-garamond-cyrillic.woff2","tree.js","study.js","books.js","data.js","books-data.js","refs.js","gaiman.js","svetlanov.js","gaiman-extra.js","svetlanov-extra.js","assets/192.png","assets/512.png","assets/forest.webp","assets/atlas.webp","assets/atlas2.webp","assets/atlas3.webp","assets/atlas4.webp","assets/atlas5.webp","assets/atlas6.webp","assets/atlas7.webp","assets/faces.webp","assets/faces2.webp","assets/faces3.webp","assets/faces4.webp","assets/tree.svg"];
const base=self.registration.scope;
const urls=SHELL.map(path=>new URL(path,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION);
 await Promise.all(urls.map(async url=>{
   const response=await fetch(url,{cache:'reload'});
   if(!response.ok)throw Error('Missing '+url);
   await cache.put(url,response)
 }));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('yggtree-')&&key!==VERSION)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||!req.url.startsWith(base))return;
 u.hash='';u.search='';
 const path=u.href===base?urls[0]:u.href;
 if(urls.includes(path))event.respondWith(caches.open(VERSION).then(cache=>cache.match(path)).then(hit=>hit||fetch(req)))
});
