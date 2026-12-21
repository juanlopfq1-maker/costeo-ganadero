// Menu lateral: dos rubros (ganaderia de leche / ganaderia de carne). Mueve los botones existentes sin cambiar su logica.
(function(){
var nav=document.querySelector('.nav'),nL=document.getElementById('nL'),nT=document.getElementById('nT'),nA=document.getElementById('nA'),nC=document.getElementById('nC');
if(!nav||!nL||!nT)return;
nav.setAttribute('aria-label','Secciones');
nL.textContent='Costeo lechería';if(nA)nA.textContent='Animales adultos';nT.textContent='Costeo carne';
function grp(t,btns){var g=document.createElement('div');g.className='mg';var h=document.createElement('div');h.className='mh';h.textContent=t;g.appendChild(h);btns.forEach(function(b){if(b)g.appendChild(b);});return g;}
var gl=grp('Ganadería de leche',[nL,nA]),gcl=grp('Cría y levante',[nC]),gc=grp('Ganadería de carne',[nT]);
if(nC)nC.textContent='Animales de cría';
nav.appendChild(gl);nav.appendChild(gcl);nav.appendChild(gc);
var css='.mg{display:contents}.mh{display:none}.moff{display:none!important}.mf details{font-size:.82rem;color:var(--muted)}.mf summary{cursor:pointer;font-weight:600}.mf details label{display:flex;gap:8px;align-items:center;font-size:.85rem;font-weight:500;letter-spacing:0;text-transform:none;color:var(--ink);padding:5px 0}.mf details input{width:auto;min-height:0}'+
'.mf{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}.mf label{font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}.mf select{font:inherit;font-weight:600;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:9px 10px;width:100%}.mfb{display:flex;gap:6px}.mfb button{flex:1;font:inherit;font-size:.8rem;font-weight:600;color:var(--muted);background:transparent;border:1px solid var(--line);border-radius:8px;padding:6px 4px;cursor:pointer;text-align:center}.nav .mfb button{width:auto!important;flex:1 1 0!important;padding:6px 4px!important;text-align:center!important;border-radius:8px!important;font-size:.8rem!important}'+
'@media (min-width:900px){body{padding-left:236px!important;padding-bottom:0!important}'+
'.nav{position:fixed!important;top:0!important;bottom:0!important;left:0!important;right:auto!important;width:236px;flex-direction:column!important;justify-content:flex-start!important;align-items:stretch;gap:6px!important;padding:60px 12px 16px!important;border:0!important;border-right:1px solid var(--line)!important;overflow:auto;z-index:25}'+
'.nav button{flex:none!important;width:100%;text-align:left;padding:10px 12px!important}'+
'.mg{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}.mg[hidden]{display:none}'+
'.mh{display:block;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:6px 4px 2px;border-bottom:1px solid var(--line);margin-bottom:2px}'+
'#mBtn{display:none!important}}'+
'@media (max-width:899px){body{padding-bottom:0!important}'+
'.nav{position:fixed!important;top:0!important;bottom:0!important;left:0!important;right:auto!important;width:min(82vw,290px);flex-direction:column!important;align-items:stretch;gap:6px!important;padding:64px 12px 16px!important;border:0!important;border-right:1px solid var(--line)!important;overflow:auto;transform:translateX(-102%);transition:transform .2s;z-index:40;box-shadow:none}'+
'.nav.open{transform:none;box-shadow:0 0 0 100vmax rgba(0,0,0,.35)}'+
'.nav button{flex:none!important;width:100%;text-align:left;padding:12px!important}'+
'.mg{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}.mg[hidden]{display:none}'+
'.mh{display:block;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:6px 4px 2px;border-bottom:1px solid var(--line)}'+
'#mBtn{position:fixed;top:10px;left:10px;z-index:45;font:inherit;font-weight:700;font-size:.9rem;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:8px 12px;cursor:pointer}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var mb=document.createElement('button');mb.type='button';mb.id='mBtn';mb.textContent=window.__fz?'☰ '+window.__fz.name():'☰ Menú';mb.setAttribute('aria-expanded','false');document.body.appendChild(mb);

var fz=window.__fz;
if(fz){var fb=document.createElement('div');fb.className='mf';
 fb.innerHTML='<label for="mFinca">Finca</label><select id="mFinca"></select><div class="mfb"><button type="button" id="mNew">+ Nueva finca</button><button type="button" id="mRen">Renombrar</button><button type="button" id="mDat">Datos</button></div><details><summary>Secciones de esta finca</summary><label><input type="checkbox" data-md="l"> Lechería y animales adultos</label><label><input type="checkbox" data-md="c"> Cría y levante</label><label><input type="checkbox" data-md="t"> Carne</label></details>';
 nav.insertBefore(fb,nav.firstChild);
 var sl=fb.querySelector('#mFinca'),isW=function(f){return fz.peek(f.id,'sync_rol')==='trabajador';},Lf=fz.list(),gw=Lf.some(isW)?[['Mis fincas',Lf.filter(function(f){return !isW(f);})],['Fincas donde colaboro',Lf.filter(isW)]]:[[null,Lf]];
 gw.forEach(function(g){if(!g[1].length)return;var par=sl;if(g[0]){par=document.createElement('optgroup');par.label=g[0];sl.appendChild(par);}
  g[1].forEach(function(f){var o=document.createElement('option');o.value=f.id;o.textContent=f.n+(isW(f)?' (colaborador)':'');if(f.id===fz.act())o.selected=true;par.appendChild(o);});});
 if(isW({id:fz.act()})){var hw=document.createElement('p');hw.id='mRol';hw.style.cssText='margin:0;font-size:.8rem;color:var(--muted)';hw.textContent='Aquí eres colaborador: ves lo que el dueño te permite.';sl.after(hw);}
 sl.addEventListener('change',function(){fz.go(sl.value);});
 fb.querySelector('#mNew').addEventListener('click',function(){window.__ask('Nombre de la finca nueva:','',function(n){fz.add(n);});});
 fb.querySelector('#mDat').addEventListener('click',function(){var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:12px';o.innerHTML='<form style="background:var(--card);color:var(--ink);border-radius:14px;padding:16px;max-width:460px;width:100%;max-height:90vh;overflow:auto"><h3 style="margin:0 0 4px">Datos de la finca</h3>'+fz.perfilForm(Object.assign({n:fz.name()},fz.perfil()))+'<div style="display:flex;gap:8px;margin-top:14px"><button type="submit" class="pri">Guardar</button><button type="button" id="pfX">Cancelar</button></div></form>';document.body.appendChild(o);o.querySelector('#pfX').onclick=function(){o.remove();};o.onclick=function(e){if(e.target===o)o.remove();};o.querySelector('form').onsubmit=function(e){e.preventDefault();var P=fz.perfilRead(o);if(!P.n){o.querySelector('#pf_n').focus();return;}fz.rename(P.n);fz.setPerfil(P);sl.options[sl.selectedIndex].textContent=P.n;mb.textContent='☰ '+P.n;o.remove();};});
 fb.querySelector('#mRen').addEventListener('click',function(){window.__ask('Nuevo nombre para "'+fz.name()+'":',fz.name(),function(n){fz.rename(n);sl.options[sl.selectedIndex].textContent=n;mb.textContent='☰ '+n;});});
}
function applyMods(){var m=fz?fz.mods():{l:1,c:1,t:1};gl.classList.toggle('moff',!m.l);gcl.classList.toggle('moff',!m.c);gc.classList.toggle('moff',!m.t);
 var all=[nL,nA,nC,nT].filter(Boolean),vis=all.filter(function(b){return !b.closest('.moff');}),on=all.filter(function(b){return b.classList.contains('on');})[0];
 if(vis.length&&(!on||on.closest('.moff')))vis[0].click();}
if(fz){var cks=nav.querySelectorAll('[data-md]');
 [].forEach.call(cks,function(c){c.checked=!!fz.mods()[c.dataset.md];c.addEventListener('change',function(){var m=fz.mods(),n=Object.keys(m).filter(function(k){return k===c.dataset.md?c.checked:m[k];}).length;if(!n){c.checked=true;alert('La finca necesita al menos una sección.');return;}fz.setMod(c.dataset.md,c.checked);applyMods();});});
 setTimeout(applyMods,0);}
function close(){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');}
mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);});
nav.addEventListener('click',function(e){if(e.target.closest('button'))close();});
document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
function sync(){gl.hidden=nL.style.display==='none';}
try{new MutationObserver(sync).observe(nL,{attributes:true,attributeFilter:['style']});}catch(e){}
sync();
})();

