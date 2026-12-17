// Inventario: pajillas de toros, concentrado, medicamentos y otros insumos. El stock es la suma de movimientos (sincroniza sin conflictos).
// Se conecta con la hoja de vida: al registrar un servicio descuenta la pajilla; al registrar un tratamiento descuenta el medicamento.
(function(){
var fz=window.__fz,nav=document.querySelector('.nav'),hL=document.getElementById('hL');
if(!nav||!hL)return;
var KEY='inventario_v1',DAY=864e5,TP=[['toro','Pajillas de toros'],['conc','Concentrado'],['med','Medicamentos'],['otro','Otros insumos']],S={tab:'toro',form:null,msg:''};
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function nf(n,d){return new Intl.NumberFormat('es-CO',{maximumFractionDigits:d==null?1:d}).format(n);}
function money(n){return '$'+new Intl.NumberFormat('es-CO',{maximumFractionDigits:0}).format(n);}
function iso(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function fd(f){var x=Date.parse(f);return isNaN(x)?'':new Date(x).toLocaleDateString('es-CO',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});}
function load(){try{var x=JSON.parse(localStorage.getItem(KEY));return Array.isArray(x)?x.filter(function(r){return r&&r.id;}):[];}catch(e){return [];}}
function save(L){localStorage.setItem(KEY,JSON.stringify(L));}
function smap(L){var m={};L.forEach(function(r){if(r.tp==='mov')m[r.it]=(m[r.it]||0)+(+r.q||0);});return m;}
function by(a,b){return String(a.n).toLowerCase()<String(b.n).toLowerCase()?-1:1;}
function of(L,tp,off){return L.filter(function(r){return r.tp===tp&&(off?r.off:!r.off);}).sort(by);}
function named(L,tp,name){var k=String(name||'').trim().toLowerCase();return k?L.filter(function(r){return r.tp===tp&&!r.off&&String(r.n).trim().toLowerCase()===k;})[0]||null:null;}
function unit(it){return it.tp==='toro'?'pajilla(s)':(it.u||'unid.');}
function mov(L,it,q,k,x){var m={id:uid(),tp:'mov',it:it.id,q:q,k:k,f:iso(),c:+it.costo||0};Object.assign(m,x||{});L.push(m);return m;}
function bottle(s,V,id){var fn=Math.floor(s/V+1e-9),r=Math.max(s-fn*V,0),p=r>0?Math.round(r/V*100):(fn>0?100:0),c=p>50?'#3aa66b':p>20?'#e2ae55':'#c0553a',o=fn>0&&r<=0?fn-1:fn;
 return '<div class="bw" title="'+nf(s)+' ml"><div class="bg"><div class="bn"></div><div class="bt" data-bt="'+esc(id)+'" role="slider" tabindex="0" aria-label="Nivel del frasco abierto" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'" title="Arrastra o haz clic para ajustar el nivel"><i style="height:'+p+'%;background:'+c+'"></i></div><small>'+p+'%</small></div><div class="bs"><b>'+nf(s)+' ml</b><small>'+(fn>0?(r>0?fn+' frasco'+(fn>1?'s':'')+' cerrado'+(fn>1?'s':'')+' + 1 abierto':fn+' frasco'+(fn>1?'s':'')+' lleno'+(fn>1?'s':'')):'1 frasco abierto')+'</small></div></div>';}
function cons(L,id){var lim=Date.now()-30*DAY,s=0;L.forEach(function(r){if(r.tp==='mov'&&r.it===id&&r.k==='uso'&&+r.q<0&&Date.parse(r.f)>=lim)s-=+r.q;});return s/30;}
/* ---- conexion con la hoja de vida (animales.js) ---- */
function fx(t,h){var L=load(),sm=smap(L);
 if(t==='insem'){var T=of(L,'toro');if(!T.length)return '<div><label for="exn">Pajilla del inventario</label><select id="exn" disabled><option>No hay pajillas en el inventario</option></select><small class="iv0">Agrégalas en Inventario de la finca › Pajillas de toros para elegirlas aquí.</small></div>'+h;var pick=false;return '<div><label for="ex">Pajilla del inventario</label><select id="ex" name="x">'+T.map(function(o){var s=sm[o.id]||0,sel=!pick&&s>0;if(sel)pick=true;return '<option value="'+esc(o.n)+'"'+(sel?' selected':'')+'>'+esc(o.n)+' — '+(s>0?nf(s,0)+' pajillas':'agotada')+'</option>';}).join('')+'<option value="">Otra (escríbela abajo)</option></select></div><div><label for="exo">Otra pajilla (si no está en el inventario)</label><input id="exo" name="xo" autocomplete="off"></div><div><label for="ei">Inventario</label><select id="ei" name="inv"><option value="1">Descontar 1 pajilla</option><option value="0">No descontar</option></select></div>';}
 if(t==='prev'||t==='salud'){var M=of(L,'med');if(!M.length)return h;var dl='<datalist id="ml">'+M.map(function(o){return '<option value="'+esc(o.n)+'">'+nf(sm[o.id]||0)+' '+esc(unit(o))+(+o.vol>0?' (frasco de '+nf(+o.vol,0)+' ml)':'')+'</option>';}).join('')+'</datalist>';
  if(t==='prev')return h.replace('name="x" autocomplete="off"','name="x" list="ml" autocomplete="off"')+dl+'<div><label for="eq">Cantidad usada (ml, dosis o unidades; se descuenta del inventario)</label><input id="eq" name="qty" type="number" min="0" step="any" placeholder="1"></div>';
  return h+'<div><label for="em">Medicamento del inventario</label><input id="em" name="med" list="ml" autocomplete="off">'+dl+'</div><div><label for="eq">Cantidad usada</label><input id="eq" name="qty" type="number" min="0" step="any" placeholder="1"></div>';}
 return h;}
function onEv(a,ev,g){var L=load(),msg='',used=[];
 function use(tp,name,q){var it=named(L,tp,name);if(!it)return null;var left=(smap(L)[it.id]||0)-q;mov(L,it,-q,tp==='toro'?'servicio':'uso',{f:ev.f,an:a.n,ev:ev.id});used.push({i:it.id,q:q});
  msg+=left<0?'Atención: el inventario de '+it.n+' quedó en '+nf(left)+' (no alcanzaba). ':'Se descontó '+nf(q)+' '+unit(it)+' de '+it.n+' (quedan '+nf(left)+'). ';return it;}
 if(ev.t==='insem'){if(g('inv')!=='0')use('toro',ev.x,1);}
 else if(ev.t==='prev'){use('med',ev.x,+g('qty')>0?+g('qty'):1);}
 else if(ev.t==='salud'&&g('med')){var q=+g('qty')>0?+g('qty'):1,it=use('med',g('med'),q);if(it){if(!ev.ret&&+it.ret>0)ev.ret=+it.ret;if(!ev.d)ev.d=it.n+' '+nf(q)+' '+unit(it);}}
 if(used.length){ev.inv=used;save(L);}return msg.trim();}
function onRm(ev){if(!ev||!ev.inv)return;var L=load();ev.inv.forEach(function(u){var it=L.filter(function(r){return r.id===u.i;})[0];if(it)mov(L,it,u.q,'reversa',{ev:ev.id});});save(L);}
window.__inv={fx:fx,onEv:onEv,onRm:onRm,all:allView};
/* ---- pantalla ---- */
var host=document.createElement('div');host.id='hI';host.hidden=true;host.setAttribute('role','region');host.setAttribute('aria-label','Inventario');hL.parentNode.insertBefore(host,hL);
var st=document.createElement('style');st.textContent='#hI,#hG{max-width:1100px;margin:0 auto;padding:12px 14px 40px;color:var(--ink)}#hI h1,#hG h1{font-size:1.35rem;margin:6px 0 2px}#hI .sub,#hI small,#hI .iv0,#hG .sub,#hG small,#hG .iv0{color:var(--muted);font-size:.84rem}#hI .sub,#hG .sub{margin:0 0 12px}'+
'.ik{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}.ik div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}.ik b{display:block;font-size:1.4rem}.ik span{color:var(--muted);font-size:.8rem}'+
'.ic{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:14px}.ic h2{font-size:1.02rem;margin:0 0 10px}.ic ul{margin:0;padding-left:18px;font-size:.88rem;line-height:1.6}.iw{overflow-x:auto}.ic table{width:100%;border-collapse:collapse;font-size:.86rem}.ic th,.ic td{padding:7px 6px;border-bottom:1px solid var(--line);text-align:right;vertical-align:top}.ic th:first-child,.ic td:first-child{text-align:left}.ic th{color:var(--muted);font-weight:600;white-space:nowrap}.ic td small{display:block}'+
'.it{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.it button,.ib{font:inherit;font-size:.84rem;font-weight:600;color:var(--ink);background:transparent;border:1px solid var(--line);border-radius:9px;padding:7px 11px;cursor:pointer}.it button.on,.ib.p{background:var(--ink);color:var(--card);border-color:var(--ink)}.ia{display:flex;gap:4px;justify-content:flex-end;flex-wrap:wrap}.ia .ib{padding:4px 8px;font-size:.78rem}'+
'.if{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.if label{display:block;font-size:.72rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin-bottom:3px}.if input,.if select{width:100%;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:9px 10px;min-height:40px}'+
'.bw{display:flex;gap:8px;align-items:center;justify-content:flex-end}.bg{text-align:center}.bn{width:12px;height:7px;margin:0 auto;border:2px solid var(--muted);border-bottom:0;border-radius:3px 3px 0 0}.bt{cursor:ns-resize;touch-action:none;outline-offset:2px;position:relative;width:32px;height:58px;border:2px solid var(--muted);border-radius:6px 6px 8px 8px;overflow:hidden}.bt i{position:absolute;left:0;right:0;bottom:0;opacity:.85}.bs{text-align:left}.bs b{display:block}.bg small{display:block;margin-top:2px}'+
'.im{background:rgba(58,166,107,.14);border:1px solid rgba(58,166,107,.4);border-radius:10px;padding:9px 12px;margin-bottom:12px;font-size:.9rem}.iz{color:#c0553a;font-weight:700}.io{color:#b8860b;font-weight:700}';
document.head.appendChild(st);
function alerts(L,sm){var o=[],today=Date.parse(iso());L.forEach(function(r){if(r.tp==='mov'||r.off)return;var s=sm[r.id]||0,n=r.n;
 if(s<0)o.push('<span class="iz">'+esc(n)+'</span>: existencia negativa ('+nf(s)+'). Registra una entrada o haz un conteo físico.');
 else if(+r.min>0&&s<=+r.min)o.push('<span class="io">'+esc(n)+'</span>: quedan '+nf(s)+' '+esc(unit(r))+' (mínimo '+nf(+r.min)+').');
 if(r.tp==='med'&&r.venc&&s>0){var d=Math.round((Date.parse(r.venc)-today)/DAY);if(d<0)o.push('<span class="iz">'+esc(n)+'</span>: vencido hace '+(-d)+' días.');else if(d<=60)o.push('<span class="io">'+esc(n)+'</span>: vence en '+d+' días.');}
 if(r.tp==='conc'&&s>0){var c=cons(L,r.id);if(c>0&&s/c<=15)o.push('<span class="io">'+esc(n)+'</span>: alcanza para unos '+Math.round(s/c)+' días al ritmo del último mes.');}});return o;}
function act(b,id,x){return '<button type="button" class="ib" data-'+b+'="'+esc(id)+'">'+x+'</button>';}
function rows(L,sm,tp){var I=of(L,tp);if(!I.length)return '<p class="iv0">Aún no hay '+TP.filter(function(t){return t[0]===tp;})[0][1].toLowerCase()+'. Usa "Agregar".</p>';
 var head={toro:['Toro','Pajillas','Mín.','Costo/pajilla','Valor','Servicios'],conc:['Producto','Existencia','Mín.','Costo/unidad','Valor','Consumo/día','Días'],med:['Producto','Existencia','Mín.','Costo/unidad','Vence','Retiro leche'],otro:['Producto','Existencia','Mín.','Costo/unidad','Valor']}[tp];
 return '<div class="iw"><table><thead><tr>'+head.map(function(x){return '<th>'+x+'</th>';}).join('')+'<th></th></tr></thead><tbody>'+I.map(function(r){var s=sm[r.id]||0,v=Math.max(s,0)*(+r.costo||0),c=cons(L,r.id),sv=L.filter(function(m){return m.tp==='mov'&&m.it===r.id&&m.ev&&(m.k==='servicio'||m.k==='reversa');}).reduce(function(a,m){return a-(+m.q);},0),
  sub=tp==='toro'?[r.raza,r.reg&&'Reg. '+r.reg,r.tipo,r.ub&&'Tanque '+r.ub,r.prov].filter(Boolean).join(' · '):tp==='med'?[r.cat,r.lote&&'Lote '+r.lote].filter(Boolean).join(' · '):(r.nota||''),
  d=r.venc?Math.round((Date.parse(r.venc)-Date.parse(iso()))/DAY):null,
  bv=tp==='med'&&+r.vol>0&&s>=0,sc='<td'+(s<0?' class="iz"':+r.min>0&&s<=+r.min?' class="io"':'')+'>'+(bv?bottle(s,+r.vol,r.id):'<b>'+nf(s)+'</b> <small>'+esc(unit(r))+'</small>')+'</td>',mn='<td>'+(+r.min>0?nf(+r.min):'—')+'</td>',co='<td>'+(+r.costo>0?(bv?money(+r.costo*+r.vol)+'<small>por frasco de '+nf(+r.vol,0)+' ml</small>':money(+r.costo)):'—')+'</td>',va='<td>'+(v?money(v):'—')+'</td>',
  td={toro:[sc,mn,co,va,'<td>'+nf(sv,0)+'</td>'],conc:[sc,mn,co,va,'<td>'+(c?nf(c):'—')+'</td>','<td>'+(c&&s>0?Math.round(s/c):'—')+'</td>'],med:[sc,mn,co,'<td>'+(r.venc?fd(r.venc)+(d<0?' ⚠':d<=60?' ⏳':''):'—')+'</td>','<td>'+(+r.ret>0?r.ret+' d':'—')+'</td>'],otro:[sc,mn,co,va]}[tp].join('');
  return '<tr><td><b>'+esc(r.n)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</td>'+td+'<td><div class="ia">'+act('ent',r.id,'Entrada')+act('sal',r.id,'Salida')+act('ed',r.id,'Editar')+act('arc',r.id,'Archivar')+'</div></td></tr>';}).join('')+'</tbody></table></div>';}
function fld(l,n,v,t,x){return '<div><label for="i_'+n+'">'+l+'</label><input id="i_'+n+'" name="'+n+'" type="'+(t||'text')+'" value="'+esc(v==null?'':v)+'" autocomplete="off"'+(x||'')+'></div>';}
function itemForm(L,f){var r=f.id?L.filter(function(x){return x.id===f.id;})[0]||{}:{},tp=f.tp,h='<form id="ivf" class="ic"><h2>'+(f.id?'Editar':'Agregar')+' · '+TP.filter(function(t){return t[0]===tp;})[0][1]+'</h2><div class="if">'+fld(tp==='toro'?'Nombre del toro':'Nombre','n',r.n,'text',' required');
 if(tp==='toro')h+=fld('Raza','raza',r.raza)+fld('Registro / código','reg',r.reg)+'<div><label for="i_tipo">Tipo de semen</label><select id="i_tipo" name="tipo">'+['Convencional','Sexado hembras','Sexado machos'].map(function(o){return '<option'+(r.tipo===o?' selected':'')+'>'+o+'</option>';}).join('')+'</select></div>'+fld('Proveedor','prov',r.prov)+fld('Tanque / canastilla','ub',r.ub);
 else{h+=fld('Unidad (kg, bulto, ml, dosis…)','u',r.u,'text',' list="iu"')+'<datalist id="iu"><option>kg</option><option>bulto</option><option>saco</option><option>ml</option><option>dosis</option><option>frasco</option><option>unidad</option></datalist>';}
 if(tp==='conc')h+=fld('Kilos por unidad (solo si no es kg; ej. 40 por bulto)','kgu',r.kgu,'number',' min="0" step="any"');
 if(tp==='med')h+='<div><label for="i_cat">Clase</label><select id="i_cat" name="cat">'+['','Antibiótico','Antiinflamatorio','Vacuna','Desparasitante','Hormonal','Vitaminas / minerales','Otro'].map(function(o){return '<option'+(r.cat===o?' selected':'')+'>'+o+'</option>';}).join('')+'</select></div>'+fld('Contenido de cada frasco (ml) · solo líquidos','vol',r.vol,'number',' min="0" step="any"')+fld('Costo por frasco ($) · líquidos','costofr',+r.vol>0&&+r.costo>0?Math.round(r.costo*r.vol):'','number',' min="0" step="any"')+fld('Vence','venc',r.venc,'date')+fld('Lote','lote',r.lote)+fld('Días de retiro de leche','ret',r.ret,'number',' min="0"');
 h+=fld(tp==='toro'?'Costo por pajilla ($)':'Costo por unidad ($)','costo',r.costo,'number',' min="0" step="any"')+fld('Avisar cuando queden (mínimo)','min',r.min,'number',' min="0" step="any"');
 if(!f.id)h+=fld('Existencia inicial','ini','','number',' min="0" step="any"')+(tp==='med'?fld('Frascos iniciales (líquidos)','inif','','number',' min="0" step="any"'):'');
 h+=fld('Notas','nota',r.nota)+'</div><div class="ia" style="margin-top:10px;justify-content:flex-start"><button class="ib p" type="submit">Guardar</button><button class="ib" type="button" data-cx="1">Cancelar</button></div></form>';return h;}
var MO={compra:'Compra / entrada',uso:'Consumo o uso',perdida:'Pérdida o daño',conteo:'Conteo físico (ajuste)'};
function movForm(L,sm,f){var it=L.filter(function(x){return x.id===f.id;})[0];if(!it)return '';var m=f.m||'compra',s=sm[it.id]||0;
 return '<form id="ivm" class="ic"><h2>'+esc(it.n)+' · existencia actual '+nf(s)+' '+esc(unit(it))+'</h2><div class="if"><div><label for="m_m">Movimiento</label><select id="m_m" name="m">'+Object.keys(MO).map(function(k){return '<option value="'+k+'"'+(m===k?' selected':'')+'>'+MO[k]+'</option>';}).join('')+'</select></div>'+
  fld(m==='conteo'?'Existencia real contada':'Cantidad','q','','number',' min="0" step="any" required')+(+it.vol>0?'<div><label for="m_ud">Medida</label><select id="m_ud" name="ud"><option value="1">ml</option><option value="'+it.vol+'">frascos de '+nf(+it.vol,0)+' ml</option></select></div>':'')+fld('Fecha','f',iso(),'date',' max="'+iso()+'" required')+(m==='compra'?fld(+it.vol>0?'Costo por frasco ($, opcional)':'Costo unitario ($, opcional)','c','','number',' min="0" step="any"'):'')+fld('Nota (proveedor, motivo…)','nota','')+'</div><div class="ia" style="margin-top:10px;justify-content:flex-start"><button class="ib p" type="submit">Guardar movimiento</button><button class="ib" type="button" data-cx="1">Cancelar</button></div></form>';}
function movTab(L){var I={};L.forEach(function(r){if(r.tp!=='mov')I[r.id]=r;});var M=L.filter(function(r){return r.tp==='mov';}).reverse().sort(function(a,b){return a.f<b.f?1:a.f>b.f?-1:0;}).slice(0,150);
 return M.length?'<div class="iw"><table><thead><tr><th>Fecha</th><th>Artículo</th><th>Cantidad</th><th>Motivo</th><th>Detalle</th></tr></thead><tbody>'+M.map(function(m){var it=I[m.it]||{n:'(archivado)'};return '<tr><td>'+fd(m.f)+'</td><td>'+esc(it.n)+'</td><td><b>'+(m.q>0?'+':'')+nf(m.q,2)+'</b></td><td>'+esc({servicio:'Servicio',uso:'Uso',compra:'Compra',inicial:'Existencia inicial',perdida:'Pérdida',conteo:'Conteo físico',reversa:'Reversa de evento eliminado'}[m.k]||m.k)+'</td><td>'+esc([m.an&&'Animal #'+m.an,m.nota].filter(Boolean).join(' · '))+'</td></tr>';}).join('')+'</tbody></table></div>':'<p class="iv0">Sin movimientos todavía.</p>';}
function allView(){var F=fz?fz.list():[],D=[],T={};
 F.forEach(function(f){var L=[];try{L=JSON.parse(fz.peek(f.id,KEY))||[];}catch(e){}if(!Array.isArray(L))L=[];L=L.filter(function(r){return r&&r.id;});var sm=smap(L),v=0,n=0,p=0;
  L.forEach(function(r){if(r.tp==='mov'||r.off)return;var s=sm[r.id]||0;n++;v+=Math.max(s,0)*(+r.costo||0);if(r.tp==='toro')p+=Math.max(s,0);
   var k=r.tp+'|'+String(r.n).trim().toLowerCase(),t=T[k]||(T[k]={tp:r.tp,n:r.n,u:unit(r),vol:+r.vol||0,s:{},v:0});t.s[f.id]=(t.s[f.id]||0)+s;t.v+=Math.max(s,0)*(+r.costo||0);if(!t.vol&&+r.vol>0)t.vol=+r.vol;});
  D.push({id:f.id,n:f.n,v:v,a:n,p:p,al:alerts(L,sm).length});});
 var tv=D.reduce(function(a,x){return a+x.v;},0),ta=D.reduce(function(a,x){return a+x.al;},0),tp=D.reduce(function(a,x){return a+x.p;},0);
 var q=function(t,s){s=s||0;return t.vol>0?'<b>'+nf(s)+'</b> <small>ml · '+nf(s/t.vol)+' frascos</small>':'<b>'+nf(s)+'</b> <small>'+esc(t.u)+'</small>';};
 var h='<div class="ik"><div><b>'+money(tv)+'</b><span>Valor total (todas las fincas)</span></div><div><b>'+nf(tp,0)+'</b><span>Pajillas en total</span></div><div><b>'+D.length+'</b><span>Fincas</span></div><div><b>'+ta+'</b><span>Alertas</span></div></div>';
 h+='<div class="ic"><h2>Por finca</h2><div class="iw"><table><thead><tr><th>Finca</th><th>Valor</th><th>Artículos</th><th>Pajillas</th><th>Alertas</th><th></th></tr></thead><tbody>'+D.map(function(x){return '<tr><td><b>'+esc(x.n)+'</b></td><td>'+(x.v?money(x.v):'—')+'</td><td>'+x.a+'</td><td>'+nf(x.p,0)+'</td><td'+(x.al?' class="io"':'')+'>'+x.al+'</td><td><div class="ia">'+(fz&&x.id!==fz.act()?'<button type="button" class="ib" data-go="'+esc(x.id)+'">Abrir finca</button>':'<small>Finca actual</small>')+'</div></td></tr>';}).join('')+'</tbody></table></div></div>';
 TP.forEach(function(p){var I=Object.keys(T).map(function(k){return T[k];}).filter(function(t){return t.tp===p[0];}).sort(by);
  h+='<div class="ic"><h2>'+p[1]+' · todas las fincas</h2>'+(I.length?'<div class="iw"><table><thead><tr><th>Artículo</th><th>Total</th>'+D.map(function(x){return '<th>'+esc(x.n)+'</th>';}).join('')+'<th>Valor</th></tr></thead><tbody>'+I.map(function(t){var tot=0;D.forEach(function(x){tot+=t.s[x.id]||0;});return '<tr><td><b>'+esc(t.n)+'</b></td><td>'+q(t,tot)+'</td>'+D.map(function(x){return '<td>'+(t.s[x.id]==null?'—':nf(t.s[x.id])+(t.vol>0?' ml':''))+'</td>';}).join('')+'<td>'+(t.v?money(t.v):'—')+'</td></tr>';}).join('')+'</tbody></table></div>':'<p class="iv0">Ninguna finca tiene registros aquí.</p>')+'</div>';});
 return h+'<p class="iv0">Los productos se agrupan por nombre. Las otras fincas se leen de lo último sincronizado en este dispositivo.</p>';}

function perf(L,sm){var by={},A=[];try{A=JSON.parse(localStorage.getItem('hojas_vida_v1'))||[];}catch(e){}
 A.forEach(function(a){var cur=null;(a.ev||[]).slice().sort(function(x,y){return x.f<y.f?-1:x.f>y.f?1:0;}).forEach(function(e){
  if(e.t==='insem'&&String(e.x||'').trim()){var k=String(e.x).trim().toLowerCase(),b=by[k]||(by[k]={n:String(e.x).trim(),s:0,p:0,v:0});b.s++;cur={b:b,d:0};}
  else if(e.t==='monta')cur=null;
  else if(e.t==='diag'&&cur&&!cur.d){var neg=/no pre|vac[ií]a|negativ/i.test(e.x||''),pos=!neg&&/pre[ñn]ad|positiv/i.test(e.x||'');if(pos){cur.b.p++;cur.d=1;}else if(neg){cur.b.v++;cur.d=1;}}});});
 var R=Object.keys(by).map(function(k){return by[k];}).sort(function(a,b){return b.s-a.s;});if(!R.length)return '';
 var st={};of(L,'toro').forEach(function(o){st[String(o.n).trim().toLowerCase()]=sm[o.id]||0;});
 return '<div class="ic"><h2>Resultado por pajilla (hojas de vida)</h2><div class="iw"><table><thead><tr><th>Pajilla</th><th>Servicios</th><th>Preñadas</th><th>Vacías</th><th>Sin diagnóstico</th><th>% preñez</th><th>En tanque</th></tr></thead><tbody>'+R.map(function(b){var k=String(b.n).trim().toLowerCase(),dg=b.p+b.v;return '<tr><td><b>'+esc(b.n)+'</b></td><td>'+b.s+'</td><td>'+b.p+'</td><td>'+b.v+'</td><td>'+(b.s-dg)+'</td><td>'+(dg?nf(b.p/dg*100,0)+' %':'—')+'</td><td>'+(k in st?nf(st[k],0):'—')+'</td></tr>';}).join('')+'</tbody></table></div><p class="iv0">El % de preñez se calcula solo con los servicios que ya tienen diagnóstico. Une cada inseminación con el siguiente diagnóstico de esa vaca.</p></div>';}
function draw(){var L=load(),sm=smap(L),h='<h1>Inventario de la finca</h1><p class="sub">'+esc(fz?fz.name():'')+' · pajillas, concentrado, medicamentos y otros insumos. Lo que registras en la hoja de vida (servicios y tratamientos) se descuenta solo.</p>';
 if(S.msg){h+='<div class="im" role="status">'+esc(S.msg)+'</div>';S.msg='';}
 var val=0,paj=0;L.forEach(function(r){if(r.tp==='mov'||r.off)return;var s=Math.max(sm[r.id]||0,0);val+=s*(+r.costo||0);if(r.tp==='toro')paj+=s;});var al=alerts(L,sm);
 h+='<div class="ik"><div><b>'+money(val)+'</b><span>Valor del inventario</span></div><div><b>'+nf(paj,0)+'</b><span>Pajillas disponibles</span></div><div><b>'+of(L,'toro').length+'</b><span>Toros en el tanque</span></div><div><b>'+al.length+'</b><span>Alertas</span></div></div>';
 if(al.length)h+='<div class="ic"><h2>Para revisar</h2><ul>'+al.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul></div>';
 h+='<div class="it" role="tablist">'+TP.map(function(t){return '<button type="button" data-tab="'+t[0]+'"'+(S.tab===t[0]?' class="on"':'')+'>'+t[1]+'</button>';}).join('')+'<button type="button" data-tab="mov"'+(S.tab==='mov'?' class="on"':'')+'>Movimientos</button></div>';
 if(S.form&&S.form.k==='item')h+=itemForm(L,S.form);else if(S.form&&S.form.k==='mov')h+=movForm(L,sm,S.form);
 if(S.tab==='mov')h+='<div class="ic"><h2>Últimos movimientos</h2>'+movTab(L)+'</div>';
 else{var nm=TP.filter(function(t){return t[0]===S.tab;})[0][1];h+='<div class="ic"><h2>'+nm+' <button type="button" class="ib" style="float:right" data-add="'+S.tab+'">+ Agregar</button></h2>'+rows(L,sm,S.tab)+(of(L,S.tab,1).length?'<details style="margin-top:10px"><summary class="iv0">Archivados ('+of(L,S.tab,1).length+')</summary><div class="ia" style="justify-content:flex-start;margin-top:6px">'+of(L,S.tab,1).map(function(r){return act('rea',r.id,'Reactivar '+esc(r.n));}).join('')+'</div></details>':'')+'</div>';}
 if(S.tab==='toro')h+=perf(L,sm);
 host.innerHTML=h;}
host.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var D=b.dataset,L;
 if(D.go){if(fz)fz.go(D.go);}
 else if(D.tab){S.tab=D.tab;S.form=null;draw();}
 else if(D.add){S.form={k:'item',tp:D.add};draw();var i=host.querySelector('#i_n');if(i)i.focus();}
 else if(D.ed){L=load();var r=L.filter(function(x){return x.id===D.ed;})[0];if(r){S.form={k:'item',tp:r.tp,id:r.id};draw();host.querySelector('#ivf').scrollIntoView({block:'center'});}}
 else if(D.ent||D.sal){S.form={k:'mov',id:D.ent||D.sal,m:D.ent?'compra':'uso'};draw();host.querySelector('#ivm').scrollIntoView({block:'center'});}
 else if(D.arc||D.rea){L=load();var q=L.filter(function(x){return x.id===(D.arc||D.rea);})[0];if(!q)return;if(D.arc&&!confirm('¿Archivar "'+q.n+'"? Deja de aparecer en las listas pero conserva su historial. Puedes reactivarlo.'))return;if(D.arc)q.off=1;else delete q.off;save(L);draw();}
 else if(D.cx){S.form=null;draw();}});
host.addEventListener('change',function(e){if(e.target.id==='m_m'&&S.form){S.form.m=e.target.value;draw();}});
host.addEventListener('submit',function(e){e.preventDefault();var f=e.target,g=function(n){return f.elements[n]?String(f.elements[n].value).trim():'';},L=load(),sm=smap(L);
 if(f.id==='ivf'){var fm=S.form,n=g('n');if(!n)return;if(L.some(function(r){return r.tp===fm.tp&&!r.off&&r.id!==fm.id&&String(r.n).trim().toLowerCase()===n.toLowerCase();})){alert('Ya existe "'+n+'" en esta lista.');return;}
  var r=fm.id?L.filter(function(x){return x.id===fm.id;})[0]:{id:uid(),tp:fm.tp};if(!r)return;r.n=n;['raza','reg','tipo','prov','ub','u','cat','venc','lote','nota'].forEach(function(k){if(f.elements[k]){var v=g(k);if(v)r[k]=v;else delete r[k];}});
  ['costo','min','ret','vol','kgu'].forEach(function(k){if(f.elements[k]){var v=+g(k);if(v>0)r[k]=v;else delete r[k];}});
  if(+r.vol>0){r.u='ml';if(+g('costofr')>0)r.costo=+g('costofr')/r.vol;}
  var q0=(+g('ini')||0)+(+r.vol>0?(+g('inif')||0)*r.vol:0);
  if(!fm.id){L.push(r);if(q0>0)mov(L,r,q0,'inicial');}save(L);S.form=null;S.msg=(fm.id?'Cambios guardados: ':'Agregado: ')+n+'.';draw();}
 else if(f.id==='ivm'){var it=L.filter(function(x){return x.id===S.form.id;})[0],m=g('m'),q=(+g('q'))*(+g('ud')||1),dt=g('f');if(!it||!(q>=0)||g('q')===''||!dt)return;if(dt>iso()){alert('La fecha no puede ser futura.');return;}
  var s=sm[it.id]||0,d=m==='compra'?q:m==='conteo'?q-s:-q;if(m!=='conteo'&&q<=0)return;if(d<0&&s+d<0&&!confirm('Solo hay '+nf(s)+' '+unit(it)+'. ¿Registrar la salida de todos modos? La existencia quedará negativa.'))return;
  if(m==='compra'&&+g('c')>0)it.costo=+it.vol>0?+g('c')/it.vol:+g('c');if(d!==0){var x=mov(L,it,d,m==='compra'?'compra':m==='uso'?'uso':m==='perdida'?'perdida':'conteo',{f:dt});if(g('nota'))x.nota=g('nota');}
  save(L);S.form=null;S.msg=(d===0?'Sin diferencia: la existencia coincide.':MO[m]+': '+(d>0?'+':'')+nf(d,2)+' '+unit(it)+' de '+it.n+'. Existencia: '+nf(s+d)+'.');draw();}});
var hostG=document.createElement('div');hostG.id='hG';hostG.hidden=true;hostG.setAttribute('role','region');hostG.setAttribute('aria-label','Inventario general');hL.parentNode.insertBefore(hostG,hL);
function drawG(){hostG.innerHTML='<h1>Inventario general</h1><p class="sub">Pajillas, concentrado, medicamentos e insumos de todas las fincas de esta cuenta.</p>'+allView();}
hostG.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&b.dataset.go&&fz)fz.go(b.dataset.go);});
/* ---- menu ---- */
var nR=document.getElementById('nR'),g=nR?nR.parentNode:null;if(!g){g=document.createElement('div');g.className='mg';g.innerHTML='<div class="mh">General</div>';nav.insertBefore(g,nav.querySelector('.mg')||nav.firstChild);}
var nG=document.createElement('button');nG.type='button';nG.id='nG';nG.setAttribute('aria-pressed','false');nG.textContent='Inventario general';(nR?nR.after(nG):g.appendChild(nG));
var nI=document.createElement('button');nI.type='button';nI.id='nI';nI.setAttribute('aria-pressed','false');nI.textContent='Inventario de la finca';var gf=document.createElement('div');gf.className='mg';gf.innerHTML='<div class="mh">Esta finca</div>';gf.appendChild(nI);var mgs=nav.querySelectorAll('.mg');mgs[mgs.length-1].after(gf);
function off(){host.hidden=true;nI.classList.remove('on');nI.setAttribute('aria-pressed','false');}
function offG(){hostG.hidden=true;nG.classList.remove('on');nG.setAttribute('aria-pressed','false');}
try{if(fz&&fz.peek(fz.act(),'sync_rol')==='trabajador'){nI.style.display='none';nG.style.display='none';}}catch(e){}
nG.addEventListener('click',function(){['hL','hT','hA','hR','hI'].forEach(function(i){var e=document.getElementById(i);if(e)e.hidden=true;});['nL','nA','nC','nT','nR','nI'].forEach(function(i){var b=document.getElementById(i);if(b){b.classList.remove('on');b.setAttribute('aria-pressed','false');}});S.form=null;drawG();hostG.hidden=false;nG.classList.add('on');nG.setAttribute('aria-pressed','true');nav.classList.remove('open');var mb=document.getElementById('mBtn');if(mb)mb.setAttribute('aria-expanded','false');window.scrollTo(0,0);});
nI.addEventListener('click',function(){offG();['hL','hT','hA','hR'].forEach(function(i){var e=document.getElementById(i);if(e)e.hidden=true;});['nL','nA','nC','nT','nR'].forEach(function(i){var b=document.getElementById(i);if(b){b.classList.remove('on');b.setAttribute('aria-pressed','false');}});S.form=null;draw();host.hidden=false;nI.classList.add('on');nI.setAttribute('aria-pressed','true');nav.classList.remove('open');var mb=document.getElementById('mBtn');if(mb)mb.setAttribute('aria-expanded','false');window.scrollTo(0,0);});
nav.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&b!==nI&&b.id&&!host.hidden)off();if(b&&b!==nG&&b.id&&!hostG.hidden)offG();});
var dr=null;
function lvl(el,e){var r=el.getBoundingClientRect(),p=Math.round((r.bottom-e.clientY)/r.height*20)*5;return Math.max(0,Math.min(100,p));}
function paint(el,p){var i=el.querySelector('i');i.style.height=p+'%';i.style.background=p>50?'#3aa66b':p>20?'#e2ae55':'#c0553a';el.parentNode.querySelector('small').textContent=p+'%';el.setAttribute('aria-valuenow',p);}
function setLvl(id,p){var L=load(),it=L.filter(function(x){return x.id===id;})[0];if(!it||!(+it.vol>0))return;var V=+it.vol,s=smap(L)[id]||0,fn=Math.floor(s/V+1e-9),r=s-fn*V,closed=(r>0?fn:Math.max(fn-1,0)),ns=closed*V+p/100*V,d=ns-s;
 if(Math.abs(d)<1e-6){draw();return;}mov(L,it,d,'conteo',{nota:'Nivel ajustado en la botella: '+p+'%'});save(L);S.msg=it.n+': nivel del frasco abierto al '+p+'% ('+(d>0?'+':'')+nf(d,0)+' ml). Existencia: '+nf(ns,0)+' ml.';draw();var b=host.querySelector('[data-bt="'+id+'"]');if(b)b.focus();}
host.addEventListener('pointerdown',function(e){var el=e.target.closest('.bt');if(!el)return;e.preventDefault();dr={el:el,id:el.dataset.bt,p:lvl(el,e)};try{el.setPointerCapture(e.pointerId);}catch(x){}paint(el,dr.p);});
host.addEventListener('pointermove',function(e){if(!dr)return;dr.p=lvl(dr.el,e);paint(dr.el,dr.p);});
host.addEventListener('pointerup',function(e){if(!dr)return;var d=dr;dr=null;setLvl(d.id,d.p);});
host.addEventListener('pointercancel',function(){if(dr){dr=null;draw();}});
host.addEventListener('keydown',function(e){var el=e.target.closest&&e.target.closest('.bt');if(!el||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'&&e.key!=='ArrowRight'&&e.key!=='ArrowLeft'))return;e.preventDefault();var p=+el.getAttribute('aria-valuenow')||0,up=e.key==='ArrowUp'||e.key==='ArrowRight';setLvl(el.dataset.bt,Math.max(0,Math.min(100,p+(up?5:-5))));});
window.addEventListener('storage',function(){if(!host.hidden&&!S.form)draw();});
})();
