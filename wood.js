// Curva de lactancia de Wood: y(t)=a*t^b*exp(-c*t). Se ajusta con los controles de leche de cada vaca (hoja de vida) y se proyecta al hato.
(function(){
var DB={b:0.2,c:0.003},LEN=305,LMAX=400,SEC=60,comp=false,MN=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
var nf0=new Intl.NumberFormat('es-CO',{maximumFractionDigits:0}),nf1=new Intl.NumberFormat('es-CO',{minimumFractionDigits:1,maximumFractionDigits:1});
function pad(n){return (n<10?'0':'')+n;}
function dn(s){var t=Date.parse(s);return isNaN(t)?NaN:Math.floor(t/864e5);}
function todayN(){var d=new Date();return dn(d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()));}
function isoN(n){return new Date(n*864e5).toISOString().slice(0,10);}
function fmtN(n){var s=isoN(n).split('-');return s[2]+'/'+s[1]+'/'+s[0].slice(2);}
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function W(p,t){return t>0?p.a*Math.pow(t,p.b)*Math.exp(-p.c*t):0;}
function sumW(p,t0,t1){var s=0,t;for(t=t0;t<=t1;t++)s+=W(p,t);return s;}
function solve(M,v){var n=3,i,j,k;for(i=0;i<n;i++){var mx=i;for(j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[mx][i]))mx=j;var tm=M[i];M[i]=M[mx];M[mx]=tm;var tv=v[i];v[i]=v[mx];v[mx]=tv;if(Math.abs(M[i][i])<1e-12)return null;for(j=i+1;j<n;j++){var f=M[j][i]/M[i][i];for(k=i;k<n;k++)M[j][k]-=f*M[i][k];v[j]-=f*v[i];}}
 var x=[0,0,0];for(i=n-1;i>=0;i--){var s=v[i];for(j=i+1;j<n;j++)s-=M[i][j]*x[j];x[i]=s/M[i][i];}return x;}
function fit(pts){
 if(pts.length<4)return null;var ts=pts.map(function(p){return p.t;});if(Math.max.apply(null,ts)-Math.min.apply(null,ts)<30)return null;
 var M=[[0,0,0],[0,0,0],[0,0,0]],v=[0,0,0],i,j;
 pts.forEach(function(p){var r=[1,Math.log(p.t),-p.t],y=Math.log(p.y);for(i=0;i<3;i++){for(j=0;j<3;j++)M[i][j]+=r[i]*r[j];v[i]+=r[i]*y;}});
 var x=solve(M,v);if(!x)return null;var q={a:Math.exp(x[0]),b:x[1],c:x[2]};
 var tp=q.b/q.c;return (q.a>0&&q.b>0.02&&q.b<0.8&&q.c>0.0002&&q.c<0.012&&tp>=25&&tp<=140)?q:null;}
function scaleA(pts,b,c){var s=0;pts.forEach(function(p){s+=p.y/(Math.pow(p.t,b)*Math.exp(-c*p.t));});return s/pts.length;}
function calc(){try{return JSON.parse(localStorage.getItem('costeo_lecheria_v1'))||{};}catch(e){return {};}}

function info(a,T){
 var hv=window.__hv,r=hv&&hv.repro(a);if(!r||(a.estado&&a.estado!=='activo'))return null;
 var ev=(a.ev||[]).slice().sort(function(x,y){return x.f<y.f?-1:x.f>y.f?1:0;}),lp=NaN,ds=NaN,dry=Infinity,ctr=[],mk=[];
 ev.forEach(function(e){var d=dn(e.f);if(e.t==='parto')lp=d;if(e.t==='leche'&&+e.del>0)ds=d-(+e.del)+1;});
 var s=isNaN(lp)?ds:(isNaN(ds)?lp:Math.max(lp,ds));
 ev.forEach(function(e){var d=dn(e.f);if(isNaN(s)||isNaN(d)||d<s)return;var t=d-s+1;
  if(e.t==='leche'&&+e.x>0&&t>=3)ctr.push({t:t,y:+e.x*(e.tur?2:1),f:e.f});
  else if(e.t==='seca')dry=d;
  else if(e.t==='insem')mk.push({t:t,k:'i',n:'Inseminación '+(e.x||'')});
  else if(e.t==='salud')mk.push({t:t,k:'s',n:e.x||'Salud',f:e.f});});
 var fpp=(r.st==='gest'&&r.fpp)?dn(r.fpp):NaN,planned=false,ns=NaN;
 if(!isNaN(fpp)&&fpp>=T-30){ns=Math.max(fpp,T+1);if(dry===Infinity&&!isNaN(s)){dry=ns-SEC;planned=true;}}
 if(!isNaN(s)&&dry!==Infinity&&dry<=s)dry=Infinity;
 return {a:a,r:r,s:s,dry:dry,planned:planned,ns:ns,ctr:ctr,mk:mk,p:null,src:'',fit:null};}
