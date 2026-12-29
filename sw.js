const VERSION='yggtree-2e2196346498ae';
const SHELL=["index.html","manifest.webmanifest","app.css","study.css","books.css","app.js","discovery.js","events.js","atlas.js","assets/plate-v1-aesir.webp","assets/plate-v1-alfheim.webp","assets/plate-v1-alvis.webp","assets/plate-v1-andvari.webp","assets/plate-v1-anvil.webp","assets/plate-v1-asgard.webp","assets/plate-v1-audhumla.webp","assets/plate-v1-austri.webp","assets/plate-v1-bride.webp","assets/plate-v1-brisingamen.webp","assets/plate-v1-brokk.webp","assets/plate-v1-draupnir.webp","assets/plate-v1-dwarves.webp","assets/plate-v1-eitri.webp","assets/plate-v1-elves.webp","assets/plate-v1-fafnir.webp","assets/plate-v1-fenrir.webp","assets/plate-v1-fjalar.webp","assets/plate-v1-freki.webp","assets/plate-v1-galar.webp","assets/plate-v1-garm.webp","assets/plate-v1-geri.webp","assets/plate-v1-gjallarhorn.webp","assets/plate-v1-gleipnir.webp","assets/plate-v1-gram.webp","assets/plate-v1-grani.webp","assets/plate-v1-gullfaxi.webp","assets/plate-v1-gullinbursti.webp","assets/plate-v1-gungnir.webp","assets/plate-v1-hati.webp","assets/plate-v1-heidrun.webp","assets/plate-v1-helheim.webp","assets/plate-v1-huginn.webp","assets/plate-v1-ivaldi.webp","assets/plate-v1-jormungandr.webp","assets/plate-v1-jotnar.webp","assets/plate-v1-jotunheim.webp","assets/plate-v1-lit.webp","assets/plate-v1-midgard.webp","assets/plate-v1-mjolnir.webp","assets/plate-v1-modgud.webp","assets/plate-v1-mokkurkalfi.webp","assets/plate-v1-muninn.webp","assets/plate-v1-muspelheim.webp","assets/plate-v1-nidhogg.webp","assets/plate-v1-niflheim.webp","assets/plate-v1-nordri.webp","assets/plate-v1-norns.webp","assets/plate-v1-ratatosk.webp","assets/plate-v1-regin.webp","assets/plate-v1-saehrimnir.webp","assets/plate-v1-skidbladnir.webp","assets/plate-v1-skirnir.webp","assets/plate-v1-skoll.webp","assets/plate-v1-sleipnir.webp","assets/plate-v1-sudri.webp","assets/plate-v1-svadilfari.webp","assets/plate-v1-svartalfheim.webp","assets/plate-v1-tanngnjostr.webp","assets/plate-v1-tanngrisnir.webp","assets/plate-v1-tree.webp","assets/plate-v1-valkyries.webp","assets/plate-v1-vanaheim.webp","assets/plate-v1-vanir.webp","assets/plate-v1-vestri.webp","visual.js","visual.css","assets/sagas.webp","assets/baldr.webp","assets/scene-ash.webp","assets/scene-wall.webp","assets/scene-mead.webp","assets/scene-apples.webp","assets/scene-sword.webp","assets/scene-fishing.webp","assets/scene-net.webp","assets/scene-lights.webp","assets/scene-norns.webp","assets/scene-duel.webp","assets/golos-text-latin.woff2","assets/golos-text-cyrillic.woff2","assets/literata-latin.woff2","assets/literata-cyrillic.woff2","assets/cormorant-garamond-latin.woff2","assets/cormorant-garamond-cyrillic.woff2","tree.js","study.js","books.js","data.js","books-data.js","refs.js","gaiman.js","svetlanov.js","gaiman-extra.js","svetlanov-extra.js","assets/192.png","assets/512.png","assets/forest.webp","assets/atlas.webp","assets/atlas2.webp","assets/atlas3.webp","assets/atlas4.webp","assets/atlas5.webp","assets/atlas6.webp","assets/atlas7.webp","assets/faces.webp","assets/faces2.webp","assets/faces3.webp","assets/faces4.webp","assets/tree.svg"];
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