/* UX: cuadro de texto propio (reemplaza prompt) + aviso de valores de ejemplo */
window.__ask=function(msg,def,ok){var bk=document.activeElement,o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
 var f=document.createElement('form');f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label',msg);f.style.cssText='background:var(--card,#173a29);color:var(--ink,#eef3ee);border:1px solid var(--line,#2f5a42);border-radius:14px;padding:18px;max-width:380px;width:100%;font-family:inherit';
 var l=document.createElement('label');l.textContent=msg;l.style.cssText='display:block;margin-bottom:10px;font-weight:600';var i=document.createElement('input');i.value=def||'';i.style.cssText='width:100%;box-sizing:border-box;padding:12px;font:inherit;font-size:16px;border-radius:10px;border:1px solid var(--line,#2f5a42);background:var(--bg,#10291d);color:inherit';i.setAttribute('aria-label',msg);
 var b=document.createElement('div');b.style.cssText='display:flex;gap:8px;justify-content:flex-end;margin-top:14px';b.innerHTML='<button type="button" data-x style="padding:10px 14px;font:inherit;border-radius:10px;cursor:pointer">Cancelar</button><button style="padding:10px 14px;font:inherit;border-radius:10px;cursor:pointer;font-weight:700">Aceptar</button>';
 f.appendChild(l);f.appendChild(i);f.appendChild(b);o.appendChild(f);document.body.appendChild(o);i.focus();i.select();
 function close(){o.remove();if(bk&&bk.focus)try{bk.focus();}catch(e){}}
 f.addEventListener('submit',function(e){e.preventDefault();var v=i.value.trim();close();if(v)ok(v);});
 b.querySelector('[data-x]').onclick=close;o.addEventListener('mousedown',function(e){if(e.target===o)close();});o.addEventListener('keydown',function(e){if(e.key==='Escape')close();});};
[['hL','costeo_lecheria_v1'],['hT','costeo_ternos_v1']].forEach(function(x){try{var h=document.getElementById(x[0]),r=h&&h.shadowRoot;if(!r||localStorage.getItem(x[1])!==null||(window.__perm&&window.__perm.nivel('costos')<2))return;
 var b=document.createElement('div');b.setAttribute('role','note');b.style.cssText='margin:0 0 12px;padding:10px 12px;border-radius:10px;border:1px solid #c9a227;background:rgba(201,162,39,.15);color:inherit;font-size:.92rem;display:flex;gap:10px;align-items:center;flex-wrap:wrap';
 b.innerHTML='<span><b>Valores de ejemplo.</b> Los resultados de abajo no son de tu finca: cambia los números por los tuyos.</span><button type="button" style="padding:6px 12px;font:inherit;border-radius:8px;cursor:pointer">Entendido</button>';
 var mn=r.querySelector('main'),rt=mn?mn.parentNode:r;rt.insertBefore(b,mn||rt.firstChild);b.querySelector('button').onclick=function(){b.remove();};
 r.addEventListener('input',function(){if(b.parentNode&&localStorage.getItem(x[1])!==null)b.remove();});}catch(e){}});
