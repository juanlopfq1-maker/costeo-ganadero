// Cria y levante: mismo formato que Animales adultos (lista + hoja de vida) con curva de crecimiento, numero automatico (anio+semana+consecutivo) y plan de manejo.
(function(){
var CK='crias_cfg_v1',MN=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
var DEF={yd:2,sep:'',pad:2,reset:'semana',destete:210,gdpObj:600,pobj:330,plan:[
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
function load(){var c={};try{c=JSON.parse(localStorage.getItem(CK))||{};}catch(e){}var o=JSON.parse(JSON.stringify(DEF));Object.keys(c).forEach(function(k){if(k!=='plan')o[k]=c[k];});if(Array.isArray(c.plan))o.plan=c.plan;return o;}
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

// ---- estilos propios dentro de Animales ----
var CSS='.detail,.side,.card,.two>div{min-width:0}.tk{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;max-height:300px;overflow:auto}.tk li{display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--field);border-left:4px solid var(--info);border-radius:8px;padding:7px 10px;font-size:.86rem}.tk li.v{border-left-color:var(--bad)}.tk li.p{border-left-color:var(--warn)}'+
'.vb{display:flex;gap:5px;align-items:flex-end;height:130px;padding-top:16px}.vb div{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:.68rem;color:var(--muted)}.vb i{display:block;width:100%;border-radius:4px 4px 0 0;background:#5b8fd6;min-height:2px}.vb em{font-style:normal;color:var(--ink)}'+
'.cf{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}.pl{display:grid;grid-template-columns:2fr 80px 110px auto auto;gap:6px;align-items:center;margin:6px 0}.tw{overflow-x:auto}.cgt{width:100%;border-collapse:collapse;font-size:.86rem;min-width:520px}.cgt th,.cgt td{text-align:left;padding:7px 6px;border-bottom:1px solid var(--line);white-space:nowrap}.cgt th{color:var(--muted);font-weight:600;font-size:.76rem}'+
'.bd.g{background:var(--ok)}.bd.b{background:var(--info)}.bd.r{background:var(--bad)}.bd.w{background:var(--warn)}';
var prev=window.__hw;
window.__hw=function(sr,AA,S){if(S.mode!=='cl'&&prev)prev(sr,AA,S);if(!sr.getElementById('cst')){var st=document.createElement('style');st.id='cst';st.textContent=CSS;sr.appendChild(st);}};

// ---- panel lateral (lista de la izquierda) ----
function tlist(arr,link){return arr.length?'<ul class="tk">'+arr.map(function(o){var c=o.t.dif<0?'v':'p';return '<li class="'+c+'"><span>'+(link?'<button type="button" class="btn sm" data-go="'+o.a.id+'">#'+esc(o.a.n)+'</button> ':'')+esc(o.t.p.n)+'<br><small style="color:var(--muted)">'+(o.t.dif<0?'vencida hace '+(-o.t.dif)+' d':o.t.dif===0?'es hoy':'en '+o.t.dif+' d')+' · '+fmtN(o.t.due)+'</small></span><button class="btn sm" type="button" data-done="'+o.a.id+'|'+o.t.p.id+'">Hecho</button></li>';}).join('')+'</ul>':'';}
window.__cp=function(){
 var L=A().filter(enCL),cria=0,lev=0,tv=0,tp=0,tasks=[];
 L.forEach(function(a){var e=etapa(a)[0];if(e==='Cría')cria++;else if(e==='Levante')lev++;tareas(a).forEach(function(t){if(t.dif<=14&&t.dif>=-120)tasks.push({a:a,t:t});if(t.dif<0&&t.dif>=-120)tv++;else if(t.dif>=0&&t.dif<=14)tp++;});});
 tasks.sort(function(x,y){return x.t.due-y.t.due;});
 var yr=new Date().getFullYear(),mo=[],k;for(k=11;k>=0;k--){var d=new Date(yr,new Date().getMonth()-k,1);mo.push({y:d.getFullYear(),m:d.getMonth(),v:0});}
 A().forEach(function(a){if(a.grupo!=='cl'&&!a.num)return;var f=dn(a.fnac);if(isNaN(f))return;var d=new Date(f*864e5);mo.forEach(function(x){if(x.y===d.getUTCFullYear()&&x.m===d.getUTCMonth())x.v++;});});
 var mx=Math.max.apply(null,mo.map(function(x){return x.v;}).concat([1]));
 var nx=window.__nn(iso(new Date()));
 return '<div class="card"><h2>Panel de cría y levante</h2><div class="kp"><div class="k"><b>'+cria+'</b><span>En cría</span></div><div class="k"><b>'+lev+'</b><span>En levante</span></div><div class="k"><b>'+tv+'</b><span>Tareas vencidas</span></div><div class="k"><b>'+tp+'</b><span>Próximos 14 días</span></div></div>'+
  '<h3>Nacimientos por mes</h3><div class="vb">'+mo.map(function(x){return '<div title="'+x.v+'"><em>'+(x.v||'')+'</em><i style="height:'+(x.v/mx*90)+'px"></i>'+MN[x.m]+'</div>';}).join('')+'</div>'+
  '<h3>Tareas de manejo</h3>'+(tasks.length?tlist(tasks.slice(0,60),true):'<p class="none">Sin tareas vencidas ni próximas.</p>')+cfgHtml(nx)+'</div>';};
function cfgHtml(nx){
 return '<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Numeración y plan de manejo</summary><p class="sub" style="margin-top:8px">Próximo número hoy: <b>'+esc(nx.n)+'</b>. Formato: año + semana + consecutivo. Los valores son típicos; confírmalos con tu veterinario.</p><div class="cf">'+
  '<div><label for="cyd">Dígitos del año</label><select id="cyd" data-c="yd"><option value="2"'+(cfg.yd==2?' selected':'')+'>2 (26)</option><option value="4"'+(cfg.yd==4?' selected':'')+'>4 (2026)</option></select></div>'+
  '<div><label for="csep">Separador</label><select id="csep" data-c="sep"><option value=""'+(cfg.sep===''?' selected':'')+'>Ninguno</option><option value="-"'+(cfg.sep==='-'?' selected':'')+'>Guion (-)</option><option value="."'+(cfg.sep==='.'?' selected':'')+'>Punto (.)</option></select></div>'+
  '<div><label for="cpad">Dígitos del consecutivo</label><select id="cpad" data-c="pad"><option value="2"'+(cfg.pad==2?' selected':'')+'>2 (01)</option><option value="3"'+(cfg.pad==3?' selected':'')+'>3 (001)</option><option value="4"'+(cfg.pad==4?' selected':'')+'>4 (0001)</option></select></div>'+
  '<div><label for="crs">El consecutivo reinicia cada</label><select id="crs" data-c="reset"><option value="semana"'+(cfg.reset==='semana'?' selected':'')+'>Semana</option><option value="anio"'+(cfg.reset==='anio'?' selected':'')+'>Año</option></select></div>'+
  '<div><label for="cds">Destete a los (días)</label><input id="cds" data-c="destete" type="number" min="60" max="400" value="'+cfg.destete+'"></div>'+
  '<div><label for="cgo">Ganancia diaria objetivo (g/día)</label><input id="cgo" data-c="gdpObj" type="number" min="100" max="1500" value="'+cfg.gdpObj+'"></div>'+
  '<div><label for="cpo">Peso objetivo de servicio (kg)</label><input id="cpo" data-c="pobj" type="number" min="100" max="700" value="'+cfg.pobj+'"></div></div><h3>Plan de manejo (según la edad)</h3>'+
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
  '<form id="cwf" data-aid="'+a.id+'" class="row" style="margin-top:10px;align-items:flex-end"><div><label for="cwf1">Fecha</label><input id="cwf1" name="f" type="date" value="'+iso(new Date())+'" max="'+iso(new Date())+'" required></div><div><label for="cwf2">Peso (kg)</label><input id="cwf2" name="p" type="number" step="0.1" min="1" max="1500" required></div><button class="btn pri" type="submit">Registrar pesaje</button></form></div>';
 h+=projCard(a);
 if(P.length)h+='<div class="card"><h2>Pesajes</h2><div class="tw"><table class="cgt"><thead><tr><th>Fecha</th><th>Edad (d)</th><th>Peso (kg)</th><th>Δ kg</th><th>Días</th><th>GDP g/día</th></tr></thead><tbody>'+P.map(function(q,i){var pq=P[i-1],dk=pq?Math.round((q.p-pq.p)*10)/10:'',dt=pq?q.t-pq.t:'',g=pq&&dt>0?Math.round(dk/dt*1000):'';return '<tr><td>'+fmtN(dn(q.f))+'</td><td>'+q.t+'</td><td>'+q.p+'</td><td>'+dk+'</td><td>'+dt+'</td><td>'+g+'</td></tr>';}).join('')+'</tbody></table></div></div>';
 return h;};

function repEv(a){var ev=(a.ev||[]).slice().sort(function(x,y){return x.f<y.f?-1:1;}),o={celo:null,srv:null,nc:0,ns:0,dg:null};ev.forEach(function(e){if(e.t==='celo'){o.celo=e;o.nc++;}else if(e.t==='insem'||e.t==='monta'){o.srv=e;o.ns++;}else if(e.t==='diag')o.dg=e;});return o;}
function pjForm(a,tg){var pj=a.pj||{};return '<form id="pjf" data-aid="'+a.id+'" class="row" style="align-items:flex-end;margin-bottom:8px"><div><label for="pjk">Peso objetivo (kg)</label><input id="pjk" name="kg" type="number" min="100" max="900" step="1" list="pjl" placeholder="'+cfg.pobj+'" value="'+(pj.kg||'')+'"></div><div><label for="pjm">Edad objetivo de servicio (meses)</label><input id="pjm" name="m" type="number" min="6" max="48" step="0.5" placeholder="opcional" value="'+(pj.m||'')+'"></div><datalist id="pjl"><option value="330"><option value="350"><option value="380"><option value="400"></datalist><button class="btn pri" type="submit">Aplicar</button><button class="btn" type="button" data-pjr="'+a.id+'">Restablecer</button></form>';}
function projCard(a){var s=stats(a),T=today(),f0=dn(a.fnac),ed=T-f0,tg=tgt(a),pj=a.pj||{},ma=+pj.m>0?+pj.m:0,dA=ma?Math.round(ma*30.4):0,r=repEv(a),h='<div class="card"><h2>Proyección de peso y servicio</h2>';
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
 h+='<h3>Celos y servicios</h3><ul class="tk" style="max-height:none"><li><span>Último celo: <b>'+(r.celo?fmtN(dn(r.celo.f)):'sin registro')+'</b>'+(r.celo?' · próximo estimado '+fmtN(dn(r.celo.f)+21)+' (ciclo de 21 días)':'')+'<br><small style="color:var(--muted)">'+r.nc+' celo(s) registrado(s)</small></span></li><li><span>Último servicio: <b>'+(r.srv?fmtN(dn(r.srv.f))+(r.srv.x?' · '+esc(r.srv.x):''):'sin registro')+'</b><br><small style="color:var(--muted)">'+r.ns+' servicio(s)'+(r.dg?' · diagnóstico: '+esc(r.dg.x||'')+' ('+fmtN(dn(r.dg.f))+')':'')+'</small></span></li></ul>';
 if(a.sexo!=='M'&&ok&&!r.srv)h+='<p class="sub" style="margin-top:8px">Ya alcanzó el peso de servicio y aún no tiene servicio registrado: conviene observar celos para inseminarla.</p>';
 return h+'</div>';}
window.__cm=function(a){var tk=tareas(a).map(function(o){return {a:a,t:o};});return tk.length?tlist(tk,false):'<p class="none">Todo el plan está al día.</p>';};

// ---- acciones (dentro del shadow de Animales) ----
var sr=window.__hv.sr;
sr.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var D=t.dataset,H=window.__hv;
 if(D.done){var p=D.done.split('|'),a=A().filter(function(x){return x.id===p[0];})[0],it=items().filter(function(x){return x.id===p[1];})[0];if(!a||!it)return;var f=iso(new Date());a.plan=a.plan||{};a.plan[it.id]=f;a.ev=a.ev||[];a.ev.push({id:uid(),t:'prev',f:f,x:it.n,d:'Plan de manejo'});H.save();H.msg('Tarea registrada en la hoja de vida de #'+a.n+': '+it.n+'.');H.draw();}
 else if(D.pjr){var ap=A().filter(function(x){return x.id===D.pjr;})[0];if(ap){delete ap.pj;H.save();H.draw();}}
 else if(D.padd){cfg.plan.push({id:'p'+uid(),n:'Nueva tarea',d:30,sx:'',on:1});saveCfg();H.draw();}
 else if(D.pdel){if(confirm('¿Quitar esta tarea del plan?')){cfg.plan.splice(+D.pdel,1);saveCfg();H.draw();}}});
sr.addEventListener('change',function(e){var t=e.target,D=t.dataset;
 if(D.c){var v=t.value;if(D.c==='yd'||D.c==='pad'||D.c==='destete'||D.c==='gdpObj'||D.c==='pobj')v=+v;if(D.c==='destete'&&!(v>=60))return;if((D.c==='gdpObj'||D.c==='pobj')&&!(v>0))return;cfg[D.c]=v;saveCfg();window.__hv.draw();}
 else if(D.pi!=null){var p=cfg.plan[+D.pi];if(!p)return;if(D.pf==='on')p.on=t.checked?1:0;else if(D.pf==='d')p.d=Math.max(0,+t.value||0);else p[D.pf]=t.value;saveCfg();window.__hv.draw();}});
sr.addEventListener('submit',function(e){var f=e.target;var fid=f.getAttribute('id');if(fid==='pjf'){e.preventDefault();var ap=A().filter(function(x){return x.id===f.getAttribute('data-aid');})[0];if(!ap)return;var kg=+f.elements.kg.value,mm=+f.elements.m.value;if(kg>0||mm>0)ap.pj={kg:kg>0?kg:0,m:mm>0?mm:0};else delete ap.pj;window.__hv.save();window.__hv.draw();return;}
 if(fid!=='cwf')return;e.preventDefault();
 var a=A().filter(function(x){return x.id===f.getAttribute('data-aid');})[0];if(!a)return;var d=f.elements.f.value,p=+f.elements.p.value;if(!d||!(p>0))return;if(d>iso(new Date())){alert('La fecha no puede ser futura.');return;}
 var m;try{var j=JSON.parse(localStorage.getItem('pesajes_ternos_v1'))||[],k=String(a.n),x=j.filter(function(r){return String(r.a)===k&&r.f===d;})[0];if(x)x.p=p;else j.push({a:k,s:a.sexo==='M'?'M':'H',f:d,p:p});localStorage.setItem('pesajes_ternos_v1',JSON.stringify(j));m='Pesaje de '+p+' kg guardado (también aparece en Costeo carne, hoja de pesajes).';}catch(x2){m='No se pudo guardar el pesaje.';}
 window.__hv.msg(m);window.__hv.draw();});
window.addEventListener('storage',function(){cfg=load();});
})();
