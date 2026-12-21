// Permisos por colaborador. El dueño decide, por finca, qué información ve cada colaborador (sin acceso / ver / ver y registrar)
// y si puede eliminar registros. Todo se aplica en la nube (reglas de Supabase); aquí solo se ocultan o bloquean las pantallas
// para que el colaborador no vea errores. Panel del dueño: "Colaboradores y permisos" en el menú (grupo General).
(function(){
var P=window.__perm,S=window.__sync,nav=document.querySelector('.nav'),hL=document.getElementById('hL');
if(!P||!nav||!hL)return;
var GR=[
 ['pesajes','Pesajes de terneros','Registro de pesos en levante.'],
 ['animales','Animales','Hojas de vida de adultos y de cría y levante, y su configuración.'],
 ['leche','Entregas de leche','Litros entregados al camión.'],
 ['inventario','Inventario','Pajillas, concentrado, medicamentos e insumos.'],
 ['costos','Costos y ventas','Costeo de lechería y de carne, ventas y depreciación.'],
 ['finca','Datos de la finca','Ubicación, hectáreas y contacto.']];
var NV=[['','Sin acceso'],['ver','Ver'],['editar','Ver y registrar']];
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function $(i){return document.getElementById(i);}
var css=document.createElement('style');css.textContent='.permoff{display:none!important}'+
'#hPm,#hP0{max-width:860px;margin:0 auto;padding:56px 14px 32px;color:var(--ink)}#hPm h1,#hP0 h1{font-size:1.3rem;margin:4px 0 4px}#hPm .sub,#hP0 .sub{color:var(--muted);font-size:.9rem;margin:0 0 14px}'+
'#hPm .pc{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:14px}#hPm h2{font-size:1rem;margin:0 0 4px;word-break:break-all}'+
'#hPm form.pa{display:flex;gap:8px;flex-wrap:wrap}#hPm form.pa input{flex:1 1 220px;min-height:42px;font:inherit;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:0 10px}'+
'#hPm button{font:inherit;font-weight:600;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--ink);padding:9px 14px;cursor:pointer}#hPm button.pri{background:var(--ink);color:var(--bg);border-color:var(--ink)}#hPm button:disabled{opacity:.45;cursor:default}#hPm button.dan{color:#b42318;border-color:currentColor}'+
'#hPm .pr{display:grid;grid-template-columns:1fr auto;gap:6px 12px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}#hPm .pr b{display:block;font-size:.92rem}#hPm .pr small{color:var(--muted);font-size:.8rem}'+
'#hPm .seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}#hPm .seg label{position:relative;font-size:.82rem;font-weight:600;padding:8px 10px;cursor:pointer;color:var(--muted);white-space:nowrap}#hPm .seg label+label{border-left:1px solid var(--line)}'+
'#hPm .seg input{position:absolute;opacity:0;pointer-events:none}#hPm .seg label:has(input:checked){background:var(--ink);color:var(--bg)}#hPm .seg label:has(input:focus-visible){outline:2px solid var(--ink);outline-offset:-3px}'+
'#hPm .ac{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--line);font-size:.92rem}#hPm .ac input{width:20px;height:20px;margin-top:2px}'+
'#hPm .pb{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#hPm .pm{font-size:.88rem;min-height:1.2em;margin:8px 0 0;color:var(--muted)}#hPm .pm.ok{color:#1f7a4a}#hPm .pm.bad{color:#b42318}'+
'@media (max-width:560px){#hPm .pr{grid-template-columns:1fr}#hPm .seg{width:100%}#hPm .seg label{flex:1;text-align:center;padding:9px 4px}}'+
'#permRO{position:fixed;left:50%;transform:translateX(-50%);top:10px;z-index:30;background:#c9a227;color:#1d1a10;font-size:.82rem;font-weight:700;padding:6px 12px;border-radius:999px;pointer-events:none}';
document.head.appendChild(css);

/* ---------- Colaborador: ocultar lo que no puede ver ---------- */
var SEC=['nL','nE','nA','nC','nT','nI','nR','nG'],HOSTS=['hL','hT','hA','hR','hI','hG','hE','hPm','hP0'];
function need(id){var n=P.nivel.bind(P);return id==='nL'?n('costos'):id==='nE'?n('leche'):id==='nA'||id==='nC'||id==='nR'?n('animales'):id==='nT'?Math.max(n('costos'),n('pesajes')):id==='nI'||id==='nG'?n('inventario'):2;}
function tabs(){var h=$('hT'),r=h&&h.shadowRoot;return r?{c:r.getElementById('tC'),p:r.getElementById('tP')}:{};}
var ro=null;
function curGroup(){var on=SEC.map($).filter(function(b){return b&&b.classList.contains('on');})[0];if(!on)return null;var id=on.id;
 if(id==='nT'){var t=tabs();return t.p&&t.p.classList.contains('on')?'pesajes':'costos';}
 return id==='nL'?'costos':id==='nE'?'leche':id==='nA'||id==='nC'?'animales':id==='nI'||id==='nG'?'inventario':null;}
function badge(){var g=P.rol()==='trabajador'?curGroup():null,show=!!g&&P.nivel(g)===1;
 if(show&&!ro){ro=document.createElement('div');ro.id='permRO';ro.setAttribute('role','status');ro.textContent='Solo lectura';document.body.appendChild(ro);}
 if(ro)ro.hidden=!show;}
function empty(on){var e=$('hP0');if(on&&!e){e=document.createElement('div');e.id='hP0';e.innerHTML='<h1>Aún no tienes acceso</h1><p class="sub">El dueño de esta finca todavía no te ha dado permiso para ver información. Pídele que te dé acceso en "Colaboradores y permisos" y luego toca Sincronizar ahora.</p>';hL.parentNode.insertBefore(e,hL);}
 if(e)e.hidden=!on;if(on)['hL','hT','hA','hR','hI','hG','hE'].forEach(function(i){var x=$(i);if(x)x.hidden=true;});}
function apply(){var w=P.rol()==='trabajador';
 SEC.forEach(function(id){var b=$(id);if(b)b.classList.toggle('permoff',w&&need(id)<1);});
 var t=tabs();if(t.c)t.c.style.display=w&&P.nivel('costos')<1?'none':'';if(t.p)t.p.style.display=w&&P.nivel('pesajes')<1?'none':'';
 if(w&&t.c&&t.p&&P.nivel('costos')<1&&!t.p.classList.contains('on'))t.p.click();
 var d=$('mDat');if(d)d.classList.toggle('permoff',w&&P.nivel('finca')<2);var rn=$('mRen');if(rn)rn.classList.toggle('permoff',w);
 [].forEach.call(nav.querySelectorAll('.mg'),function(g){var bs=[].slice.call(g.querySelectorAll('button'));g.classList.toggle('permoff',bs.length>0&&bs.every(function(b){return b.classList.contains('permoff');}));});
 ownerBtn();
 var vis=SEC.map($).filter(function(b){return b&&!b.classList.contains('permoff')&&!b.closest('.moff');});
 var pm=$('hPm');if(pm&&!pm.hidden&&P.rol()==='dueno'){badge();return;}if(pm)pm.hidden=true;
 if(w&&!vis.length){empty(true);badge();return;}empty(false);
 var on=SEC.map($).filter(function(b){return b&&b.classList.contains('on');})[0];
 if(w&&(!on||on.classList.contains('permoff')||on.closest('.moff'))&&vis[0])vis[0].click();
 badge();}
window.__permApply=apply;
window.__permResumen=function(){var p=P.p(),v=[],e=[];GR.forEach(function(g){if(p[g[0]]==='editar')e.push(g[1]);else if(p[g[0]]==='ver')v.push(g[1]);});
 return (e.length?'Puede registrar en: '+e.join(', ')+'. ':'')+(v.length?'Solo puede ver: '+v.join(', ')+'. ':'')+(!e.length&&!v.length?'Aún sin acceso a ninguna sección. ':'')+(p.eliminar?'Puede eliminar registros.':'No puede eliminar registros.');};
document.addEventListener('click',function(){setTimeout(badge,0);});

/* ---------- Dueño: panel de colaboradores y permisos ---------- */
var host=document.createElement('div');host.id='hPm';host.hidden=true;host.setAttribute('role','region');host.setAttribute('aria-label','Colaboradores y permisos');hL.parentNode.insertBefore(host,hL);
var btn=null,ST={list:null,msg:'',ok:false,arm:''};
function ownerBtn(){var own=P.rol()==='dueno';
 if(own&&!btn){btn=document.createElement('button');btn.type='button';btn.id='nPm';btn.setAttribute('aria-pressed','false');btn.textContent='Colaboradores y permisos';
  var nR=$('nR'),g=nR?nR.parentNode:null;if(g)g.appendChild(btn);else{g=document.createElement('div');g.className='mg';g.innerHTML='<div class="mh">General</div>';g.appendChild(btn);nav.insertBefore(g,nav.querySelector('.mg')||nav.firstChild);}
  btn.addEventListener('click',open);}
 if(btn)btn.classList.toggle('permoff',!own);}
function open(){HOSTS.forEach(function(i){var x=$(i);if(x&&i!=='hPm')x.hidden=true;});
 [].forEach.call(nav.querySelectorAll('button[aria-pressed]'),function(b){b.classList.remove('on');b.setAttribute('aria-pressed','false');});
 if(btn){btn.classList.add('on');btn.setAttribute('aria-pressed','true');}
 host.hidden=false;nav.classList.remove('open');var mb=$('mBtn');if(mb)mb.setAttribute('aria-expanded','false');window.scrollTo(0,0);badge();load();}
window.__permPanel=open;
nav.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&b!==btn&&b.id&&!host.hidden){host.hidden=true;if(btn){btn.classList.remove('on');btn.setAttribute('aria-pressed','false');}}});
function fname(){return window.__fz?window.__fz.name():'esta finca';}
async function load(){ST.arm='';if(!S||!S.online()||!S.fid()){ST.list=null;draw('Conéctate a internet con tu cuenta para ver y cambiar los permisos.');return;}
 draw('Cargando colaboradores…');var r=await S.sb().rpc('listar_colaboradores',{fid:S.fid()});
 if(r.error){ST.list=null;draw(S.err(r.error));return;}ST.list=r.data||[];draw();}
