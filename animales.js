// Animales: hoja de vida por animal (ficha, reproduccion, salud, peso). Datos en localStorage 'hojas_vida_v1' (se sincroniza con el resto).
(function(){
var KEY='hojas_vida_v1',PK='pesajes_ternos_v1',GEST=283,PAL=['#3aa66b','#e2ae55','#5b8fd6','#d9695a','#9b7fd1','#4cb5b0','#8a9a92'];
var host=document.createElement('div');host.id='hA';host.hidden=true;
var nav=document.querySelector('.nav'),hT=document.getElementById('hT');
if(!nav||!hT)return;
hT.after(host);
var nA=document.createElement('button');nA.type='button';nA.id='nA';nA.setAttribute('aria-pressed','false');nA.textContent='Animales';nav.appendChild(nA);
var nL=document.getElementById('nL'),nT=document.getElementById('nT'),hL=document.getElementById('hL');
function showA(on){hL.hidden=on||!nL.classList.contains('on');hT.hidden=on||!nT.classList.contains('on');host.hidden=!on;nA.classList.toggle('on',on);nA.setAttribute('aria-pressed',on);
 if(on){nL.classList.remove('on');nT.classList.remove('on');draw();window.scrollTo(0,0);}}
function syncNav(){var c=document.getElementById('nC'),a=!host.hidden&&S.mode!=='cl',k=!host.hidden&&S.mode==='cl';nA.classList.toggle('on',a);nA.setAttribute('aria-pressed',a);if(c){c.classList.toggle('on',k);c.setAttribute('aria-pressed',k);}}
function setMode(m){S.mode=m;S.tipo=m==='cl'?'celo':'insem';S.fil='activo';S.q='';var a=find(S.sel);if(a&&(a.grupo==='cl')!==(m==='cl'))S.sel=null;showA(true);syncNav();}
nA.addEventListener('click',function(){setMode('ad');});
[nL,nT].forEach(function(b){b.addEventListener('click',function(){host.hidden=true;nA.classList.remove('on');nA.setAttribute('aria-pressed','false');syncNav();});});
try{new MutationObserver(function(){nA.style.display=nL.style.display==='none'?'none':'';}).observe(nL,{attributes:true,attributeFilter:['style']});}catch(e){}

var css=document.createElement('style');css.textContent='#hA{display:block}@media (min-width:900px){#hA{padding:0}}';document.head.appendChild(css);
var sr=host.attachShadow({mode:'open'});

var CSS=[
':host{--ok:#2f9460;--warn:#c98a14;--bad:#cf5a4b;--info:#4a7fc4;--field:rgba(127,127,127,.12);display:block;color:var(--ink);font-family:inherit}',
'*{box-sizing:border-box}',
'.wrap{max-width:1560px;margin:0 auto;padding:46px 12px 24px}',
'h1{font-size:1.3rem;margin:4px 0 2px}h2{font-size:1rem;margin:0 0 8px}h3{font-size:.92rem;margin:12px 0 6px}',
'.sub{color:var(--muted);font-size:.85rem;margin:0 0 10px}',
'.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:12px}',
'.grid{display:grid;gap:14px;align-items:start}',
'@media (min-width:900px){.grid{grid-template-columns:minmax(320px,400px) 1fr}.back{display:none}.list{position:sticky;top:58px;max-height:calc(100vh - 80px);overflow:auto}}',
'@media (max-width:899px){.sel .side{display:none}.nosel .detail{display:none}}',
'.kp{display:flex;flex-wrap:wrap;gap:8px}',
'.k{flex:1 1 90px;background:var(--field);border-radius:10px;padding:8px 10px;min-width:90px}',
'.k b{display:block;font-size:1.25rem;font-variant-numeric:tabular-nums}.k span{font-size:.74rem;color:var(--muted)}',
'.al{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:6px;max-height:260px;overflow:auto}',
'.al li button{width:100%;text-align:left;font:inherit;font-size:.86rem;color:var(--ink);background:var(--field);border:0;border-left:4px solid var(--info);border-radius:8px;padding:8px 10px;cursor:pointer}',
'.al li.warn button{border-left-color:var(--warn)}.al li.bad button{border-left-color:var(--bad)}.al li.ok button{border-left-color:var(--ok)}',
'input,select,textarea,button{font:inherit;color:var(--ink)}',
'input,select,textarea{width:100%;background:var(--field);border:1px solid var(--line);border-radius:9px;padding:9px 10px;min-height:40px}',
'textarea{min-height:64px;resize:vertical}',
'label{display:block;font-size:.76rem;color:var(--muted);margin:0 0 3px}',
'.f{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}',
'.btn{border:1px solid var(--line);background:var(--field);border-radius:9px;padding:9px 13px;cursor:pointer;font-weight:600}',
'.btn.pri{background:var(--ink);color:var(--card);border-color:var(--ink)}.btn.dng{color:var(--bad)}.btn.sm{padding:5px 9px;font-size:.8rem}',
'.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
'.fl{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}',
'.ch{border:1px solid var(--line);background:transparent;border-radius:99px;padding:5px 11px;font-size:.8rem;cursor:pointer;font-weight:600;color:var(--muted)}',
'.ch.on{background:var(--ink);color:var(--card);border-color:var(--ink)}',
'.it{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;text-align:left;background:transparent;border:0;border-bottom:1px solid var(--line);padding:10px 4px;cursor:pointer}',
'.it:hover,.it.on{background:var(--field)}.it b{font-size:1rem}.it small{display:block;color:var(--muted);font-size:.76rem}',
'.bd{display:inline-block;border-radius:99px;padding:3px 9px;font-size:.72rem;font-weight:700;color:#fff;background:#8a9a92;white-space:nowrap}',
'.bd.g{background:var(--ok)}.bd.w{background:var(--warn)}.bd.r{background:var(--bad)}.bd.b{background:var(--info)}',
'.pb{height:12px;background:var(--field);border-radius:99px;overflow:hidden;margin:6px 0}.pb i{display:block;height:100%;background:var(--ok)}',
'.tl{list-style:none;margin:0;padding:0 0 0 14px;border-left:2px solid var(--line)}',
'.tl li{position:relative;padding:0 0 12px 14px}',
'.tl li::before{content:"";position:absolute;left:-23px;top:3px;width:12px;height:12px;border-radius:50%;background:var(--c,#8a9a92);border:2px solid var(--card)}',
'.tl .h{display:flex;justify-content:space-between;gap:8px;font-size:.78rem;color:var(--muted)}',
'.tl .t{font-weight:700;font-size:.92rem}.tl .d{font-size:.86rem;color:var(--ink)}',
'.x{background:transparent;border:0;color:var(--muted);cursor:pointer;font-size:1rem;padding:0 4px}',
'.two{display:grid;gap:12px}@media (min-width:1200px){.two{grid-template-columns:1fr 1fr;align-items:start}}',
'.none{color:var(--muted);font-size:.88rem}',
'svg text{fill:var(--muted);font-size:10px}.sp{width:100%;height:auto;max-height:170px}',
'table{width:100%;border-collapse:collapse;font-size:.84rem}th,td{text-align:left;padding:5px 6px;border-bottom:1px solid var(--line)}th{color:var(--muted);font-weight:600}',
'.rt{text-align:right}'
].join('');

var TIPOS={insem:{n:'Inseminación',c:PAL[2],x:'Toro / pajilla',d:'Notas (técnico, celo observado…)'},
 diag:{n:'Diagnóstico de preñez',c:PAL[4],x:'Resultado',d:'Método (palpación, ecografía…)'},
 parto:{n:'Parto',c:PAL[0],x:'Cría (número y sexo)',d:'Notas (normal, asistido, retención…)'},
 aborto:{n:'Aborto',c:PAL[3],x:'',d:'Notas'},
 celo:{n:'Celo',c:PAL[5],x:'',d:'Notas'},
 salud:{n:'Problema de salud',c:PAL[3],x:'Problema',d:'Tratamiento aplicado'},
 prev:{n:'Vacuna / desparasitación',c:PAL[1],x:'Producto',d:'Notas'},
 leche:{n:'Control de leche (L/día)',c:PAL[4],x:'Litros por día',d:'Notas'},
 monta:{n:'Servicio por monta natural',c:PAL[2],x:'Toro',d:'Notas'},
 seca:{n:'Secado',c:PAL[6],x:'',d:'Notas'},
 nota:{n:'Nota',c:PAL[6],x:'',d:'Nota'}};
var PROBS=['Mastitis','Retención de placenta','Metritis','Quiste ovárico','Cojera','Fiebre de leche','Cetosis','Diarrea','Neumonía','Garrapatas','Otro'];
var ESTADOS=[['activo','Activo'],['descarte','Descarte'],['vendido','Vendido'],['muerto','Muerto'],['trasladado','Trasladado']];

var A=[],S={sel:null,q:'',fil:'activo',tipo:'insem',bk:false,mode:'ad',xp:{}};
function load(){try{var j=JSON.parse(localStorage.getItem(KEY));A=Array.isArray(j)?j.filter(function(a){return a&&typeof a==='object';}).map(function(a){a.ev=Array.isArray(a.ev)?a.ev:[];return a;}):[];}catch(e){A=[];}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(A));}catch(e){}}
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function pad(n){return (n<10?'0':'')+n;}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function dn(s){var t=Date.parse(s);return isNaN(t)?NaN:Math.floor(t/864e5);}
var TODAY=function(){return dn(iso(new Date()));};
function addD(s,n){var d=dn(s);return isNaN(d)?'':new Date((d+n)*864e5).toISOString().slice(0,10);}
function fmt(s){if(!s)return '—';s=esc(s);var p=s.split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0].slice(2):s;}
function find(id){return A.filter(function(a){return a.id===id;})[0];}
function sorted(a){return a.ev.slice().sort(function(x,y){return x.f<y.f?-1:x.f>y.f?1:0;});}
function edad(a){var d=dn(a.fnac);if(isNaN(d))return '';var m=Math.floor((TODAY()-d)/30.4);if(m<0)return '';return m<24?m+' meses':(Math.floor(m/12))+' años '+(m%12)+' m';}
function meses(a){var d=dn(a.fnac);return isNaN(d)?NaN:(TODAY()-d)/30.4;}