function build(A){
 var T=todayN(),L=A.map(function(a){return info(a,T);}).filter(function(x){return x&&(!isNaN(x.s)||!isNaN(x.ns));}),sa=[];
 L.forEach(function(x){if(x.ctr.length){x.fit=fit(x.ctr);if(x.fit){x.p=x.fit;x.src='fit';}else{x.p={a:scaleA(x.ctr,DB.b,DB.c),b:DB.b,c:DB.c};x.src='est';}sa.push(x.p.a);}});
 var ha=NaN,fuente='';
 if(sa.length){ha=sa.reduce(function(s,v){return s+v;},0)/sa.length;fuente='controles';}
 else{var S=calc(),lv=+S.lVaca;if(lv>0){var m=sumW({a:1,b:DB.b,c:DB.c},1,LEN)/LEN;ha=lv/m;fuente='calculadora';}}
 L.forEach(function(x){if(!x.p&&ha>0){x.p={a:ha,b:DB.b,c:DB.c};x.src='hato';}});
 return {T:T,L:L,ha:ha,fuente:fuente};}
function dayY(x,d){if(!x.p)return 0;var y=0;if(!isNaN(x.s)&&d>=x.s&&d<x.dry&&d-x.s<LMAX)y+=W(x.p,d-x.s+1);if(!isNaN(x.ns)&&d>=x.ns&&d-x.ns<LEN)y+=W(x.p,d-x.ns+1);return y;}

var CSS=[
'.wk{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}',
'.wb{display:flex;gap:5px;align-items:flex-end;height:172px;padding-top:16px}',
'.wb div{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:.68rem;color:var(--muted)}',
'.wb i{display:block;width:100%;border-radius:4px 4px 0 0;background:#3aa66b;min-height:2px}.wb em{font-style:normal;color:var(--ink);font-size:.66rem}',
'.ws{width:100%;height:auto;max-height:280px}.ws text{fill:var(--muted);font-size:8px}',
'.wq{display:flex;gap:8px;align-items:end;flex-wrap:wrap;margin-top:10px}.wq div{flex:1 1 120px}',
'.wn{font-size:.84rem;margin:4px 0;padding-left:10px;border-left:3px solid #c98a14}',
'.wc{display:flex;gap:8px;align-items:center;font-size:.84rem;color:var(--ink);margin:8px 0}.wc input{width:auto;min-height:0}',
'.wt{overflow-x:auto}.wt table{width:100%;border-collapse:collapse;font-size:.84rem}.wt th,.wt td{padding:6px 5px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}.wt th:first-child,.wt td:first-child{text-align:left}.wt th{color:var(--muted);font-weight:600}.wt s{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;text-decoration:none}'
].join('');