function seg(uid,g,val){return '<div class="seg" role="radiogroup" aria-label="'+esc(g[1])+'">'+NV.map(function(n){return '<label><input type="radio" name="'+esc(uid)+'_'+g[0]+'" value="'+n[0]+'"'+((val||'')===n[0]?' checked':'')+'>'+n[1]+'</label>';}).join('')+'</div>';}
function card(m){var p=m.permisos||{},u=m.user_id;
 return '<div class="pc" data-u="'+esc(u)+'"><h2>'+esc(m.correo)+'</h2><p class="sub" style="margin:0 0 6px">Colaborador</p>'+
  GR.map(function(g){return '<div class="pr"><div><b>'+g[1]+'</b><small>'+g[2]+'</small></div>'+seg(u,g,p[g[0]])+'</div>';}).join('')+
  '<label class="ac"><input type="checkbox" data-a="eliminar"'+(p.eliminar?' checked':'')+'><span><b>Puede eliminar registros</b><br><small style="color:var(--muted)">Borrar animales, eventos, pesajes, entregas o filas en las secciones donde puede registrar. Sin esto, solo puede agregar y corregir.</small></span></label>'+
  '<div class="pb"><button type="button" class="pri" data-save disabled>Guardar cambios</button><button type="button" data-all="ver">Todo en Ver</button><button type="button" data-all="">Quitar todo</button><button type="button" class="dan" data-del>Quitar de la finca</button></div><p class="pm" role="status" data-m></p></div>';}