// Estado reproductivo a partir de los eventos
function repro(a){
 if(a.sexo==='M')return null;
 var st='vacia',fi='',lp='',np=0,nin=0,nconf=0,ab=0,partos=[],al=[];
 sorted(a).forEach(function(e){
  if(e.t==='insem'||e.t==='monta'){st='insem';fi=e.f;nin++;}
  else if(e.t==='diag'){if(/pre/i.test(e.x||'')&&!/vac/i.test(e.x||'')){st='gest';nconf++;}else{st='vacia';}}
  else if(e.t==='parto'){st='parida';lp=e.f;np++;partos.push(e.f);fi='';}
  else if(e.t==='aborto'){st='vacia';fi='';ab++;}});
 var T=TODAY(),r={st:st,fi:fi,lp:lp,np:np,nin:nin,nconf:nconf,ab:ab};
 if(st==='gest'&&fi){r.fpp=addD(fi,GEST);r.dg=T-dn(fi);r.faltan=dn(r.fpp)-T;}
 if(st==='insem'&&fi)r.desde=T-dn(fi);
 if(lp&&st!=='gest'&&st!=='insem')r.abiertos=T-dn(lp);
 if(partos.length>1){var s=0,i;for(i=1;i<partos.length;i++)s+=dn(partos[i])-dn(partos[i-1]);r.ipp=Math.round(s/(partos.length-1));}
 if(nconf>0)r.spc=Math.round(nin/nconf*10)/10;
 return r;}
var RN={gest:['Gestante','g'],insem:['Inseminada','b'],vacia:['Vacía','w'],parida:['Parida','b']};
function retiro(a){var h=TODAY(),u='';sorted(a).forEach(function(e){if(e.t==='salud'&&+e.ret>0){var f=addD(e.f,+e.ret);if(dn(f)>=h&&f>u)u=f;}});return u;}
function alertas(a){
 var out=[];if(a.estado&&a.estado!=='activo')return out;var r=repro(a),T=TODAY(),n='#'+a.n;
 if(r){
  if(r.st==='gest'&&r.fpp){if(r.faltan<0)out.push(['bad',n+': parto atrasado '+(-r.faltan)+' días (esperado '+fmt(r.fpp)+')']);else if(r.faltan<=30)out.push(['warn',n+': parto en '+r.faltan+' días ('+fmt(r.fpp)+')']);}
  if(r.st==='insem'&&r.desde>=30)out.push(['warn',n+': inseminada hace '+r.desde+' días, falta diagnóstico']);
  if((r.st==='parida'||r.st==='vacia')&&r.lp){if(r.abiertos>=120)out.push(['bad',n+': '+r.abiertos+' días abiertos, sin servicio']);else if(r.abiertos>=60)out.push(['info',n+': lista para inseminar ('+r.abiertos+' días de parida)']);}
  if(r.st==='vacia'&&!r.lp&&!r.nin&&meses(a)>=15)out.push(['info',n+': novilla en edad de servicio ('+edad(a)+')']);}
 var rt=retiro(a);if(rt)out.push(['warn',n+': en retiro de leche hasta '+fmt(rt)]);
 return out;}

