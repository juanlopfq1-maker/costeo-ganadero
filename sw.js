// Red primero (máx. 3 s), caché de respaldo: abre sin internet o con señal mala tras la primera visita.
self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(clients.claim());});
self.addEventListener('fetch',function(e){var r=e.request;
 if(r.method!=='GET'||r.url.indexOf('supabase.co')>0)return;
 e.respondWith(new Promise(function(res){var done=false;function fin(x){if(!done){done=true;res(x);}}
  var t=setTimeout(function(){caches.match(r).then(function(m){if(m)fin(m);});},3000);
  fetch(r,{cache:'no-cache'}).then(function(x){clearTimeout(t);if(x.ok){var c=x.clone();caches.open('costeo').then(function(k){k.put(r,c);});}fin(x);})
  .catch(function(){clearTimeout(t);caches.match(r).then(function(m){fin(m||Response.error());});});}));});
