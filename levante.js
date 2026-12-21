// Costeo del levante: costo total mensual del área de levante (alimentación, potreros, mano de obra, sanidad y otros)
// con indicadores por animal, por día, por kg ganado y proyección hasta el peso objetivo.
// Toma de "Cría y levante" el número de animales en levante, su peso y su ganancia diaria (se pueden cambiar a mano).
// Datos en localStorage 'costeo_levante_v1' (se sincroniza con el resto, grupo "Costos y ventas").
(function(){
var fz=window.__fz,nav=document.querySelector('.nav'),hL=document.getElementById('hL'),nC=document.getElementById('nC');
if(!nav||!hL)return;
var KEY='costeo_levante_v1',DAY=864e5,S={msg:''};
// [clave, etiqueta, valor de ejemplo ('' = automático), unidad, (sin uso), atributos del input]
var GRP=[
 ['ani','Animales y crecimiento',[
  ['n','Animales en levante','','animales','',' min="0" step="1" inputmode="numeric"'],
  ['peso','Peso promedio actual','','kg','',' min="0" step="any" inputmode="decimal"'],
  ['gdp','Ganancia diaria de peso','','g/día','',' min="0" step="any" inputmode="decimal"'],
  ['pobj','Peso objetivo (primer servicio o venta)','','kg','',' min="0" step="any" inputmode="decimal"'],
  ['dias','Días del mes',30.4,'días','',' min="1" max="31" step="any" inputmode="decimal"']]],
 ['ali','Alimentación',[
  ['kgConc','Concentrado por animal al día',1,'kg','',' min="0" step="any" inputmode="decimal"'],
  ['pConc','Precio del concentrado',2300,'$/kg','',' min="0" step="any" inputmode="decimal"'],
  ['gSal','Sal mineralizada por animal al día',80,'g','',' min="0" step="any" inputmode="decimal"'],
  ['pSal','Precio de la sal',3500,'$/kg','',' min="0" step="any" inputmode="decimal"'],
  ['forr','Forraje, ensilaje o heno del mes',0,'$/mes','',' min="0" step="any" inputmode="decimal"']]],
 ['pas','Potreros',[
  ['ha','Hectáreas del levante',0,'ha','',' min="0" step="any" inputmode="decimal"'],
  ['arr','Arriendo de potreros',0,'$/mes','',' min="0" step="any" inputmode="decimal"'],
  ['fert','Fertilización y mantenimiento de potreros',0,'$/mes','',' min="0" step="any" inputmode="decimal"']]],
 ['mo','Mano de obra',[
  ['oper','Operarios',1,'personas','',' min="0" step="any" inputmode="decimal"'],
  ['sal','Salario mensual por operario',1820941,'$/mes','',' min="0" step="any" inputmode="decimal"'],
  ['carga','Carga prestacional',46.7,'%','',' min="0" step="any" inputmode="decimal"'],
  ['pct','Tiempo dedicado al levante',30,'%','',' min="0" max="100" step="any" inputmode="decimal"']]],
 ['san','Sanidad',[
  ['sanAn','Vacunas, desparasitación y vitaminas por animal',8000,'$/mes','',' min="0" step="any" inputmode="decimal"'],
  ['vet','Veterinario o asistencia técnica',0,'$/mes','',' min="0" step="any" inputmode="decimal"']]],
 ['otr','Otros',[
  ['trans','Transporte',0,'$/mes','',' min="0" step="any" inputmode="decimal"'],
  ['serv','Servicios (agua, luz)',0,'$/mes','',' min="0" step="any" inputmode="decimal"'],
  ['otro','Otros gastos',0,'$/mes','',' min="0" step="any" inputmode="decimal"'],
  ['pKg','Precio del kg en pie (opcional, para valorar lo ganado)',0,'$/kg','',' min="0" step="any" inputmode="decimal"']]]];
var CAT=[['ali','Alimentación','#3aa66b'],['pas','Potreros','#e2ae55'],['mo','Mano de obra','#5b8fd6'],['san','Sanidad','#4cb5b0'],['otr','Otros','#9b7fd1']];
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function nf(n,d){return new Intl.NumberFormat('es-CO',{maximumFractionDigits:d==null?0:d}).format(n);}
function $m(n){return (n<0?'-$':'$')+nf(Math.abs(Math.round(n)));}
function pad(n){return (n<10?'0':'')+n;}
function iso(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function dn(s){var t=Date.parse(s);return isNaN(t)?NaN:Math.round(t/DAY);}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function mName(m){var p=m.split('-'),t=new Date(Date.UTC(+p[0],+p[1]-1,1)).toLocaleDateString('es-CO',{month:'long',year:'numeric',timeZone:'UTC'});return t.charAt(0).toUpperCase()+t.slice(1);}
function load(){try{var x=JSON.parse(localStorage.getItem(KEY));if(x&&typeof x==='object'){if(!x.v||typeof x.v!=='object')x.v={};if(!Array.isArray(x.h))x.h=[];return x;}}catch(e){}return {v:{},h:[]};}
function save(o){localStorage.setItem(KEY,JSON.stringify(o));}
function cfgC(){try{return JSON.parse(localStorage.getItem('crias_cfg_v1'))||{};}catch(e){return {};}}
function ro(){var P=window.__perm;try{return !!(P&&P.rol&&P.rol()==='trabajador'&&P.nivel('costos')<2);}catch(e){return false;}}

// ---- datos automáticos desde Cría y levante ----
function auto(){var hv=window.__hv,cf=cfgC(),o={n:0,cri:0,peso:null,gdp:null,np:0,ng:0,pobj:+cf.pobj>0?+cf.pobj:330,gobj:+cf.gdpObj>0?+cf.gdpObj:600};
 if(!hv||!hv.A)return o;var A=[];try{A=hv.A()||[];}catch(e){}
 var hoy=dn(iso()),sp=0,sg=0,ds=+cf.destete>0?+cf.destete:210;
 A.forEach(function(a){if(!a||a.grupo!=='cl'||(a.estado||'activo')!=='activo')return;
  var f=dn(a.fnac);if(isNaN(f)||hoy-f<ds){o.cri++;return;}o.n++;
  var P=[];try{P=(hv.pesos(a)||[]).filter(function(q){return !isNaN(dn(q.f));});}catch(e){}
  if(!P.length)return;var u=P[P.length-1],du=dn(u.f);
  if(hoy-du<=120){sp+=u.p;o.np++;}
  // ganancia diaria: último pesaje contra el más antiguo de los 180 días anteriores (mínimo 20 días entre los dos)
  var b=null;P.forEach(function(q){var d=dn(q.f);if(du-d>=20&&du-d<=180&&(!b||d<dn(b.f)))b=q;});
  if(b){var g=(u.p-b.p)/(du-dn(b.f))*1000;if(isFinite(g)){sg+=g;o.ng++;}}});
 if(o.np)o.peso=sp/o.np;if(o.ng)o.gdp=sg/o.ng;return o;}

function vals(st,au){var v={},u=st.v,D={};GRP.forEach(function(g){g[2].forEach(function(f){D[f[0]]=f[2];});});
 Object.keys(D).forEach(function(k){var x=u[k];v[k]=(x!==undefined&&x!==null&&x!==''&&isFinite(+x))?+x:null;});
 if(v.n==null)v.n=au.n;if(v.peso==null)v.peso=au.peso||0;if(v.gdp==null)v.gdp=au.gdp!=null?Math.max(0,au.gdp):0;if(v.pobj==null)v.pobj=au.pobj;
 Object.keys(D).forEach(function(k){if(v[k]==null)v[k]=+D[k]||0;});
 return v;}
function calc(v){var n=Math.max(0,Math.round(v.n)),d=v.dias>0?v.dias:30.4,c={};
 c.conc=n*v.kgConc*d*v.pConc;c.salm=n*v.gSal/1000*d*v.pSal;c.forr=v.forr;
 c.ali=c.conc+c.salm+c.forr;c.pas=v.arr+v.fert;c.mo=v.oper*v.sal*(1+v.carga/100)*Math.min(100,v.pct)/100;
 c.san=n*v.sanAn+v.vet;c.otr=v.trans+v.serv+v.otro;
 c.tot=c.ali+c.pas+c.mo+c.san+c.otr;c.n=n;c.d=d;
 c.an=n?c.tot/n:0;c.dia=n?c.an/d:0;c.kg=n*v.gdp/1000*d;c.ckg=c.kg>0?c.tot/c.kg:0;
 c.ha=v.ha>0?c.tot/v.ha:0;c.uha=v.ha>0?n/v.ha:0;c.val=v.pKg>0?c.kg*v.pKg:0;
 if(v.peso>0&&v.pobj>v.peso&&v.gdp>0){c.dObj=(v.pobj-v.peso)/(v.gdp/1000);c.cObj=c.dia*c.dObj;}
 return c;}

var host=document.createElement('div');host.id='hV';host.hidden=true;host.setAttribute('role','region');host.setAttribute('aria-label','Costeo del levante');
hL.parentNode.insertBefore(host,hL);
var st=document.createElement('style');st.textContent='#hV{max-width:1100px;margin:0 auto;padding:12px 14px 40px;color:var(--ink)}#hV h1{font-size:1.35rem;margin:6px 0 2px}#hV .sub,#hV small{color:var(--muted);font-size:.84rem}#hV .sub{margin:0 0 12px}@media (max-width:899px){#hV{padding-top:58px}}'+
'#hV .vk{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}#hV .vk div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}#hV .vk b{display:block;font-size:1.4rem}#hV .vk span{color:var(--muted);font-size:.8rem}#hV .vk .big{grid-column:1/-1;border-left:5px solid #3aa66b}#hV .vk .big b{font-size:2rem}'+
'#hV .vc{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:14px}#hV .vc h2{font-size:1.02rem;margin:0 0 10px}#hV .vc .vk div{background:var(--field,var(--bg))}#hV .vw{overflow-x:auto}#hV table{width:100%;border-collapse:collapse;font-size:.86rem}#hV th,#hV td{padding:7px 6px;border-bottom:1px solid var(--line);text-align:left}#hV th{color:var(--muted);font-weight:600;white-space:nowrap}#hV .r{text-align:right;white-space:nowrap}#hV tfoot td{font-weight:800;border-bottom:0}'+
'#hV .vg{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}#hV fieldset{border:1px solid var(--line);border-radius:12px;padding:10px 12px 12px;margin:0;min-width:0}#hV legend{font-weight:800;font-size:.9rem;padding:0 6px}'+
'#hV .vf{display:grid;grid-template-columns:1fr 175px;gap:6px 10px;align-items:center;margin-top:8px}#hV .vf label{font-size:.86rem}#hV .vf label small{display:block;font-size:.76rem}#hV .vf .in{display:flex;align-items:center;gap:4px}#hV .vf input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:7px 8px;min-height:40px;text-align:right}#hV .vf input:disabled{opacity:.6}#hV .vf .u{font-size:.72rem;color:var(--muted);min-width:52px}'+
'#hV .vb{display:flex;height:16px;border-radius:99px;overflow:hidden;background:var(--field,#0001);margin:4px 0 10px}#hV .vb i{display:block;height:100%}#hV .vl{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:.8rem;color:var(--muted);margin-bottom:10px}#hV .vl s{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;text-decoration:none}'+
'#hV .eb{font:inherit;font-size:.84rem;font-weight:600;color:var(--ink);background:transparent;border:1px solid var(--line);border-radius:9px;padding:7px 11px;cursor:pointer}#hV .eb.p{background:var(--ink);color:var(--card);border-color:var(--ink)}#hV .ebar{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}#hV .ea .eb{padding:4px 8px;font-size:.78rem}'+
'#hV .em{background:rgba(58,166,107,.15);border:1px solid #3aa66b;border-radius:10px;padding:9px 12px;margin-bottom:12px;font-size:.9rem}#hV .ex{background:rgba(201,162,39,.15);border:1px solid #c9a227;border-radius:10px;padding:9px 12px;margin-bottom:12px;font-size:.9rem}#hV .up{color:#d9695a}#hV .dw{color:#3aa66b}#hV .nt{font-size:.84rem;color:var(--muted);margin:10px 0 0}'+
'@media (max-width:560px){#hV .vf{grid-template-columns:1fr;gap:4px}#hV .vf .in{max-width:260px}}';
document.head.appendChild(st);

function field(f,au,u){var k=f[0],stv=u[k],has=stv!==undefined&&stv!==null&&stv!=='',ph='',hint='';
 if(k==='n'){ph=String(au.n);hint='Automático: '+au.n+' en levante'+(au.cri?' (no cuenta '+au.cri+' crías sin destetar)':'')+'. Escribe otro número si quieres.';}
 else if(k==='peso'){ph=au.peso?String(Math.round(au.peso)):'';hint=au.peso?'Automático: último pesaje de '+au.np+' animal(es).':'Sin pesajes recientes: escríbelo.';}
 else if(k==='gdp'){ph=au.gdp!=null?String(Math.round(Math.max(0,au.gdp))):'';hint=(au.gdp!=null?'Automático: pesajes de '+au.ng+' animal(es).':'Se calcula con dos pesajes separados 20 días o más.')+' Meta: '+nf(au.gobj)+' g/día.';}
 else if(k==='pobj'){ph=String(au.pobj);hint='Por defecto, el de Cría y levante.';}
 return '<div class="vf"><label for="v_'+k+'">'+esc(f[1])+(hint?'<small>'+esc(hint)+'</small>':'')+'</label><div class="in"><input id="v_'+k+'" data-k="'+k+'" type="number"'+f[5]+(ph!==''?' placeholder="'+esc(ph)+'"':'')+' value="'+(has?esc(stv):(f[2]===''?'':esc(f[2])))+'"'+(ro()?' disabled':'')+'><span class="u">'+esc(f[3])+'</span></div></div>';}

function results(){var stt=load(),au=auto(),v=vals(stt,au),c=calc(v),m=iso().slice(0,7),h='',pc=function(x){return c.tot?nf(x/c.tot*100,0)+'%':'—';};
 h+='<div class="vk"><div class="big"><b>'+$m(c.tot)+'</b><span>Costo total del levante al mes · '+nf(c.n)+' animal'+(c.n===1?'':'es')+'</span></div>'+
  '<div><b>'+(c.n?$m(c.an):'—')+'</b><span>Costo por animal al mes</span></div>'+
  '<div><b>'+(c.n?$m(c.dia):'—')+'</b><span>Costo por animal al día</span></div>'+
  '<div><b>'+(c.ckg?$m(c.ckg):'—')+'</b><span>Costo por kg ganado'+(c.kg?'':' (falta la ganancia diaria)')+'</span></div>'+
  '<div><b>'+(c.kg?nf(c.kg,0)+' kg':'—')+'</b><span>Peso que gana el lote en el mes</span></div>'+
  '<div><b>'+pc(c.ali)+'</b><span>Parte del costo que es alimentación</span></div>'+
  (v.ha>0?'<div><b>'+$m(c.ha)+'</b><span>Costo por hectárea al mes</span></div><div><b>'+nf(c.uha,1)+'</b><span>Animales por hectárea</span></div>':'')+
  (c.val?'<div><b class="'+(c.val>=c.tot?'dw':'up')+'">'+$m(c.val-c.tot)+'</b><span>Valor del peso ganado ('+$m(c.val)+') menos el costo</span></div>':'')+
  '</div>';
 h+='<div class="vc"><h2>¿En qué se va la plata?</h2><div class="vl">'+CAT.map(function(x){return '<span><s style="background:'+x[2]+'"></s>'+x[1]+'</span>';}).join('')+'</div>'+
  '<div class="vb" role="img" aria-label="'+esc(CAT.map(function(x){return x[1]+' '+pc(c[x[0]]);}).join(', '))+'">'+(c.tot?CAT.map(function(x){return c[x[0]]>0?'<i title="'+esc(x[1])+': '+$m(c[x[0]])+'" style="width:'+(c[x[0]]/c.tot*100)+'%;background:'+x[2]+'"></i>':'';}).join(''):'')+'</div>'+
  '<div class="vw"><table><thead><tr><th>Rubro</th><th class="r">Al mes</th><th class="r">Por animal</th><th class="r">%</th></tr></thead><tbody>'+
  [['ali','Alimentación',[['Concentrado',c.conc],['Sal mineralizada',c.salm],['Forrajes',c.forr]]],['pas','Potreros'],['mo','Mano de obra'],['san','Sanidad'],['otr','Otros']].map(function(r){
   var row='<tr><td><b>'+r[1]+'</b></td><td class="r"><b>'+$m(c[r[0]])+'</b></td><td class="r">'+(c.n?$m(c[r[0]]/c.n):'—')+'</td><td class="r">'+pc(c[r[0]])+'</td></tr>';
   if(r[2])row+=r[2].filter(function(s){return s[1]>0;}).map(function(s){return '<tr><td style="padding-left:18px"><small>'+s[0]+'</small></td><td class="r"><small>'+$m(s[1])+'</small></td><td class="r"><small>'+(c.n?$m(s[1]/c.n):'—')+'</small></td><td></td></tr>';}).join('');
   return row;}).join('')+
  '</tbody><tfoot><tr><td>Total del mes</td><td class="r">'+$m(c.tot)+'</td><td class="r">'+(c.n?$m(c.an):'—')+'</td><td class="r">'+(c.tot?'100%':'')+'</td></tr></tfoot></table></div></div>';
 h+='<div class="vc"><h2>Proyección hasta el peso objetivo</h2>'+(c.dObj?'<div class="vk" style="margin:0"><div><b>'+nf(c.dObj/30.4,1)+' meses</b><span>Para pasar de '+nf(v.peso,0)+' a '+nf(v.pobj,0)+' kg ganando '+nf(v.gdp,0)+' g/día</span></div><div><b>'+(c.n?$m(c.cObj):'—')+'</b><span>Costo por animal hasta el peso objetivo</span></div><div><b>'+(c.n?$m(c.cObj*c.n):'—')+'</b><span>Costo del lote hasta el peso objetivo</span></div><div><b>'+iso(new Date(Date.now()+c.dObj*DAY)).split('-').reverse().join('/')+'</b><span>Fecha en la que llegarían</span></div></div>':'<p class="sub" style="margin:0">'+(v.peso>0&&v.peso>=v.pobj?'El peso promedio ya alcanza el objetivo.':'Se calcula con el peso promedio, la ganancia diaria y el peso objetivo.')+'</p>')+
  (v.gdp>0&&v.gdp<au.gobj&&c.n?'<p class="nt">La ganancia diaria ('+nf(v.gdp,0)+' g) está por debajo de la meta de '+nf(au.gobj)+' g/día. Cada día extra en levante cuesta '+$m(c.dia)+' por animal.</p>':'')+'</div>';
 var H=stt.h.slice().sort(function(a,b){return a.m<b.m?1:-1;}),cur=H.filter(function(x){return x.m===m;})[0];
 h+='<div class="vc"><h2>Historial mensual</h2><p class="sub">Guarda el costo de cada mes para ver cómo cambia.</p>'+
  (H.length?'<div class="vw"><table><thead><tr><th>Mes</th><th class="r">Animales</th><th class="r">Costo total</th><th class="r">Por animal</th><th class="r">Por kg ganado</th><th class="r">Cambio</th><th></th></tr></thead><tbody>'+
  H.map(function(x,i){var p=H[i+1],dif=p&&p.tot?(x.tot-p.tot)/p.tot*100:null;return '<tr><td>'+esc(mName(x.m))+'</td><td class="r">'+nf(x.n)+'</td><td class="r"><b>'+$m(x.tot)+'</b></td><td class="r">'+(x.n?$m(x.tot/x.n):'—')+'</td><td class="r">'+(x.kg>0?$m(x.tot/x.kg):'—')+'</td><td class="r">'+(dif==null?'—':'<span class="'+(dif>0?'up':'dw')+'">'+(dif>0?'+':'')+nf(dif,1)+'%</span>')+'</td><td class="r ea">'+(ro()?'':'<button type="button" class="eb" data-hdel="'+esc(x.id)+'">Borrar</button>')+'</td></tr>';}).join('')+
  '</tbody></table></div>':'<p class="sub" style="margin:0">Aún no hay meses guardados.</p>')+
  (ro()?'':'<div class="ebar"><button type="button" class="eb p" data-hsave="1">'+(cur?'Actualizar':'Guardar')+' el costo de '+esc(mName(m).toLowerCase())+'</button></div>')+'</div>';
 return h;}

function draw(){var au=auto(),stt=load(),h='<h1>Costeo del levante</h1><p class="sub">'+esc(fz?fz.name():'')+' · costo total mensual del área de levante. Animales, peso y ganancia diaria salen de Cría y levante.</p>';
 if(S.msg){h+='<div class="em" role="status">'+esc(S.msg)+'</div>';S.msg='';}
 if(localStorage.getItem(KEY)===null)h+='<div class="ex" role="note"><b>Valores de ejemplo.</b> Cambia los precios y cantidades por los de tu finca.</div>';
 h+='<div id="vR">'+results()+'</div>';
 h+='<div class="vc"><h2>Variables del mes</h2><div class="vg">'+GRP.map(function(g){return '<fieldset><legend>'+esc(g[1])+'</legend>'+g[2].map(function(f){return field(f,au,stt.v);}).join('')+'</fieldset>';}).join('')+'</div>'+
  (ro()?'':'<div class="ebar"><button type="button" class="eb" data-reset="1">Volver a los valores de ejemplo</button></div>')+'</div>';
 host.innerHTML=h;}
function refresh(){var r=host.querySelector('#vR');if(r)r.innerHTML=results();}

host.addEventListener('input',function(e){var k=e.target.dataset&&e.target.dataset.k;if(!k||ro())return;var o=load(),x=String(e.target.value).trim();
 if(x==='')o.v[k]='';else{var n=parseFloat(x.replace(',','.'));if(!isFinite(n)||n<0)return;o.v[k]=n;}
 save(o);var b=host.querySelector('.ex');if(b)b.remove();refresh();});
host.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||ro())return;var D=b.dataset,o;
 if(D.hsave){o=load();var c=calc(vals(o,auto())),m=iso().slice(0,7),r=o.h.filter(function(x){return x.m===m;})[0];
  if(!r){r={id:uid(),m:m};o.h.push(r);}r.tot=Math.round(c.tot);r.n=c.n;r.kg=Math.round(c.kg*10)/10;r.c={};CAT.forEach(function(x){r.c[x[0]]=Math.round(c[x[0]]);});
  save(o);S.msg='Costo de '+mName(m).toLowerCase()+' guardado: '+$m(c.tot)+'.';draw();}
 else if(D.hdel){o=load();var x=o.h.filter(function(y){return y.id===D.hdel;})[0];if(!x||!confirm('¿Borrar el costo guardado de '+mName(x.m).toLowerCase()+'? Queda en la papelera.'))return;o.h=o.h.filter(function(y){return y.id!==D.hdel;});save(o);S.msg='Mes borrado del historial.';draw();}
 else if(D.reset){if(!confirm('¿Volver a los valores de ejemplo? El historial guardado no se borra.'))return;o=load();o.v={};save(o);S.msg='Variables en valores de ejemplo.';draw();}});

