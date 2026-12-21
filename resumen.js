// Resumen de fincas: conteo de animales por categoria en todas las fincas de la cuenta/dispositivo, con partos proximos, fechas probables de parto y alertas.
(function(){
var fz=window.__fz,nav=document.querySelector('.nav'),hL=document.getElementById('hL');
if(!fz||!nav||!hL)return;
var DAY=864e5,GEST=283,SEC=['nL','nA','nC','nT'];
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function nf(n){return new Intl.NumberFormat('es-CO',{maximumFractionDigits:0}).format(n);}
function J(id,k){try{return JSON.parse(fz.peek(id,k));}catch(e){return null;}}
function t(f){var x=Date.parse(f);return isNaN(x)?null:x;}
function last(ev,types,re){var m=null;(ev||[]).forEach(function(e){if(types.indexOf(e.t)<0)return;if(re&&!re(e))return;var x=t(e.f);if(x!=null&&(m==null||x>m))m=x;});return m;}
function fd(x){return new Date(x).toLocaleDateString('es-CO',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});}
// Fecha probable de parto: último servicio (inseminación o monta) después del último parto o aborto + gestación.
// Con diagnóstico positivo posterior al servicio queda "confirmada"; sin diagnóstico, "por confirmar"; con diagnóstico negativo no se muestra.
function fpp(a,ref,sv,now){if(!sv||sv<ref)return null;var dg=null,dx='',to='';
 (a.ev||[]).forEach(function(e){var x=t(e.f);if(x==null)return;if(e.t==='diag'&&x>=sv&&(dg==null||x>=dg)){dg=x;dx=e.x||'';}if((e.t==='insem'||e.t==='monta')&&x===sv&&e.x)to=e.x;});
 var ok=dg!=null&&/pre[ñn]ad|pre[ñn]ez|positiv|gestant/i.test(dx)&&!/no pre|vac[ií]a|negativ/i.test(dx);
 if(dg!=null&&!ok)return null;
 var f=sv+GEST*DAY,d=Math.round((f-now)/DAY);if(d<(ok?-60:-15))return null;
 return {a:a.n,f:f,d:d,sv:sv,ok:ok,to:to,cat:''};}
var CAT=[['ord','En ordeño','#3aa66b'],['sec','Secas','#e2ae55'],['nov','Novillas y levante','#5b8fd6'],['cri','Crías','#4cb5b0'],['mac','Machos','#9b7fd1']];
function analyse(id,now){
 var A=J(id,'hojas_vida_v1')||[],cfg=J(id,'crias_cfg_v1')||{},ds=(+cfg.destete>0?+cfg.destete:210),o={c:{ord:0,sec:0,nov:0,cri:0,mac:0},tot:0,pre:0,otros:{},prox:[],abi:[],sinF:0,fpp:[]};
 if(!Array.isArray(A))A=[];
 A.forEach(function(a){var es=a.estado||'activo';if(es!=='activo'){o.otros[es]=(o.otros[es]||0)+1;return;}
  o.tot++;var fn=t(a.fnac);if(fn==null)o.sinF++;
  if(a.sexo==='M'){o.c.mac++;return;}
  var lp=last(a.ev,['parto']),la=last(a.ev,['aborto']),ref=Math.max(lp||0,la||0),ls=last(a.ev,['seca']),sv=last(a.ev,['insem','monta']),
   pos=last(a.ev,['diag'],function(e){return /pre[ñn]ad/i.test(e.x||'')&&!/no pre|vac[ií]a|negativ/i.test(e.x||'');}),
   conf=pos&&sv&&pos>=ref&&sv>=ref,seca=false,en=fpp(a,ref,sv,now);
  if(en){o.fpp.push(en);}
  function C(k){o.c[k]++;if(en)en.cat=k;}
  if(conf){o.pre++;var pe=sv+GEST*DAY;o.prox.push({a:a.n,f:pe,d:Math.round((pe-now)/DAY)});}
  if(a.grupo==='cl'){if(fn!=null&&(now-fn)/DAY<=ds)C('cri');else C('nov');return;}
  if(!ref){if(ls){C('sec');seca=true;}else if(last(a.ev,['leche']))C('ord');else C('nov');return;}
  seca=ls&&ls>=ref;if(seca)C('sec');else C('ord');
  if(!conf&&!seca){var ab=Math.round((now-ref)/DAY);if(ab>100)o.abi.push({a:a.n,d:ab});}
 });
 var L=J(id,'costeo_lecheria_v1')||{};o.l=+L.litTot>0?+L.litTot:(+L.lVaca>0&&+L.prod>0?+L.lVaca*+L.prod:0);
 return o;}
var host=document.createElement('div');host.id='hR';host.hidden=true;host.setAttribute('role','region');host.setAttribute('aria-label','Resumen de fincas');
hL.parentNode.insertBefore(host,hL);
var st=document.createElement('style');st.textContent='#hR{max-width:1100px;margin:0 auto;padding:12px 14px 40px;color:var(--ink)}#hR h1{font-size:1.35rem;margin:6px 0 2px}#hR .sub{color:var(--muted);font-size:.88rem;margin:0 0 12px}.rk{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:14px}.rk div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}.rk b{display:block;font-size:1.5rem}.rk span{color:var(--muted);font-size:.8rem}.rc{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:14px}.rc h2{font-size:1.02rem;margin:0 0 10px}.rc table{width:100%;border-collapse:collapse;font-size:.86rem}.rc th,.rc td{padding:7px 6px;border-bottom:1px solid var(--line);text-align:right}.rc th:first-child,.rc td:first-child{text-align:left}.rc th{color:var(--muted);font-weight:600}.rc tfoot td{font-weight:800}.rw{overflow-x:auto}.rb{display:flex;height:16px;border-radius:99px;overflow:hidden;background:var(--field,#0001);margin:4px 0 10px}.rb i{display:block;height:100%}.rl{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:.8rem;color:var(--muted);margin-bottom:10px}.rl s{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;text-decoration:none}.rn{font-weight:700;margin:0 0 2px}.rg{font:inherit;font-weight:600;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:4px 10px;cursor:pointer}.ru{margin:0;padding-left:18px;font-size:.88rem}.ru li{margin:3px 0}.rs{color:var(--muted);font-size:.84rem}.rgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}.rgrid.rv{grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}.rh3{margin:12px 0 6px;font-size:.74rem;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:800}.pc{display:block;text-align:left;font:inherit;color:var(--ink);background:var(--field,var(--bg));border:1px solid var(--line);border-left:5px solid var(--c);border-radius:10px;padding:9px 11px;cursor:pointer}.pc b{font-size:1.05rem}.pc small{display:block;color:var(--muted);font-size:.8rem}.pc small b{font-size:.8rem;color:var(--ink)}.vc{background:var(--field,var(--bg));border:1px solid var(--line);border-left:5px solid var(--c);border-radius:10px;padding:11px 12px}.vn{font-size:1.7rem;font-weight:800;line-height:1}.vt{font-size:.88rem;margin:4px 0 8px}.vq{display:flex;flex-wrap:wrap;gap:6px}.rfp td{white-space:nowrap}';document.head.appendChild(st);
function draw(){var dd=new Date(),now=Date.UTC(dd.getFullYear(),dd.getMonth(),dd.getDate()),F=fz.list(),R=F.map(function(f){return {f:f,r:analyse(f.id,now)};}),T={tot:0,pre:0,l:0,c:{ord:0,sec:0,nov:0,cri:0,mac:0}};
 R.forEach(function(x){T.tot+=x.r.tot;T.pre+=x.r.pre;T.l+=x.r.l;CAT.forEach(function(c){T.c[c[0]]+=x.r.c[c[0]];});});
 var h='<h1>Resumen de fincas</h1><p class="sub">'+F.length+(F.length===1?' finca':' fincas')+' en esta cuenta · solo animales activos · '+fd(now)+'</p>';
 h+='<div class="rk"><div><b>'+nf(T.tot)+'</b><span>Animales en total</span></div>'+CAT.map(function(c){return '<div><b>'+nf(T.c[c[0]])+'</b><span>'+c[1]+'</span></div>';}).join('')+'<div><b>'+nf(T.pre)+'</b><span>Vacas preñadas</span></div><div><b>'+nf(T.l)+'</b><span>Leche L/día (calculadoras)</span></div></div>';
 h+='<div class="rc"><h2>Por finca</h2><div class="rw"><table><thead><tr><th>Finca</th><th>Total</th>'+CAT.map(function(c){return '<th>'+c[1]+'</th>';}).join('')+'<th>Preñadas</th><th>L/día</th><th></th></tr></thead><tbody>'+
  R.map(function(x){var r=x.r;return '<tr><td>'+esc(x.f.n)+(x.f.id===fz.act()?' <small class="rs">(abierta)</small>':'')+'</td><td><b>'+nf(r.tot)+'</b></td>'+CAT.map(function(c){return '<td>'+nf(r.c[c[0]])+'</td>';}).join('')+'<td>'+nf(r.pre)+'</td><td>'+(r.l?nf(r.l):'—')+'</td><td>'+(x.f.id===fz.act()?'':'<button class="rg" type="button" data-go="'+esc(x.f.id)+'">Abrir</button>')+'</td></tr>';}).join('')+
  '</tbody>'+(R.length>1?'<tfoot><tr><td>Todas</td><td>'+nf(T.tot)+'</td>'+CAT.map(function(c){return '<td>'+nf(T.c[c[0]])+'</td>';}).join('')+'<td>'+nf(T.pre)+'</td><td>'+(T.l?nf(T.l):'—')+'</td><td></td></tr></tfoot>':'')+'</table></div></div>';
 h+='<div class="rc"><h2>Composición del hato</h2><div class="rl">'+CAT.map(function(c){return '<span><s style="background:'+c[2]+'"></s>'+c[1]+'</span>';}).join('')+'</div>'+
  R.map(function(x){var r=x.r;return '<p class="rn">'+esc(x.f.n)+' <span class="rs">· '+nf(r.tot)+' animales</span></p><div class="rb" role="img" aria-label="'+esc(x.f.n)+': '+CAT.map(function(c){return r.c[c[0]]+' '+c[1];}).join(', ')+'">'+(r.tot?CAT.map(function(c){return r.c[c[0]]?'<i title="'+c[1]+': '+r.c[c[0]]+'" style="width:'+(r.c[c[0]]/r.tot*100)+'%;background:'+c[2]+'"></i>':'';}).join(''):'')+'</div>';}).join('')+'</div>';
 var prox=[],abi=[],sinF=0,otros={};R.forEach(function(x){x.r.prox.forEach(function(p){if(p.d<=90&&p.d>=-30)prox.push({fid:x.f.id,fn:x.f.n,a:p.a,f:p.f,d:p.d});});x.r.abi.forEach(function(p){abi.push({fid:x.f.id,fn:x.f.n,a:p.a,d:p.d});});sinF+=x.r.sinF;Object.keys(x.r.otros).forEach(function(k){otros[k]=(otros[k]||0)+x.r.otros[k];});});
 prox.sort(function(a,b){return a.f-b.f;});abi.sort(function(a,b){return b.d-a.d;});
 var GR=[['Atrasados o esta semana',function(p){return p.d<=7;},'#d9695a'],['Este mes (8 a 30 días)',function(p){return p.d>7&&p.d<=30;},'#e2ae55'],['En 31 a 90 días',function(p){return p.d>30;},'#3aa66b']];
 h+='<div class="rc"><h2>Partos esperados <span class="rs">· próximos 90 días · '+prox.length+'</span></h2>'+(prox.length?GR.map(function(g){var l=prox.filter(g[1]);return l.length?'<div class="rh3">'+g[0]+' ('+l.length+')</div><div class="rgrid">'+l.map(function(p){return '<button type="button" class="pc" style="--c:'+g[2]+'" data-go="'+esc(p.fid)+'"><b>#'+esc(p.a)+'</b><small>'+esc(p.fn)+'</small><small>'+fd(p.f)+'</small><small><b>'+(p.d<0?'hace '+(-p.d)+' días':p.d===0?'hoy':'en '+p.d+' días')+'</b></small></button>';}).join('')+'</div>':'';}).join(''):'<p class="rs">Ninguno. Se calculan con vacas preñadas confirmadas (servicio + '+GEST+' días).</p>')+'</div>';
 var FP=[];R.forEach(function(x){x.r.fpp.forEach(function(p){FP.push({fid:x.f.id,fn:x.f.n,p:p});});});FP.sort(function(a,b){return a.p.f-b.p.f;});
 var CN={};CAT.forEach(function(c){CN[c[0]]=c[1];});var MES={},nOk=FP.filter(function(x){return x.p.ok;}).length;
 FP.forEach(function(x){var k=new Date(x.p.f).toISOString().slice(0,7);MES[k]=(MES[k]||0)+1;});
 function mn(k){var q=k.split('-');return new Date(Date.UTC(+q[0],+q[1]-1,1)).toLocaleDateString('es-CO',{month:'short',year:'numeric',timeZone:'UTC'});}
 h+='<div class="rc" id="rFpp"><h2>Fechas probables de parto <span class="rs">· '+FP.length+' animal'+(FP.length===1?'':'es')+' · '+nOk+' confirmada'+(nOk===1?'':'s')+'</span></h2>'+
  (FP.length?'<div class="rl">'+Object.keys(MES).sort().map(function(k){return '<span><b style="color:var(--ink)">'+esc(mn(k))+'</b>: '+MES[k]+'</span>';}).join('')+'</div>'+
  '<div class="rw"><table class="rfp"><thead><tr><th>Animal</th>'+(R.length>1?'<th style="text-align:left">Finca</th>':'')+'<th style="text-align:left">Grupo</th><th>Servicio</th><th>Fecha probable de parto</th><th>Faltan</th><th style="text-align:left">Preñez</th></tr></thead><tbody>'+
  FP.map(function(x){var p=x.p,c=p.d<0?'#d9695a':p.d<=30?'#b3730d':'';return '<tr><td><b>#'+esc(p.a)+'</b></td>'+(R.length>1?'<td style="text-align:left">'+esc(x.fn)+(x.fid===fz.act()?'':' <button class="rg" type="button" data-go="'+esc(x.fid)+'">Abrir</button>')+'</td>':'')+'<td style="text-align:left">'+esc(CN[p.cat]||'—')+'</td><td>'+fd(p.sv)+(p.to?'<br><small class="rs">'+esc(p.to)+'</small>':'')+'</td><td><b>'+fd(p.f)+'</b></td><td'+(c?' style="color:'+c+';font-weight:700"':'')+'>'+(p.d<0?'hace '+(-p.d)+' d':p.d===0?'hoy':p.d+' d')+'</td><td style="text-align:left">'+(p.ok?'Confirmada':'<span class="rs">Por confirmar</span>')+'</td></tr>';}).join('')+
  '</tbody></table></div><p class="rs" style="margin:8px 0 0">Fecha del último servicio + '+GEST+' días. «Por confirmar» = servida sin diagnóstico de preñez todavía; si el diagnóstico sale vacía, sale de la lista.</p>'
  :'<p class="rs">No hay animales servidos o preñados. La fecha se calcula con la última inseminación o monta + '+GEST+' días.</p>')+'</div>';
 var ot=Object.keys(otros).map(function(k){return otros[k]+' '+k;}).join(' · ');
 var rv=[];
 if(abi.length)rv.push({c:'#d9695a',n:abi.length,t:'vaca(s) con más de 100 días abiertas y sin preñez confirmada',ch:abi.slice(0,12).map(function(p){return '<button type="button" class="rg" data-go="'+esc(p.fid)+'">#'+esc(p.a)+' · '+esc(p.fn)+' · '+p.d+' d</button>';}).join('')+(abi.length>12?' <span class="rs">y '+(abi.length-12)+' más</span>':'')});
 if(sinF)rv.push({c:'#e2ae55',n:sinF,t:'animal(es) sin fecha de nacimiento: no se pueden clasificar bien las crías',ch:''});
 if(ot)rv.push({c:'#5b8fd6',n:Object.keys(otros).reduce(function(a,k){return a+otros[k];},0),t:'fuera del conteo activo',ch:Object.keys(otros).map(function(k){return '<span class="rg" style="cursor:default">'+otros[k]+' '+esc(k)+'</span>';}).join(' ')});
 h+='<div class="rc"><h2>Para revisar</h2>'+(rv.length?'<div class="rgrid rv">'+rv.map(function(x){return '<div class="vc" style="--c:'+x.c+'"><div class="vn">'+x.n+'</div><div class="vt">'+x.t+'</div>'+(x.ch?'<div class="vq">'+x.ch+'</div>':'')+'</div>';}).join('')+'</div>':'')+(abi.length?'':'<p class="rs" style="margin-top:8px">✓ Ninguna vaca pasa de 100 días abiertos.</p>')+'</div>';
 host.innerHTML=h;}
host.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(b)fz.go(b.dataset.go);});
var g=document.createElement('div');g.className='mg';g.innerHTML='<div class="mh">General</div>';
var nR=document.createElement('button');nR.type='button';nR.id='nR';nR.setAttribute('aria-pressed','false');nR.textContent='Resumen de fincas';g.appendChild(nR);
var first=nav.querySelector('.mg');nav.insertBefore(g,first||nav.firstChild);
function off(){host.hidden=true;nR.classList.remove('on');nR.setAttribute('aria-pressed','false');}
nR.addEventListener('click',function(){['hL','hT','hA','hI'].forEach(function(i){var e=document.getElementById(i);if(e)e.hidden=true;});SEC.forEach(function(i){var b=document.getElementById(i);if(b){b.classList.remove('on');b.setAttribute('aria-pressed','false');}});draw();host.hidden=false;nR.classList.add('on');nR.setAttribute('aria-pressed','true');nav.classList.remove('open');var mb=document.getElementById('mBtn');if(mb)mb.setAttribute('aria-expanded','false');window.scrollTo(0,0);});
SEC.forEach(function(i){var b=document.getElementById(i);if(b)b.addEventListener('click',off);});
})();
