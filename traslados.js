// Traslados: entre Cria y levante y Animales adultos, o a otra finca (la hoja de vida y los pesajes se van con el animal).
(function(){
var H=window.__hv,fz=window.__fz;if(!H||!H.sr||!fz)return;
var sr=H.sr,prev=window.__hw,T={un:false,open:false,sel:{},fi:'',g:'',f:'',n:'',mode:'ad',cur:null};
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function iso(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function grp(a){return a.grupo==='cl'?'cl':'ad';}
function ani(id){return H.A().filter(function(x){return x.id===id;})[0];}
function fname(id){var f=fz.list().filter(function(x){return x.id===id;})[0];return f?f.n:id;}
function lab(g){return g==='cl'?'Cría y levante':'Animales adultos';}
function eligible(){return H.A().filter(function(a){return grp(a)===T.mode&&(a.estado||'activo')==='activo';}).sort(function(x,y){return String(x.n)<String(y.n)?-1:1;});}
function trim(x){return String(x==null?'':x).trim();}
function items(){var o=[];H.A().forEach(function(a){var last=null;(a.ev||[]).forEach(function(e){if(e&&/^Traslado (a |desde |interno)/.test(e.x||''))last=e;});if(!last)return;var x=last.x,k=x==='Traslado interno'?'i':x.indexOf('Traslado a ')===0?'a':'d';
 if(k==='a'&&a.estado!=='trasladado')return;if(k!=='a'&&(a.estado||'activo')!=='activo')return;
 o.push({a:a,k:k,e:last,fn:k==='a'?x.slice(11):k==='d'?x.slice(15):'',key:k+'|'+x+'|'+(last.f||'')});});return o;}
function groups(){var g={},L=[];items().forEach(function(it){if(!g[it.key]){g[it.key]={key:it.key,k:it.k,fn:it.fn,f:it.e.f,d:String(it.e.d||'').split('. ')[0],L:[]};L.push(g[it.key]);}g[it.key].L.push(it);});return L;}
function jget(fid,k){try{return JSON.parse(fz.peek(fid,k))||[];}catch(e){return [];}}
function jset(fid,k,v,now){fz.poke(fid,k,JSON.stringify(v));fz.poke(fid,'ts_'+k,now);}
function fidOf(name,n){var c=fz.list().filter(function(f){return f.n===name;});for(var i=0;i<c.length;i++)if(jget(c[i].id,'hojas_vida_v1').some(function(x){return trim(x.n)===trim(n);}))return c[i].id;return c[0]?c[0].id:'';}
function undoInt(it){var a=it.a,d=String(it.e.d||'');a.ev=(a.ev||[]).filter(function(e){return e.id!==it.e.id;});if(d.indexOf('A Cría y levante')===0)delete a.grupo;else a.grupo='cl';return true;}
function undoExt(it,now){var a=it.a,n=trim(a.n),act=fz.act(),other=fidOf(it.fn,n),ofid=it.k==='a'?act:other,dfid=it.k==='a'?other:act;
 if(!ofid)return false;var O=jget(ofid,'hojas_vida_v1'),oa=O.filter(function(x){return x.id===a.id;})[0]||O.filter(function(x){return trim(x.n)===n;})[0];if(!oa)return false;
 var on=fname(ofid),dn=dfid?fname(dfid):it.fn,D=dfid?jget(dfid,'hojas_vida_v1'):[],da=D.filter(function(x){return x.id===oa.id;})[0]||D.filter(function(x){return trim(x.n)===n;})[0];
 oa.ev=oa.ev||[];var ids={};oa.ev.forEach(function(e){ids[e.id]=1;});
 for(var i=oa.ev.length-1;i>=0;i--)if(oa.ev[i].x==='Traslado a '+dn){oa.ev.splice(i,1);break;}
 if(da)(da.ev||[]).forEach(function(e){if(!ids[e.id]&&e.x!=='Traslado desde '+on)oa.ev.push(e);});
 oa.estado='activo';jset(ofid,'hojas_vida_v1',O,now);
 if(dfid){if(da){D=D.filter(function(x){return x!==da;});jset(dfid,'hojas_vida_v1',D,now);}
  var PO=jget(ofid,'pesajes_ternos_v1'),PD=jget(dfid,'pesajes_ternos_v1'),keep=[];PD.forEach(function(r){if(!r||trim(r.a)!==n){keep.push(r);return;}if(!PO.some(function(q){return q&&trim(q.a)===n&&q.f===r.f;}))PO.push(r);});
  jset(ofid,'pesajes_ternos_v1',PO,now);jset(dfid,'pesajes_ternos_v1',keep,now);}
 return true;}
function undoGroup(key,only){var G=groups().filter(function(g){return g.key===key;})[0];if(!G)return;var L=only?G.L.filter(function(it){return it.a.id===only;}):G.L;if(!L.length)return;
 var nums=L.map(function(it){return '#'+it.a.n;}).join(', '),txt=G.k==='i'?'Volverán a su sección anterior.':G.k==='a'?'Volverán a esta finca y se quitarán de '+G.fn+'.':'Volverán a '+G.fn+' y se quitarán de esta finca.';
 if(!confirm('¿Deshacer el traslado de '+L.length+' animal(es) ('+nums+')? '+txt+(G.k==='i'?'':' Lo que hayas registrado allá (eventos, pesajes) vuelve con ellos.')))return;
 var now=new Date().toISOString(),ok=0,bad=[];L.forEach(function(it){var r=G.k==='i'?undoInt(it):undoExt(it,now);if(r)ok++;else bad.push('#'+it.a.n);});
 var m=ok+' traslado(s) deshecho(s).'+(bad.length?' No se pudo (falta la finca o el animal de origen): '+bad.join(', ')+'.':'');
 if(G.k==='i'){H.save();T.un=false;H.msg(m);H.setMode(T.mode);return;}
 try{sessionStorage.setItem('lp_skip','1');}catch(e){}alert(m);location.reload();}
function undoCard(){var G=groups();return '<div class="card" id="tru"><h2>Deshacer traslados</h2><p class="sub">Los animales vuelven a donde estaban, con lo que hayas registrado después del traslado.</p>'+
 (G.length?G.map(function(g){return '<div style="border:1px solid var(--line);border-radius:8px;padding:8px;margin-bottom:8px"><b>'+g.L.length+' animal(es) '+(g.k==='a'?'enviados a '+esc(g.fn)+(g.d?' · '+esc(g.d):''):g.k==='d'?'recibidos de '+esc(g.fn):'pasados '+esc(String(g.L[0].e.d||'').split('. ')[0].toLowerCase()))+'</b> <span style="color:var(--muted)">· '+esc(g.f)+'</span>'+
  '<div class="fl" style="margin-top:6px">'+g.L.map(function(it){return '<button type="button" class="btn sm" data-trua="'+esc(it.a.id)+'" data-trug="'+esc(g.key)+'" title="Deshacer solo este">#'+esc(it.a.n)+' ↶</button>';}).join('')+'</div>'+
  '<div class="row" style="margin-top:6px"><button type="button" class="btn pri sm" data-trug="'+esc(g.key)+'">Deshacer todos</button></div></div>';}).join(''):'<p class="none">No hay traslados para deshacer en esta finca. Si trasladaste desde otra, ábrela en el menú: ahí aparecen.</p>')+
 '<div class="row"><button type="button" class="btn" data-trux2="1">Cerrar</button></div></div>';}
function card(){var L=eligible(),n=L.filter(function(a){return T.sel[a.id];}).length,F=fz.list();if(!T.fi||!F.some(function(f){return f.id===T.fi;}))T.fi=fz.act();if(!T.g)T.g=T.mode==='cl'?'ad':'cl';
 return '<div class="card" id="trc"><h2>Trasladar animales</h2><p class="sub">Pasa animales de Cría y levante a Animales adultos (o al revés), o llévalos a otra finca. Su hoja de vida y sus pesajes van con ellos.</p><form id="trf"><div class="f">'+
 '<div><label for="trd">Finca destino</label><select id="trd" name="fi">'+F.map(function(f){return '<option value="'+esc(f.id)+'"'+(T.fi===f.id?' selected':'')+'>'+esc(f.n)+(f.id===fz.act()?' (esta)':'')+'</option>';}).join('')+'</select></div>'+
 '<div><label for="trl">Lote / área destino</label><select id="trl" name="g">'+['ad','cl'].map(function(g){var off=(g==='cl'?!fz.mods(T.fi).c:!fz.mods(T.fi).l);return '<option value="'+g+'"'+(T.g===g?' selected':'')+'>'+lab(g)+(off?' (se activará)':'')+'</option>';}).join('')+'</select></div>'+
 '<div><label for="trh">Fecha</label><input id="trh" name="f" type="date" required max="'+iso()+'" value="'+esc(T.f||iso())+'"></div>'+
 '<div><label for="trn">Nota (opcional)</label><input id="trn" name="n" autocomplete="off" value="'+esc(T.n)+'"></div></div>'+
 '<h3 id="trk">Animales ('+n+' de '+L.length+')</h3><div class="fl"><button type="button" class="btn sm" data-trall="1">Marcar todos</button><button type="button" class="btn sm" data-trnone="1">Ninguno</button></div>'+
 '<div style="max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:8px">'+(L.length?L.map(function(a){return '<label class="jr"><input type="checkbox" data-trid="'+esc(a.id)+'"'+(T.sel[a.id]?' checked':'')+'><b>#'+esc(a.n)+'</b><span style="color:var(--muted)">'+(a.sexo==='M'?'Macho':'Hembra')+(a.nombre?' · '+esc(a.nombre):'')+'</span></label>';}).join(''):'<p class="none" style="padding:8px">No hay animales activos en esta sección.</p>')+'</div>'+
 '<div class="row" style="margin-top:10px"><button class="btn pri" id="trg" type="submit">Trasladar '+n+' animales</button><button type="button" class="btn" data-trx="1">Cancelar</button></div></form></div>';}
window.__hw=function(s,AA,S){if(prev)prev(s,AA,S);T.mode=S.mode==='cl'?'cl':'ad';T.cur=S.sel||null;
 var side=s.getElementById('side');
 if(side&&!side.querySelector('#trc,#tru,.trb')){var w=document.createElement('div');w.innerHTML=T.open?card():T.un?undoCard():'<div class="trb fl" style="margin-bottom:8px"><button type="button" class="btn sm" data-tro="1">Trasladar animales…</button><button type="button" class="btn sm" data-tru="1">Deshacer traslados…</button></div>';side.insertBefore(w.firstChild,side.firstChild);}
 var det=s.getElementById('det');
 if(det&&S.sel&&!det.querySelector('.trd1')){var c=det.querySelector('.card');if(c){var d=document.createElement('div');d.className='row trd1';d.style.marginTop='8px';var u=items().filter(function(it){return it.a.id===S.sel;})[0];d.innerHTML='<button type="button" class="btn sm" data-tro="1">Trasladar este animal…</button>'+(u?'<button type="button" class="btn sm" data-trua="'+esc(u.a.id)+'" data-trug="'+esc(u.key)+'">Deshacer traslado</button>':'');c.appendChild(d);}}};
function say(t){H.msg(t);T.open=false;H.setMode(T.mode);}
function blob(a,fid){try{var q=indexedDB.open('costeo_files_v1',1);q.onupgradeneeded=function(){q.result.createObjectStore('f');};q.onsuccess=function(){var d=q.result,k0='gpdf:'+a.id+(fz.isDef()?'':'@'+fz.act()),k1='gpdf:'+a.id+(fid==='f1'?'':'@'+fid),g=d.transaction('f').objectStore('f').get(k0);g.onsuccess=function(){if(g.result)d.transaction('f','readwrite').objectStore('f').put(g.result,k1);};};}catch(e){}}
function run(ids,d,date,note){var p=d.split('|'),fid=p[0],g=p[1],mine=ids.map(ani).filter(Boolean),L=lab(g),nt=note?'. '+note:'';
 if(!mine.length)return;
 if(fid===fz.act()){mine.forEach(function(a){a.grupo=g==='cl'?'cl':'ad';a.ev=a.ev||[];a.ev.push({id:uid(),t:'nota',f:date,x:'Traslado interno',d:'A '+L+nt});});H.save();say(mine.length+' animal(es) pasaron a '+L+'.');return;}
 var D=[],P=[],PS=[],ok=0,skip=[],dn=fname(fid),sn=fz.name();
 try{D=JSON.parse(fz.peek(fid,'hojas_vida_v1'))||[];}catch(e){}try{P=JSON.parse(fz.peek(fid,'pesajes_ternos_v1'))||[];}catch(e){}try{PS=JSON.parse(localStorage.getItem('pesajes_ternos_v1'))||[];}catch(e){}
 mine.forEach(function(a){if(D.some(function(x){return String(x.n)===String(a.n);})){skip.push(a.n);return;}
  var o=JSON.parse(JSON.stringify(a));o.grupo=g==='cl'?'cl':'ad';o.estado='activo';o.ev=(o.ev||[]).concat([{id:uid(),t:'nota',f:date,x:'Traslado desde '+sn,d:'A '+L+nt}]);D.push(o);
  PS.filter(function(r){return r&&String(r.a).trim()===String(a.n).trim();}).forEach(function(r){if(!P.some(function(q){return q&&String(q.a).trim()===String(r.a).trim()&&q.f===r.f;}))P.push(JSON.parse(JSON.stringify(r)));});
  a.estado='trasladado';a.ev=a.ev||[];a.ev.push({id:uid(),t:'nota',f:date,x:'Traslado a '+dn,d:L+nt});if(a.gpdf)blob(a,fid);ok++;});
 if(ok){var now=new Date().toISOString();fz.poke(fid,'hojas_vida_v1',JSON.stringify(D));fz.poke(fid,'ts_hojas_vida_v1',now);fz.poke(fid,'pesajes_ternos_v1',JSON.stringify(P));fz.poke(fid,'ts_pesajes_ternos_v1',now);
  if(g==='cl'&&!fz.mods(fid).c)fz.setMod('c',1,fid);if(g==='ad'&&!fz.mods(fid).l)fz.setMod('l',1,fid);H.save();}
 say((ok?ok+' animal(es) trasladados a '+dn+' ('+L+'). Cambia de finca en el menú para verlos.':'No se trasladó ninguno.')+(skip.length?' No se movieron por tener ya el mismo número allá: '+skip.map(function(x){return '#'+x;}).join(', ')+'.':''));}
sr.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var D=t.dataset;
 if(D.trug){undoGroup(D.trug,D.trua||'');}
 else if(D.tru){T.un=true;T.open=false;H.draw();}
 else if(D.trux2){T.un=false;H.draw();}
 else if(D.tro){T.un=false;T.open=true;T.sel={};if(T.cur){var a=ani(T.cur);if(a&&grp(a)===T.mode)T.sel[a.id]=1;}T.fi='';T.g='';T.f='';T.n='';H.draw();}
 else if(D.trx){T.open=false;H.draw();}
 else if(D.trall){T.sel={};eligible().forEach(function(a){T.sel[a.id]=1;});H.draw();}
 else if(D.trnone){T.sel={};H.draw();}});
sr.addEventListener('change',function(e){var t=e.target;
 if(t.dataset&&t.dataset.trid){if(t.checked)T.sel[t.dataset.trid]=1;else delete T.sel[t.dataset.trid];var n=Object.keys(T.sel).length,g=sr.getElementById('trg'),k=sr.getElementById('trk');if(g)g.textContent='Trasladar '+n+' animales';if(k)k.textContent='Animales ('+n+' de '+eligible().length+')';}
 else if(t.form&&t.form.getAttribute('id')==='trf'&&t.name){T[t.name]=t.value;if(t.name==='fi'||t.name==='g'){var x=t.form.elements.f.value,y=t.form.elements.n.value;T.f=x;T.n=y;H.draw();}}});
sr.addEventListener('submit',function(e){var f=e.target;if(f.getAttribute('id')!=='trf')return;e.preventDefault();
 var ids=Object.keys(T.sel).filter(function(k){return ani(k);}),d=f.elements.fi.value+'|'+f.elements.g.value,dt=f.elements.f.value,nt=f.elements.n.value.trim();
 if(!ids.length){alert('Marca al menos un animal.');return;}if(!dt)return;if(d===fz.act()+'|'+T.mode){alert('El animal ya está en esa finca y ese lote. Elige otro destino.');return;}if(dt>iso()){alert('La fecha no puede ser futura.');return;}
 var p=d.split('|'),dn=p[0]===fz.act()?'esta finca':fname(p[0]);if(!confirm('¿Trasladar '+ids.length+' animal(es) a '+dn+' · '+lab(p[1])+'?'))return;
 run(ids,d,dt,nt);});
})();