// Peso desde Pesajes
function pesos(a){var r=[];try{var p=JSON.parse(localStorage.getItem(PK))||[];p.forEach(function(x){if(x&&String(x.a).trim()===String(a.n).trim()&&x.f&&+x.p>0)r.push({f:x.f,p:+x.p});});}catch(e){}return r.sort(function(x,y){return x.f<y.f?-1:x.f>y.f?1:0;});}
function spark(ps){
 if(ps.length<2)return '<p class="none">Se necesitan al menos dos pesajes.</p>';
 var W=420,H=130,L=34,B=18,xs=ps.map(function(p){return dn(p.f);}),ys=ps.map(function(p){return p.p;}),x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.floor(Math.min.apply(null,ys)/20)*20,y1=Math.ceil(Math.max.apply(null,ys)/20)*20;
 if(y1===y0)y1=y0+20;if(x1===x0)x1=x0+1;
 function X(v){return L+(v-x0)/(x1-x0)*(W-L-8);}function Y(v){return H-B-(v-y0)/(y1-y0)*(H-B-8);}
 var pts=ps.map(function(p){return X(dn(p.f)).toFixed(1)+','+Y(p.p).toFixed(1);}).join(' ');
 var g='<text x="'+(L-4)+'" y="'+(Y(y0)+3)+'" text-anchor="end">'+y0+'</text><text x="'+(L-4)+'" y="'+(Y(y1)+3)+'" text-anchor="end">'+y1+'</text><line x1="'+L+'" x2="'+(W-8)+'" y1="'+Y(y0)+'" y2="'+Y(y0)+'" stroke="currentColor" opacity=".15"/>';
 g+='<polyline fill="none" stroke="'+PAL[0]+'" stroke-width="2" points="'+pts+'"/>';
 ps.forEach(function(p){g+='<circle cx="'+X(dn(p.f)).toFixed(1)+'" cy="'+Y(p.p).toFixed(1)+'" r="3" fill="'+PAL[0]+'"><title>'+esc(p.p)+' kg · '+fmt(p.f)+'</title></circle>';});
 g+='<text x="'+L+'" y="'+(H-4)+'">'+fmt(ps[0].f)+'</text><text x="'+(W-8)+'" y="'+(H-4)+'" text-anchor="end">'+fmt(ps[ps.length-1].f)+'</text>';
 return '<svg class="sp" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Peso en el tiempo">'+g+'</svg>';}

function matches(a){
 var q=S.q.trim().toLowerCase();
 if(q&&(String(a.n)+' '+(a.nombre||'')+' '+(a.raza||'')).toLowerCase().indexOf(q)<0)return false;
 if((a.grupo==='cl')!==(S.mode==='cl'))return false;
 if(S.mode==='cl'&&window.__clf&&!window.__clf(a))return false;
 var f=S.fil,r=repro(a);
 if(f==='todos')return true;
 if(f==='activo')return (a.estado||'activo')==='activo';
 if(f==='gest')return (a.estado||'activo')==='activo'&&r&&r.st==='gest';
 if(f==='alerta')return alertas(a).length>0;
 return (a.estado||'activo')===f;}

// ---- dibujo ----
function drawPanel(){
 if(S.mode==='cl'&&window.__cp)return (S.sel?'<button type="button" class="btn sm pri" data-back="1" style="margin-bottom:8px">← Resumen de cría y levante</button>':'')+window.__cp();
 var act=A.filter(function(a){return (a.estado||'activo')==='activo'&&a.grupo!=='cl';}),g=0,ins=0,vac=0,al=[],rt=0;
 act.forEach(function(a){var r=repro(a);if(r){if(r.st==='gest')g++;else if(r.st==='insem')ins++;else if(r.abiertos>=60||(r.st==='vacia'&&!r.lp))vac++;}
  alertas(a).forEach(function(x){al.push({id:a.id,k:x[0],t:x[1]});});if(retiro(a))rt++;});
 var ord={bad:0,warn:1,info:2,ok:3};al.sort(function(x,y){return ord[x.k]-ord[y.k];});
 return '<div class="card">'+(S.sel?'<button type="button" class="btn sm pri" data-back="1" style="margin-bottom:8px">← Resumen general del hato</button>':'')+'<h2>Panel de animales adultos y productivos</h2><div class="kp"><div class="k"><b>'+act.length+'</b><span>Activos</span></div><div class="k"><b>'+g+'</b><span>Gestantes</span></div><div class="k"><b>'+ins+'</b><span>Inseminadas</span></div><div class="k"><b>'+vac+'</b><span>Por servir</span></div><div class="k"><b>'+rt+'</b><span>En retiro</span></div></div>'+
  (al.length?'<h3>Alertas ('+al.length+')</h3><ul class="al">'+al.map(function(x){return '<li class="'+x.k+'"><button type="button" data-go="'+esc(x.id)+'">'+esc(x.t)+'</button></li>';}).join('')+'</ul>':'<p class="none" style="margin-top:8px">Sin alertas por ahora.</p>')+'</div>';}
function drawList(){
 var l=A.filter(matches).sort(function(x,y){return String(x.n).localeCompare(String(y.n),'es',{numeric:true});});
 var chips=(S.mode==='cl'?[['activo','Activos'],['vendido','Vendidos'],['todos','Todos']]:[['activo','Activos'],['gest','Gestantes'],['alerta','Con alerta'],['descarte','Descarte'],['todos','Todos']]).map(function(c){return '<button type="button" class="ch'+(S.fil===c[0]?' on':'')+'" data-fil="'+c[0]+'">'+c[1]+'</button>';}).join('');
 var html='<div class="card list">'+(S.msg&&!S.sel?'<p class="ok" style="margin:0 0 10px;padding:8px 10px;border-radius:8px;background:rgba(47,148,96,.18);font-size:.86rem">'+esc(S.msg)+'</p>':'')+'<div class="row" style="justify-content:space-between"><h2 style="margin:0">'+(S.mode==='cl'?'Cría y levante':'Animales adultos')+' ('+l.length+')</h2><button type="button" class="btn pri sm" data-new="1">+ Nuevo</button></div>'+
  '<input id="q" type="search" placeholder="Buscar por número, nombre o raza" value="'+esc(S.q)+'" style="margin-top:8px"><div class="fl">'+chips+'</div>'+(S.mode==='cl'&&window.__clc?window.__clc():'');
 var pj=pendientes();
 if(pj.length&&S.mode!=='cl')html+='<button type="button" class="btn sm" data-imp="1" style="margin-bottom:8px">Traer '+pj.length+' animales de Pesajes</button>';
 html+=l.length?l.map(function(a){var cl=S.mode==='cl',r=cl?null:repro(a),ce=cl&&window.__ce?window.__ce(a):['',''],b=cl?'<span class="bd '+ce[1]+'">'+ce[0]+'</span>':(r?'<span class="bd '+RN[r.st][1]+'">'+RN[r.st][0]+'</span>':'<span class="bd">Macho</span>'),n=cl?0:alertas(a).length;
  return '<button type="button" class="it'+(S.sel===a.id?' on':'')+'" data-id="'+esc(a.id)+'"><span><b><span class="tg">#'+esc(a.n)+'</span>'+(a.nombre?'<span class="sep"> · </span><span class="nm">'+esc(a.nombre)+'</span>':'')+'</b><small>'+esc(a.raza||'')+(a.raza&&edad(a)?' · ':'')+edad(a)+(n?' · ⚠ '+n:'')+'</small></span>'+b+'</button>';}).join(''):'<p class="none">Aún no hay animales. Toca + Nuevo'+(pj.length?' o trae los de Pesajes':'')+'.</p>';
 return html+'</div>';}
