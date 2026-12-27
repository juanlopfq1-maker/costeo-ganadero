// Informe genomico en PDF: se guarda en este dispositivo (IndexedDB) y su ficha en la hoja de vida del animal.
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
  :'<p class="none" style="margin:0 0 8px">Sube el PDF que te entregó el laboratorio. Queda guardado en este dispositivo.</p><button type="button" class="btn sm" data-gpu="1">+ Subir PDF</button>')+
 '<input id="gpf" data-aid="'+esc(a.id)+'" type="file" accept="application/pdf,.pdf" hidden></div>';}
window.__hw=function(s,AA,S){if(prev)prev(s,AA,S);
 var a=S&&S.sel?ani(S.sel):null;if(!a)return;
 var card=[].filter.call(s.querySelectorAll('#det .card'),function(c){var h=c.querySelector(':scope>h2');return h&&h.textContent.indexOf('Análisis genómico')===0;})[0];
 if(!card||card.querySelector('#gf')||card.querySelector('.gpdf'))return;
 var w=document.createElement('div');w.innerHTML=sec(a);card.appendChild(w.firstChild);};
function say(t){H.msg(t);H.draw();}
function show(a,dl){var w=dl?null:window.open('','_blank');
 tx('readonly',function(o){return o.get(key(a));}).then(function(b){
  if(!b){if(w)w.close();say('El PDF de #'+a.n+' no está en este dispositivo. Súbelo de nuevo con "Reemplazar".');return;}
  var u=URL.createObjectURL(b);
  if(w)w.location.href=u;else{var l=document.createElement('a');l.href=u;l.download=(a.gpdf&&a.gpdf.n)||'genomica.pdf';document.body.appendChild(l);l.click();l.remove();}
  setTimeout(function(){URL.revokeObjectURL(u);},120000);
 }).catch(function(){if(w)w.close();say('No se pudo leer el PDF guardado.');});}
sr.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var D=t.dataset;
 if(D.gpu){var i=sr.getElementById('gpf');if(i)i.click();}
 else if(D.gpv){var a=ani(D.gpv);if(a)show(a,false);}
 else if(D.gpd){var b=ani(D.gpd);if(b)show(b,true);}
 else if(D.gpx){var c=ani(D.gpx);if(c&&confirm('¿Quitar el PDF genómico de #'+c.n+'?')){tx('readwrite',function(o){return o.delete(key(c));}).catch(function(){});delete c.gpdf;H.save();say('PDF quitado.');}}});
sr.addEventListener('change',function(e){var i=e.target;if(i.id!=='gpf')return;var f=i.files&&i.files[0];if(!f)return;var a=ani(i.getAttribute('data-aid'));if(!a)return;
 if(!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf'){say('El archivo debe ser un PDF.');return;}
 if(f.size>MAX){say('El PDF pesa '+sz(f.size)+'; el máximo es 15 MB.');return;}
 tx('readwrite',function(o){return o.put(f,key(a));}).then(function(){a.gpdf={n:f.name,s:f.size,f:iso()};H.save();say('PDF genómico guardado en la hoja de vida de #'+a.n+'.');}).catch(function(){say('No se pudo guardar el PDF en este dispositivo.');});});
})();
