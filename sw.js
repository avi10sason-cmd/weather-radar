// Network first, so updates arrive at once; the saved copy opens the app offline.
// Only the site's own files are saved. Weather data always comes from the network.
const C='weather-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request).then(r=>r||Response.error())));
});
// Rain alerts sent by alerts/check.mjs
self.addEventListener('push',e=>{let m={};try{m=e.data.json()}catch{}
 e.waitUntil(self.registration.showNotification(m.title||'התראת גשם',{body:m.body||'',icon:'icon-192.png',lang:'he',dir:'rtl',tag:'rain',renotify:true}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./')))});