function pendientes(){var have={};A.forEach(function(a){have[String(a.n).trim()]=1;});var seen={},r=[];try{(JSON.parse(localStorage.getItem(PK))||[]).forEach(function(x){var k=x&&String(x.a).trim();if(k&&!have[k]&&!seen[k]){seen[k]=1;r.push({n:k,s:x.s});}});}catch(e){}return r;}
function fld(id,lab,val,ty,extra){return '<div><label for="'+id+'">'+lab+'</label><input id="'+id+'" data-f="'+id.slice(1)+'" type="'+(ty||'text')+'" value="'+esc(val||'')+'" '+(extra||'')+'></div>';}
function sel(id,lab,val,opts){return '<div><label for="'+id+'">'+lab+'</label><select id="'+id+'" data-f="'+id.slice(1)+'">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===val?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></div>';}
function resumenGeneral(){
 var T=TODAY(),act=A.filter(function(a){return a.grupo!=='cl'&&a.sexo!=='M'&&(a.estado||'activo')==='activo';}),sv=0,cc=0,dg=0,dp=0,ab=[],ip=[],rep=[];
 function avg(v){return v.length?Math.round(v.reduce(function(s,x){return s+x;},0)/v.length):null;}
 act.forEach(function(a){var r=repro(a);if(!r)return;sv+=r.nin;cc+=r.nconf;if(r.abiertos!=null)ab.push(r.abiertos);if(r.ipp!=null)ip.push(r.ipp);
  var n=0;sorted(a).forEach(function(e){if(e.t==='parto'||e.t==='aborto')n=0;else if(e.t==='insem'||e.t==='monta')n++;else if(e.t==='diag'){dg++;if(/pre/i.test(e.x||'')&&!/vac/i.test(e.x||''))dp++;}});
  if(r.st!=='gest'&&n>=3)rep.push({id:a.id,n:a.n,s:n});});
 var spc=cc?sv/cc:null,h='<div id="rgp"></div><div class="card"><h2>Reproducción del hato</h2><p class="sub" style="margin:0 0 8px">Vacas y novillas activas ('+act.length+').</p><div class="kp"><div class="k"><b>'+(spc!=null?(Math.round(spc*10)/10).toString().replace('.',','):'—')+'</b><span>Servicios por concepción</span></div><div class="k"><b>'+(dg?Math.round(dp/dg*100)+' %':'—')+'</b><span>Diagnósticos preñada</span></div><div class="k"><b>'+(avg(ab)!=null?avg(ab):'—')+'</b><span>Días abiertos (prom.)</span></div><div class="k"><b>'+(avg(ip)!=null?avg(ip):'—')+'</b><span>Días entre partos (prom.)</span></div></div>'+
  '<p class="sub" style="margin:8px 0 0">Servicios por concepción = inseminaciones y montas del hato ÷ preñeces confirmadas. Una meta común es 2 o menos.'+(cc?' Hay '+sv+' servicios y '+cc+' preñeces confirmadas.':' Aún no hay preñeces confirmadas.')+'</p>'+
  (rep.length?'<h3>Con 3 o más servicios sin preñez ('+rep.length+')</h3><ul class="al">'+rep.map(function(x){return '<li class="warn"><button type="button" data-go="'+esc(x.id)+'">#'+esc(x.n)+': '+x.s+' servicios desde su último parto</button></li>';}).join('')+'</ul>':'')+'</div>';
 var cur={},prev={},nm={},aff={},mon=[],i,d0=new Date(),tot=0;
 for(i=5;i>=0;i--){var m=new Date(d0.getFullYear(),d0.getMonth()-i,1);mon.push({k:m.getFullYear()+'-'+('0'+(m.getMonth()+1)).slice(-2),n:['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'][m.getMonth()],v:0});}
 A.forEach(function(a){if(a.grupo==='cl')return;(a.ev||[]).forEach(function(e){if(e.t!=='salud')return;var d=dn(e.f),x=String(e.x||'Sin especificar').trim(),k=x.toLowerCase();if(isNaN(d))return;var ag=T-d;
  mon.forEach(function(q){if(String(e.f).slice(0,7)===q.k)q.v++;});
  if(ag>=0&&ag<90){cur[k]=(cur[k]||0)+1;nm[k]=nm[k]||x;aff[a.id]=1;tot++;}else if(ag>=90&&ag<180){prev[k]=(prev[k]||0)+1;nm[k]=nm[k]||x;}});});
 var ks=Object.keys(nm).filter(function(k){return cur[k]||prev[k];}).sort(function(a,b){return (cur[b]||0)-(cur[a]||0)||(prev[b]||0)-(prev[a]||0);}),mx=Math.max.apply(null,mon.map(function(q){return q.v;}).concat([1]));
 h+='<div class="card"><h2>Salud: tendencia de enfermedades</h2>';
 if(!ks.length&&!mon.some(function(q){return q.v;}))h+='<p class="none">Aún no hay problemas de salud registrados en las hojas de vida.</p>';
 else{h+='<p class="sub" style="margin:0 0 8px">'+tot+' caso(s) en los últimos 90 días en '+Object.keys(aff).length+' animal(es).</p><div style="display:flex;gap:6px;align-items:flex-end;height:96px">'+mon.map(function(q){return '<div style="flex:1;text-align:center;font-size:.7rem;color:var(--muted)" title="'+q.v+' caso(s)"><div style="height:'+(q.v/mx*60)+'px;min-height:2px;background:#d9695a;border-radius:3px 3px 0 0"></div>'+q.n+'<br><b style="color:var(--ink)">'+q.v+'</b></div>';}).join('')+'</div>'+
  '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.86rem;margin-top:8px"><thead><tr style="color:var(--muted);text-align:right"><th style="text-align:left;padding:5px 4px">Problema</th><th style="padding:5px 4px">Últimos 90 d</th><th style="padding:5px 4px">90 d previos</th><th style="padding:5px 4px">Tendencia</th></tr></thead><tbody>'+ks.slice(0,8).map(function(k){var c=cur[k]||0,p=prev[k]||0,tr=c>p?'<b style="color:#d9695a">▲ sube</b>':c<p?'<b style="color:#3aa66b">▼ baja</b>':'= igual';return '<tr style="text-align:right;border-top:1px solid var(--line)"><td style="text-align:left;padding:5px 4px">'+esc(nm[k])+'</td><td style="padding:5px 4px">'+c+'</td><td style="padding:5px 4px">'+p+'</td><td style="padding:5px 4px">'+tr+'</td></tr>';}).join('')+'</tbody></table></div>';}
 return h+'</div>';}