function draw(info){var keep=$('pmE'),kv=keep?keep.value:'',L=ST.list,h='<h1>Colaboradores y permisos</h1><p class="sub">Finca: <b>'+esc(fname())+'</b>. Decide qué puede ver y hacer cada colaborador. Se aplica en la nube: aunque use otro celular, solo verá lo que permitas.</p>';
 h+='<div class="pc"><h2>Agregar colaborador</h2><p class="sub" style="margin:0 0 8px">La persona debe crear su cuenta primero. Al agregarla queda sin acceso hasta que le des permisos.</p><form class="pa" novalidate><input type="email" id="pmE" placeholder="Correo del colaborador" autocapitalize="none" autocomplete="off" aria-label="Correo del colaborador"><button class="pri" type="submit">Agregar</button></form><p class="pm'+(ST.ok?' ok':ST.msg?' bad':'')+'" role="status" id="pmM">'+esc(ST.msg)+'</p></div>';
 if(info)h+='<p class="sub">'+esc(info)+'</p>';
 if(L){var ws=L.filter(function(m){return m.rol==='trabajador';}),ds=L.filter(function(m){return m.rol==='dueno';});
  h+=ws.length?ws.map(card).join(''):'<p class="sub">Todavía no hay colaboradores en esta finca.</p>';
  if(ds.length)h+='<p class="sub">Dueños (acceso total): '+ds.map(function(d){return esc(d.correo);}).join(', ')+'</p>';}
 host.innerHTML=h;if(kv&&$('pmE'))$('pmE').value=kv;}