function cowChart(x,T){
 var W0=460,H=190,L=34,B=22,R=8,Tp=10,p=x.p,tp=p.b/p.c,yp=W(p,tp),ym=yp*1.15;
 x.ctr.forEach(function(c){if(c.y*1.1>ym)ym=c.y*1.1;});
 function X(t){return L+(t/LEN)*(W0-L-R);}function Y(v){return H-B-(v/ym)*(H-B-Tp);}
 var dim=isNaN(x.s)?0:T-x.s+1,endT=Math.min(LEN,isNaN(x.s)?LEN:(x.dry===Infinity?LEN:x.dry-x.s+1)),g='',t,pa='',pb='';
 for(t=1;t<=LEN;t+=4){var pt=X(t).toFixed(1)+','+Y(W(p,t)).toFixed(1);if(t<=endT){if(t<=dim)pa+=pt+' ';else pb+=pt+' ';}}
 if(pa&&pb){pb=pa.trim().split(' ').pop()+' '+pb;}
 g+='<line x1="'+L+'" x2="'+(W0-R)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="currentColor" opacity=".2"/>';
 [0,ym/2,ym].forEach(function(v){g+='<text x="'+(L-4)+'" y="'+(Y(v)+3)+'" text-anchor="end">'+nf0.format(v)+'</text>';});
 [0,100,200,305].forEach(function(d){g+='<text x="'+X(d)+'" y="'+(H-6)+'" text-anchor="middle">'+d+'</text>';});
 g+='<text x="'+(L+4)+'" y="'+(Tp+2)+'">L/día · día de lactancia</text>';
 if(pa)g+='<polyline fill="none" stroke="#3aa66b" stroke-width="2.2" points="'+pa+'"/>';
 if(pb)g+='<polyline fill="none" stroke="#3aa66b" stroke-width="2" stroke-dasharray="5 4" opacity=".7" points="'+pb+'"/>';
 if(dim>0&&dim<=LEN)g+='<line x1="'+X(dim)+'" x2="'+X(dim)+'" y1="'+Tp+'" y2="'+Y(0)+'" stroke="currentColor" opacity=".35" stroke-dasharray="2 3"/><text x="'+X(dim)+'" y="'+(Tp+10)+'" text-anchor="middle">hoy</text>';
 if(x.dry!==Infinity&&!isNaN(x.s)){var td=x.dry-x.s+1;if(td>0&&td<=LEN)g+='<line x1="'+X(td)+'" x2="'+X(td)+'" y1="'+Tp+'" y2="'+Y(0)+'" stroke="#8a9a92" stroke-width="2"/><text x="'+X(td)+'" y="'+(Tp+22)+'" text-anchor="middle">'+(x.planned?'secado sug.':'secado')+'</text>';}
 x.mk.forEach(function(m){if(m.t>0&&m.t<=LEN)g+='<circle cx="'+X(m.t)+'" cy="'+(Y(0)-6)+'" r="4" fill="'+(m.k==='s'?'#d9695a':'#5b8fd6')+'"><title>'+esc(m.n)+' · día '+m.t+'</title></circle>';});
 x.ctr.forEach(function(c){if(c.t<=LEN)g+='<circle cx="'+X(c.t)+'" cy="'+Y(c.y)+'" r="3.6" fill="#e2ae55" stroke="#000" stroke-opacity=".3"><title>'+c.y+' L · '+esc(c.f)+'</title></circle>';});
 return '<svg class="ws" viewBox="0 0 '+W0+' '+H+'" role="img" aria-label="Curva de lactancia">'+g+'</svg><p class="sub" style="margin:2px 0 0">Verde: curva de Wood · amarillo: controles reales · azul: inseminaciones · rojo: problemas de salud</p>';}