function drawDet(){
 var a=find(S.sel);
 if(!a)return (S.mode==='cl'?(window.__cr?window.__cr():''):resumenGeneral())+'<div class="card"><p class="none">Elige un animal de la lista para ver su hoja de vida, o crea uno nuevo.</p></div>';
 var cl=S.mode==='cl',r=cl?null:repro(a),ps=pesos(a),ev=sorted(a).reverse(),h='';
 h+='<div class="card"><button type="button" class="btn sm back" data-back="1" style="margin-bottom:8px">← Volver a la lista</button> <button type="button" class="btn sm" data-xp="1" style="margin-bottom:8px">Expandir todo</button> <button type="button" class="btn sm" data-xp="0" style="margin-bottom:8px">Contraer todo</button>'+(S.msg?'<p class="ok" style="margin:0 0 10px;padding:8px 10px;border-radius:8px;background:rgba(47,148,96,.18);font-size:.86rem">'+esc(S.msg)+'</p>':'')+'<div class="row" style="justify-content:space-between"><div><h1><span class="tg">#'+esc(a.n)+'</span>'+(a.nombre?'<span class="sep"> · </span><span class="nm">'+esc(a.nombre)+'</span>':'')+'</h1><p class="sub" style="margin:0">'+(a.sexo==='M'?'Macho':'Hembra')+(a.raza?' · '+esc(a.raza):'')+(edad(a)?' · '+edad(a):'')+'</p></div>'+(r?'<span class="bd '+RN[r.st][1]+'" style="font-size:.85rem">'+RN[r.st][0]+'</span>':'')+'</div>';
 var al=cl?[]:alertas(a);if(al.length)h+='<ul class="al">'+al.map(function(x){return '<li class="'+x[0]+'"><button type="button" disabled>'+esc(x[1])+'</button></li>';}).join('')+'</ul>';
 if(r&&r.st==='gest'&&r.fpp){var pc=Math.max(0,Math.min(100,r.dg/GEST*100));h+='<h3>Gestación</h3><div class="pb"><i style="width:'+pc+'%"></i></div><p class="sub" style="margin:0">Día '+r.dg+' de '+GEST+' · parto esperado '+fmt(r.fpp)+(r.faltan>=0?' (faltan '+r.faltan+' días)':' (atrasado '+(-r.faltan)+' días)')+'</p>';}
 if(cl&&window.__ck)h+=window.__ck(a);
 if(r){h+='<div class="kp" style="margin-top:10px"><div class="k"><b>'+r.np+'</b><span>Partos</span></div><div class="k"><b>'+r.nin+'</b><span>Inseminaciones</span></div><div class="k"><b>'+(r.spc!=null?r.spc:'—')+'</b><span>Servicios / concepción</span></div><div class="k"><b>'+(r.abiertos!=null?r.abiertos:'—')+'</b><span>Días abiertos</span></div><div class="k"><b>'+(r.ipp!=null?r.ipp:'—')+'</b><span>Días entre partos</span></div></div>';}
 h+='</div>';
 h+=(cl&&window.__cg?window.__cg(a):'')+'<div class="two"><div>';
 h+='<div class="card"><h2>Ficha</h2><div class="f">'+fld('fn','Número / arete',a.n)+fld('fnombre','Nombre',a.nombre)+sel('fsexo','Sexo',a.sexo||'H',[['H','Hembra'],['M','Macho']])+fld('fraza','Raza',a.raza)+fld('ffnac','Fecha de nacimiento',a.fnac,'date')+sel('forigen','Origen',a.origen||'finca',[['finca','Nació en la finca'],['comprado','Comprado']])+fld('fmadre','Madre (N°)',a.madre)+fld('fpadre','Padre (toro)',a.padre)+sel('festado','Estado',a.estado||'activo',ESTADOS)+sel('fgrupo','Grupo',a.grupo||'ad',[['ad','Hato adulto'],['cl','Cría y levante']])+(cl&&window.__clo?sel('flote','Lote',a.lote||'',window.__clo()):'')+fld('ffest','Fecha del estado (venta, descarte…)',a.fest,'date')+fld('fvalor','Valor de compra o entrada ($)',a.valor,'number',' min="0" step="any"')+fld('fsalv','Valor de descarte estimado ($)',a.salv,'number',' min="0" step="any"')+'</div>'+
  '<div style="margin-top:10px"><label for="fnotas">Notas</label><textarea id="fnotas" data-f="notas">'+esc(a.notas||'')+'</textarea></div><div class="row" style="margin-top:10px"><button type="button" class="btn dng sm" data-del="1">Eliminar animal</button></div></div>';
 h+=cl?'<div class="card"><h2>Plan de manejo</h2>'+(window.__cm?window.__cm(a):''):'<div class="card"><h2>Peso</h2>';
 if(!cl)if(ps.length){var u=ps[ps.length-1],gd='';if(ps.length>1){var d=dn(u.f)-dn(ps[0].f);if(d>0)gd=' · GDP total '+Math.round((u.p-ps[0].p)/d*1000)+' g/día';}h+='<p class="sub">Último: <b>'+esc(u.p)+' kg</b> ('+fmt(u.f)+')'+gd+'</p>'+spark(ps);}
 else h+='<p class="none">Sin pesajes para el número #'+esc(a.n)+'. Se leen automáticamente de la hoja Pesajes de Terneros.</p>';
 h+='</div>'+genCard(a)+'</div><div>';
 h+='<div class="card"><h2>Registrar evento</h2><form id="evf"><div class="f"><div><label for="et">Tipo</label><select id="et" name="t">'+(S.mode==='cl'?['celo','insem','monta','diag','salud','prev','nota']:Object.keys(TIPOS)).map(function(k){return '<option value="'+k+'"'+(S.tipo===k?' selected':'')+'>'+TIPOS[k].n+'</option>';}).join('')+'</select></div><div><label for="ef">Fecha</label><input id="ef" name="f" type="date" value="'+iso(new Date())+'" required></div>'+evx()+'</div><div style="margin-top:10px">'+evd()+'</div><div class="row" style="margin-top:10px"><button class="btn pri" type="submit">Guardar evento</button></div></form></div>';
 h+='<div class="card"><h2>Historial</h2>'+(ev.length?'<ul class="tl">'+ev.map(function(e){var T=TIPOS[e.t]||TIPOS.nota;return '<li style="--c:'+T.c+'"><div class="h"><span>'+fmt(e.f)+'</span><button class="x" type="button" data-rm="'+esc(e.id)+'" aria-label="Eliminar evento">✕</button></div><div class="t">'+T.n+(e.t==='leche'&&e.tur&&+e.x>0?': '+Math.round(+e.x*20)/10+' (estimado: '+esc(e.x)+' L de la '+esc(e.tur)+' × 2)':e.x?': '+esc(e.x):'')+'</div>'+(e.d?'<div class="d">'+esc(e.d)+'</div>':'')+pdet(e)+(+e.ret>0?'<div class="d">Retiro de leche: '+e.ret+' días (hasta '+fmt(addD(e.f,+e.ret))+')</div>':'')+(e.t==='insem'?'<div class="d" style="color:var(--muted)">Diagnóstico sugerido: '+fmt(addD(e.f,35))+' · parto esperado: '+fmt(addD(e.f,GEST))+'</div>':'')+'</li>';}).join('')+'</ul>':'<p class="none">Sin eventos todavía.</p>')+probs(a)+'</div></div></div>';
 return h;}
