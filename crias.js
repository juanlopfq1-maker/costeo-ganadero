// Cria y levante: mismo formato que Animales adultos (lista + hoja de vida) con curva de crecimiento, numero automatico (anio+semana+consecutivo) y plan de manejo.
(function(){
var CK='crias_cfg_v1',MN=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
var DEF={yd:2,sep:'',pad:2,reset:'semana',destete:210,gdpObj:600,pobj:330,ciclo:21,gest:283,edadServ:0,lotes:[],plan:[
 {id:'p1',n:'Curar ombligo y calostro',d:1,sx:'',on:1},
 {id:'p2',n:'Desparasitación',d:90,sx:'',on:1},
 {id:'p3',n:'Vacuna brucelosis (hembras, 3 a 8 meses)',d:120,sx:'H',on:1},
 {id:'p4',n:'Segunda desparasitación',d:180,sx:'',on:1},
 {id:'p5',n:'Evaluar peso para primer servicio',d:450,sx:'H',on:1}]};
var nav=document.querySelector('.nav'),nA=document.getElementById('nA');
if(!nav||!nA||!window.__hv||!window.__hv.A)return;
var nC=document.createElement('button');nC.type='button';nC.id='nC';nC.setAttribute('aria-pressed','false');nC.textContent='Cría y levante';
var nL=document.getElementById('nL');
nA.after(nC);
nC.addEventListener('click',function(){window.__hv.setMode('cl');});
try{new MutationObserver(function(){nC.style.display=nL.style.display==='none'?'none':'';}).observe(nL,{attributes:true,attributeFilter:['style']});}catch(e){}
var cfg=load();
function load(){var c={};try{c=JSON.parse(localStorage.getItem(CK))||{};}catch(e){}var o=JSON.parse(JSON.stringify(DEF));Object.keys(c).forEach(function(k){if(k!=='plan')o[k]=c[k];});if(Array.isArray(c.plan))o.plan=c.plan;if(!Array.isArray(o.lotes))o.lotes=[];return o;}
function saveCfg(){try{localStorage.setItem(CK,JSON.stringify(cfg));}catch(e){}}
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function pad(n,k){var s=String(n);while(s.length<k)s='0'+s;return s;}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-'+pad(d.getDate(),2);}
function dn(s){var t=Date.parse(s);return isNaN(t)?NaN:Math.floor(t/864e5);}
function today(){return dn(iso(new Date()));}
function fmtN(n){var s=new Date(n*864e5).toISOString().slice(0,10).split('-');return s[2]+'/'+s[1]+'/'+s[0].slice(2);}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function nf(v){return (Math.round(v*10)/10).toString().replace('.',',');}
function A(){return window.__hv.A();}

// ---- numero automatico ----
function isoWeek(s){var d=new Date((dn(s)||today())*864e5),day=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-day+3);var y=d.getUTCFullYear(),f=new Date(Date.UTC(y,0,4)),w=1+Math.round(((d-f)/864e5-3+((f.getUTCDay()+6)%7))/7);return {y:y,w:w};}
window.__nn=function(f){
 var iw=isoWeek(f),ys=cfg.yd===4?String(iw.y):String(iw.y).slice(-2),max=0,all=A(),have={};
 all.forEach(function(a){have[String(a.n)]=1;var m=a.num;if(!m||m.y!==iw.y)return;if(cfg.reset==='semana'&&m.w!==iw.w)return;if(m.c>max)max=m.c;});
 var c=max+1,n;do{n=ys+cfg.sep+pad(iw.w,2)+cfg.sep+pad(c,+cfg.pad||2);if(have[n])c++;}while(have[n]);
 return {n:n,m:{y:iw.y,w:iw.w,c:c}};};

// ---- logica ----
function tgt(a){return a&&a.pj&&+a.pj.kg>0?+a.pj.kg:cfg.pobj;}
function enCL(a){return a.grupo==='cl'&&(a.estado||'activo')==='activo';}
function edadD(a){var d=dn(a.fnac);return isNaN(d)?NaN:today()-d;}
function edadTxt(a){var e=edadD(a);if(isNaN(e)||e<0)return '—';if(e<60)return e+' d';var m=e/30.4;return m<24?nf(m)+' m':nf(m/12)+' a';}
function etapa(a){var e=edadD(a);if(isNaN(e))return ['Sin fecha',''];return e<cfg.destete?['Cría','b']:['Levante','g'];}
function items(){return cfg.plan.filter(function(p){return p.on;}).concat([{id:'destete',n:'Destete y pesaje',d:cfg.destete,sx:'',on:1}]);}
function tareas(a){var out=[],f=dn(a.fnac);if(isNaN(f))return out;var T=today();
 items().forEach(function(p){if(p.sx&&p.sx!==(a.sexo==='M'?'M':'H'))return;if(a.plan&&a.plan[p.id])return;var due=f+(+p.d||0);out.push({p:p,due:due,dif:due-T});});
 return out.sort(function(x,y){return x.due-y.due;});}
function pesos(a){try{return window.__hv.pesos(a);}catch(e){return [];}}
function lsq(P){var n=P.length,sx=0,sy=0,sxx=0,sxy=0;P.forEach(function(q){sx+=q.t;sy+=q.p;sxx+=q.t*q.t;sxy+=q.t*q.p;});var d=n*sxx-sx*sx;if(n<2||d===0)return null;var m=(n*sxy-sx*sy)/d;return {m:m,b:(sy-m*sx)/n};}
function pts(a){var f0=dn(a.fnac);return pesos(a).map(function(q){return {t:dn(q.f)-f0,p:q.p,f:q.f};}).filter(function(q){return !isNaN(q.t);});}
window.__ce=etapa;

// ---- lotes (nombres en crias_cfg_v1.lotes, asignación en la hoja de vida: a.lote) ----
function lotN(id){var l=cfg.lotes.filter(function(x){return x.id===id;})[0];return l?l.n:'';}
function lotOf(a){return a.lote&&lotN(a.lote)?a.lote:'';}
window.__clo=function(){return [['','Sin lote']].concat(cfg.lotes.map(function(l){return [l.id,l.n];}));};
window.__clf=function(a){var f=J.lf;if(!f)return true;return f==='-'?!lotOf(a):lotOf(a)===f;};
window.__clc=function(){if(!cfg.lotes.length)return '';var o=[['','Todos los lotes']].concat(cfg.lotes.map(function(l){return [l.id,l.n];}),[['-','Sin lote']]);
 return '<div class="fl lf"><span class="lfl">Lote</span>'+o.map(function(x){return '<button type="button" class="ch'+((J.lf||'')===x[0]?' on':'')+'" data-lf="'+esc(x[0])+'">'+esc(x[1])+'</button>';}).join('')+'</div>';};
function lotesCard(){var L=A().filter(enCL),cnt={};L.forEach(function(a){var k=lotOf(a);cnt[k]=(cnt[k]||0)+1;});
 var h='<div class="card"><h2>Lotes de cría y levante</h2><p class="sub">Divide los animales en lotes para comparar su crecimiento. El resumen general y por lote está arriba.</p>';
 h+=cfg.lotes.length?cfg.lotes.map(function(l,i){return '<div class="pl lr"><input data-li="'+i+'" value="'+esc(l.n)+'" aria-label="Nombre del lote"><span class="lc">'+(cnt[l.id]||0)+' animal'+((cnt[l.id]||0)===1?'':'es')+'</span><button class="btn sm" type="button" data-ldel="'+i+'" aria-label="Borrar lote">✕</button></div>';}).join('')+(cnt['']?'<p class="sub" style="margin:4px 0">Sin lote: '+cnt['']+' animal(es).</p>':''):'<p class="none">Aún no hay lotes. Todos los animales están en un solo grupo.</p>';
 h+='<div class="row" style="margin-top:8px"><button class="btn sm" type="button" data-ladd="1">+ Nuevo lote</button>'+(cfg.lotes.length?'<button class="btn sm pri" type="button" data-lgo="1">Pasar animales a un lote</button>':'')+'</div>';
 if(G.open&&cfg.lotes.length){var E=L.slice().sort(function(x,y){return String(x.n).localeCompare(String(y.n),'es',{numeric:true});}),n=E.filter(function(a){return G.on[a.id];}).length;
  h+='<form id="lgf" style="margin-top:10px"><div><label for="lgt">Pasar a</label><select id="lgt" name="to">'+window.__clo().map(function(x){return '<option value="'+esc(x[0])+'"'+(G.to===x[0]?' selected':'')+'>'+esc(x[1])+'</option>';}).join('')+'</select></div>'+
  '<h3 id="lgh">Animales ('+n+' de '+E.length+')</h3><div style="max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:8px">'+(E.length?E.map(function(a){return '<label class="jr"><input type="checkbox" data-gid="'+esc(a.id)+'"'+(G.on[a.id]?' checked':'')+'><b>#'+esc(a.n)+'</b><span style="color:var(--muted)">'+(a.sexo==='M'?'Macho':'Hembra')+' · '+etapa(a)[0]+' · '+edadTxt(a)+' · '+esc(lotN(lotOf(a))||'Sin lote')+'</span></label>';}).join(''):'<p class="none" style="padding:8px">No hay animales activos.</p>')+'</div>'+
  '<div class="row" style="margin-top:10px"><button class="btn pri" id="lgo" type="submit">Pasar '+n+' animales</button><button type="button" class="btn" data-lgx="1">Cancelar</button></div></form>';}
 return h+'</div>';}
var G={open:false,to:'',on:{}};

// ---- resumen del área, en general y por lote ----
function grpStats(L,D){var T=today(),o={n:L.length,h:0,m:0,ed:[],pw:[],gd:[],ok:0,sp:0,srv:0,hs:0,muer:0,vend:0};
 L.forEach(function(a){if(a.sexo==='M')o.m++;else o.h++;var e=edadD(a);if(!isNaN(e)&&e>=0)o.ed.push(e);var P=pts(a),c=P.length?P[P.length-1]:null;
  if(c){o.pw.push(c.p);if(T-dn(c.f)>60)o.sp++;}else o.sp++;
  if(P.length>1){var dd=c.t-P[0].t;if(dd>0){var g=(c.p-P[0].p)/dd*1000;o.gd.push(g);if(g>=cfg.gdpObj)o.ok++;}}
  if(a.sexo!=='M'){o.hs++;if(c&&c.p>=tgt(a))o.srv++;}});
 D.forEach(function(a){if(a.estado==='muerto')o.muer++;else if(a.estado==='vendido')o.vend++;});
 function av(v){return v.length?v.reduce(function(s,x){return s+x;},0)/v.length:null;}
 o.edP=av(o.ed);o.pwP=av(o.pw);o.gdP=av(o.gd);var base=o.n+o.muer+o.vend;o.mort=base?o.muer/base*100:null;return o;}
window.__cr=function(){var T=today(),act=A().filter(enCL),sal=A().filter(function(a){if(a.grupo!=='cl')return false;var es=a.estado||'activo';if(es!=='muerto'&&es!=='vendido')return false;var d=dn(a.fest);return !isNaN(d)&&T-d>=0&&T-d<=365;}),
 G2=[{k:'*',n:'Toda el área',L:act,D:sal}];
 if(cfg.lotes.length){cfg.lotes.forEach(function(l){G2.push({k:l.id,n:l.n,L:act.filter(function(a){return lotOf(a)===l.id;}),D:sal.filter(function(a){return lotOf(a)===l.id;})});});
  var sl=act.filter(function(a){return !lotOf(a);}),sd=sal.filter(function(a){return !lotOf(a);});if(sl.length||sd.length)G2.push({k:'-',n:'Sin lote',L:sl,D:sd});}
 G2.forEach(function(g){g.s=grpStats(g.L,g.D);});
 var mo=cfg.gdpObj;
 function v(x,suf,dec){return x==null?'—':(dec?nf(x):Math.round(x))+(suf||'');}
 function ok(s){return s.gdP==null?'':s.gdP>=mo?'up':'dn';}
 function meter(s){if(s.gdP==null)return '<div class="rm"><div class="rmb"></div><small>Sin GDP: faltan dos pesajes</small></div>';var mx=Math.max(s.gdP,mo)*1.15;return '<div class="rm"><div class="rmb"><i class="'+ok(s)+'" style="width:'+(s.gdP/mx*100).toFixed(1)+'%"></i><b style="left:'+(mo/mx*100).toFixed(1)+'%" title="Meta '+mo+' g/día"></b></div><small><span class="'+ok(s)+'">'+Math.round(s.gdP)+' g/día</span> · meta '+mo+'</small></div>';}
 function tile(val,lab,cls){return '<div class="k'+(cls?' '+cls:'')+'"><b>'+val+'</b><span>'+lab+'</span></div>';}
 var s=G2[0].s,h='<div class="card rs"><div class="rh"><div><h2>Resumen de cría y levante</h2><p class="sub">'+act.length+' animal(es) activos'+(cfg.lotes.length?' en '+cfg.lotes.length+' lote(s)':'')+' · meta de ganancia '+mo+' g/día</p></div></div>';
 h+='<div class="kp rk">'+tile(s.n+' <small>('+s.h+' H / '+s.m+' M)</small>','Animales activos')+tile(s.edP==null?'—':nf(s.edP/30.4)+' m','Edad promedio')+tile(v(s.pwP,' kg'),'Peso promedio')+tile(v(s.gdP),'GDP promedio (g/día)',ok(s))+tile(s.gd.length?s.ok+' de '+s.gd.length:'—','Cumplen la meta de GDP')+tile(s.sp,'Sin pesaje en 60 días',s.sp?'dn':'')+tile(s.hs?s.srv+' de '+s.hs:'—','Hembras con peso de servicio')+tile(s.muer+' / '+s.vend,'Muertes / ventas 12 meses')+tile(v(s.mort,' %',1),'Mortalidad 12 meses',s.mort>0?'dn':'')+'</div>'+meter(s);
 var Lg=G2.slice(1);
 if(Lg.length){h+='<h3>Por lote</h3><div class="rl">'+Lg.map(function(g){var t=g.s;return '<div class="rc"><div class="rct"><b>'+esc(g.n)+'</b><button type="button" class="btn sm" data-lf="'+esc(g.k)+'">Ver animales</button></div>'+meter(t)+
  '<dl><dt>Animales (H/M)</dt><dd>'+t.n+' ('+t.h+'/'+t.m+')</dd><dt>Edad prom.</dt><dd>'+(t.edP==null?'—':nf(t.edP/30.4)+' m')+'</dd><dt>Peso prom.</dt><dd>'+v(t.pwP,' kg')+'</dd><dt>GDP prom.</dt><dd class="'+ok(t)+'">'+v(t.gdP,' g/día')+'</dd><dt>Cumplen meta</dt><dd>'+(t.gd.length?t.ok+' de '+t.gd.length:'—')+'</dd><dt>Sin pesaje 60 d</dt><dd>'+t.sp+'</dd><dt>Peso de servicio</dt><dd>'+(t.hs?t.srv+' de '+t.hs+' hembras':'—')+'</dd><dt>Muertes / ventas 12 m</dt><dd>'+t.muer+' / '+t.vend+'</dd><dt>Mortalidad</dt><dd>'+v(t.mort,' %',1)+'</dd></dl></div>';}).join('')+'</div>';}
 var B=Lg.filter(function(g){return g.s.gdP!=null;});
 if(B.length){var mx=Math.max.apply(null,B.map(function(g){return g.s.gdP;}).concat([mo]))*1.15;
  h+='<h3>Ganancia diaria por lote</h3><div class="rg">'+B.map(function(g){return '<div class="rgr" title="'+esc(g.n)+': '+Math.round(g.s.gdP)+' g/día"><span>'+esc(g.n)+'</span><div class="rmb"><i class="'+ok(g.s)+'" style="width:'+(g.s.gdP/mx*100).toFixed(1)+'%"></i><b style="left:'+(mo/mx*100).toFixed(1)+'%"></b></div><em class="'+ok(g.s)+'">'+Math.round(g.s.gdP)+'</em></div>';}).join('')+'</div><p class="sub rlg"><span><i class="dot up"></i>Cumple la meta de '+mo+' g/día</span><span><i class="dot dn"></i>Está por debajo</span><span><i class="tick"></i>Meta</span></p>';}
 h+='<details class="rd"'+(Lg.length?'':' open')+'><summary>Tabla comparativa</summary><div class="tw"><table class="cgt"><thead><tr><th>Grupo</th><th>Animales (H/M)</th><th>Edad prom.</th><th>Peso prom.</th><th>GDP prom. g/día</th><th>Cumplen meta</th><th>Sin pesaje 60 d</th><th>Peso de servicio</th><th>Muertes 12 m</th><th>Ventas 12 m</th><th>Mortalidad</th></tr></thead><tbody>'+
  G2.map(function(g,i){var s=g.s;return '<tr'+(i===0?' style="font-weight:700"':'')+'><td>'+(i===0?esc(g.n):'<button type="button" class="btn sm" data-lf="'+esc(g.k)+'">'+esc(g.n)+'</button>')+'</td><td>'+s.n+' ('+s.h+'/'+s.m+')</td><td>'+(s.edP==null?'—':nf(s.edP/30.4)+' m')+'</td><td>'+v(s.pwP,' kg')+'</td><td class="'+ok(s)+'">'+v(s.gdP)+'</td><td>'+(s.gd.length?s.ok+' de '+s.gd.length:'—')+'</td><td>'+s.sp+'</td><td>'+(s.hs?s.srv+' de '+s.hs+' hembras':'—')+'</td><td>'+s.muer+'</td><td>'+s.vend+'</td><td>'+v(s.mort,' %',1)+'</td></tr>';}).join('')+'</tbody></table></div></details>';
 h+='<details class="rd"><summary>¿Cómo se calcula?</summary><p class="sub">Sale de los pesajes, la fecha de nacimiento y el estado de cada animal. GDP = (último peso − primer peso) ÷ días entre los dos pesajes, promedio de los animales con dos o más pesajes. Mortalidad = muertes de los últimos 12 meses ÷ (activos + muertes + ventas de esos 12 meses). Peso de servicio: hembras que ya llegan a su peso objetivo.</p></details>';
 if(!act.length)h+='<p class="none">Aún no hay animales activos en cría y levante.</p>';
 return h+'</div>'+lotesCard()+varsCard();};

// ---- estilos propios dentro de Animales ----
var CSS='.detail,.side,.card,.two>div{min-width:0}.tk{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;max-height:300px;overflow:auto}.tk li{display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--field);border-left:4px solid var(--info);border-radius:8px;padding:7px 10px;font-size:.86rem}.tk li.v{border-left-color:var(--bad)}.tk li.p{border-left-color:var(--warn)}'+
'.vb{display:flex;gap:5px;align-items:flex-end;height:130px;padding-top:16px}.vb div{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:.68rem;color:var(--muted)}.vb i{display:block;width:100%;border-radius:4px 4px 0 0;background:#5b8fd6;min-height:2px}.vb em{font-style:normal;color:var(--ink)}'+
'.cf{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}.pl{display:grid;grid-template-columns:2fr 80px 110px auto auto;gap:6px;align-items:center;margin:6px 0}.tw{overflow-x:auto}.cgt{width:100%;border-collapse:collapse;font-size:.86rem;min-width:520px}.cgt th,.cgt td{text-align:left;padding:7px 6px;border-bottom:1px solid var(--line);white-space:nowrap}.cgt th{color:var(--muted);font-weight:600;font-size:.76rem}'+
'.jr{display:flex;gap:8px;align-items:center;padding:6px 4px;border-bottom:1px solid var(--line);font-size:.88rem;cursor:pointer}.jr input{width:auto;min-height:0;flex:none}.fl{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.bd.g{background:var(--ok)}.bd.b{background:var(--info)}.bd.r{background:var(--bad)}.bd.w{background:var(--warn)}@media (max-width:899px){.clm.nosel .detail{display:block}}'+
'.k4{display:grid;grid-template-columns:repeat(4,1fr)}.k4 .k{min-width:0}@media (max-width:480px){.k4{grid-template-columns:repeat(2,1fr)}}.k.dn b,.dn{color:var(--bad)}.k.up b,.up{color:var(--ok)}'+
'.rs h2{margin:0}.rs .sub{margin:2px 0 10px}.rk{display:grid;grid-template-columns:repeat(3,1fr)}.cf{align-items:end}.rk .k{min-width:0}.rk small{font-size:.72rem;font-weight:500;color:var(--muted)}'+
'.rm{margin:10px 0 4px}.rm small{font-size:.76rem;color:var(--muted)}.rmb{position:relative;height:10px;border-radius:99px;background:var(--field);margin-bottom:4px}.rmb i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:var(--ok)}.rmb i.dn{background:var(--bad)}.rmb b{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:var(--ink);opacity:.55;border-radius:2px}'+
'.rl{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}.rc{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--field)}.rct{display:flex;justify-content:space-between;align-items:center;gap:8px}.rct b{font-size:.95rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'.rc dl{display:grid;grid-template-columns:1fr auto;gap:4px 10px;margin:8px 0 0;font-size:.82rem}.rc dt{color:var(--muted)}.rc dd{margin:0;text-align:right;font-weight:600;font-variant-numeric:tabular-nums}'+
'.rg{display:flex;flex-direction:column;gap:8px}.rgr{display:grid;grid-template-columns:minmax(90px,30%) 1fr 48px;gap:10px;align-items:center;font-size:.82rem}.rgr span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rgr .rmb{height:14px;margin:0}.rgr em{font-style:normal;font-weight:700;text-align:right;font-variant-numeric:tabular-nums}'+
'.rlg span{white-space:nowrap}.rlg{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;margin-top:8px}.dot{display:inline-block;width:10px;height:10px;border-radius:99px;margin-right:4px;vertical-align:middle}.dot.up{background:var(--ok)}.dot.dn{background:var(--bad)}.tick{display:inline-block;width:2px;height:12px;background:var(--ink);opacity:.55;margin-right:4px;vertical-align:middle}'+
'.rd{margin-top:12px;border-top:1px solid var(--line);padding-top:10px}.rd summary{cursor:pointer;font-weight:700;font-size:.88rem}.rd .tw,.rd .sub{margin-top:8px}'+
'.lr{grid-template-columns:1fr auto auto}.lc{font-size:.78rem;color:var(--muted);white-space:nowrap}.lf{align-items:center}.lfl{font-size:.74rem;color:var(--muted);font-weight:700;margin-right:2px}';
var prev=window.__hw;
window.__hw=function(sr,AA,S){J.mode=S.mode==='cl'?'cl':'ad';if(S.mode!=='cl'&&prev)prev(sr,AA,S);if(!sr.getElementById('cst')){var st=document.createElement('style');st.id='cst';st.textContent=CSS;sr.appendChild(st);}var wr=sr.querySelector('.wrap');if(wr)wr.classList.toggle('clm',J.mode==='cl');
 if(J.mode==='ad'){var side=sr.getElementById('side');if(side&&!side.querySelector('#jf,.jb')){var w=document.createElement('div');w.innerHTML=J.open?jCard():'<div class="jb row" style="margin-bottom:8px"><button class="btn pri sm" type="button" data-jo="1">Jornada de manejo (vacunas, desparasitación…)</button></div>';side.insertBefore(w.firstChild,side.firstChild);}}};

// ---- panel lateral (lista de la izquierda) ----
function tlist(arr,link){return arr.length?'<ul class="tk">'+arr.map(function(o){var c=o.t.dif<0?'v':'p';return '<li class="'+c+'"><span>'+(link?'<button type="button" class="btn sm" data-go="'+esc(o.a.id)+'">#'+esc(o.a.n)+'</button> ':'')+esc(o.t.p.n)+'<br><small style="color:var(--muted)">'+(o.t.dif<0?'vencida hace '+(-o.t.dif)+' d':o.t.dif===0?'es hoy':'en '+o.t.dif+' d')+' · '+fmtN(o.t.due)+'</small></span><button class="btn sm" type="button" data-done="'+esc(o.a.id)+'|'+esc(o.t.p.id)+'">Hecho</button></li>';}).join('')+'</ul>':'';}
var J={mode:'cl',open:false,fil:'todos',off:{},t:'prev',x:'',f:'',k:'',lf:''};
function fld(id,lab,key,val,min,max,step,ph){return '<div><label for="'+id+'">'+lab+'</label><input id="'+id+'" data-c="'+key+'" type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"'+(ph?' placeholder="'+ph+'"':'')+'></div>';}
function varsCard(){return '<div class="card"><h2>Variables generales de cría</h2><p class="sub">Valen para todos los animales de cría y levante. Son valores típicos; ajústalos a tu finca.</p><div class="cf">'+
 fld('cdm','Destete a los (meses)','dm',nf(cfg.destete/30.4).replace(',','.'),1,14,0.5)+
 fld('cpo','Peso objetivo de servicio (kg)','pobj',cfg.pobj,100,900,1)+
 fld('ces','Edad objetivo de servicio (meses)','edadServ',cfg.edadServ>0?cfg.edadServ:'',6,48,0.5,'opcional')+
 fld('cgo','Ganancia diaria objetivo (g/día)','gdpObj',cfg.gdpObj,100,1500,10)+
 fld('cci','Ciclo de celo (días)','ciclo',cfg.ciclo,15,30,1)+
 fld('cge','Gestación (días)','gest',cfg.gest,250,320,1)+'</div></div>';}
function enAD(a){return a.grupo!=='cl'&&(a.estado||'activo')==='activo';}
function gest(a){var r=window.__hv.repro(a);return !!r&&r.st==='gest';}
function jElig(){var ad=J.mode==='ad';return A().filter(ad?enAD:enCL).filter(function(a){if(ad)return J.fil==='todos'||(J.fil==='H'&&a.sexo!=='M')||(J.fil==='M'&&a.sexo==='M')||(J.fil==='gest'&&gest(a))||(J.fil==='nog'&&a.sexo!=='M'&&!gest(a));var e=etapa(a)[0];if(J.fil.indexOf('l:')===0)return lotOf(a)===J.fil.slice(2);return J.fil==='todos'||(J.fil==='cria'&&e==='Cría')||(J.fil==='lev'&&e==='Levante')||(J.fil==='H'&&a.sexo!=='M')||(J.fil==='M'&&a.sexo==='M');}).sort(function(x,y){return String(x.n)<String(y.n)?-1:1;});}
function jCard(){var L=jElig(),n=L.filter(function(a){return !J.off[a.id];}).length,T=iso(new Date()),nm=items().map(function(p){return p.n;}).concat(['Aftosa','Brucelosis','Clostridiales (triple)','Rabia','Desparasitante','Vitaminas ADE']),
 ch=J.mode==='ad'?[['todos','Todos'],['H','Hembras'],['gest','Gestantes'],['nog','No gestantes'],['M','Machos']]:[['todos','Todos'],['cria','Cría'],['lev','Levante'],['H','Hembras'],['M','Machos']].concat(cfg.lotes.map(function(l){return ['l:'+l.id,l.n];}));
 return '<div class="card"><h2>Jornada de manejo</h2><p class="sub">Registra la misma labor en varios animales a la vez. Queda en la hoja de vida de cada uno.</p><form id="jf"><div class="f">'+
 '<div><label for="jt">Tipo</label><select id="jt" name="t"><option value="prev"'+(J.t==='prev'?' selected':'')+'>Vacuna / desparasitación</option><option value="salud"'+(J.t==='salud'?' selected':'')+'>Tratamiento</option></select></div>'+
 '<div><label for="jp">Producto o labor</label><input id="jp" name="x" list="jpl" autocomplete="off" required value="'+esc(J.x)+'"><datalist id="jpl">'+nm.map(function(s){return '<option value="'+esc(s)+'">';}).join('')+'</datalist></div>'+
 '<div><label for="jd">Fecha</label><input id="jd" name="f" type="date" required max="'+T+'" value="'+esc(J.f||T)+'"></div>'+
 ''+(J.mode==='ad'?'':'<div><label for="jk">Cumple la tarea del plan</label><select id="jk" name="k"><option value="">Ninguna</option>'+items().map(function(p){return '<option value="'+esc(p.id)+'"'+(J.k===p.id?' selected':'')+'>'+esc(p.n)+'</option>';}).join('')+'</select></div>')+'</div>'+
 '<h3 id="jh">Animales ('+n+' de '+L.length+')</h3><div class="fl">'+ch.map(function(x){return '<button type="button" class="btn sm'+(J.fil===x[0]?' pri':'')+'" data-jf="'+x[0]+'">'+x[1]+'</button>';}).join('')+'<button type="button" class="btn sm" data-jall="1">Marcar todos</button><button type="button" class="btn sm" data-jnone="1">Ninguno</button></div>'+
 '<div style="max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:8px">'+(L.length?L.map(function(a){return '<label class="jr"><input type="checkbox" data-jid="'+esc(a.id)+'"'+(J.off[a.id]?'':' checked')+'><b>#'+esc(a.n)+'</b><span style="color:var(--muted)">'+(a.sexo==='M'?'Macho':'Hembra')+(J.mode==='ad'?(a.nombre?' · '+esc(a.nombre):'')+(gest(a)?' · Gestante':''):' · '+etapa(a)[0]+' · '+edadTxt(a))+'</span></label>';}).join(''):'<p class="none" style="padding:8px">No hay animales con ese filtro.</p>')+'</div>'+
 '<div class="row" style="margin-top:10px"><button class="btn pri" id="jgo" type="submit">Registrar en '+n+' animales</button><button type="button" class="btn" data-jx="1">Cancelar</button></div></form></div>';}
window.__cp=function(){
 var L=A().filter(enCL),cria=0,lev=0,tv=0,tp=0,tasks=[];
 L.forEach(function(a){var e=etapa(a)[0];if(e==='Cría')cria++;else if(e==='Levante')lev++;tareas(a).forEach(function(t){if(t.dif<=14&&t.dif>=-120)tasks.push({a:a,t:t});if(t.dif<0&&t.dif>=-120)tv++;else if(t.dif>=0&&t.dif<=14)tp++;});});
 tasks.sort(function(x,y){return x.t.due-y.t.due;});
 var yr=new Date().getFullYear(),mo=[],k;for(k=11;k>=0;k--){var d=new Date(yr,new Date().getMonth()-k,1);mo.push({y:d.getFullYear(),m:d.getMonth(),v:0});}
 A().forEach(function(a){if(a.grupo!=='cl'&&!a.num)return;var f=dn(a.fnac);if(isNaN(f))return;var d=new Date(f*864e5);mo.forEach(function(x){if(x.y===d.getUTCFullYear()&&x.m===d.getUTCMonth())x.v++;});});
 var mx=Math.max.apply(null,mo.map(function(x){return x.v;}).concat([1]));
 var nx=window.__nn(iso(new Date()));
 return (J.open?jCard():'')+'<div class="card"><h2>Panel de cría y levante</h2><div class="kp k4"><div class="k"><b>'+cria+'</b><span>En cría</span></div><div class="k"><b>'+lev+'</b><span>En levante</span></div><div class="k'+(tv?' dn':'')+'"><b>'+tv+'</b><span>Tareas vencidas</span></div><div class="k"><b>'+tp+'</b><span>Próximos 14 días</span></div></div><div class="row" style="margin:10px 0"><button class="btn pri sm" type="button" data-jo="1">Jornada de manejo (vacunas, desparasitación…)</button></div>'+
  '<h3>Nacimientos por mes</h3><div class="vb">'+mo.map(function(x){return '<div title="'+x.v+'"><em>'+(x.v||'')+'</em><i style="height:'+(x.v/mx*90)+'px"></i>'+MN[x.m]+'</div>';}).join('')+'</div>'+
  '<h3>Tareas de manejo</h3>'+(tasks.length?tlist(tasks.slice(0,60),true):'<p class="none">Sin tareas vencidas ni próximas.</p>')+cfgHtml(nx)+'</div>';};
function cfgHtml(nx){
 return '<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Numeración y plan de manejo</summary><p class="sub" style="margin-top:8px">Próximo número hoy: <b>'+esc(nx.n)+'</b>. Formato: año + semana + consecutivo. Los valores son típicos; confírmalos con tu veterinario.</p><div class="cf">'+
  '<div><label for="cyd">Dígitos del año</label><select id="cyd" data-c="yd"><option value="2"'+(cfg.yd==2?' selected':'')+'>2 (26)</option><option value="4"'+(cfg.yd==4?' selected':'')+'>4 (2026)</option></select></div>'+
  '<div><label for="csep">Separador</label><select id="csep" data-c="sep"><option value=""'+(cfg.sep===''?' selected':'')+'>Ninguno</option><option value="-"'+(cfg.sep==='-'?' selected':'')+'>Guion (-)</option><option value="."'+(cfg.sep==='.'?' selected':'')+'>Punto (.)</option></select></div>'+
  '<div><label for="cpad">Dígitos del consecutivo</label><select id="cpad" data-c="pad"><option value="2"'+(cfg.pad==2?' selected':'')+'>2 (01)</option><option value="3"'+(cfg.pad==3?' selected':'')+'>3 (001)</option><option value="4"'+(cfg.pad==4?' selected':'')+'>4 (0001)</option></select></div>'+
  '<div><label for="crs">El consecutivo reinicia cada</label><select id="crs" data-c="reset"><option value="semana"'+(cfg.reset==='semana'?' selected':'')+'>Semana</option><option value="anio"'+(cfg.reset==='anio'?' selected':'')+'>Año</option></select></div>'+
  '</div><h3>Plan de manejo (según la edad)</h3>'+
  cfg.plan.map(function(p,i){return '<div class="pl"><input data-pi="'+i+'" data-pf="n" value="'+esc(p.n)+'" aria-label="Tarea"><input data-pi="'+i+'" data-pf="d" type="number" min="0" value="'+p.d+'" aria-label="Día de edad"><select data-pi="'+i+'" data-pf="sx" aria-label="Para"><option value=""'+(!p.sx?' selected':'')+'>Todos</option><option value="H"'+(p.sx==='H'?' selected':'')+'>Hembras</option><option value="M"'+(p.sx==='M'?' selected':'')+'>Machos</option></select><label style="margin:0;display:flex;gap:4px;align-items:center"><input style="width:auto;min-height:0" type="checkbox" data-pi="'+i+'" data-pf="on"'+(p.on?' checked':'')+'>activa</label><button class="btn sm" type="button" data-pdel="'+i+'">✕</button></div>';}).join('')+
  '<button class="btn sm" type="button" data-padd="1">+ Agregar tarea</button></details>';}

// ---- hoja de vida del animal en cria/levante ----
function chart(P,a,edad,tr){
 var W=680,H=280,L=44,B=28,R=12,Tp=12,last=P[P.length-1],ob=cfg.gdpObj/1000,p0=P[0];
 var xm=Math.max(last.t,edad,60)+30,eta=null;
 if(tr&&tr.m>0&&last.p<tgt(a)){eta=(tgt(a)-tr.b)/tr.m;if(eta>0&&eta<1500)xm=Math.max(xm,eta+20);else eta=null;}
 function ref(t){return p0.p+(t-p0.t)*ob;}
 var ym=Math.max(last.p,ref(xm),tgt(a)*(eta?1:0),tr?tr.b+tr.m*xm:0);ym=Math.ceil(ym*1.08/50)*50;
 function X(t){return L+t/xm*(W-L-R);}function Y(p){return H-B-p/ym*(H-B-Tp);}
 var g='',i,st=ym>400?100:50;
 for(i=0;i<=ym;i+=st)g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(i)+'" y2="'+Y(i)+'" stroke="rgba(127,127,127,.25)"/><text x="'+(L-6)+'" y="'+(Y(i)+4)+'" text-anchor="end" font-size="11" fill="currentColor">'+i+'</text>';
 var sx=xm>500?100:xm>200?50:30;for(i=0;i<=xm;i+=sx)g+='<text x="'+X(i)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" fill="currentColor">'+i+'</text>';
 g+='<line x1="'+X(edad)+'" x2="'+X(edad)+'" y1="'+Tp+'" y2="'+(H-B)+'" stroke="#8a9a92" stroke-dasharray="2 4"/><text x="'+(X(edad)+4)+'" y="'+(Tp+10)+'" font-size="10" fill="currentColor">hoy</text>';
 g+='<line x1="'+X(p0.t)+'" y1="'+Y(ref(p0.t))+'" x2="'+X(xm)+'" y2="'+Y(ref(xm))+'" stroke="#2f9460" stroke-width="2" stroke-dasharray="6 4"/>';
 if(tr)g+='<line x1="'+X(p0.t)+'" y1="'+Y(tr.b+tr.m*p0.t)+'" x2="'+X(xm)+'" y2="'+Y(tr.b+tr.m*xm)+'" stroke="#c98a14" stroke-width="2" stroke-dasharray="3 4"/>';
 g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(tgt(a))+'" y2="'+Y(tgt(a))+'" stroke="#cf5a4b" stroke-opacity=".6"/><text x="'+(W-R)+'" y="'+(Y(tgt(a))-4)+'" text-anchor="end" font-size="10" fill="#cf5a4b">servicio '+tgt(a)+' kg</text>';
 g+='<polyline fill="none" stroke="#4a7fc4" stroke-width="2.5" points="'+P.map(function(q){return X(q.t).toFixed(1)+','+Y(q.p).toFixed(1);}).join(' ')+'"/>';
 P.forEach(function(q){g+='<circle cx="'+X(q.t).toFixed(1)+'" cy="'+Y(q.p).toFixed(1)+'" r="4" fill="#4a7fc4"><title>'+fmtN(dn(q.f))+': '+q.p+' kg ('+q.t+' d)</title></circle>';});
 g+='<text x="'+(W/2)+'" y="'+H+'" text-anchor="middle" font-size="10" fill="currentColor" opacity=".7">días de edad</text><text x="12" y="'+(H/2)+'" font-size="10" fill="currentColor" opacity=".7" transform="rotate(-90 12 '+(H/2)+')">kg</text>';
 return {svg:'<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Curva de crecimiento de #'+esc(a.n)+'" style="color:var(--ink);max-width:820px;display:block">'+g+'</svg>',eta:eta};}
function stats(a){
 var P=pts(a),tr=P.length>=2?lsq(P):null,cur=P.length?P[P.length-1]:null,gt='—',gl='—';
 if(P.length>1){var dd=cur.t-P[0].t;if(dd>0)gt=Math.round((cur.p-P[0].p)/dd*1000);var q=P[P.length-2],d2=cur.t-q.t;if(d2>0)gl=Math.round((cur.p-q.p)/d2*1000);}
 var c=P.length?chart(P,a,edadD(a),tr):null,eta='—';
 if(c&&c.eta!=null)eta=fmtN(dn(a.fnac)+Math.round(c.eta));else if(cur&&cur.p>=tgt(a))eta='Ya lo alcanzó';
 return {P:P,tr:tr,cur:cur,gt:gt,gl:gl,c:c,eta:eta};}
window.__ck=function(a){var s=stats(a);
 return '<div class="kp" style="margin-top:10px"><div class="k"><b>'+etapa(a)[0]+'</b><span>Etapa</span></div><div class="k"><b>'+edadTxt(a)+'</b><span>Edad</span></div><div class="k"><b>'+(s.cur?s.cur.p+' kg':'—')+'</b><span>Peso actual</span></div><div class="k"><b>'+s.gt+'</b><span>GDP total (g/día)</span></div><div class="k"><b>'+s.gl+'</b><span>GDP último pesaje</span></div><div class="k"><b>'+s.eta+'</b><span>Llega a '+tgt(a)+' kg (servicio)</span></div></div>';};
window.__cg=function(a){var s=stats(a),P=s.P,h;
 h='<div class="card"><h2>Curva de crecimiento (peso vs. edad)</h2>'+(s.c?s.c.svg+'<p class="sub" style="margin-top:6px"><span style="color:#4a7fc4">●</span> Pesajes reales &nbsp; <span style="color:#c98a14">- -</span> Tendencia de este animal &nbsp; <span style="color:#2f9460">- -</span> Referencia a '+cfg.gdpObj+' g/día'+(P.length<2?'<br>Con dos o más pesajes se calcula la tendencia.':'')+'</p>':'<p class="none">Aún no hay pesajes de #'+esc(a.n)+'. Registra el primero aquí abajo.</p>')+
  '<form id="cwf" data-aid="'+esc(a.id)+'" class="row" style="margin-top:10px;align-items:flex-end"><div><label for="cwf1">Fecha</label><input id="cwf1" name="f" type="date" value="'+iso(new Date())+'" max="'+iso(new Date())+'" required></div><div><label for="cwf2">Peso (kg)</label><input id="cwf2" name="p" type="number" step="0.1" min="1" max="1500" required></div><button class="btn pri" type="submit">Registrar pesaje</button></form></div>';
 h+=projCard(a);
 if(P.length)h+='<div class="card"><h2>Pesajes</h2><div class="tw"><table class="cgt"><thead><tr><th>Fecha</th><th>Edad (d)</th><th>Peso (kg)</th><th>Δ kg</th><th>Días</th><th>GDP g/día</th></tr></thead><tbody>'+P.map(function(q,i){var pq=P[i-1],dk=pq?Math.round((q.p-pq.p)*10)/10:'',dt=pq?q.t-pq.t:'',g=pq&&dt>0?Math.round(dk/dt*1000):'';return '<tr><td>'+fmtN(dn(q.f))+'</td><td>'+q.t+'</td><td>'+q.p+'</td><td>'+dk+'</td><td>'+dt+'</td><td>'+g+'</td></tr>';}).join('')+'</tbody></table></div></div>';
 return h;};

function repEv(a){var ev=(a.ev||[]).slice().sort(function(x,y){return x.f<y.f?-1:1;}),o={celo:null,srv:null,nc:0,ns:0,dg:null};ev.forEach(function(e){if(e.t==='celo'){o.celo=e;o.nc++;}else if(e.t==='insem'||e.t==='monta'){o.srv=e;o.ns++;}else if(e.t==='diag')o.dg=e;});return o;}
function pjForm(a,tg){var pj=a.pj||{};return '<form id="pjf" data-aid="'+esc(a.id)+'" class="row" style="align-items:flex-end;margin-bottom:8px"><div><label for="pjk">Peso objetivo (kg)</label><input id="pjk" name="kg" type="number" min="100" max="900" step="1" list="pjl" placeholder="'+cfg.pobj+'" value="'+(pj.kg||'')+'"></div><div><label for="pjm">Edad objetivo de servicio (meses)</label><input id="pjm" name="m" type="number" min="6" max="48" step="0.5" placeholder="'+(cfg.edadServ>0?cfg.edadServ:'opcional')+'" value="'+(pj.m||'')+'"></div><datalist id="pjl"><option value="330"><option value="350"><option value="380"><option value="400"></datalist><button class="btn pri" type="submit">Aplicar</button><button class="btn" type="button" data-pjr="'+esc(a.id)+'">Restablecer</button></form>';}
function projCard(a){var s=stats(a),T=today(),f0=dn(a.fnac),ed=T-f0,tg=tgt(a),pj=a.pj||{},ma=+pj.m>0?+pj.m:(cfg.edadServ>0?+cfg.edadServ:0),dA=ma?Math.round(ma*30.4):0,r=repEv(a),h='<div class="card"><h2>Proyección de peso y servicio</h2>';
 if(!s.cur){return h+pjForm(a,tg)+'<p class="none">Registra al menos un pesaje para proyectar.</p></div>';}
 var sc=[];if(s.tr&&s.tr.m>0)sc.push(['Tendencia de este animal',s.tr.m,s.tr.b+s.tr.m*ed]);
 if(s.P.length>1){var q=s.P[s.P.length-2],dt=s.cur.t-q.t;if(dt>0&&s.cur.p>q.p)sc.push(['Ritmo del último pesaje',(s.cur.p-q.p)/dt,s.cur.p+(s.cur.p-q.p)/dt*(ed-s.cur.t)]);}
 var go=cfg.gdpObj/1000;sc.push(['Meta de '+cfg.gdpObj+' g/día',go,s.cur.p+go*(ed-s.cur.t)]);
 h+=pjForm(a,tg)+'<p class="sub">Peso objetivo de servicio: <b>'+tg+' kg</b>'+(pj.kg>0?' (de este animal)':' (valor general)')+'. Último pesaje: '+s.cur.p+' kg el '+fmtN(dn(s.cur.f))+'.</p><div class="tw"><table class="cgt"><thead><tr><th>Escenario</th><th>g/día</th><th>Peso hoy (est.)</th><th>Días que faltan</th><th>Fecha</th><th>Edad al servicio</th>'+(dA>ed?'<th>Peso a los '+nf(ma)+' m</th>':'')+'</tr></thead><tbody>'+
 sc.map(function(x){var ph=Math.max(x[2],s.cur.p),dl=ph>=tg?0:Math.ceil((tg-ph)/x[1]),fe=T+dl,em=(ed+dl)/30.4;return '<tr><td>'+x[0]+'</td><td>'+Math.round(x[1]*1000)+'</td><td>'+nf(ph)+' kg</td><td><b>'+(dl?dl+' d':'Ya llegó')+'</b></td><td>'+(dl?fmtN(fe):'—')+'</td><td>'+nf(em)+' m</td>'+(dA>ed?'<td>'+nf(ph+x[1]*(dA-ed))+' kg</td>':'')+'</tr>';}).join('')+'</tbody></table></div>';
 var e0=Math.max(sc[0][2],s.cur.p);
 if(dA>ed){h+=e0<tg?'<p class="sub">Para llegar a '+tg+' kg a los '+nf(ma)+' meses necesita ganar <b>'+Math.round((tg-e0)/(dA-ed)*1000)+' g/día</b> desde hoy.</p>':'<p class="sub">Con el ritmo actual ya tendría '+tg+' kg a los '+nf(ma)+' meses.</p>';}else if(ma)h+='<p class="sub">La edad objetivo ('+nf(ma)+' m) ya pasó: tiene '+nf(ed/30.4)+' m.</p>';
 if(sc.length===1)h+='<p class="sub">Con más pesajes se calculan la tendencia y el ritmo reales.</p>';
 var base=sc[0],pr=[30,60,90].map(function(d){var pw=Math.max(s.cur.p,base[2])+base[1]*d;return '<div class="k"><b>'+nf(pw)+' kg</b><span>En '+d+' días ('+base[0].toLowerCase()+')</span></div>';}).join('');
 h+='<h3>Peso proyectado</h3><div class="kp">'+pr+'</div>';
 var ok=Math.max(base[2],s.cur.p)>=tg;
 h+='<h3>Celos y servicios</h3><ul class="tk" style="max-height:none"><li><span>Último celo: <b>'+(r.celo?fmtN(dn(r.celo.f)):'sin registro')+'</b>'+(r.celo?' · próximo estimado '+fmtN(dn(r.celo.f)+(+cfg.ciclo||21))+' (ciclo de '+(+cfg.ciclo||21)+' días)':'')+'<br><small style="color:var(--muted)">'+r.nc+' celo(s) registrado(s)</small></span></li><li><span>Último servicio: <b>'+(r.srv?fmtN(dn(r.srv.f))+(r.srv.x?' · '+esc(r.srv.x):''):'sin registro')+'</b><br><small style="color:var(--muted)">'+r.ns+' servicio(s)'+(r.srv&&!(r.dg&&r.dg.f>=r.srv.f&&/vac/i.test(r.dg.x||''))?' · parto estimado '+fmtN(dn(r.srv.f)+(+cfg.gest||283)):'')+(r.dg?' · diagnóstico: '+esc(r.dg.x||'')+' ('+fmtN(dn(r.dg.f))+')':'')+'</small></span></li></ul>';
 if(a.sexo!=='M'&&ok&&!r.srv)h+='<p class="sub" style="margin-top:8px">Ya alcanzó el peso de servicio y aún no tiene servicio registrado: conviene observar celos para inseminarla.</p>';
 return h+'</div>';}
window.__cm=function(a){var tk=tareas(a).map(function(o){return {a:a,t:o};});return tk.length?tlist(tk,false):'<p class="none">Todo el plan está al día.</p>';};

// ---- acciones (dentro del shadow de Animales) ----
var sr=window.__hv.sr;
sr.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var D=t.dataset,H=window.__hv;
 if(D.done){var p=D.done.split('|'),a=A().filter(function(x){return x.id===p[0];})[0],it=items().filter(function(x){return x.id===p[1];})[0];if(!a||!it)return;var f=iso(new Date());a.plan=a.plan||{};a.plan[it.id]=f;a.ev=a.ev||[];a.ev.push({id:uid(),t:'prev',f:f,x:it.n,d:'Plan de manejo'});H.save();H.msg('Tarea registrada en la hoja de vida de #'+a.n+': '+it.n+'.');H.draw();}
 else if(D.pjr){var ap=A().filter(function(x){return x.id===D.pjr;})[0];if(ap){delete ap.pj;H.save();H.draw();}}
 else if(D.jo){J.open=true;J.off={};J.fil='todos';J.t='prev';J.x='';J.f='';J.k='';H.draw();}
 else if(D.jx){J.open=false;H.draw();}
 else if(D.jf){J.fil=D.jf;J.off={};H.draw();}
 else if(D.jall){J.off={};H.draw();}
 else if(D.jnone){J.off={};jElig().forEach(function(a){J.off[a.id]=1;});H.draw();}
 else if(D.lf!=null){J.lf=D.lf;H.draw();}
 else if(D.ladd){window.__ask('Nombre del lote nuevo:','Lote '+(cfg.lotes.length+1),function(n){n=String(n||'').trim();if(!n)return;cfg.lotes.push({id:'l'+uid(),n:n});saveCfg();H.draw();});}
 else if(D.ldel){var lo=cfg.lotes[+D.ldel];if(lo&&confirm('¿Borrar el lote "'+lo.n+'"? Sus animales quedan sin lote.')){cfg.lotes.splice(+D.ldel,1);A().forEach(function(a){if(a.lote===lo.id)delete a.lote;});if(J.lf===lo.id)J.lf='';saveCfg();H.save();H.draw();}}
 else if(D.lgo){G.open=true;G.on={};G.to=cfg.lotes[0]?cfg.lotes[0].id:'';H.draw();}
 else if(D.lgx){G.open=false;H.draw();}
 else if(D.padd){cfg.plan.push({id:'p'+uid(),n:'Nueva tarea',d:30,sx:'',on:1});saveCfg();H.draw();}
 else if(D.pdel){if(confirm('¿Quitar esta tarea del plan?')){cfg.plan.splice(+D.pdel,1);saveCfg();H.draw();}}});