function cowCard(x,T){
 var c='<div class="card" id="wc"><h2>Lactancia (curva de Wood)</h2>';
 if(!x||!x.p){
  return c+'<p class="none">'+(x?'Registra controles de leche (L/día) para ver la curva. Con 4 o más controles separados al menos 30 días se ajusta la curva propia de esta vaca.':'La curva se activa con un parto registrado, una preñez confirmada o un control con «días en leche».')+'</p>'+quick(x)+'</div>';}
 var p=x.p,tp=Math.round(p.b/p.c),yp=W(p,p.b/p.c),dim=isNaN(x.s)?0:T-x.s+1,act=dim>0&&dim<=LEN&&T<x.dry;
 var fin=Math.min(LEN,isNaN(x.s)?LEN:(x.dry===Infinity?LEN:x.dry-x.s+1)),tot=sumW(p,1,fin),hoy=act?sumW(p,1,Math.min(dim,fin)):0;
 var src=x.src==='fit'?'Curva ajustada con '+x.ctr.length+' controles de esta vaca (a='+nf1.format(p.a)+', b='+p.b.toFixed(3)+', c='+p.c.toFixed(4)+').':x.src==='est'?'Curva estimada con '+x.ctr.length+' control(es): forma típica escalada a su producción. Con 4 o más controles se ajusta la propia.':'Curva promedio del hato (sin controles de esta vaca). Registra controles para personalizarla.';
 c+='<p class="sub">'+src+'</p>';
 if(isNaN(x.s))c+='<p class="none">Primera lactancia: empieza al parto esperado ('+fmtN(x.ns)+').</p>';
 c+='<div class="wk">'+(act?'<div class="k"><b>'+dim+'</b><span>Días en leche</span></div><div class="k"><b>'+nf1.format(W(p,dim))+'</b><span>L/día esperados hoy</span></div>':'')+'<div class="k"><b>'+nf1.format(yp)+'</b><span>Pico (día '+tp+')</span></div><div class="k"><b>'+nf0.format(tot)+'</b><span>L proyectados '+(fin<LEN?'hasta secado':'en 305 d')+'</span></div>'+(act?'<div class="k"><b>'+nf0.format(hoy)+'</b><span>L acumulados (est.)</span></div>':'')+'</div>';
 if(!isNaN(x.s))c+=cowChart(x,T);
 if(x.dry!==Infinity&&!isNaN(x.s))c+='<p class="sub" style="margin:6px 0 0">'+(x.planned?'Secado sugerido (60 días antes del parto): ':'Secada el: ')+fmtN(x.dry)+'</p>';
 if(!isNaN(x.ns))c+='<p class="sub" style="margin:2px 0 0">Siguiente lactancia desde el parto esperado: '+fmtN(x.ns)+'</p>';
 var ins=[];
 if(x.src==='fit')x.mk.forEach(function(m){if(m.k!=='s')return;var nx=x.ctr.filter(function(k){return k.t>m.t&&k.t-m.t<=14;})[0];if(nx){var r=nx.y/W(p,nx.t);if(r<0.85)ins.push('Tras «'+m.n+'» ('+m.f.split('-').reverse().join('/')+') el control del '+nx.f.split('-').reverse().join('/')+' quedó '+Math.round((1-r)*100)+'% por debajo de la curva.');}});
 ins.forEach(function(t){c+='<p class="wn">'+esc(t)+'</p>';});
 return c+quick(x)+'</div>';}
function quick(x){var d=new Date();return '<form id="wqf" class="wq"><div><label for="wqf_f">Fecha del control</label><input id="wqf_f" name="f" type="date" value="'+d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'" required></div><div><label for="wqf_t">¿Qué pesaste?</label><select id="wqf_t" name="tur"><option value="">Todo el día</option><option value="mañana">Solo la mañana (×2)</option><option value="tarde">Solo la tarde (×2)</option></select></div><div><label for="wqf_x">Litros pesados</label><input id="wqf_x" name="x" type="number" step="any" min="0.1" required></div><div><label for="wqf_d">Días en leche (opcional)</label><input id="wqf_d" name="del" type="number" min="1" max="500" placeholder="si no hay parto"></div><button class="btn pri" type="submit">Agregar control</button></form>';}