function genRow(l,v){return v?'<div class="d"><b>'+l+':</b> '+esc(v)+'</div>':'';}
function genLines(v){return esc(v).split(String.fromCharCode(10)).join('<br>');}
function genCard(a){
 var g=a.gen,h='<div class="card"><h2>Análisis genómico <span style="font-weight:400;font-size:.8rem;color:var(--muted)">(opcional)</span></h2>';
 if(S.gen===a.id){g=g||{};
  var ta=function(n,l,v,ph){return '<div style="margin-top:10px"><label for="gf_'+n+'">'+l+'</label><textarea id="gf_'+n+'" name="'+n+'" placeholder="'+ph+'">'+esc(v||'')+'</textarea></div>';};
  h+='<form id="gf"><div class="f"><div><label for="gf_f">Fecha del análisis</label><input id="gf_f" name="f" type="date" value="'+esc(g.f||'')+'"></div><div><label for="gf_lab">Laboratorio / plataforma</label><input id="gf_lab" name="lab" autocomplete="off" value="'+esc(g.lab||'')+'"></div><div><label for="gf_id">ID de la muestra</label><input id="gf_id" name="muestra" autocomplete="off" value="'+esc(g.id||'')+'"></div><div><label for="gf_raza">Composición racial</label><input id="gf_raza" name="raza" autocomplete="off" placeholder="Holstein 87%, Jersey 13%" value="'+esc(g.raza||'')+'"></div><div><label for="gf_cons">Consanguinidad (%)</label><input id="gf_cons" name="cons" type="number" step="0.1" min="0" max="100" value="'+esc(g.cons||'')+'"></div><div><label for="gf_hap">Haplotipos / defectos genéticos</label><input id="gf_hap" name="hap" autocomplete="off" placeholder="HH1 libre, HH3 portador" value="'+esc(g.hap||'')+'"></div></div>'+
   ta('ind','Índices genómicos (uno por línea)',g.ind,'Leche kg: +450&#10;Grasa %: +0,1&#10;Fertilidad: +1,2')+ta('car','Características y genes de interés',g.car,'A2A2, kappa-caseína BB, sin cuernos')+ta('nota','Notas',g.nota,'')+
   '<div class="row" style="margin-top:10px"><button class="btn pri" type="submit">Guardar análisis</button><button type="button" class="btn" data-gencan="1">Cancelar</button></div></form>';
 }else if(g){
  h+=genRow('Fecha',g.f?fmt(g.f):'')+genRow('Laboratorio',g.lab)+genRow('Muestra',g.id)+genRow('Composición racial',g.raza)+(g.cons!==''&&g.cons!=null?genRow('Consanguinidad',g.cons+' %'):'')+genRow('Haplotipos / defectos',g.hap)+
   (g.ind?'<h3>Índices genómicos</h3><p class="sub" style="margin:0">'+genLines(g.ind)+'</p>':'')+(g.car?'<h3>Características y genes</h3><p class="sub" style="margin:0">'+genLines(g.car)+'</p>':'')+(g.nota?'<h3>Notas</h3><p class="sub" style="margin:0">'+genLines(g.nota)+'</p>':'')+
   '<div class="row" style="margin-top:10px"><button type="button" class="btn sm" data-gen="1">Editar</button><button type="button" class="btn dng sm" data-gendel="1">Quitar</button></div>';
 }else h+='<p class="none">Si tienes un análisis genómico de este animal, agrégalo aquí. No es obligatorio.</p><button type="button" class="btn sm" data-gen="1">+ Agregar análisis genómico</button>';
 return h+'</div>';}
function probs(a){var c={};a.ev.forEach(function(e){if(e.t==='salud'&&e.x)c[e.x]=(c[e.x]||0)+1;});var k=Object.keys(c);return k.length?'<h3>Problemas de salud</h3><div class="fl">'+k.map(function(x){return '<span class="bd r">'+esc(x)+' ×'+c[x]+'</span>';}).join('')+'</div>':'';}
function evx(){var h=evx0();return window.__inv&&window.__inv.fx?window.__inv.fx(S.tipo,h):h;}
function evx0(){var t=TIPOS[S.tipo];if(S.tipo==='parto')return partoF();if(S.tipo==='leche')return '<div><label for="etur">¿Qué pesaste?</label><select id="etur" name="tur"><option value="">Todo el día</option><option value="mañana">Solo la mañana (se multiplica ×2)</option><option value="tarde">Solo la tarde (se multiplica ×2)</option></select></div><div><label for="ex">Litros pesados</label><input id="ex" name="x" type="number" step="0.1" min="0" required></div><div><label for="edl">Días en leche (si no hay parto registrado)</label><input id="edl" name="del" type="number" min="1" max="500"></div>';if(S.tipo==='diag')return '<div><label for="ex">Resultado</label><select id="ex" name="x"><option>Preñada</option><option>Vacía</option></select></div>';
 if(S.tipo==='salud')return '<div><label for="ex">Problema</label><input id="ex" name="x" list="pl" autocomplete="off"><datalist id="pl">'+PROBS.map(function(p){return '<option value="'+p+'">';}).join('')+'</datalist></div><div><label for="er">Días de retiro de leche</label><input id="er" name="ret" type="number" min="0" value="0"></div>';
 return t.x?'<div><label for="ex">'+t.x+'</label><input id="ex" name="x" autocomplete="off"></div>':'';}