/* ---- menú: dentro de "Cría y levante", debajo de Animales de cría ---- */
var nV=document.createElement('button');nV.type='button';nV.id='nV';nV.setAttribute('aria-pressed','false');nV.textContent='Costeo levante';
if(nC)nC.after(nV);else{var g=document.createElement('div');g.className='mg';g.innerHTML='<div class="mh">Cría y levante</div>';g.appendChild(nV);nav.appendChild(g);}
if(nC)try{new MutationObserver(function(){nV.style.display=nC.style.display;}).observe(nC,{attributes:true,attributeFilter:['style']});}catch(e){}
function off(){host.hidden=true;nV.classList.remove('on');nV.setAttribute('aria-pressed','false');}
nV.addEventListener('click',function(){['hL','hT','hA','hR','hI','hG','hE','hPm','hP0'].forEach(function(i){var x=document.getElementById(i);if(x)x.hidden=true;});
 [].forEach.call(nav.querySelectorAll('button[aria-pressed]'),function(x){if(x!==nV){x.classList.remove('on');x.setAttribute('aria-pressed','false');}});
 host.hidden=false;draw();nV.classList.add('on');nV.setAttribute('aria-pressed','true');nav.classList.remove('open');var mb=document.getElementById('mBtn');if(mb)mb.setAttribute('aria-expanded','false');window.scrollTo(0,0);});
nav.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&b!==nV&&/^n[A-Z]/.test(b.id||'')&&!host.hidden)off();});
})();