var PC=['#5b8fd6','#c98a14','#9b7fd1','#d9695a','#4cb5b0','#8a9a92'];
function pastL(a){
 var ev=(a.ev||[]).slice().sort(function(x,y){return x.f<y.f?-1:x.f>y.f?1:0;}),lp=NaN,ds=NaN,st=[];
 ev.forEach(function(e){var d=dn(e.f);if(e.t==='parto'&&!isNaN(d)){lp=d;st.push(d);}if(e.t==='leche'&&+e.del>0)ds=d-(+e.del)+1;});
 var live=!a.estado||a.estado==='activo',s=live?(isNaN(lp)?ds:(isNaN(ds)?lp:Math.max(lp,ds))):NaN;
 st=st.filter(function(d,i){return st.indexOf(d)===i&&(isNaN(s)||d<s);}).sort(function(x,y){return x-y;});
 return st.map(function(s0,i){var nx=i+1<st.length?st[i+1]:s,end=isNaN(nx)?Infinity:nx-1,ctr=[],dry=NaN;
  ev.forEach(function(e){var d=dn(e.f);if(isNaN(d)||d<s0||d>end)return;if(e.t==='leche'&&+e.x>0)ctr.push({t:d-s0+1,y:+e.x*(e.tur?2:1),f:e.f});else if(e.t==='seca'&&isNaN(dry))dry=d;});
  var last=ctr.length?ctr[ctr.length-1].t:0,dur=!isNaN(dry)?dry-s0+1:(isFinite(end)?end-s0+1:last),p=null,c3=ctr.filter(function(c){return c.t>=3;});
  if(c3.length){p=fit(c3)||{a:scaleA(c3,DB.b,DB.c),b:DB.b,c:DB.c};}
  return {s:s0,dur:dur,dry:dry,ctr:ctr,p:p,fin:!isNaN(dry)?'Secada '+fmtN(dry):(isFinite(end)?'Nuevo parto, sin secado registrado':'Última lactancia')};});}
function pastCard(a,x,T){
 var L=pastL(a);if(!L.length)return '';
 if(x&&x.p&&x.ctr.length&&!isNaN(x.s)){var dim=T-x.s+1,act=dim>0&&T<x.dry,fin=Math.min(LEN,x.dry===Infinity?LEN:x.dry-x.s+1);L.push({s:x.s,cur:1,dur:act?dim:fin,dry:x.dry===Infinity?NaN:x.dry,ctr:x.ctr,p:x.p,fin:act?'En curso':'Secada '+fmtN(x.dry)});}
 var ym=10,W0=460,H=170,Lm=34,B=22,R=8,Tp=10;
 L.forEach(function(l){l.pk=0;l.pt=0;l.av=0;l.ctr.forEach(function(c){if(c.y>l.pk){l.pk=c.y;l.pt=c.t;}l.av+=c.y;});if(l.ctr.length)l.av/=l.ctr.length;l.tot=l.p&&l.dur>0?sumW(l.p,1,Math.min(l.dur,LMAX)):0;if(l.p){var m=W(l.p,l.p.b/l.p.c)*1.1;if(m>ym)ym=m;}if(l.pk*1.1>ym)ym=l.pk*1.1;});
 function X(t){return Lm+(t/LEN)*(W0-Lm-R);}function Y(v){return H-B-(v/ym)*(H-B-Tp);}
 var g='<line x1="'+Lm+'" x2="'+(W0-R)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="currentColor" opacity=".2"/>',rows='';
 [0,ym/2,ym].forEach(function(v){g+='<text x="'+(Lm-4)+'" y="'+(Y(v)+3)+'" text-anchor="end">'+nf0.format(v)+'</text>';});
 [0,100,200,305].forEach(function(d){g+='<text x="'+X(d)+'" y="'+(H-6)+'" text-anchor="middle">'+d+'</text>';});
 L.forEach(function(l,i){var col=l.cur?'#3aa66b':PC[i%PC.length],n=l.cur?'Actual':String(i+1);
  if(l.p&&l.dur>0){var pts='',t,e=Math.min(l.dur,LEN);for(t=1;t<=e;t+=4)pts+=X(t).toFixed(1)+','+Y(W(l.p,t)).toFixed(1)+' ';g+='<polyline fill="none" stroke="'+col+'" stroke-width="'+(l.cur?2.6:1.8)+'" points="'+pts+'"/>';}
  l.ctr.forEach(function(c){if(c.t<=LEN)g+='<circle cx="'+X(c.t)+'" cy="'+Y(c.y)+'" r="2.4" fill="'+col+'"><title>Lactancia '+n+': '+c.y+' L · '+esc(c.f)+'</title></circle>';});
  rows+='<tr><td><s style="background:'+col+'"></s>'+n+'</td><td>'+fmtN(l.s)+'</td><td>'+esc(l.fin)+'</td><td>'+(l.dur>0?l.dur:'—')+'</td><td>'+l.ctr.length+'</td><td>'+(l.pk?nf1.format(l.pk)+' (día '+l.pt+')':'—')+'</td><td>'+(l.ctr.length?nf1.format(l.av):'—')+'</td><td>'+(l.tot?nf0.format(l.tot):'—')+'</td></tr>';});
 return '<div class="card" id="wp"><h2>Lactancias de esta vaca</h2><p class="sub">Resumen de cada lactancia a partir de sus partos y controles de leche. Los controles se conservan en la hoja de vida; el total es estimado con la curva de Wood.</p><svg class="ws" viewBox="0 0 '+W0+' '+H+'" role="img" aria-label="Curvas de las lactancias de la vaca">'+g+'</svg><div class="wt"><table><thead><tr><th>Lactancia</th><th>Inicio</th><th>Cierre</th><th>Días</th><th>Controles</th><th>Pico (L/día)</th><th>Promedio</th><th>Total est. (L)</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';}