function lastToro(a,f){var t='';sorted(a).forEach(function(e){if((e.t==='insem'||e.t==='monta')&&e.f<=f&&e.x)t=e.x;});return t;}
function partoF(){var a=find(S.sel),toro=a?lastToro(a,iso(new Date())):'',au=window.__nn?window.__nn(iso(new Date())).n:'';
 return '<div><label for="ex">N° de la cría</label><input id="ex" name="x" autocomplete="off" value="'+esc(au)+'" data-auto="1"></div><div><label for="esx">Sexo de la cría</label><select id="esx" name="sx"><option value="H">Hembra</option><option value="M">Macho</option></select></div><div><label for="epn">Peso al nacer (kg)</label><input id="epn" name="pn" type="number" step="0.1" min="0"></div><div><label for="evv">Estado de la cría</label><select id="evv" name="vv"><option value="v">Viva</option><option value="m">Nació muerta</option></select></div><div><label for="etp">Tipo de parto</label><select id="etp" name="tp"><option>Normal</option><option>Asistido</option><option>Distocia</option><option>Cesárea</option></select></div><div><label for="ecp">Complicación posparto</label><select id="ecp" name="cp"><option value="">Ninguna</option><option>Retención de placenta</option><option>Metritis</option><option>Fiebre de leche</option><option>Prolapso</option></select></div><div><label for="epd">Padre (toro)</label><input id="epd" name="pd" value="'+esc(toro)+'" autocomplete="off"></div>';}
function pdet(e){if(e.t!=='parto')return '';var c=e.cr,h='';if(c||e.tp)h+='<div class="d">'+(c?'Cría '+(e.x?'#'+esc(e.x)+' ':'')+(c.s==='M'?'macho':'hembra')+(c.p?' · '+esc(c.p)+' kg':'')+(c.v?'':' · nació muerta'):'')+(e.tp?(c?' · ':'')+esc(e.tp):'')+'</div>';return h+'<div class="d" style="color:var(--muted)">Primer servicio sugerido desde: '+fmt(addD(e.f,60))+'</div>';}
function addPeso(n,s,f,p){try{var j=JSON.parse(localStorage.getItem(PK))||[];if(!j.some(function(r){return String(r.a)===String(n)&&r.f===f;})){j.push({a:String(n),s:s,f:f,p:p});localStorage.setItem(PK,JSON.stringify(j));return true;}}catch(e){}return false;}
function numM(n,f){var u=window.__nn&&window.__nn(f);return u&&u.n===n?u.m:undefined;}
function partoSave(a,ev,g){
 if(ev.f>iso(new Date())){alert('La fecha del parto no puede ser futura.');return false;}
 var n=g('x'),viva=g('vv')!=='m',sx=g('sx')==='M'?'M':'H',pn=+g('pn')||0,pd=g('pd')||lastToro(a,ev.f),msg=[],cp=g('cp');
 ev.tp=g('tp');ev.cr={s:sx,p:pn,v:viva?1:0,pd:pd};
 if(n){var c=A.filter(function(q){return String(q.n)===n;})[0];
  if(c){if(!c.madre)c.madre=a.n;if(!c.fnac)c.fnac=ev.f;msg.push('La cría #'+n+' ya existía: se vinculó a esta vaca.');}
  else{A.push({id:uid(),n:n,sexo:sx,fnac:ev.f,madre:a.n,padre:pd,origen:'finca',grupo:'cl',num:numM(n,ev.f),estado:viva?'activo':'muerto',fest:viva?'':ev.f,ev:[]});msg.push('Se creó la hoja de vida de la cría #'+n+' (madre #'+a.n+(pd?', padre '+pd:'')+') y entró a Cría y levante.');}
  if(pn>0&&viva&&addPeso(n,sx,ev.f,pn)){S.reload=true;msg.push('Peso al nacer guardado en Pesajes.');}
 }else if(viva)msg.push('Tip: escribe el N° de la cría para crear su hoja de vida automáticamente.');
 if(cp){a.ev.push({id:uid(),t:'salud',f:ev.f,x:cp,d:'Posparto',ret:0});msg.push('Se registró «'+cp+'» como problema de salud.');}
 msg.push('Primer servicio sugerido desde el '+fmt(addD(ev.f,60))+'.');S.msg=msg.join(' ');return true;}
function evd(){var t=TIPOS[S.tipo];return '<label for="ed">'+t.d+'</label><input id="ed" name="d" autocomplete="off">';}

function xpd(){
 if(!sr.getElementById('xps')){var st=document.createElement('style');st.id='xps';st.textContent='.xpd>summary{cursor:pointer;list-style:none;font-weight:700;font-size:1rem;margin:0 0 10px;display:flex;justify-content:space-between;align-items:center;gap:8px}.xpd>summary::-webkit-details-marker{display:none}.xpd>summary::after{content:"▾";color:var(--muted)}.xpd:not([open])>summary{margin:0}.xpd:not([open])>summary::after{content:"▸"}.xpd>summary:focus-visible{outline:2px solid var(--ink);outline-offset:2px}';sr.appendChild(st);}
 sr.querySelectorAll('#det .card,#side .card').forEach(function(c){
  if(c.classList.contains('list')||c.querySelector(':scope>details.xpd'))return;var h=c.querySelector(':scope>h2');if(!h)return;
  var key=h.textContent.trim(),d=document.createElement('details'),sm=document.createElement('summary');d.className='xpd';sm.innerHTML=h.innerHTML;h.remove();
  while(c.firstChild)d.appendChild(c.firstChild);d.insertBefore(sm,d.firstChild);d.open=S.xp[key]!==false;c.appendChild(d);
  d.addEventListener('toggle',function(){S.xp[key]=d.open;});});}
function draw(){
 var s=!!S.sel;
 sr.innerHTML='<style>'+CSS+'</style><div class="wrap '+(s?'sel':'nosel')+'"><div class="grid"><div class="side" id="side">'+drawPanel()+drawList()+'</div><div class="detail" id="det">'+drawDet()+'</div></div></div>';if(window.__hw)window.__hw(sr,A,S);xpd();S.msg='';}
function redrawSide(){var el=sr.getElementById('side');if(!el)return;var q=sr.getElementById('q'),ph=q&&sr.activeElement===q;el.innerHTML=drawPanel()+drawList();if(window.__hw)window.__hw(sr,A,S);xpd();if(ph){var n=sr.getElementById('q');n.focus();n.setSelectionRange(n.value.length,n.value.length);}}