function read(c){var o={};GR.forEach(function(g){var x=c.querySelector('input[name="'+c.dataset.u+'_'+g[0]+'"]:checked');if(x&&x.value)o[g[0]]=x.value;});if(c.querySelector('[data-a="eliminar"]').checked)o.eliminar=true;return o;}
function orig(c){var m=(ST.list||[]).filter(function(x){return x.user_id===c.dataset.u;})[0];return m?m.permisos||{}:{};}
function same(a,b){var k=Object.keys(a).concat(Object.keys(b));return k.every(function(x){return a[x]===b[x];});}
function msg(c,t,cls){var e=c.querySelector('[data-m]');e.textContent=t;e.className='pm'+(cls?' '+cls:'');}
host.addEventListener('change',function(e){var c=e.target.closest('.pc[data-u]');if(!c)return;var ch=!same(read(c),orig(c));c.querySelector('[data-save]').disabled=!ch;msg(c,ch?'Hay cambios sin guardar.':'');});
host.addEventListener('submit',async function(e){e.preventDefault();var i=$('pmE'),v=i.value.trim();
 if(v.indexOf('@')<1){ST.msg='Escribe un correo válido.';ST.ok=false;draw();return;}
 if(!S.online()){ST.msg='Sin conexión.';ST.ok=false;draw();return;}
 var r=await S.sb().rpc('agregar_trabajador',{fid:S.fid(),correo:v});ST.ok=!r.error;if(!r.error)i.value='';
 ST.msg=r.error?(/no está registrado/i.test(r.error.message||'')?'Ese correo aún no tiene cuenta. Pídele que toque Crear cuenta primero.':S.err(r.error)):'Colaborador agregado. Ahora elige qué puede ver y hacer, y toca Guardar cambios.';
 await load();});
host.addEventListener('click',async function(e){var b=e.target.closest('button');if(!b)return;var c=b.closest('.pc[data-u]');if(!c)return;
 if(b.hasAttribute('data-all')){var v=b.getAttribute('data-all');GR.forEach(function(g){var x=c.querySelector('input[name="'+c.dataset.u+'_'+g[0]+'"][value="'+v+'"]');if(x)x.checked=true;});if(v==='')c.querySelector('[data-a="eliminar"]').checked=false;c.dispatchEvent(new Event('change',{bubbles:true}));return;}
 if(b.hasAttribute('data-save')){if(!S.online()){msg(c,'Sin conexión: no se guardó.','bad');return;}b.disabled=true;msg(c,'Guardando…');
  var r=await S.sb().rpc('fijar_permisos',{fid:S.fid(),uid:c.dataset.u,p:read(c)});
  if(r.error){b.disabled=false;msg(c,S.err(r.error),'bad');return;}
  var m=ST.list.filter(function(x){return x.user_id===c.dataset.u;})[0];if(m)m.permisos=r.data||{};msg(c,'Permisos guardados. El colaborador los verá al sincronizar.','ok');return;}
 if(b.hasAttribute('data-del')){if(ST.arm!==c.dataset.u){ST.arm=c.dataset.u;b.textContent='Toca otra vez para quitarlo';msg(c,'Dejará de ver toda la información de esta finca.','bad');return;}
  if(!S.online()){msg(c,'Sin conexión.','bad');return;}
  var d=await S.sb().from('miembros').delete().eq('finca_id',S.fid()).eq('user_id',c.dataset.u).eq('rol','trabajador');
  if(d.error){msg(c,S.err(d.error),'bad');return;}ST.msg='Colaborador quitado de la finca.';ST.ok=true;await load();}});

apply();setTimeout(apply,0);
})();
