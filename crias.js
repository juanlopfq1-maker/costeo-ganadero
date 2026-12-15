// Cria y levante: listado aparte de crias (nacimiento -> destete -> levante), numero automatico (anio+semana+consecutivo) y plan de manejo.
(function(){
var CK='crias_cfg_v1',MN=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
var DEF={yd:2,sep:'',pad:2,reset:'semana',destete:210,plan:[
 {id:'p1',n:'Curar ombligo y calostro',d:1,sx:'',on:1},
 {id:'p2',n:'Desparasitación',d:90,sx:'',on:1},
 {id:'p3',n:'Vacuna brucelosis (hembras, 3 a 8 meses)',d:120,sx:'H',on:1},
 {id:'p4',n:'Segunda desparasitación',d:180,sx:'',on:1},
 {id:'p5',n:'Evaluar peso para primer servicio',d:450,sx:'H',on:1}]};
var nav=document.querySelector('.nav'),hA=document.getElementById('hA');
if(!nav||!hA||!window.__hv||!window.__hv.A)return;
var host=document.createElement('div');host.id='hC';host.hidden=true;hA.after(host);
var nC=document.createElement('button');nC.type='button';nC.id='nC';nC.setAttribute('aria-pressed','false');nC.textContent='Cría y levante';
var nA=document.getElementById('nA'),nL=document.getElementById('nL'),nT=document.getElementById('nT'),hL=document.getElementById('hL'),hT=document.getElementById('hT');
nA.after(nC);
var sr=host.attachShadow({mode:'open'}),cfg=load(),S={fil:'todos',q:'',msg:''};
function load(){var c={};try{c=JSON.parse(localStorage.getItem(CK))||{};}catch(e){}var o=JSON.parse(JSON.stringify(DEF));Object.keys(c).forEach(function(k){if(k!=='plan')o[k]=c[k];});if(Array.isArray(c.plan))o.plan=c.plan;return o;}
function saveCfg(){try{localStorage.setItem(CK,JSON.stringify(cfg));}catch(e){}}
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function pad(n,k){var s=String(n);while(s.length<k)s='0'+s;return s;}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-'+pad(d.getDate(),2);}
function dn(s){var t=Date.parse(s);return isNaN(t)?NaN:Math.floor(t/864e5);}
function today(){return dn(iso(new Date()));}
function fmtN(n){var s=new Date(n*864e5).toISOString().slice(0,10).split('-');return s[2]+'/'+s[1]+'/'+s[0].slice(2);}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function A(){return window.__hv.A();}

// ---- numero automatico ----
function isoWeek(s){var d=new Date((dn(s)||today())*864e5),day=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-day+3);var y=d.getUTCFullYear(),f=new Date(Date.UTC(y,0,4)),w=1+Math.round(((d-f)/864e5-3+((f.getUTCDay()+6)%7))/7);return {y:y,w:w};}
window.__nn=function(f){
 var iw=isoWeek(f),ys=cfg.yd===4?String(iw.y):String(iw.y).slice(-2),max=0,all=A(),have={};
 all.forEach(function(a){have[String(a.n)]=1;var m=a.num;if(!m||m.y!==iw.y)return;if(cfg.reset==='semana'&&m.w!==iw.w)return;if(m.c>max)max=m.c;});
 var c=max+1,n;do{n=ys+cfg.sep+pad(iw.w,2)+cfg.sep+pad(c,+cfg.pad||2);if(have[n])c++;}while(have[n]);
 return {n:n,m:{y:iw.y,w:iw.w,c:c}};};

// ---- logica ----
function enCL(a){return a.grupo==='cl'&&(a.estado||'activo')==='activo';}
function edadD(a){var d=dn(a.fnac);return isNaN(d)?NaN:today()-d;}
function edadTxt(a){var e=edadD(a);if(isNaN(e)||e<0)return '—';if(e<60)return e+' d';var m=e/30.4;return m<24?nf(m)+' m':nf(m/12)+' a';}
function nf(v){return (Math.round(v*10)/10).toString().replace('.',',');}
function etapa(a){var e=edadD(a);if(isNaN(e))return ['Sin fecha',''];return e<cfg.destete?['Cría','b']:['Levante','g'];}
function items(){return cfg.plan.filter(function(p){return p.on;}).concat([{id:'destete',n:'Destete y pesaje',d:cfg.destete,sx:'',on:1}]);}
function tareas(a){var out=[],f=dn(a.fnac);if(isNaN(f))return out;var T=today();
 items().forEach(function(p){if(p.sx&&p.sx!==(a.sexo==='M'?'M':'H'))return;if(a.plan&&a.plan[p.id])return;var due=f+(+p.d||0);out.push({p:p,due:due,dif:due-T});});
 return out.sort(function(x,y){return x.due-y.due;});}
function pesos(a){try{return window.__hv.pesos(a);}catch(e){return [];}}

var CSS=[
':host{--ok:#2f9460;--warn:#c98a14;--bad:#cf5a4b;--info:#4a7fc4;--field:rgba(127,127,127,.12);display:block;color:var(--ink);font-family:inherit}',
'*{box-sizing:border-box}.wrap{max-width:1560px;margin:0 auto;padding:46px 12px 24px}',
'h2{font-size:1rem;margin:0 0 8px}h3{font-size:.92rem;margin:12px 0 6px}.sub{color:var(--muted);font-size:.85rem;margin:0 0 10px}',
'.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:12px}',
'.top{display:grid;gap:12px}@media (min-width:1000px){.top{grid-template-columns:1fr 1fr}}',
'.kp{display:flex;flex-wrap:wrap;gap:8px}.k{flex:1 1 100px;background:var(--field);border-radius:10px;padding:8px 10px}',
'.k b{display:block;font-size:1.25rem}.k span{font-size:.74rem;color:var(--muted)}',
'input,select,button{font:inherit;color:var(--ink)}input,select{width:100%;background:var(--field);border:1px solid var(--line);border-radius:9px;padding:8px 10px;min-height:38px}',
'label{display:block;font-size:.76rem;color:var(--muted);margin:0 0 3px}',
'.btn{border:1px solid var(--line);background:var(--field);border-radius:9px;padding:6px 10px;cursor:pointer;font-weight:600;font-size:.8rem;white-space:nowrap}.btn.pri{background:var(--ink);color:var(--card);border-color:var(--ink)}',
'.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.fl{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}',
'.ch{border:1px solid var(--line);background:transparent;border-radius:99px;padding:5px 11px;font-size:.8rem;cursor:pointer;font-weight:600;color:var(--muted)}.ch.on{background:var(--ink);color:var(--card);border-color:var(--ink)}',
'.bd{display:inline-block;border-radius:99px;padding:3px 9px;font-size:.72rem;font-weight:700;color:#fff;background:#8a9a92;white-space:nowrap}.bd.g{background:var(--ok)}.bd.b{background:var(--info)}.bd.r{background:var(--bad)}.bd.w{background:var(--warn)}',
'.tw{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:.86rem;min-width:760px}th,td{text-align:left;padding:8px 6px;border-bottom:1px solid var(--line);white-space:nowrap}th{color:var(--muted);font-weight:600;font-size:.76rem}',
'.tk{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;max-height:300px;overflow:auto}',
'.tk li{display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--field);border-left:4px solid var(--info);border-radius:8px;padding:7px 10px;font-size:.86rem}.tk li.v{border-left-color:var(--bad)}.tk li.p{border-left-color:var(--warn)}',
'.vb{display:flex;gap:5px;align-items:flex-end;height:130px;padding-top:16px}.vb div{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:.68rem;color:var(--muted)}.vb i{display:block;width:100%;border-radius:4px 4px 0 0;background:#5b8fd6;min-height:2px}.vb em{font-style:normal;color:var(--ink)}',
'details summary{cursor:pointer;font-weight:700}.cf{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}',
'.pl{display:grid;grid-template-columns:2fr 80px 110px auto auto;gap:6px;align-items:center;margin:6px 0}@media (max-width:700px){.pl{grid-template-columns:1fr 70px 100px auto auto}}',
'.ok{margin:0 0 10px;padding:8px 10px;border-radius:8px;background:rgba(47,148,96,.18);font-size:.86rem}.none{color:var(--muted);font-size:.88rem}'
].join('');

function drawCard(){
 var L=A().filter(enCL),T=today(),cria=0,lev=0,tv=0,tp=0,tasks=[];
 L.forEach(function(a){var e=etapa(a)[0];if(e==='Cría')cria++;else if(e==='Levante')lev++;tareas(a).forEach(function(t){if(t.dif<=14&&t.dif>=-120)tasks.push({a:a,t:t});if(t.dif<0&&t.dif>=-120)tv++;else if(t.dif>=0&&t.dif<=14)tp++;});});
 tasks.sort(function(x,y){return x.t.due-y.t.due;});
 var yr=new Date().getFullYear(),mo=[],k;for(k=11;k>=0;k--){var d=new Date(yr,new Date().getMonth()-k,1);mo.push({y:d.getFullYear(),m:d.getMonth(),v:0});}
 A().forEach(function(a){if(a.grupo!=='cl'&&!a.num)return;var f=dn(a.fnac);if(isNaN(f))return;var d=new Date(f*864e5);mo.forEach(function(x){if(x.y===d.getUTCFullYear()&&x.m===d.getUTCMonth())x.v++;});});
 var mx=Math.max.apply(null,mo.map(function(x){return x.v;}).concat([1]));
 var h='<div class="wrap">'+(S.msg?'<p class="ok">'+esc(S.msg)+'</p>':'')+'<div class="top"><div class="card"><h2>Cría y levante</h2><div class="kp"><div class="k"><b>'+cria+'</b><span>En cría</span></div><div class="k"><b>'+lev+'</b><span>En levante</span></div><div class="k"><b>'+tv+'</b><span>Tareas vencidas</span></div><div class="k"><b>'+tp+'</b><span>Próximos 14 días</span></div></div>'+
  '<h3>Nacimientos por mes</h3><div class="vb">'+mo.map(function(x){return '<div title="'+x.v+'"><em>'+(x.v||'')+'</em><i style="height:'+(x.v/mx*90)+'px"></i>'+MN[x.m]+'</div>';}).join('')+'</div></div>';
 h+='<div class="card"><h2>Tareas de manejo</h2>'+(tasks.length?'<ul class="tk">'+tasks.slice(0,60).map(function(o){var c=o.t.dif<0?'v':'p';return '<li class="'+c+'"><span><b>#'+esc(o.a.n)+'</b> · '+esc(o.t.p.n)+'<br><small style="color:var(--muted)">'+(o.t.dif<0?'vencida hace '+(-o.t.dif)+' d':o.t.dif===0?'es hoy':'en '+o.t.dif+' d')+' · '+fmtN(o.t.due)+'</small></span><button class="btn" type="button" data-done="'+o.a.id+'|'+o.t.p.id+'">Hecho</button></li>';}).join('')+'</ul>':'<p class="none">Sin tareas vencidas ni próximas. Las tareas salen de la fecha de nacimiento y del plan de manejo (abajo).</p>')+'</div></div>';
 var fl=[['todos','Todos'],['Cría','Cría'],['Levante','Levante'],['H','Hembras'],['M','Machos']].map(function(c){return '<button type="button" class="ch'+(S.fil===c[0]?' on':'')+'" data-fil="'+c[0]+'">'+c[1]+'</button>';}).join('');
 var rows=L.filter(function(a){var q=S.q.trim().toLowerCase();if(q&&String(a.n).toLowerCase().indexOf(q)<0&&String(a.madre||'').toLowerCase().indexOf(q)<0)return false;if(S.fil==='todos')return true;if(S.fil==='H'||S.fil==='M')return (a.sexo==='M'?'M':'H')===S.fil;return etapa(a)[0]===S.fil;}).sort(function(x,y){return (dn(y.fnac)||0)-(dn(x.fnac)||0);});
 h+='<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Animales en cría y levante ('+rows.length+')</h2></div><input id="q" type="search" placeholder="Buscar por número o madre" value="'+esc(S.q)+'" style="margin-top:8px"><div class="fl">'+fl+'</div>';
 h+=rows.length?'<div class="tw"><table><thead><tr><th>N°</th><th>Sexo</th><th>Etapa</th><th>Edad</th><th>Madre</th><th>Primer peso</th><th>Peso actual</th><th>GDP g/día</th><th>Próxima tarea</th><th></th></tr></thead><tbody>'+rows.map(function(a){
  var e=etapa(a),ps=pesos(a),f=ps[0],l=ps[ps.length-1],g='—';if(ps.length>1){var dd=dn(l.f)-dn(f.f);if(dd>0)g=Math.round((l.p-f.p)/dd*1000);}
  var tk=tareas(a)[0],tx='—';if(tk)tx=esc(tk.p.n)+' <span class="bd '+(tk.dif<0?'r':tk.dif<=14?'w':'')+'">'+(tk.dif<0?'vencida':fmtN(tk.due))+'</span>';
  return '<tr><td><b>#'+esc(a.n)+'</b></td><td>'+(a.sexo==='M'?'Macho':'Hembra')+'</td><td><span class="bd '+e[1]+'">'+e[0]+'</span></td><td>'+edadTxt(a)+'</td><td>'+(a.madre?'#'+esc(a.madre):'—')+'</td><td>'+(f?f.p+' kg':'—')+'</td><td>'+(l?l.p+' kg':'—')+'</td><td>'+g+'</td><td>'+tx+'</td><td><button class="btn" type="button" data-open="'+a.id+'">Hoja de vida</button> <button class="btn" type="button" data-hato="'+a.id+'">Al hato</button> <button class="btn" type="button" data-vend="'+a.id+'">Vendido</button></td></tr>';}).join('')+'</tbody></table></div>':'<p class="none">Aún no hay animales aquí. Se agregan solos al registrar un parto en la hoja de vida de la vaca, o marca «Cría y levante» en el grupo de cualquier animal.</p>';
 h+='</div>';
 var nx=window.__nn(iso(new Date()));
 h+='<div class="card"><details><summary>Numeración y plan de manejo</summary><p class="sub" style="margin-top:8px">Próximo número hoy: <b>'+esc(nx.n)+'</b>. Formato: año + semana + consecutivo. Los avisos son valores típicos, confírmalos con tu veterinario.</p><div class="cf">'+
  '<div><label for="cyd">Dígitos del año</label><select id="cyd" data-c="yd"><option value="2"'+(cfg.yd==2?' selected':'')+'>2 (26)</option><option value="4"'+(cfg.yd==4?' selected':'')+'>4 (2026)</option></select></div>'+
  '<div><label for="csep">Separador</label><select id="csep" data-c="sep"><option value=""'+(cfg.sep===''?' selected':'')+'>Ninguno</option><option value="-"'+(cfg.sep==='-'?' selected':'')+'>Guion (-)</option><option value="."'+(cfg.sep==='.'?' selected':'')+'>Punto (.)</option></select></div>'+
  '<div><label for="cpad">Dígitos del consecutivo</label><select id="cpad" data-c="pad"><option value="2"'+(cfg.pad==2?' selected':'')+'>2 (01)</option><option value="3"'+(cfg.pad==3?' selected':'')+'>3 (001)</option><option value="4"'+(cfg.pad==4?' selected':'')+'>4 (0001)</option></select></div>'+
  '<div><label for="crs">El consecutivo reinicia cada</label><select id="crs" data-c="reset"><option value="semana"'+(cfg.reset==='semana'?' selected':'')+'>Semana</option><option value="anio"'+(cfg.reset==='anio'?' selected':'')+'>Año</option></select></div>'+
  '<div><label for="cds">Destete a los (días)</label><input id="cds" data-c="destete" type="number" min="60" max="400" value="'+cfg.destete+'"></div></div><h3>Plan de manejo (según la edad)</h3>'+
  cfg.plan.map(function(p,i){return '<div class="pl"><input data-pi="'+i+'" data-pf="n" value="'+esc(p.n)+'" aria-label="Tarea"><input data-pi="'+i+'" data-pf="d" type="number" min="0" value="'+p.d+'" aria-label="Día de edad"><select data-pi="'+i+'" data-pf="sx" aria-label="Para"><option value=""'+(!p.sx?' selected':'')+'>Todos</option><option value="H"'+(p.sx==='H'?' selected':'')+'>Hembras</option><option value="M"'+(p.sx==='M'?' selected':'')+'>Machos</option></select><label style="margin:0;display:flex;gap:4px;align-items:center"><input style="width:auto;min-height:0" type="checkbox" data-pi="'+i+'" data-pf="on"'+(p.on?' checked':'')+'>activa</label><button class="btn" type="button" data-pdel="'+i+'">✕</button></div>';}).join('')+
  '<button class="btn" type="button" data-padd="1">+ Agregar tarea</button></details></div></div>';
 return h;}
function draw(){sr.innerHTML='<style>'+CSS+'</style>'+drawCard();S.msg='';}

sr.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var D=t.dataset;
 if(D.fil){S.fil=D.fil;draw();}
 else if(D.open){window.__hv.open(D.open);}
 else if(D.done){var p=D.done.split('|'),a=A().filter(function(x){return x.id===p[0];})[0],it=items().filter(function(x){return x.id===p[1];})[0];if(!a||!it)return;var f=iso(new Date());a.plan=a.plan||{};a.plan[it.id]=f;a.ev=a.ev||[];a.ev.push({id:uid(),t:'prev',f:f,x:it.n,d:'Plan de manejo'});window.__hv.save();S.msg='Tarea registrada en la hoja de vida de #'+a.n+': '+it.n+'.';draw();}
 else if(D.hato){var b=A().filter(function(x){return x.id===D.hato;})[0];if(b&&confirm('¿Pasar #'+b.n+' al hato adulto?')){b.grupo='ad';window.__hv.save();S.msg='#'+b.n+' pasó al hato adulto (ahora aparece en Animales).';draw();}}
 else if(D.vend){var c=A().filter(function(x){return x.id===D.vend;})[0];if(c&&confirm('¿Marcar #'+c.n+' como vendido hoy?')){c.estado='vendido';c.fest=iso(new Date());window.__hv.save();S.msg='#'+c.n+' marcado como vendido.';draw();}}
 else if(D.padd){cfg.plan.push({id:'p'+uid(),n:'Nueva tarea',d:30,sx:'',on:1});saveCfg();draw();}
 else if(D.pdel){if(confirm('¿Quitar esta tarea del plan?')){cfg.plan.splice(+D.pdel,1);saveCfg();draw();}}
});
sr.addEventListener('input',function(e){if(e.target.id==='q'){S.q=e.target.value;var el=e.target,pos=el.selectionStart;draw();var n=sr.getElementById('q');n.focus();n.setSelectionRange(pos,pos);}});
sr.addEventListener('change',function(e){var t=e.target,D=t.dataset;
 if(D.c){var v=t.value;if(D.c==='yd'||D.c==='pad'||D.c==='destete')v=+v;if(D.c==='destete'&&!(v>=60))return;cfg[D.c]=v;saveCfg();draw();}
 else if(D.pi!=null){var p=cfg.plan[+D.pi];if(!p)return;if(D.pf==='on')p.on=t.checked?1:0;else if(D.pf==='d')p.d=Math.max(0,+t.value||0);else p[D.pf]=t.value;saveCfg();draw();}});

function show(on){host.hidden=!on;nC.classList.toggle('on',on);nC.setAttribute('aria-pressed',on);
 if(on){hL.hidden=true;hT.hidden=true;hA.hidden=true;[nL,nT,nA].forEach(function(b){b.classList.remove('on');b.setAttribute('aria-pressed','false');});draw();window.scrollTo(0,0);}}
nC.addEventListener('click',function(){show(true);});
[nL,nT,nA].forEach(function(b){b.addEventListener('click',function(){host.hidden=true;nC.classList.remove('on');nC.setAttribute('aria-pressed','false');});});
try{new MutationObserver(function(){nC.style.display=nL.style.display==='none'?'none':'';}).observe(nL,{attributes:true,attributeFilter:['style']});}catch(e){}
window.addEventListener('storage',function(){cfg=load();if(!host.hidden)draw();});
window.__cl={draw:draw};
})();
