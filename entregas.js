// Entregas de leche al camión: fecha y litros; forma de entrega en cantinas (turno) o tanque frío (temperatura, tanque, días acumulados); gráfica de litros por día. Datos en localStorage 'entregas_leche_v1' (se sincroniza con el resto).
// El costeo de lechería toma de aquí el promedio de litros por día de los últimos 30 días (ver autoSrc en index.html).
(function(){
var fz=window.__fz,nav=document.querySelector('.nav'),hL=document.getElementById('hL'),nL=document.getElementById('nL');
if(!nav||!hL||!nL)return;
var KEY='entregas_leche_v1',DAY=864e5,TU=[['','—'],['am','Mañana'],['pm','Tarde'],['u','Única']],TP=[['ca','Cantinas'],['tf','Tanque frío']],S={m:'',ed:null,msg:''};
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function nf(n,d){return new Intl.NumberFormat('es-CO',{maximumFractionDigits:d==null?1:d}).format(n);}
function pad(n){return (n<10?'0':'')+n;}
function iso(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function dn(s){var t=Date.parse(s);return isNaN(t)?NaN:Math.round(t/DAY);}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function fd(f){var x=Date.parse(f);return isNaN(x)?'':new Date(x).toLocaleDateString('es-CO',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});}
function mName(m){var p=m.split('-'),t=new Date(Date.UTC(+p[0],+p[1]-1,1)).toLocaleDateString('es-CO',{month:'long',year:'numeric',timeZone:'UTC'});return t.charAt(0).toUpperCase()+t.slice(1);}
function mAdd(m,n){var p=m.split('-'),d=new Date(Date.UTC(+p[0],+p[1]-1+n,1));return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1);}
function tpN(r){return r.tp==='tf'?'Tanque frío':'Cantinas';}
function detN(r){if(r.tp==='tf'){var a=[];if(r.tc!=null)a.push(nf(+r.tc,1)+' °C');if(r.tq)a.push('tanque '+r.tq);if(+r.da>1)a.push(r.da+' días');return a.join(' · ');}return tuN(r.tu);}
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
'#hE .ebar{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}#hE .em{background:rgba(58,166,107,.15);border:1px solid #3aa66b;border-radius:10px;padding:9px 12px;margin-bottom:12px;font-size:.9rem}#hE .emh{display:flex;align-items:center;gap:8px;justify-content:space-between;margin-bottom:10px}#hE .emh h2{margin:0}#hE td.d{white-space:nowrap}@media (max-width:899px){#hE{padding-top:58px}}'+
'#hE{--eBar:#2f8f5b}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) #hE{--eBar:#4fb07c}}:root[data-theme="dark"] #hE{--eBar:#4fb07c}'+
'#hE .eg{position:relative;margin:4px 0 14px}#hE .eg h3{font-size:.9rem;margin:0 0 2px}#hE .eg svg{display:block;width:100%;height:auto;overflow:visible}#hE .eg text{fill:var(--muted);font-size:11px}#hE .eg .gl{stroke:var(--line);stroke-width:1}#hE .eg .av{stroke:var(--muted);stroke-width:1.5;stroke-dasharray:6 4}#hE .eg .bar{fill:var(--eBar);pointer-events:none}#hE .eg text,#hE .eg line{pointer-events:none}#hE .eg .hit{fill:transparent;cursor:pointer}#hE .eg .hit:hover+.bar,#hE .eg .on+.bar{opacity:.75}'+
'#hE .etip{position:absolute;pointer-events:none;background:var(--ink);color:var(--card);font-size:.8rem;line-height:1.35;padding:6px 9px;border-radius:8px;white-space:nowrap;transform:translate(-50%,-100%);z-index:3}#hE .etip[hidden]{display:none}#hE .tfx[hidden],#hE .cax[hidden]{display:none}';
document.head.appendChild(st);

function form(L){var r=S.ed?L.filter(function(x){return x.id===S.ed;})[0]:null,ult=L[L.length-1],v=r||{f:iso(),tp:ult&&ult.tp==='tf'?'tf':'ca',tq:ult&&ult.tp==='tf'?ult.tq:''},cps={},tf=v.tp==='tf';
 L.forEach(function(x){if(x.cp)cps[x.cp]=1;});
 return '<form class="ec" id="eF"><h2>'+(r?'Editar entrega':'Registrar entrega')+'</h2><div class="ef">'+
  '<div><label for="e_tp">Forma de entrega</label><select id="e_tp" name="tp">'+TP.map(function(t){return '<option value="'+t[0]+'"'+((tf?'tf':'ca')===t[0]?' selected':'')+'>'+t[1]+'</option>';}).join('')+'</select></div>'+
  '<div><label for="e_f">Fecha *</label><input id="e_f" name="f" type="date" required max="'+iso()+'" value="'+esc(v.f)+'"></div>'+
  '<div><label for="e_l">Litros entregados *</label><input id="e_l" name="l" type="number" inputmode="decimal" min="0.1" step="any" required value="'+(r?esc(r.l):'')+'" placeholder="Ej.: 180"></div>'+
  '<div class="cax"'+(tf?' hidden':'')+'><label for="e_tu">Turno</label><select id="e_tu" name="tu">'+TU.map(function(t){return '<option value="'+t[0]+'"'+((v.tu||'')===t[0]?' selected':'')+'>'+t[1]+'</option>';}).join('')+'</select></div>'+
  '<div class="tfx"'+(tf?'':' hidden')+'><label for="e_tc">Temperatura de la leche</label><input id="e_tc" name="tc" type="number" inputmode="decimal" step="0.1" min="-2" max="40" placeholder="°C, ej.: 4" value="'+(r&&r.tc!=null?esc(r.tc):'')+'"></div>'+
  '<div class="tfx"'+(tf?'':' hidden')+'><label for="e_tq">Número del tanque</label><input id="e_tq" name="tq" maxlength="20" autocomplete="off" value="'+esc(v.tq||'')+'"></div>'+
  '<div class="tfx"'+(tf?'':' hidden')+'><label for="e_da">Días de leche en el tanque</label><input id="e_da" name="da" type="number" inputmode="numeric" min="1" max="7" step="1" placeholder="1" value="'+(r&&r.da?esc(r.da):'')+'"></div>'+
  '<div><label for="e_pl">Planilla o tiquete</label><input id="e_pl" name="pl" maxlength="30" autocomplete="off" value="'+esc(v.pl||'')+'"></div>'+
  '<div><label for="e_cp">Comprador o ruta</label><input id="e_cp" name="cp" maxlength="40" list="e_cpl" autocomplete="off" value="'+esc(v.cp||'')+'"><datalist id="e_cpl">'+Object.keys(cps).map(function(c){return '<option value="'+esc(c)+'">';}).join('')+'</datalist></div>'+
  '<div><label for="e_n">Nota</label><input id="e_n" name="nota" maxlength="80" autocomplete="off" value="'+esc(v.nota||'')+'"></div>'+
  '</div><div class="ebar"><button type="submit" class="eb p">'+(r?'Guardar cambios':'Guardar entrega')+'</button>'+(r?'<button type="button" class="eb" data-cx="1">Cancelar</button>':'')+'</div></form>';}

function chart(m,ML,p){var q=m.split('-'),n=new Date(Date.UTC(+q[0],+q[1],0)).getUTCDate(),D=[],mx=0,i;
 for(i=0;i<n;i++)D.push({l:0,c:0,tf:0});
 ML.forEach(function(r){var d=+r.f.slice(8,10)-1;if(D[d]){D[d].l+=+r.l;D[d].c++;if(r.tp==='tf')D[d].tf++;}});
 D.forEach(function(x){if(x.l>mx)mx=x.l;});if(!mx)return '';
 var av=p&&m===iso().slice(0,7)?p.l:null;if(av>mx)mx=av;
 var st=Math.pow(10,Math.floor(Math.log10(mx/4))),k=[1,2,2.5,5,10].filter(function(f){return f*st*4>=mx;})[0]*st,top=k*Math.ceil(mx/k);
 var cw=Math.max(300,Math.min(1060,(host.clientWidth||700)-60)),H=190,pl=44,pr=8,pt=16,pb=22,w=cw-pl-pr,h=H-pt-pb,sl=w/n,bw=Math.max(2,Math.min(24,sl-2)),y=function(v){return pt+h-v/top*h;};
 var g='<svg viewBox="0 0 '+cw+' '+H+'" role="img" aria-label="Litros entregados por día en '+esc(mName(m).toLowerCase())+'">';
 for(var t=0;t<=top+1e-9;t+=k)g+='<line class="gl" x1="'+pl+'" x2="'+(cw-pr)+'" y1="'+y(t)+'" y2="'+y(t)+'"/><text x="'+(pl-6)+'" y="'+(y(t)+4)+'" text-anchor="end">'+nf(t,0)+'</text>';
 D.forEach(function(x,i){var cx=pl+sl*i+sl/2,day=i+1;
  if(day===1||day%5===0&&n-day>=2||day===n)g+='<text x="'+cx+'" y="'+(H-6)+'" text-anchor="middle">'+day+'</text>';
  g+='<rect class="hit" data-cd="'+i+'" x="'+(pl+sl*i)+'" y="'+pt+'" width="'+sl+'" height="'+h+'"/>';
  if(x.l>0){var x0=cx-bw/2,y0=y(x.l),bh=pt+h-y0,r=Math.min(4,bw/2,bh);g+='<path class="bar" d="M'+x0+','+(pt+h)+'V'+(y0+r)+'Q'+x0+','+y0+' '+(x0+r)+','+y0+'H'+(x0+bw-r)+'Q'+(x0+bw)+','+y0+' '+(x0+bw)+','+(y0+r)+'V'+(pt+h)+'Z"/>';}
  else g+='<path class="bar" d=""/>';});
 if(av!=null){var ya=y(av);g+='<line class="av" x1="'+pl+'" x2="'+(cw-pr)+'" y1="'+ya+'" y2="'+ya+'"/><text x="'+(cw-pr)+'" y="'+(ya-5)+'" text-anchor="end">Promedio 30 días: '+nf(av,0)+' L</text>';}
 g+='</svg>';S.D=D;S.dm=m;
 return '<div class="eg"><h3>Litros por día</h3>'+g+'<div class="etip" hidden></div></div>';}
function tip(i,el){var t=host.querySelector('.etip'),x=S.D&&S.D[i];if(!t||!x)return;host.querySelectorAll('.eg .on').forEach(function(e){e.classList.remove('on');});el.classList.add('on');
 var f=S.dm+'-'+pad(i+1),bx=el.getBoundingClientRect(),wb=t.parentNode.getBoundingClientRect(),sv=t.parentNode.querySelector('svg').getBoundingClientRect();
 t.innerHTML='<b>'+esc(fd(f))+'</b><br>'+(x.l?nf(x.l,1)+' L · '+x.c+(x.c>1?' entregas':' entrega')+(x.tf?(x.tf===x.c?' · tanque frío':' · '+x.tf+' en tanque frío'):''):'Sin entrega');
 t.hidden=false;var lx=bx.left-wb.left+bx.width/2,tw=t.offsetWidth/2;lx=Math.max(tw,Math.min(wb.width-tw,lx));t.style.left=lx+'px';t.style.top=(sv.top-wb.top+8)+'px';}
function draw(){var L=load(),hoy=iso(),m=S.m||hoy.slice(0,7),ML=sortL(L.filter(function(r){return r.f.slice(0,7)===m;})),tot=0,dias={},p=prom(L);
 ML.forEach(function(r){tot+=+r.l;dias[r.f]=1;});
 var h='<h1>Entregas de leche</h1><p class="sub">'+esc(fz?fz.name():'')+' · litros que se lleva el camión. El costeo de lechería usa el promedio diario de los últimos 30 días.</p>';
 if(S.msg){h+='<div class="em" role="status">'+esc(S.msg)+'</div>';S.msg='';}
 h+='<div class="ek"><div><b>'+nf(tot,0)+' L</b><span>Entregado en '+esc(mName(m).toLowerCase())+'</span></div><div><b>'+(p?nf(p.l,1)+' L':'—')+'</b><span>Promedio por día, últimos 30 días'+(p&&p.dias<30?' (con '+p.dias+' día'+(p.dias>1?'s':'')+' de datos)':'')+'</span></div><div><b>'+ML.length+'</b><span>Entregas del mes</span></div><div><b>'+Object.keys(dias).length+'</b><span>Días con entrega en el mes</span></div></div>';
 h+=form(L);
 h+='<div class="ec" id="eM"><div class="emh"><button type="button" class="eb" data-mv="-1" aria-label="Mes anterior">◀</button><h2>'+esc(mName(m))+'</h2><button type="button" class="eb" data-mv="1" aria-label="Mes siguiente"'+(m>=hoy.slice(0,7)?' disabled':'')+'>▶</button></div>';
 S.D=null;if(!ML.length)h+='<p class="sub" style="margin:0">No hay entregas registradas en este mes.</p>';
 else h+=chart(m,ML,p);
 if(ML.length)h+='<div class="ew"><table><thead><tr><th>Fecha</th><th>Entrega</th><th class="r">Litros</th><th>Planilla</th><th>Comprador o ruta</th><th></th></tr></thead><tbody>'+ML.map(function(r){return '<tr><td class="d">'+esc(fd(r.f))+(r.nota?'<small style="display:block">'+esc(r.nota)+'</small>':'')+'</td><td>'+esc(tpN(r))+(detN(r)?'<small style="display:block">'+esc(detN(r))+'</small>':'')+'</td><td class="r"><b>'+nf(+r.l,1)+'</b></td><td>'+esc(r.pl||'')+'</td><td>'+esc(r.cp||'')+'</td><td><div class="ea"><button type="button" class="eb" data-ed="'+esc(r.id)+'">Editar</button><button type="button" class="eb" data-del="'+esc(r.id)+'">Borrar</button></div></td></tr>';}).join('')+
  '</tbody><tfoot><tr><td colspan="2">Total del mes</td><td class="r">'+nf(tot,1)+' L</td><td colspan="3"></td></tr></tfoot></table></div><div class="ebar"><button type="button" class="eb" data-csv="1">Descargar CSV del mes</button></div>';
 h+='</div>';
 host.innerHTML=h;}

host.addEventListener('click',async function(e){var b=e.target.closest('button');if(!b)return;var D=b.dataset,L;
 if(D.mv){S.m=mAdd(S.m||iso().slice(0,7),+D.mv);S.ed=null;draw();}
 else if(D.ed){S.ed=D.ed;draw();var f=host.querySelector('#eF');if(f)f.scrollIntoView({block:'center'});var i=host.querySelector('#e_l');if(i)i.focus();}
 else if(D.cx){S.ed=null;draw();}
 else if(D.del){L=load();var r=L.filter(function(x){return x.id===D.del;})[0];if(!r)return;if(!confirm('¿Borrar la entrega del '+fd(r.f)+' ('+nf(+r.l,1)+' L)? Queda en la papelera.'))return;save(L.filter(function(x){return x.id!==D.del;}));if(S.ed===D.del)S.ed=null;S.msg='Entrega borrada.';draw();}
 else if(D.csv){var m=S.m||iso().slice(0,7),R=sortL(load().filter(function(r){return r.f.slice(0,7)===m;})).reverse(),cl=function(s){return String(s||'').replace(/[,;\n\r"]/g,' ');};
  var lines=['fecha,forma,turno,litros,temperatura_c,tanque,dias_en_tanque,planilla,comprador,nota'].concat(R.map(function(r){var t=r.tp==='tf';return [r.f,tpN(r),t?'':tuN(r.tu),+r.l,t&&r.tc!=null?r.tc:'',t?cl(r.tq):'',t&&r.da?r.da:'',cl(r.pl),cl(r.cp),cl(r.nota)].join(',');}));
  try{var dl=await window.__dl();await dl.save({filename:'entregas_leche_'+m+'.csv',data:new Blob([lines.join('\n')],{type:'text/csv'})});}catch(x){S.msg='No se guardó el archivo.';draw();}}});
host.addEventListener('change',function(e){if(e.target.id!=='e_tp')return;var tf=e.target.value==='tf';host.querySelectorAll('#eF .tfx').forEach(function(x){x.hidden=!tf;});host.querySelectorAll('#eF .cax').forEach(function(x){x.hidden=tf;});});
host.addEventListener('pointerover',function(e){var r=e.target.closest&&e.target.closest('[data-cd]');if(r)tip(+r.dataset.cd,r);});
host.addEventListener('pointerleave',function(){var t=host.querySelector('.etip');if(t)t.hidden=true;host.querySelectorAll('.eg .on').forEach(function(x){x.classList.remove('on');});},true);
var rz;window.addEventListener('resize',function(){if(host.hidden||!S.D)return;clearTimeout(rz);rz=setTimeout(function(){var g=host.querySelector('.eg'),L=load(),m=S.dm,ML=L.filter(function(r){return r.f.slice(0,7)===m;});if(g)g.outerHTML=chart(m,ML,prom(L));},200);});
host.addEventListener('submit',function(e){e.preventDefault();var f=e.target;if(f.id!=='eF')return;var g=function(n){return f.elements[n]?String(f.elements[n].value).trim():'';};
 var dt=g('f'),l=parseFloat(g('l').replace(',','.'));
 if(!/^\d{4}-\d{2}-\d{2}$/.test(dt)||isNaN(dn(dt))){alert('Escribe la fecha de la entrega.');return;}
 if(dt>iso()){alert('La fecha no puede ser futura.');return;}
 if(!(l>0)){alert('Escribe los litros entregados.');return;}
 if(l>100000){alert('Revisa los litros: '+nf(l,0)+' L parece demasiado.');return;}
 var L=load(),r=S.ed?L.filter(function(x){return x.id===S.ed;})[0]:null,nuevo=!r;if(!r)r={id:uid()};
 var tf=g('tp')==='tf',tc=g('tc')===''?null:parseFloat(g('tc').replace(',','.')),da=parseInt(g('da'),10);
 if(tf&&tc!=null&&(isNaN(tc)||tc<-2||tc>40)){alert('Revisa la temperatura: escribe los grados °C, por ejemplo 4.');return;}
 r.f=dt;r.l=Math.round(l*10)/10;r.tp=tf?'tf':'ca';['tu','tq','pl','cp','nota'].forEach(function(k){var v=g(k);if(v)r[k]=v;else delete r[k];});
 if(tf){delete r.tu;if(tc!=null)r.tc=Math.round(tc*10)/10;else delete r.tc;if(da>1)r.da=Math.min(da,7);else delete r.da;}else{delete r.tq;delete r.tc;delete r.da;}
 if(nuevo)L.push(r);save(L);S.ed=null;S.m=dt.slice(0,7);S.msg=(nuevo?'Entrega guardada: ':'Cambios guardados: ')+fd(dt)+' · '+nf(r.l,1)+' L.';draw();
 var i=host.querySelector('#e_l');if(i&&nuevo)i.focus();});

/* ---- menu: dentro de "Ganadería de leche", debajo de Costeo lechería ---- */
var nE=document.createElement('button');nE.type='button';nE.id='nE';nE.setAttribute('aria-pressed','false');nE.textContent='Entregas de leche';nL.after(nE);
try{if(fz&&fz.peek(fz.act(),'sync_rol')==='trabajador')nE.style.display='none';}catch(e){}
function off(){host.hidden=true;nE.classList.remove('on');nE.setAttribute('aria-pressed','false');}
nE.addEventListener('click',function(){['hL','hT','hA','hR','hI','hG'].forEach(function(i){var x=document.getElementById(i);if(x)x.hidden=true;});
 ['nL','nA','nC','nT','nR','nI','nG'].forEach(function(i){var x=document.getElementById(i);if(x){x.classList.remove('on');x.setAttribute('aria-pressed','false');}});
 S.ed=null;S.m='';host.hidden=false;draw();nE.classList.add('on');nE.setAttribute('aria-pressed','true');nav.classList.remove('open');var mb=document.getElementById('mBtn');if(mb)mb.setAttribute('aria-expanded','false');window.scrollTo(0,0);});
nav.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&b!==nE&&b.id&&!host.hidden)off();});
})();
