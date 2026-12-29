// Papelera: todo lo que se elimina (animales, eventos, filas de tablas, fincas) queda guardado para poder restaurarlo.
(function(){
var P=Storage.prototype,ls=window.localStorage,fz=window.__fz,KEY='papelera_v1',DAYS=90,MAX=60;
var K=['costeo_lecheria_v1','costeo_ternos_v1','ventas_animales_v1','animales_dep_v1','pesajes_ternos_v1','hojas_vida_v1','crias_cfg_v1','inventario_v1','entregas_leche_v1','costeo_levante_v1'];
var NM={costeo_lecheria_v1:'Costeo lechería',costeo_ternos_v1:'Costeo carne',ventas_animales_v1:'Ventas',animales_dep_v1:'Depreciación de animales',pesajes_ternos_v1:'Pesajes',hojas_vida_v1:'Animales',crias_cfg_v1:'Variables de cría',inventario_v1:'Inventario',entregas_leche_v1:'Entregas de leche',costeo_levante_v1:'Costeo levante'};
var get=P.getItem,set=P.setItem,quiet=false,tm;
function js(x){return JSON.stringify(x);}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function load(){try{var x=JSON.parse(get.call(ls,KEY));if(Array.isArray(x)){var lim=Date.now()-DAYS*864e5;return x.filter(function(e){return e.ts>lim;});}}catch(e){}return [];}
function store(L){var n=L.length-MAX,c=0;if(n>0)L=L.filter(function(x){return x.kind==='finca'||c++>=n;});set.call(ls,KEY,js(L));}
function fname(id){var f=fz&&fz.list().filter(function(x){return x.id===id;})[0];return f?f.n:'(finca eliminada)';}
function rem(a,b){var m={};b.forEach(function(x){var k=js(x);m[k]=(m[k]||0)+1;});return a.filter(function(x){var k=js(x);if(m[k]){m[k]--;return false;}return true;});}
function desc(x){if(!x||typeof x!=='object')return String(x).slice(0,40);if(x.n!=null&&x.ev)return 'Animal #'+x.n;if(x.a!=null&&x.f)return 'Pesaje #'+x.a+' · '+x.f+(x.p?' · '+x.p+' kg':'');if(x.t&&x.f&&x.id)return 'Evento '+x.t+' · '+x.f+(x.x?' · '+x.x:'');if(x.l!=null&&x.f&&x.id)return 'Entrega · '+x.f+' · '+x.l+' L';if(x.n!=null)return String(x.n).slice(0,40);var j=js(x);return j.length>60?j.slice(0,60)+'…':j;}
function mk(k,kind,items,extra){return Object.assign({id:uid(),ts:Date.now(),fid:fz?fz.act():'f1',key:k,kind:kind,items:items,label:(items.length>1?items.length+' filas':desc(items[0]))+' · '+NM[k]},extra||{});}
function diff(k,o,n){var out=[];
 function arr(a,b,kind,extra){if(Array.isArray(a)&&Array.isArray(b)&&b.length<a.length){var r=rem(a,b);if(r.length===a.length-b.length)out.push(mk(k,kind,r,extra));}}
 if(Array.isArray(o)){arr(o,n,'row');
  if(k==='hojas_vida_v1'&&Array.isArray(n)){var mp={};n.forEach(function(a){if(a&&a.id!=null)mp[a.id]=a;});o.forEach(function(a){var b=a&&mp[a.id];if(b&&Array.isArray(a.ev)&&Array.isArray(b.ev)&&b.ev.length<a.ev.length){var ids={};b.ev.forEach(function(e){ids[e.id]=1;});var r=a.ev.filter(function(e){return !ids[e.id];});if(r.length===a.ev.length-b.ev.length){var e=mk(k,'ev',r,{aid:a.id});e.label='Evento '+(r[0].t||'')+' · '+(r[0].f||'')+(r[0].x?' · '+r[0].x:'')+' · de #'+a.n;out.push(e);}}});}}
 else if(o&&n&&typeof o==='object'&&typeof n==='object'){Object.keys(o).forEach(function(p){arr(o[p],n[p],'prop',{prop:p});});}
 return out;}
P.setItem=function(k,v){
 if(this===ls&&!quiet&&K.indexOf(k)>=0){try{var old=get.call(ls,k);if(old&&typeof v==='string'&&v.length<old.length){var E=diff(k,JSON.parse(old),JSON.parse(v));if(E.length){var L=load();E.forEach(function(e){L.push(e);});store(L);set.call(this,k,v);toast(E[E.length-1]);cnt();return;}}}catch(e){}}
 return set.call(this,k,v);};
// ---- restaurar ----
function rd(fid,k){return fz.act()===fid?get.call(ls,k):fz.peek(fid,k);}
function wr(fid,k,v){if(fz.act()===fid){quiet=true;try{ls.setItem(k,v);}finally{quiet=false;}}else{fz.poke(fid,k,v);fz.poke(fid,'ts_'+k,new Date().toISOString());}}
function restore(e){var L=load(),msg;
 if(e.kind==='finca'){fz.back(e.meta,e.data);msg='Finca "'+e.meta.n+'" restaurada.';}
 else{var cur;try{cur=JSON.parse(rd(e.fid,e.key));}catch(x){}
  if(cur==null){alert('No se pudo leer los datos actuales de esa finca.');return false;}
  if(e.kind==='row'&&Array.isArray(cur)){
   var nn={};if(e.key==='hojas_vida_v1')cur.forEach(function(a){nn[String(a.n)]=1;});
   var bad=[];e.items.forEach(function(it){if(e.key==='hojas_vida_v1'&&(cur.some(function(a){return a.id===it.id;})||nn[String(it.n)])){bad.push(it.n);return;}if(e.key==='pesajes_ternos_v1'&&cur.some(function(r){return String(r.a)===String(it.a)&&r.f===it.f;}))return;cur.push(it);});
   if(bad.length){alert('Ya existe un animal con el mismo número ('+bad.map(function(x){return '#'+x;}).join(', ')+'). Cámbiale el número al existente o elimínalo, y vuelve a restaurar.');if(bad.length===e.items.length)return false;}}
  else if(e.kind==='prop'&&cur&&!Array.isArray(cur)){cur[e.prop]=(Array.isArray(cur[e.prop])?cur[e.prop]:[]).concat(e.items);}
  else if(e.kind==='ev'&&Array.isArray(cur)){var a=cur.filter(function(x){return x.id===e.aid;})[0];if(!a){alert('El animal de este evento también fue eliminado. Restaura primero el animal.');return false;}a.ev=a.ev||[];e.items.forEach(function(it){if(!a.ev.some(function(v){return v.id===it.id;}))a.ev.push(it);});}
  else{alert('No se pudo restaurar.');return false;}
  wr(e.fid,e.key,js(cur));msg='Restaurado: '+e.label+'.';}
 L=L.filter(function(x){return x.id!==e.id;});store(L);
 try{sessionStorage.setItem('lp_skip','1');}catch(x){}
 if(e.kind==='finca'||fz.act()===e.fid){alert(msg);location.reload();}else{alert(msg+' (en '+fname(e.fid)+')');draw();cnt();}
 return true;}
// ---- avisos y ventana ----
var css=document.createElement('style');css.textContent='.ppt{position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:90;max-width:min(92vw,460px);display:flex;gap:10px;align-items:center;background:var(--ink);color:var(--bg);padding:10px 14px;border-radius:12px;font-size:.88rem;box-shadow:0 6px 24px rgba(0,0,0,.25)}.ppt button{font:inherit;font-weight:700;border:0;background:none;color:inherit;text-decoration:underline;cursor:pointer;padding:4px}.ppo{position:fixed;inset:0;z-index:110;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:12px}.ppc{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;width:min(560px,100%);max-height:85vh;display:flex;flex-direction:column}.ppc h2{margin:0;padding:14px 16px 4px;font-size:1.05rem}.ppc p{margin:0;padding:0 16px 8px;color:var(--muted);font-size:.84rem}.ppl{overflow:auto;padding:0 8px}.ppr{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:9px 8px;border-bottom:1px solid var(--line);font-size:.88rem}.ppr small{display:block;color:var(--muted)}.ppr button,.ppf button{font:inherit;font-weight:600;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:6px 10px;cursor:pointer}.ppf{display:flex;gap:8px;justify-content:flex-end;padding:12px 16px}';document.head.appendChild(css);
function toast(e){var o=document.querySelector('.ppt');if(o)o.remove();var t=document.createElement('div');t.className='ppt';t.setAttribute('role','status');t.innerHTML='<span>Eliminado: '+esc(e.label)+'</span><button type="button" data-u="1">Deshacer</button><button type="button" data-p="1">Papelera</button>';
 t.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;if(b.dataset.u){var x=load().filter(function(z){return z.id===e.id;})[0];if(x)restore(x);t.remove();}else if(b.dataset.p){t.remove();draw();}});
 document.body.appendChild(t);clearTimeout(tm);tm=setTimeout(function(){t.remove();},12000);}