sr.addEventListener('click',function(e){
 var t=e.target.closest('button');if(!t)return;
 if(t.dataset.xp!=null){var xo=t.dataset.xp==='1';sr.querySelectorAll('details.xpd').forEach(function(d){d.open=xo;});}
 else if(t.dataset.gen){var ag0=find(S.sel);if(ag0){S.gen=ag0.id;draw();}}
 else if(t.dataset.gencan){S.gen=null;draw();}
 else if(t.dataset.gendel){var ag=find(S.sel);if(ag&&confirm('¿Quitar el análisis genómico de #'+ag.n+'?')){delete ag.gen;save();draw();}}
 else if(t.dataset.id){S.sel=t.dataset.id;draw();window.scrollTo(0,0);}
 else if(t.dataset.go){S.sel=t.dataset.go;draw();window.scrollTo(0,0);}
 else if(t.dataset.fil){S.fil=t.dataset.fil;redrawSide();}
 else if(t.dataset.back){S.sel=null;draw();}
 else if(t.dataset.new){window.__ask('Número o arete del animal nuevo:','',function(n){if(A.some(function(a){return String(a.n)===n;})){alert('Ya existe el animal #'+n);return;}var a={id:uid(),n:n,sexo:'H',estado:'activo',origen:'finca',ev:[]};if(S.mode==='cl')a.grupo='cl';A.push(a);save();S.sel=a.id;S.fil='activo';draw();});}
 else if(t.dataset.imp){pendientes().forEach(function(p){A.push({id:uid(),n:p.n,sexo:p.s==='M'?'M':'H',estado:'activo',origen:'finca',ev:[]});});save();draw();}
 else if(t.dataset.del){var a=find(S.sel);if(a&&confirm('¿Eliminar el animal #'+a.n+' y toda su hoja de vida? Quedará en la Papelera por si te equivocas.')){A=A.filter(function(x){return x.id!==a.id;});S.sel=null;save();draw();}}
 else if(t.dataset.rm){var a2=find(S.sel);if(a2&&confirm('¿Eliminar este evento?')){var xe2=a2.ev.filter(function(x){return x.id===t.dataset.rm;})[0];if(xe2&&window.__inv&&window.__inv.onRm)window.__inv.onRm(xe2);a2.ev=a2.ev.filter(function(x){return x.id!==t.dataset.rm;});save();draw();}}
});
sr.addEventListener('input',function(e){if(e.target.id==='ex'&&e.target.dataset.auto)e.target.dataset.auto='0';if(e.target.id==='q'){S.q=e.target.value;redrawSide();}});
sr.addEventListener('change',function(e){
 var t=e.target;if(t.id==='ef'&&S.tipo==='parto'){var xe=sr.getElementById('ex');if(xe&&xe.dataset.auto==='1'&&window.__nn)xe.value=window.__nn(t.value).n;return;}if(t.id==='et'){S.tipo=t.value;var f=sr.getElementById('evf'),d=f.elements.f.value;draw();sr.getElementById('ef').value=d;return;}
 var k=t.dataset&&t.dataset.f,a=find(S.sel);if(!k||!a)return;
 if(k==='n'){var v=t.value.trim();if(!v||A.some(function(x){return x.id!==a.id&&String(x.n)===v;})){alert(v?'Ya existe el animal #'+v:'El número no puede quedar vacío');t.value=a.n;return;}a.n=v;}
 else{a[k]=t.value;if(k==='grupo'&&(a.grupo==='cl')!==(S.mode==='cl')){S.sel=null;S.msg='#'+a.n+' pasó a '+(a.grupo==='cl'?'Cría y levante':'Animales adultos')+'.';}}
 save();if(k==='sexo'||k==='fnac'||k==='estado'||k==='grupo'||k==='n'||k==='nombre'||k==='raza'||k==='lote'){var FQ='input,select,textarea,button,[tabindex]',fl=[].slice.call(sr.querySelectorAll(FQ)),ix=fl.indexOf(t),dr=tabDir,had=sr.activeElement===t;draw();if(ix>=0&&S.sel&&(dr||had)){var tid=t.id;setTimeout(function(){var f2=[].slice.call(sr.querySelectorAll(FQ)),cur=tid?sr.getElementById(tid):null,j=cur?f2.indexOf(cur):ix,nx=f2[j+dr];if(nx)nx.focus();},0);}}});
var tabDir=0;sr.addEventListener('keydown',function(e){tabDir=e.key==='Tab'?(e.shiftKey?-1:1):0;},true);sr.addEventListener('pointerdown',function(){tabDir=0;},true);
sr.addEventListener('submit',function(e){
 e.preventDefault();var a=find(S.sel),f=e.target;if(!a)return;if(f.getAttribute('id')==='gf'){var q=function(n){return f.elements[n]?String(f.elements[n].value).trim():'';},g2={f:q('f'),lab:q('lab'),id:q('muestra'),raza:q('raza'),cons:q('cons'),hap:q('hap'),ind:q('ind'),car:q('car'),nota:q('nota')};if(!Object.keys(g2).some(function(k){return g2[k];})){alert('Completa al menos un dato del análisis.');return;}a.gen=g2;S.gen=null;save();S.msg='Análisis genómico guardado.';draw();return;}if(f.id!=='evf')return;
 var g=function(n){return f.elements[n]?String(f.elements[n].value).trim():'';},ev={id:uid(),t:S.tipo,f:g('f'),x:g('x')||g('xo'),d:g('d')};
 if(!ev.f)return;if(S.tipo==='insem'&&!ev.x){alert('Elige la pajilla o escribe el nombre del toro.');return;}if(S.tipo==='parto'&&!partoSave(a,ev,g))return;if(S.tipo==='leche'&&+g('del')>0)ev.del=+g('del');if(S.tipo==='leche'&&g('tur'))ev.tur=g('tur');if(S.tipo==='salud'){ev.ret=Math.max(0,+g('ret')||0);if(!ev.x){alert('Escribe el problema de salud.');return;}}
 if(window.__inv&&window.__inv.onEv){var im=window.__inv.onEv(a,ev,g);if(im)S.msg=im;}
 a.ev.push(ev);save();if(S.reload){S.reload=false;try{sessionStorage.setItem('hv_open',JSON.stringify({sel:a.id,msg:S.msg}));draw();setTimeout(function(){try{sessionStorage.setItem('lp_skip','1');}catch(x){}location.reload();},400);return;}catch(x){}}draw();});
window.addEventListener('storage',function(){load();if(!host.hidden)draw();});
load();
try{var ho=sessionStorage.getItem('hv_open');if(ho){sessionStorage.removeItem('hv_open');var o=JSON.parse(ho);S.sel=o.sel;S.msg=o.msg||'';setTimeout(function(){nA.click();},80);}}catch(e){}
window.__hv={draw:draw,repro:repro,A:function(){return A;},save:save,pesos:pesos,sr:sr,setMode:setMode,msg:function(t){S.msg=t;},open:function(id){var a=find(id);setMode(a&&a.grupo==='cl'?'cl':'ad');S.sel=id;draw();window.scrollTo(0,0);}};
})();
