const cacheName='viltech-solar-v7';
const files=['./','./index.html','./atlas.html','./css/style.css','./css/theme.css','./css/atlas.css','./js/app.js','./js/data.js','./js/model.js','./js/views.js','./js/visuals.js','./js/motion.js','./assets/mark.svg','./assets/hero.webp','./assets/campo.webp','./assets/red.webp','./assets/circuitos.webp','./assets/reserva.webp'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('viltech-solar-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||request.headers.has('Range')||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith(fetch(request).catch(async()=>{
   const cached=await caches.match(request,{cacheName});
   return cached||new Response('Recurso sin conexión',{status:503});
 }));
});