function herdCard(B){
 var T=B.T,L=B.L,c='<div class="card" id="wh"><h2>Proyección de leche del hato</h2>';
 var S=calc(),prod=+S.prod||0,lv=+S.lVaca||0;
 if(!L.length||!(B.ha>0))return c+'<p class="none">Registra partos y controles de leche en las vacas (o llena «litros por vaca» en Lechería) para proyectar la producción del hato con curvas de Wood. Si una vaca está en producción pero no tiene parto registrado, pon sus «días en leche» al agregar un control.</p></div>';
 var lact=0,hoy=0;L.forEach(function(x){var y=dayY(x,T);if(y>0){lact++;hoy+=y;}});
 var falt=prod>lact?prod-lact:0,extra=(comp&&falt>0&&lv>0)?falt*lv:0;
 var d0=new Date(),months=[],k,tot=0,tdays=0;
 for(k=0;k<12;k++){var st=Date.UTC(d0.getFullYear(),d0.getMonth()+k,1)/864e5,en=Date.UTC(d0.getFullYear(),d0.getMonth()+k+1,1)/864e5,l=0,d,from=Math.max(st,T),nd=0;
  for(d=from;d<en;d++){L.forEach(function(x){l+=dayY(x,d);});l+=extra;nd++;}
  months.push({n:MN[new Date(st*864e5).getUTCMonth()]+(k===0?'*':''),v:l,a:nd?l/nd:0});tot+=l;tdays+=nd;}
 var mx=Math.max.apply(null,months.map(function(m){return m.v;}).concat([1])),tl=hoy+extra,tv=lact+(extra?falt:0);
 c+='<p class="sub">Suma las curvas de cada vaca con su parto, preñez y secado. Cuenta solo vacas activas con parto o preñez registrados.</p>';
 c+='<div class="wk"><div class="k"><b>'+lact+'</b><span>Vacas en lactancia hoy</span></div><div class="k"><b>'+nf0.format(tl)+'</b><span>L/día proyectados hoy</span></div><div class="k"><b>'+(tv?nf1.format(tl/tv):'—')+'</b><span>L/vaca/día</span></div><div class="k"><b>'+nf0.format(tdays?tot/tdays:0)+'</b><span>L/día promedio (12 meses)</span></div><div class="k"><b>'+nf0.format(tot)+'</b><span>L en 12 meses</span></div></div>';
 c+='<div class="wb">'+months.map(function(m){return '<div title="'+nf0.format(m.v)+' L en el mes · '+nf0.format(m.a)+' L/día"><em>'+(m.v>=1000?nf1.format(m.v/1000)+'k':nf0.format(m.v))+'</em><i style="height:'+(m.v/mx*110)+'px"></i>'+m.n+'<small style="color:var(--ink);font-weight:600">'+nf0.format(m.a)+'</small></div>';}).join('')+'</div><p class="sub" style="margin:2px 0 0">Barra: litros del mes. Número bajo el mes: producción diaria promedio (L/día). * mes actual: solo desde hoy.</p>';
 if(falt>0&&lv>0)c+='<label class="wc"><input type="checkbox" id="wcomp"'+(comp?' checked':'')+'> Completar con las '+falt+' vacas de la calculadora que aún no tienen parto o control registrado (a '+nf1.format(lv)+' L/vaca/día)</label>';
 else if(falt>0)c+='<p class="wn">La calculadora tiene '+nf0.format(prod)+' vacas en producción y aquí hay '+lact+' en lactancia: registra el parto o un control con «días en leche» de las que faltan.</p>';
 var cmp='';if(lv>0&&prod>0&&lact){var dv=(hoy/lact)/lv-1;cmp='Calculadora de Lechería: '+nf1.format(lv)+' L/vaca/día con '+nf0.format(prod)+' vacas ('+nf0.format(prod*lv)+' L/día). Las '+lact+' vacas registradas rinden '+nf1.format(hoy/lact)+' L/vaca/día según las curvas ('+(dv>=0?'+':'')+nf1.format(dv*100)+'%).';}
 if(cmp)c+='<p class="wn">'+esc(cmp)+'</p>';
 if(+S.precio>0)c+='<p class="sub" style="margin:6px 0 0">Ingreso por leche proyectado a 12 meses: <b>$'+nf0.format(tot*+S.precio)+'</b> (a $'+nf0.format(+S.precio)+'/L).</p>';
 return c+'</div>';}

