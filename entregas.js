// Entregas de leche al camión: fecha y litros (opcional turno, planilla, comprador). Datos en localStorage 'entregas_leche_v1' (se sincroniza con el resto).
// El costeo de lechería toma de aquí el promedio de litros por día de los últimos 30 días (ver autoSrc en index.html).
(function(){
var fz=window.__fz,nav=document.querySelector('.nav'),hL=document.getElementById('hL'),nL=document.getElementById('nL');
if(!nav||!hL||!nL)return;
var KEY='entregas_leche_v1',DAY=864e5,TU=[['','—'],['am','Mañana'],['pm','Tarde'],['u','Única']],S={m:'',ed:null,msg:''};
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function nf(n,d){return new Intl.NumberFormat('es-CO',{maximumFractionDigits:d==null?1:d}).format(n);}
function pad(n){return (n<10?'0':'')+n;}
function iso(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function dn(s){var t=Date.parse(s);return isNaN(t)?NaN:Math.round(t/DAY);}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function fd(f){var x=Date.parse(f);return isNaN(x)?'':new Date(x).toLocaleDateString('es-CO',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});}
function mName(m){var p=m.split('-'),t=new Date(Date.UTC(+p[0],+p[1]-1,1)).toLocaleDateString('es-CO',{month:'long',year:'numeric',timeZone:'UTC'});return t.charAt(0).toUpperCase()+t.slice(1);}
function mAdd(m,n){var p=m.split('-'),d=new Date(Date.UTC(+p[0],+p[1]-1+n,1));return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1);}
function tuN(k){var t=TU.filter(function(x){return x[0]===k;})[0];return t&&k?t[1]:'';}
function load(){try{var x=JSON.parse(localStorage.getItem(KEY));return Array.isArray(x)?x.filter(function(r){return r&&r.id&&r.f&&+r.l>0;}):[];}catch(e){return [];}}
function save(L){localStorage.setItem(KEY,JSON.stringify(L));}
function sortL(L){return L.slice().sort(function(a,b){return a.f<b.f?1:a.f>b.f?-1:(a.tu||'')<(b.tu||'')?1:-1;});}
// Promedio diario de los últimos 30 días: litros / días desde la primera entrega del período hasta hoy (máximo 30).
function prom(L){var hoy=iso(),h=dn(hoy),ini=h-29,lit=0,pri=null;
 L.forEach(function(r){var d=dn(r.f);if(isNaN(d)||d<ini||d>h)return;lit+=+r.l;if(pri==null||d<pri)pri=d;});
 if(pri==null)return null;var dias=h-pri+1;return {l:lit/dias,dias:dias,tot:lit};}

var host=document.createElement('div');host.id='hE';host.hidden=true;host.setAttribute('role','region');host.setAttribute('aria-label','Entregas de leche');
hL.parentNode.insertBefore(host,hL);
var st=document.createElement('style');st.textContent='#hE{max-width:1100px;margin:0 auto;padding:12px 14px 40px;color:var(--ink)}#hE h1{font-size:1.35rem;margin:6px 0 2px}#hE .sub,#hE small{color:var(--muted);font-size:.84rem}#hE .sub{margin:0 0 12px}'+
'#hE .ek{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}#hE .ek div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}#hE .ek b{display:block;font-size:1.4rem}#hE .ek span{color:var(--muted);font-size:.8rem}'+
'#hE .ec{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:14px}#hE .ec h2{font-size:1.02rem;margin:0 0 10px}#hE .ew{overflow-x:auto}#hE table{width:100%;border-collapse:collapse;font-size:.86rem}#hE th,#hE td{padding:7px 6px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}#hE th{color:var(--muted);font-weight:600;white-space:nowrap}#hE .r{text-align:right;white-space:nowrap}#hE tfoot td{font-weight:700;border-bottom:0}'+
'#hE .eb{font:inherit;font-size:.84rem;font-weight:600;color:var(--ink);background:transparent;border:1px solid var(--line);border-radius:9px;padding:7px 11px;cursor:pointer}#hE .eb.p{background:var(--ink);color:var(--card);border-color:var(--ink)}#hE .eb:disabled{opacity:.4;cursor:default}#hE .ea{display:flex;gap:4px;justify-content:flex-end;flex-wrap:nowrap}#hE .ea .eb{padding:4px 8px;font-size:.78rem}'+
'#hE .ef{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}#hE .ef label{display:block;font-size:.72rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin-bottom:3px}#hE .ef input,#hE .ef select{width:100%;box-sizing:border-box;font:inherit;font-size:16px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:9px 10px;min-height:44px}'+
'#hE .ebar{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}#hE .em{background:rgba(58,166,107,.15);border:1px solid #3aa66b;border-radius:10px;padding:9px 12px;margin-bottom:12px;font-size:.9rem}#hE .emh{display:flex;align-items:center;gap:8px;justify-content:space-between;margin-bottom:10px}#hE .emh h2{margin:0}#hE td.d{white-space:nowrap}@media (max-width:899px){#hE{padding-top:58px}}';
document.head.appendChild(st);

function form(L){var r=S.ed?L.filter(function(x){return x.id===S.ed;})[0]:null,v=r||{f:iso()},cps={};
 L.forEach(function(x){if(x.cp)cps[x.cp]=1;});
 return '<form class="ec" id="eF"><h2>'+(r?'Editar entrega':'Registrar entrega')+'</h2><div class="ef">'+
  '<div><label for="e_f">Fecha *</label><input id="e_f" name="f" type="date" required max="'+iso()+'" value="'+esc(v.f)+'"></div>'+
  '<div><label for="e_l">Litros entregados *</label><input id="e_l" name="l" type="number" inputmode="decimal" min="0.1" step="any" required value="'+(r?esc(r.l):'')+'" placeholder="Ej.: 180"></div>'+
  '<div><label for="e_tu">Turno</label><select id="e_tu" name="tu">'+TU.map(function(t){return '<option value="'+t[0]+'"'+((v.tu||'')===t[0]?' selected':'')+'>'+t[1]+'</option>';}).join('')+'</select></div>'+
  '<div><label for="e_pl">Planilla o tiquete</label><input id="e_pl" name="pl" maxlength="30" autocomplete="off" value="'+esc(v.pl||'')+'"></div>'+
  '<div><label for="e_cp">Comprador o ruta</label><input id="e_cp" name="cp" maxlength="40" list="e_cpl" autocomplete="off" value="'+esc(v.cp||'')+'"><datalist id="e_cpl">'+Object.keys(cps).map(function(c){return '<option value="'+esc(c)+'">';}).join('')+'</datalist></div>'+
  '<div><label for="e_n">Nota</label><input id="e_n" name="nota" maxlength="80" autocomplete="off" value="'+esc(v.nota||'')+'"></div>'+
  '</div><div class="ebar"><button type="submit" class="eb p">'+(r?'Guardar cambios':'Guardar entrega')+'</button>'+(r?'<button type="button" class="eb" data-cx="1">Cancelar</button>':'')+'</div></form>';}

function draw(){var L=load(),hoy=iso(),m=S.m||hoy.slice(0,7),ML=sortL(L.filter(function(r){return r.f.slice(0,7)===m;})),tot=0,dias={},p=prom(L);
 ML.forEach(function(r){tot+=+r.l;dias[r.f]=1;});
 var h='<h1>Entregas de leche</h1><p class="sub">'+esc(fz?fz.name():'')+' · litros que se lleva el camión. El costeo de lechería usa el promedio diario de los últimos 30 días.</p>';
 if(S.msg){h+='<div class="em" role="status">'+esc(S.msg)+'</div>';S.msg='';}
 h+='<div class="ek"><div><b>'+nf(tot,0)+' L</b><span>Entregado en '+esc(mName(m).toLowerCase())+'</span></div><div><b>'+(p?nf(p.l,1)+' L':'—')+'</b><span>Promedio por día, últimos 30 días'+(p&&p.dias<30?' (con '+p.dias+' día'+(p.dias>1?'s':'')+' de datos)':'')+'</span></div><div><b>'+ML.length+'</b><span>Entregas del mes</span></div><div><b>'+Object.keys(dias).length+'</b><span>Días con entrega en el mes</span></div></div>';
 h+=form(L);
 h+='<div class="ec"><div class="emh"><button type="button" class="eb" data-mv="-1" aria-label="Mes anterior">◀</button><h2>'+esc(mName(m))+'</h2><button type="button" class="eb" data-mv="1" aria-label="Mes siguiente"'+(m>=hoy.slice(0,7)?' disabled':'')+'>▶</button></div>';
 if(!ML.length)h+='<p class="sub" style="margin:0">No hay entregas registradas en este mes.</p>';
 else h+='<div class="ew"><table><thead><tr><th>Fecha</th><th>Turno</th><th class="r">Litros</th><th>Planilla</th><th>Comprador o ruta</th><th></th></tr></thead><tbody>'+ML.map(function(r){return '<tr><td class="d">'+esc(fd(r.f))+(r.nota?'<small style="display:block">'+esc(r.nota)+'</small>':'')+'</td><td>'+esc(tuN(r.tu))+'</td><td class="r"><b>'+nf(+r.l,1)+'</b></td><td>'+esc(r.pl||'')+'</td><td>'+esc(r.cp||'')+'</td><td><div class="ea"><button type="button" class="eb" data-ed="'+esc(r.id)+'">Editar</button><button type="button" class="eb" data-del="'+esc(r.id)+'">Borrar</button></div></td></tr>';}).join('')+
  '</tbody><tfoot><tr><td colspan="2">Total del mes</td><td class="r">'+nf(tot,1)+' L</td><td colspan="3"></td></tr></tfoot></table></div><div class="ebar"><button type="button" class="eb" data-csv="1">Descargar CSV del mes</button></div>';
 h+='</div>';
 host.innerHTML=h;}

host.addEventListener('click',async function(e){var b=e.target.closest('button');if(!b)return;var D=b.dataset,L;
 if(D.mv){S.m=mAdd(S.m||iso().slice(0,7),+D.mv);S.ed=null;draw();}
 else if(D.ed){S.ed=D.ed;draw();var f=host.querySelector('#eF');if(f)f.scrollIntoView({block:'center'});var i=host.querySelector('#e_l');if(i)i.focus();}
 else if(D.cx){S.ed=null;draw();}
 else if(D.del){L=load();var r=L.filter(function(x){return x.id===D.del;})[0];if(!r)return;if(!confirm('¿Borrar la entrega del '+fd(r.f)+' ('+nf(+r.l,1)+' L)? Queda en la papelera.'))return;save(L.filter(function(x){return x.id!==D.del;}));if(S.ed===D.del)S.ed=null;S.msg='Entrega borrada.';draw();}
 else if(D.csv){var m=S.m||iso().slice(0,7),R=sortL(load().filter(function(r){return r.f.slice(0,7)===m;})).reverse(),cl=function(s){return String(s||'').replace(/[,;\n\r"]/g,' ');};
  var lines=['fecha,turno,litros,planilla,comprador,nota'].concat(R.map(function(r){return [r.f,tuN(r.tu),+r.l,cl(r.pl),cl(r.cp),cl(r.nota)].join(',');}));
  try{var dl=await window.__dl();await dl.save({filename:'entregas_leche_'+m+'.csv',data:new Blob([lines.join('\n')],{type:'text/csv'})});}catch(x){S.msg='No se guardó el archivo.';draw();}}});
host.addEventListener('submit',function(e){e.preventDefault();var f=e.target;if(f.id!=='eF')return;var g=function(n){return f.elements[n]?String(f.elements[n].value).trim():'';};
 var dt=g('f'),l=parseFloat(g('l').replace(',','.'));
 if(!/^\d{4}-\d{2}-\d{2}$/.test(dt)||isNaN(dn(dt))){alert('Escribe la fecha de la entrega.');return;}
 if(dt>iso()){alert('La fecha no puede ser futura.');return;}
 if(!(l>0)){alert('Escribe los litros entregados.');return;}
 if(l>100000){alert('Revisa los litros: '+nf(l,0)+' L parece demasiado.');return;}
 var L=load(),r=S.ed?L.filter(function(x){return x.id===S.ed;})[0]:null,nuevo=!r;if(!r)r={id:uid()};
 r.f=dt;r.l=Math.round(l*10)/10;['tu','pl','cp','nota'].forEach(function(k){var v=g(k);if(v)r[k]=v;else delete r[k];});
 if(nuevo)L.push(r);save(L);S.ed=null;S.m=dt.slice(0,7);S.msg=(nuevo?'Entrega guardada: ':'Cambios guardados: ')+fd(dt)+' · '+nf(r.l,1)+' L.';draw();
 var i=host.querySelector('#e_l');if(i&&nuevo)i.focus();});

/* ---- menu: dentro de "Ganadería de leche", debajo de Costeo lechería ---- */
var nE=document.createElement('button');nE.type='button';nE.id='nE';nE.setAttribute('aria-pressed','false');nE.textContent='Entregas de leche';nL.after(nE);
try{if(fz&&fz.peek(fz.act(),'sync_rol')==='trabajador')nE.style.display='none';}catch(e){}
function off(){host.hidden=true;nE.classList.remove('on');nE.setAttribute('aria-pressed','false');}
nE.addEventListener('click',function(){['hL','hT','hA','hR','hI','hG'].forEach(function(i){var x=document.getElementById(i);if(x)x.hidden=true;});
 ['nL','nA','nC','nT','nR','nI','nG'].forEach(function(i){var x=document.getElementById(i);if(x){x.classList.remove('on');x.setAttribute('aria-pressed','false');}});
 S.ed=null;S.m='';draw();host.hidden=false;nE.classList.add('on');nE.setAttribute('aria-pressed','true');nav.classList.remove('open');var mb=document.getElementById('mBtn');if(mb)mb.setAttribute('aria-expanded','false');window.scrollTo(0,0);});
nav.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&b!==nE&&b.id&&!host.hidden)off();});
})();