sr.addEventListener('change',function(e){var t=e.target,D=t.dataset;
 if(t.dataset.gid){if(t.checked)G.on[t.dataset.gid]=1;else delete G.on[t.dataset.gid];var gn=A().filter(function(a){return enCL(a)&&G.on[a.id];}).length,gb=sr.getElementById('lgo'),gh=sr.getElementById('lgh');if(gb)gb.textContent='Pasar '+gn+' animales';if(gh)gh.textContent='Animales ('+gn+' de '+A().filter(enCL).length+')';return;}
 if(t.id==='lgt'){G.to=t.value;return;}
 if(D.li!=null){var ln=cfg.lotes[+D.li],nv=t.value.trim();if(!ln)return;if(!nv){t.value=ln.n;return;}ln.n=nv;saveCfg();window.__hv.draw();return;}
 if(t.dataset.jid){if(t.checked)delete J.off[t.dataset.jid];else J.off[t.dataset.jid]=1;var nn=jElig().filter(function(a){return !J.off[a.id];}).length,jg=sr.getElementById('jgo'),jh=sr.getElementById('jh');if(jg)jg.textContent='Registrar en '+nn+' animales';if(jh)jh.textContent='Animales ('+nn+' de '+jElig().length+')';}
 else if(t.form&&t.form.getAttribute('id')==='jf'&&t.name){J[t.name]=t.value;if(t.name==='k'&&t.value&&!J.x){var it0=items().filter(function(p){return p.id===t.value;})[0];if(it0){J.x=it0.n;t.form.elements.x.value=it0.n;}}}
 else if(D.c){var v=t.value,K=D.c;if(K==='yd'||K==='pad'||K==='gdpObj'||K==='pobj'||K==='dm'||K==='ciclo'||K==='gest'||K==='edadServ')v=+v;
  if(K==='dm'){if(!(v>=1&&v<=14))return;cfg.destete=Math.round(v*30.4);}
  else{if((K==='gdpObj'||K==='pobj')&&!(v>0))return;if(K==='ciclo'&&!(v>=15&&v<=30))return;if(K==='gest'&&!(v>=250&&v<=320))return;if(K==='edadServ'&&!(v>=0&&v<=60))return;cfg[K]=v;}
  saveCfg();window.__hv.draw();}
 else if(D.pi!=null){var p=cfg.plan[+D.pi];if(!p)return;if(D.pf==='on')p.on=t.checked?1:0;else if(D.pf==='d')p.d=Math.max(0,+t.value||0);else p[D.pf]=t.value;saveCfg();window.__hv.draw();}});
