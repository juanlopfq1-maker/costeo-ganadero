// Red primero, caché de respaldo: la app y sus librerías abren sin internet tras la primera visita.
self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(clients.claim());});
self.addEventListener('fetch',function(e){var r=e.request;
 if(r.method!=='GET'||r.url.indexOf('supabase.co')>0)return;
 e.respondWith(fetch(r).then(function(x){var c=x.clone();caches.open('costeo').then(function(k){k.put(r,c);});return x;}).catch(function(){return caches.match(r);}));});
