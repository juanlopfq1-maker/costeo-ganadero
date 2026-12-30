// Informe genomico en PDF: copia en este dispositivo (IndexedDB) y en el almacenamiento privado de la finca (Supabase).
// La nube solo entrega enlaces firmados de 1 minuto a quien tiene permiso; gpdf.c = finca de la nube donde quedo.
(function(){
var H=window.__hv;if(!H||!H.sr||!window.indexedDB)return;
var sr=H.sr,prev=window.__hw,MAX=15*1024*1024;
function sfx(){return window.__fz&&!window.__fz.isDef()?'@'+window.__fz.act():'';}
function key(a){return 'gpdf:'+a.id+sfx();}
function db(){return new Promise(function(ok,no){var r=indexedDB.open('costeo_files_v1',1);r.onupgradeneeded=function(){r.result.createObjectStore('f');};r.onsuccess=function(){ok(r.result);};r.onerror=function(){no(r.error);};});}
function tx(mode,fn){return db().then(function(d){return new Promise(function(ok,no){var t=d.transaction('f',mode),q=fn(t.objectStore('f'));t.oncomplete=function(){ok(q&&q.result);};t.onerror=function(){no(t.error);};t.onabort=function(){no(t.error);};});});}
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function iso(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function sz(n){return n>1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB';}
function ani(id){return H.A().filter(function(x){return x.id===id;})[0];}
function sec(a){var m=a.gpdf;
 return '<div class="gpdf" data-aid="'+esc(a.id)+'" style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><h3 style="margin-top:0">Informe en PDF</h3>'+
 (m?'<p class="sub" style="margin:0 0 8px">'+esc(m.n)+' · '+sz(m.s)+' · subido '+esc(m.f.split('-').reverse().join('/'))+'</p><div class="row"><button type="button" class="btn sm" data-gpv="'+esc(a.id)+'">Ver</button><button type="button" class="btn sm" data-gpd="'+esc(a.id)+'">Descargar</button><button type="button" class="btn sm" data-gpu="1">Reemplazar</button><button type="button" class="btn dng sm" data-gpx="'+esc(a.id)+'">Quitar</button></div>'
  :'<p class="none" style="margin:0 0 8px">Sube el PDF que te entregó el laboratorio. Con sesión iniciada queda en el almacenamiento privado de tu finca.</p><button type="button" class="btn sm" data-gpu="1">+ Subir PDF</button>')+
 '<input id="gpf" data-aid="'+esc(a.id)+'" type="file" accept="application/pdf,.pdf" hidden></div>';}
window.__hw=function(s,AA,S){if(prev)prev(s,AA,S);
 var a=S&&S.sel?ani(S.sel):null;if(!a)return;
 var card=[].filter.call(s.querySelectorAll('#det .card'),function(c){var h=c.querySelector(':scope>h2');return h&&h.textContent.indexOf('Análisis genómico')===0;})[0];
 if(!card||card.querySelector('#gf')||card.querySelector('.gpdf'))return;
 var w=document.createElement('div');w.innerHTML=sec(a);card.appendChild(w.firstChild);pendiente(a);};
function say(t){H.msg(t);H.draw();}
function nube(){var S=window.__sync,sb=S&&S.sb&&S.sb(),f=localStorage.getItem('sync_fid');return sb&&f&&S.online()?{b:sb.storage.from('informes'),f:f}:null;}
function ruta(finca,a){return finca+'/'+encodeURIComponent(a.id)+'.pdf';}
function subir(a,blob){var c=nube(),k=key(a);if(!c)return Promise.resolve(false);
 return c.b.upload(ruta(c.f,a),new Blob([blob],{type:'application/pdf'}),{upsert:true,contentType:'application/pdf'}).then(function(r){
  if(r.error||!a.gpdf)return false;a.gpdf.c=c.f;H.save();
  return tx('readwrite',function(o){return o.put(1,'up:'+k);}).then(function(){return true;},function(){return true;});
 }).catch(function(){return false;});}
var visto={};
function pendiente(a){var c=nube();if(!c||!a.gpdf||a.gpdf.c===c.f||visto[c.f+key(a)])return;visto[c.f+key(a)]=1;
 tx('readonly',function(o){return o.get(key(a));}).then(function(b){if(b)return subir(a,b);}).catch(function(){});}
// Al borrar los datos del dispositivo solo se quitan los PDF que ya estan en la nube.
window.__gpdfWipe=function(){return tx('readonly',function(o){return o.getAllKeys();}).then(function(ks){
 var up=ks.filter(function(k){return k.indexOf('up:')===0;});
 return tx('readwrite',function(o){up.forEach(function(k){o.delete(k);o.delete(k.slice(3));});});}).catch(function(){});};
function show(a,dl){var w=dl?null:window.open('','_blank'),nom=(a.gpdf&&a.gpdf.n)||'genomica.pdf';
 function abrir(u){if(w)w.location.href=u;else{var l=document.createElement('a');l.href=u;l.download=nom;document.body.appendChild(l);l.click();l.remove();}}
 function local(){return tx('readonly',function(o){return o.get(key(a));}).then(function(b){if(!b)return false;var u=URL.createObjectURL(b);abrir(u);setTimeout(function(){URL.revokeObjectURL(u);},120000);return true;});}
 function firmado(){var c=nube();if(!c)return Promise.resolve(false);
  return c.b.createSignedUrl(ruta((a.gpdf&&a.gpdf.c)||c.f,a),60,dl?{download:nom}:undefined).then(function(r){if(r.error||!r.data)return false;abrir(r.data.signedUrl);return true;});}
 var orden=a.gpdf&&a.gpdf.c?[firmado,local]:[local,firmado];
 orden[0]().catch(function(){return false;}).then(function(ok){return ok||orden[1]();}).then(function(ok){
  if(!ok){if(w)w.close();say('No se pudo abrir el PDF de #'+a.n+': no está en este dispositivo ni disponible en la nube. Revisa la conexión y tu permiso.');}
 }).catch(function(){if(w)w.close();say('No se pudo leer el PDF guardado.');});}
sr.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var D=t.dataset;
 if(D.gpu){var i=sr.getElementById('gpf');if(i)i.click();}
 else if(D.gpv){var a=ani(D.gpv);if(a)show(a,false);}
 else if(D.gpd){var b=ani(D.gpd);if(b)show(b,true);}
 else if(D.gpx){var c=ani(D.gpx);if(c&&confirm('¿Quitar el PDF genómico de #'+c.n+'?')){tx('readwrite',function(o){o.delete('up:'+key(c));return o.delete(key(c));}).catch(function(){});var n=nube();if(n&&c.gpdf&&c.gpdf.c&&(!window.__perm||window.__perm.eliminar()))n.b.remove([ruta(c.gpdf.c,c)]).catch(function(){});delete c.gpdf;H.save();say('PDF quitado.');}}});
sr.addEventListener('change',function(e){var i=e.target;if(i.id!=='gpf')return;var f=i.files&&i.files[0];if(!f)return;var a=ani(i.getAttribute('data-aid'));if(!a)return;
 if(!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf'){say('El archivo debe ser un PDF.');return;}
 if(f.size>MAX){say('El PDF pesa '+sz(f.size)+'; el máximo es 15 MB.');return;}
 tx('readwrite',function(o){o.delete('up:'+key(a));return o.put(f,key(a));}).then(function(){a.gpdf={n:f.name,s:f.size,f:iso()};visto[localStorage.getItem('sync_fid')+key(a)]=1;H.save();return subir(a,f).then(function(ok){say('PDF genómico guardado en la hoja de vida de #'+a.n+(ok?' y en la nube privada de la finca.':' solo en este dispositivo.'));});}).catch(function(){say('No se pudo guardar el PDF en este dispositivo.');});});
})();