sr.addEventListener('submit',function(e){var f=e.target;var fid=f.getAttribute('id');
 if(fid==='jf'){e.preventDefault();var pr=f.elements.x.value.trim(),dt=f.elements.f.value,tp=f.elements.t.value==='salud'?'salud':'prev',kid=f.elements.k?f.elements.k.value:'';if(!pr||!dt)return;if(dt>iso(new Date())){alert('La fecha no puede ser futura.');return;}
  var sel=jElig().filter(function(a){return !J.off[a.id];});if(!sel.length){alert('Marca al menos un animal.');return;}
  var ok=0,dup=0,it=kid?items().filter(function(x){return x.id===kid;})[0]:null;
  sel.forEach(function(a){a.ev=a.ev||[];if(a.ev.some(function(v){return v.t===tp&&v.f===dt&&v.x===pr;})){dup++;return;}a.ev.push({id:uid(),t:tp,f:dt,x:pr,d:'Jornada de manejo'});if(it&&(!it.sx||it.sx===(a.sexo==='M'?'M':'H'))){a.plan=a.plan||{};a.plan[it.id]=dt;}ok++;});
  window.__hv.save();J.open=false;window.__hv.msg('Jornada registrada: '+pr+' en '+ok+' animal(es)'+(dup?' ('+dup+' ya la tenían ese día)':'')+'.');window.__hv.draw();return;}
 if(fid==='lgf'){e.preventDefault();var to=f.elements.to.value,ss=A().filter(function(a){return enCL(a)&&G.on[a.id];});if(!ss.length){alert('Marca al menos un animal.');return;}ss.forEach(function(a){if(to)a.lote=to;else delete a.lote;});window.__hv.save();G.open=false;window.__hv.msg(ss.length+' animal(es) pasaron a '+(lotN(to)||'Sin lote')+'.');window.__hv.draw();return;}
 if(fid==='pjf'){e.preventDefault();var ap=A().filter(function(x){return x.id===f.getAttribute('data-aid');})[0];if(!ap)return;var kg=+f.elements.kg.value,mm=+f.elements.m.value;if(kg>0||mm>0)ap.pj={kg:kg>0?kg:0,m:mm>0?mm:0};else delete ap.pj;window.__hv.save();window.__hv.draw();return;}
 if(fid!=='cwf')return;e.preventDefault();
 var a=A().filter(function(x){return x.id===f.getAttribute('data-aid');})[0];if(!a)return;var d=f.elements.f.value,p=+f.elements.p.value;if(!d||!(p>0))return;if(d>iso(new Date())){alert('La fecha no puede ser futura.');return;}
 var m;try{var j=JSON.parse(localStorage.getItem('pesajes_ternos_v1'))||[],k=String(a.n),x=j.filter(function(r){return String(r.a)===k&&r.f===d;})[0];if(x)x.p=p;else j.push({a:k,s:a.sexo==='M'?'M':'H',f:d,p:p});localStorage.setItem('pesajes_ternos_v1',JSON.stringify(j));m='Pesaje de '+p+' kg guardado (también aparece en Costeo carne, hoja de pesajes).';}catch(x2){m='No se pudo guardar el pesaje.';}
 window.__hv.msg(m);window.__hv.draw();});
window.addEventListener('storage',function(){cfg=load();});
})();