var last={S:null},wired=false;
window.__hw=function(sr,A,S){
 last.S=S;last.A=A;last.sr=sr;
 if(!sr.getElementById('wst')){var st=document.createElement('style');st.id='wst';st.textContent=CSS;sr.appendChild(st);}
 var B=build(A),side=sr.getElementById('side'),det=sr.getElementById('det');
 var big=!S.sel&&S.mode!=='cl'&&sr.getElementById('rgp');
 if(big){if(!sr.getElementById('wh'))big.innerHTML=herdCard(B);}
 else if(side&&side.firstElementChild&&!sr.getElementById('wh')){var h=document.createElement('div');h.innerHTML=herdCard(B);side.firstElementChild.after(h.firstElementChild);}
 if(det&&S.sel){var a=A.filter(function(q){return q.id===S.sel;})[0],two=det.querySelector('.two');
  if(a&&a.sexo!=='M'&&two&&!sr.getElementById('wc')){var x=B.L.filter(function(q){return q.a.id===a.id;})[0]||null,d2=document.createElement('div');d2.innerHTML=cowCard(x,B.T);two.before(d2.firstElementChild);}
  if(a&&a.sexo!=='M'&&two&&!sr.getElementById('wp')){var x2=B.L.filter(function(q){return q.a.id===a.id;})[0]||null,pc=pastCard(a,x2,B.T);if(pc){var d3=document.createElement('div');d3.innerHTML=pc;two.before(d3.firstElementChild);}}}
 if(!wired){wired=true;sr.addEventListener('submit',function(e){
  if(e.target.id!=='wqf')return;e.preventDefault();e.stopPropagation();
  var f=e.target,id=last.S&&last.S.sel;if(!id)return;
  try{var j=JSON.parse(localStorage.getItem('hojas_vida_v1'))||[],a=j.filter(function(q){return q.id===id;})[0];if(!a)return;
   a.ev=a.ev||[];var ev0={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:'leche',f:f.elements.f.value,x:String(f.elements.x.value).trim(),d:''};var dl=+f.elements.del.value;if(dl>0)ev0.del=dl;if(f.elements.tur.value)ev0.tur=f.elements.tur.value;a.ev.push(ev0);
   localStorage.setItem('hojas_vida_v1',JSON.stringify(j));window.dispatchEvent(new Event('storage'));}catch(err){alert('No se pudo guardar el control de leche. Revisa el espacio del dispositivo.');}
 },true);sr.addEventListener('change',function(e){if(e.target.id==='wcomp'){comp=e.target.checked;if(window.__hv)window.__hv.draw();}});}
};
})();