function fmt(ts){var d=new Date(ts);return d.toLocaleDateString('es-CO',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'});}
function draw(){var old=document.getElementById('ppM');if(old)old.remove();var L=load().slice().reverse();var o=document.createElement('div');o.id='ppM';o.className='ppo';
 o.innerHTML='<div class="ppc" role="dialog" aria-modal="true" aria-labelledby="ppH"><h2 id="ppH">Papelera</h2><p>Lo que eliminas queda aquí '+DAYS+' días en este dispositivo. Toca Restaurar si te equivocaste.</p><div class="ppl">'+(L.length?L.map(function(e){return '<div class="ppr"><span>'+esc(e.label)+'<small>'+esc(fname(e.fid))+' · '+fmt(e.ts)+'</small></span><button type="button" data-r="'+esc(e.id)+'">Restaurar</button></div>';}).join(''):'<p style="padding:16px 8px">La papelera está vacía.</p>')+'</div><div class="ppf">'+(L.length?'<button type="button" data-e="1">Vaciar papelera</button>':'')+'<button type="button" data-c="1" id="ppX">Cerrar</button></div></div>';
 o.addEventListener('click',function(ev){var b=ev.target.closest('button');if(ev.target===o||(b&&b.dataset.c)){o.remove();return;}if(!b)return;if(b.dataset.r){var x=load().filter(function(z){return z.id===b.dataset.r;})[0];if(x&&restore(x)!==false){if(document.getElementById('ppM'))draw();}}else if(b.dataset.e){var nube=load().filter(function(e){return e.kind==='finca'&&e.data&&e.data.sync_fid&&e.data.sync_rol==='dueno';});if(confirm('¿Vaciar la papelera? Esto ya no se puede deshacer.'+(nube.length?'\n\nLas fincas que están en la papelera también se borrarán de la nube, con todos sus datos y para sus colaboradores.':''))){if(nube.length){var q=fz.delQ();nube.forEach(function(e){if(q.indexOf(e.data.sync_fid)<0)q.push(e.data.sync_fid);});fz.setDelQ(q);}store([]);draw();cnt();if(nube.length&&window.__sync&&window.__sync.now)window.__sync.now();}}});
 o.addEventListener('keydown',function(ev){if(ev.key==='Escape')o.remove();});document.body.appendChild(o);var x=document.getElementById('ppX');if(x)x.focus();}
var pb;function cnt(){if(pb)pb.textContent='Papelera ('+load().length+')';}
// Finca que ya se eliminó desde otro dispositivo: la copia local pasa a la Papelera. gone = ya no existe en la nube.
window.__papFinca=function(id,gone){var meta=fz.list().filter(function(f){return f.id===id;})[0];if(!meta)return false;var data=fz.snap(id);
 if(gone)['sync_fid','sync_rol','sync_perm','sync_last'].forEach(function(k){delete data[k];});
 var L=load();L.push({id:uid(),ts:Date.now(),fid:id,key:'',kind:'finca',meta:meta,data:data,label:'Finca "'+meta.n+'" completa'});try{store(L);}catch(x){return false;}return true;};
function delFinca(){if(fz.list().length<2){alert('No puedes eliminar tu única finca. Crea otra primero.');return;}
 var id=fz.act(),n=fz.name();if(!confirm('¿Eliminar la finca "'+n+'" con todos sus animales y datos de este dispositivo?\n\nDejará de aparecer en tu cuenta, en todos tus dispositivos. Queda en la Papelera para restaurarla; si vacías la Papelera se borra definitivamente.'))return;
 var e={id:uid(),ts:Date.now(),fid:id,key:'',kind:'finca',meta:fz.list().filter(function(f){return f.id===id;})[0],data:fz.snap(id),label:'Finca "'+n+'" completa'};
 var L=load();L.push(e);try{store(L);}catch(x){alert('No hay espacio para guardarla en la Papelera, por eso no se eliminó.');return;}
 fz.del(id);cnt();}
function init(n){var r=document.getElementById('mRen');if(!r||!fz){if(n<30)setTimeout(function(){init(n+1);},200);return;}
 var w=document.createElement('div');w.className='mfb';w.innerHTML='<button type="button" id="mDel">Eliminar finca</button><button type="button" id="mPap"></button>';r.parentNode.parentNode.insertBefore(w,r.parentNode.nextSibling);
 pb=w.querySelector('#mPap');cnt();pb.addEventListener('click',draw);w.querySelector('#mDel').addEventListener('click',delFinca);}
init(0);
})();
