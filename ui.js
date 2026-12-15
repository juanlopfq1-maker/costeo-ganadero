// Distribución en paneles y gráficos. Se engancha a la app con window.__hk (ver los ganchos en index.html).
(function(){
var PAL=['#3aa66b','#e2ae55','#5b8fd6','#d9695a','#9b7fd1','#4cb5b0','#8a9a92'];
var nf0=new Intl.NumberFormat('es-CO',{maximumFractionDigits:0}),nf1=new Intl.NumberFormat('es-CO',{minimumFractionDigits:1,maximumFractionDigits:1});
function M(v){if(!isFinite(v))return '—';var r=Math.round(v);return (r<0?'−$':'$')+nf0.format(Math.abs(r));}
function S$(v){if(!isFinite(v))return '—';var r=Math.round(v);return (r>0?'+':r<0?'−':'')+'$'+nf0.format(Math.abs(r));}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function pct(x){return nf1.format(x*100)+'%';}

var CSS=[
'.seg{display:none}',
'.ch{display:flex;flex-direction:column;gap:10px}',
'.dn{display:flex;gap:16px;align-items:center;flex-wrap:wrap}',
'.dn svg{width:150px;height:150px;flex:none}.dn text{fill:var(--ink)}',
'.lg{list-style:none;margin:0;padding:0;font-size:.85rem;flex:1;min-width:160px}',
'.lg li{display:flex;justify-content:space-between;gap:8px;padding:3px 0}',
'.lg i,.kk i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}',
'.sbw{position:relative;padding-top:20px}',
'.sb{display:flex;height:28px;border-radius:8px;overflow:hidden;background:var(--field)}',
'.sb span{height:100%;min-width:2px}',
'.mk{position:absolute;top:0;bottom:-4px;width:0;border-left:2px dashed var(--ink)}',
'.mk b{position:absolute;top:0;left:4px;font-size:.74rem;white-space:nowrap;background:var(--card);padding:0 3px}',
'.mk.r b{left:auto;right:4px}',
'.sbl{display:flex;justify-content:space-between;gap:8px;font-size:.82rem;color:var(--muted);margin-top:6px;flex-wrap:wrap}',
'.kk{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:.78rem;color:var(--muted)}',
'.hb{display:grid;grid-template-columns:minmax(90px,38%) 1fr auto;gap:8px;align-items:center;font-size:.85rem;padding:4px 0}',
'.hb .tr{height:10px;background:var(--field);border-radius:99px;position:relative}',
'.hb .tr::after{content:"";position:absolute;left:50%;top:-2px;bottom:-2px;border-left:1px solid var(--line)}',
'.hb .tr i{position:absolute;top:0;bottom:0;border-radius:99px}',
'.hb b{font-variant-numeric:tabular-nums}',
'.cols{display:flex;gap:18px;align-items:flex-end;height:170px;padding:6px 10px 0}',
'.cl{flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%;text-align:center;font-size:.78rem;color:var(--muted)}',
'.stk{display:flex;flex-direction:column-reverse;border-radius:8px 8px 0 0;overflow:hidden;min-height:2px}',
'.cl b{color:var(--ink);font-size:.85rem;margin-top:4px;font-variant-numeric:tabular-nums}',
'.vb{display:flex;gap:6px;align-items:flex-end;height:170px;overflow-x:auto;padding-top:18px}',
'.vb div{flex:1;min-width:26px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:.7rem;color:var(--muted)}',
'.vb i{display:block;width:100%;border-radius:5px 5px 0 0;min-height:2px}',
'.vb em{font-style:normal;color:var(--ink);font-variant-numeric:tabular-nums}',
'.ln{overflow-x:auto}.ln svg{width:100%;min-width:520px;height:auto;display:block}.ln text{fill:var(--muted);font-size:10px}',
'.none{color:var(--muted);font-size:.88rem;margin:4px 0}',
'@media (max-width:899px){.seg{display:flex;gap:6px;background:var(--field);border:1px solid var(--line);border-radius:12px;padding:4px;margin-bottom:12px}',
'.seg button{flex:1;font:inherit;font-weight:600;color:var(--muted);background:transparent;border:0;border-radius:9px;padding:9px;cursor:pointer}',
'.seg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.15)}',
'.off{display:none!important}}',
'@media (min-width:600px) and (max-width:899px){.wrap{max-width:760px}}',
'@media (min-width:900px){',
'.wrap{max-width:1560px;padding:16px 24px 40px}.mini{max-width:none;border-radius:0 0 12px 12px}',
'.card{margin-top:0}',
'#vC{display:grid;grid-template-columns:minmax(380px,440px) 1fr;gap:16px;align-items:start}',
'#paneI{grid-column:1;grid-row:1;position:sticky;top:12px;max-height:calc(100vh - 90px);overflow:auto;padding-right:6px}',
'#paneI .card:first-child,#paneI>div:first-child .card:first-child{margin-top:0}',
'#paneI .card{margin-bottom:12px}',
'#paneR{grid-column:2;grid-row:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:14px;align-items:start}',
'#paneR>.hero,#paneR>.wide,#vV .wide,#vA .wide,#vP .wide{grid-column:1/-1}.ln svg{max-height:320px}','.bk{column-count:2;column-gap:32px}.bk li{break-inside:avoid}',
'#vV,#vA,#vP{display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:16px;align-items:start}',
'#vV .card:has(.xl),#vA .card:has(.xl),#vP .card:has(.xl){grid-column:1/-1}',
'.tabs{max-width:520px}',
'}'
].join(' ');
var DOCCSS='@media (min-width:900px){.nav{position:sticky;top:0;bottom:auto;border-top:0;border-bottom:1px solid var(--line);justify-content:center}.nav button{flex:0 0 240px}body{padding-bottom:0}#syncBtn{top:12px}}';
(function(){var s=document.createElement('style');s.textContent=DOCCSS;document.head.appendChild(s);})();

function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function card(id,title,sub,wide){var c=el('section','card'+(wide?' wide':''));c.id=id;c.innerHTML='<h2>'+title+'</h2>'+(sub?'<p class="sub">'+sub+'</p>':'')+'<div class="ch" id="'+id+'b"></div>';return c;}

function prep(sr,cards){
 if(sr.__p)return;sr.__p=1;
 var st=document.createElement('style');st.textContent=CSS;sr.appendChild(st);
 var vC=sr.getElementById('vC'),hero=sr.getElementById('hero');
 var kids=Array.prototype.slice.call(vC.children),R=el('div'),I=el('div','off');R.id='paneR';I.id='paneI';
 kids.forEach(function(c){(c.id==='inputs'||c.id==='debts'||c.id==='reset'||c.classList.contains('foot')?I:R).appendChild(c);});
 var seg=el('div','seg','<button type="button" class="on">Resultados</button><button type="button">Variables</button>'),bs=seg.querySelectorAll('button');
 function sw(i){R.classList.toggle('off',i===1);I.classList.toggle('off',i===0);bs[0].classList.toggle('on',i===0);bs[1].classList.toggle('on',i===1);}
 bs[0].onclick=function(){sw(0);};bs[1].onclick=function(){sw(1);};
 vC.append(seg,R,I);
 var bk=sr.getElementById('bk');if(bk&&bk.closest('.card'))bk.closest('.card').classList.add('wide');
 var prev=hero;cards.forEach(function(c){prev.after(c);prev=c;});}

// ---- componentes ----
function donut(items,total){
 var top=items.slice(0,6),rest=items.slice(6).reduce(function(a,i){return a+i.v;},0);if(rest>0)top.push({n:'Otros rubros',v:rest});
 var R=52,C=2*Math.PI*R,off=0,sv='<svg viewBox="0 0 140 140" role="img" aria-label="Reparto del costo"><g transform="rotate(-90 70 70)">',lg='';
 top.forEach(function(p,i){var f=total>0?p.v/total:0,len=f*C;
  sv+='<circle cx="70" cy="70" r="'+R+'" fill="none" stroke="'+PAL[i%7]+'" stroke-width="22" stroke-dasharray="'+len+' '+(C-len)+'" stroke-dashoffset="'+(-off)+'"><title>'+esc(p.n)+': '+pct(f)+'</title></circle>';off+=len;
  lg+='<li><span><i style="background:'+PAL[i%7]+'"></i>'+esc(p.n)+'</span><b>'+pct(f)+'</b></li>';});
 var t0=top[0]?top[0].v/total:0;
 sv+='</g><text x="70" y="72" text-anchor="middle" font-size="20" font-weight="800">'+(top[0]?pct(t0):'—')+'</text><text x="70" y="88" text-anchor="middle" font-size="9" style="fill:var(--muted)">'+(top[0]?esc(top[0].n.slice(0,13)):'')+'</text></svg>';
 return '<div class="dn">'+sv+'<ul class="lg">'+lg+'</ul></div>';}
function stackBar(items,total,price,unit,perU){
 var top=items.slice(0,5),rest=items.slice(5).reduce(function(a,i){return a+i.v;},0);if(rest>0)top.push({n:'Otros rubros',v:rest});
 var cost=total/perU,mx=Math.max(cost,price||0)*1.04||1,seg='',kk='';
 top.forEach(function(p,i){var w=p.v/perU/mx*100;seg+='<span style="width:'+w+'%;background:'+PAL[i%7]+'" title="'+esc(p.n)+': '+M(p.v/perU)+'/'+unit+'"></span>';kk+='<span><i style="background:'+PAL[i%7]+'"></i>'+esc(p.n)+' '+M(p.v/perU)+'</span>';});
 var mkx=price>0?price/mx*100:null,mk=mkx!=null?'<div class="mk'+(mkx>80?' r':'')+'" style="left:'+mkx+'%"><b>Ingreso '+M(price)+'</b></div>':'';
 var m=price-cost;
 return '<div class="sbw">'+mk+'<div class="sb">'+seg+'</div></div><div class="sbl"><span>Costo '+M(cost)+'/'+unit+'</span><span style="color:var(--'+(m>=0?'ok':'rojo')+',inherit)"><b>'+(m>=0?'Gana ':'Pierde ')+M(Math.abs(m))+'/'+unit+'</b></span></div><div class="kk">'+kk+'</div>';}
function hbars(rows,fmt){
 var mx=Math.max.apply(null,rows.map(function(r){return Math.abs(r.v)||0;}).concat([1e-9])),h='';
 rows.forEach(function(r){var w=Math.abs(r.v)/mx*50,good=r.v<=0,col=good?PAL[0]:PAL[3];
  h+='<div class="hb"><span>'+esc(r.n)+'</span><div class="tr"><i style="background:'+col+';width:'+(isFinite(w)?w:0)+'%;'+(r.v<0?'right:50%':'left:50%')+'"></i></div><b>'+fmt(r.v)+'</b></div>';});
 return h;}
function cols(cs,fmt){
 var mx=Math.max.apply(null,cs.map(function(c){return c.parts.reduce(function(a,p){return a+p.v;},0);}).concat([1])),h='<div class="cols">',kk='';
 cs.forEach(function(c){var tot=c.parts.reduce(function(a,p){return a+p.v;},0),segs='';
  c.parts.forEach(function(p){if(p.v>0)segs+='<span style="height:'+(p.v/mx*130)+'px;background:'+p.c+'" title="'+esc(p.n)+': '+fmt(p.v)+'"></span>';});
  h+='<div class="cl"><div class="stk">'+segs+'</div><b>'+fmt(tot)+'</b>'+c.n+'</div>';
  c.parts.forEach(function(p){if(p.v>0)kk+='<span><i style="background:'+p.c+'"></i>'+esc(p.n)+' '+fmt(p.v)+'</span>';});});
 return h+'</div><div class="kk">'+kk+'</div>';}
function vbars(rows,fmt,colFn){
 var mx=Math.max.apply(null,rows.map(function(r){return r.v;}).concat([1e-9])),h='<div class="vb">';
 rows.forEach(function(r){var hh=Math.max(0,r.v)/mx*120;h+='<div title="'+esc(r.n)+': '+fmt(r.v)+'"><em>'+fmt(r.v)+'</em><i style="height:'+hh+'px;background:'+(colFn?colFn(r):PAL[0])+'"></i>'+esc(r.n)+'</div>';});
 return h+'</div>';}
function lines(series,unit){
 var W=620,H=250,L0=40,B0=26,T0=10,R0=10,xs=[],ys=[];
 series.forEach(function(s){s.pts.forEach(function(p){xs.push(p[0]);ys.push(p[1]);});});
 if(!xs.length)return '<p class="none">Aún no hay pesajes para graficar.</p>';
 var x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.floor(Math.min.apply(null,ys)/50)*50,y1=Math.ceil(Math.max.apply(null,ys)/50)*50;
 if(x1===x0)x1=x0+864e5;if(y1===y0)y1=y0+50;
 function X(t){return L0+(t-x0)/(x1-x0)*(W-L0-R0);}function Y(v){return H-B0-(v-y0)/(y1-y0)*(H-B0-T0);}
 var g='',i;for(i=0;i<=4;i++){var v=y0+(y1-y0)*i/4;g+='<line x1="'+L0+'" x2="'+(W-R0)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="currentColor" opacity=".12"/><text x="'+(L0-5)+'" y="'+(Y(v)+3)+'" text-anchor="end">'+Math.round(v)+'</text>';}
 var d0=new Date(x0),d1=new Date(x1);
 function ds(d){return d.toISOString().slice(2,10);}
 g+='<text x="'+L0+'" y="'+(H-8)+'">'+ds(d0)+'</text><text x="'+(W-R0)+'" y="'+(H-8)+'" text-anchor="end">'+ds(d1)+'</text><text x="'+(L0+4)+'" y="'+(T0+2)+'">'+unit+'</text>';
 series.forEach(function(s,k){var c=PAL[k%7],pts=s.pts.map(function(p){return X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1);}).join(' ');
  g+='<polyline fill="none" stroke="'+c+'" stroke-width="1.8" opacity=".9" points="'+pts+'"/>';
  s.pts.forEach(function(p){g+='<circle cx="'+X(p[0]).toFixed(1)+'" cy="'+Y(p[1]).toFixed(1)+'" r="2.6" fill="'+c+'"><title>'+esc(s.n)+' · '+p[1]+' kg · '+ds(new Date(p[0]))+'</title></circle>';});
  var lp=s.pts[s.pts.length-1];g+='<text x="'+(X(lp[0])+4).toFixed(1)+'" y="'+(Y(lp[1])+3).toFixed(1)+'" style="fill:'+c+'">'+esc(s.n)+'</text>';});
 return '<div class="ln"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Peso por animal">'+g+'</svg></div>';}
function put(sr,id,html){var e=sr.getElementById(id);if(e)e.innerHTML=html;}
function sorted(items){return items.filter(function(i){return i.v>0;}).sort(function(a,b){return b.v-a.v;});}

// ---- ganchos ----
window.__hk={
 L:function(d,r,S,calc,x){
  var sr=document.getElementById('hL').shadowRoot;
  prep(sr,[card('cA','Costo y precio por litro','Cada color es un rubro del costo; la línea punteada es lo que ingresa por litro.',false),card('cB','Reparto del costo',null,false),card('cC','Entradas y salidas del mes',null,false)]);
  var it=sorted(r.items),lt=r.litros;
  put(sr,'cAb',lt>0?stackBar(it,r.total,r.ingTot/lt,'L',lt):'<p class="none">Ingresa vacas en producción y litros por vaca.</p>');
  put(sr,'cBb',r.total>0?donut(it,r.total):'<p class="none">Sin costos para graficar.</p>');
  put(sr,'cCb',cols([
   {n:'Entra',parts:[{n:'Leche',v:r.ingreso,c:PAL[0]},{n:'Terneros',v:r.otros,c:PAL[2]},{n:'Descarte',v:x.descarte,c:PAL[1]}]},
   {n:'Sale',parts:[{n:'Operación',v:r.caja,c:PAL[3]},{n:'Cuotas de deuda',v:x.cuotas,c:PAL[4]}]}],M)+
   '<p class="sub" style="margin:6px 0 0">Flujo del mes: <b style="color:var(--'+(x.entra-x.sale>=0?'pasto':'rojo')+')">'+S$(x.entra-x.sale)+'</b></p>');
  function dl(m){var v=Object.assign({},S);m(v);return calc(v).costL-r.costL;}
  var sn=[{n:'+1 litro por vaca al día',v:dl(function(v){v.lVaca+=1;})},{n:'+$100 por kg de concentrado',v:dl(function(v){v.precioKg+=100;})},{n:'Salario +10%',v:dl(function(v){v.salario*=1.1;})},{n:'Arriendo +10%',v:dl(function(v){v.arriendo*=1.1;})}].filter(function(s){return isFinite(s.v);});
  var se=sr.getElementById('sens');if(se&&!sr.getElementById('sensCh')){var w=el('div','ch');w.id='sensCh';se.after(w);se.style.display='none';}
  put(sr,'sensCh',hbars(sn,function(v){return S$(v)+'/L';}));
 },
 T:function(d,r,S,calc){
  var sr=document.getElementById('hT').shadowRoot;
  prep(sr,[card('cA','Costo y precio por kg','Cada color es un rubro del costo; la línea punteada es el precio de venta promedio.',false),card('cB','Reparto del costo',null,false)]);
  var it=sorted(r.items);
  put(sr,'cAb',r.kg>0?stackBar(it,r.total,r.precio,'kg',r.kg):'<p class="none">Ingresa terneros, pesos y ganancia diaria.</p>');
  put(sr,'cBb',r.total>0?donut(it,r.total):'<p class="none">Sin costos para graficar.</p>');
  function dl(m){var v=Object.assign({},S);m(v);return calc(v).costKg-r.costKg;}
  var sn=[{n:'+100 g/día tras el destete',v:dl(function(v){v.gmS+=100;v.ghS+=100;})},{n:'+1 punto de mortalidad',v:dl(function(v){v.mort+=1;})},{n:'Concentrado +10%',v:dl(function(v){v.pC1*=1.1;v.pC2*=1.1;})},{n:'Ternero al nacer +$100.000',v:dl(function(v){v.vn+=100000;})}].filter(function(s){return isFinite(s.v);});
  var se=sr.getElementById('sens');if(se&&!sr.getElementById('sensCh')){var w=el('div','ch');w.id='sensCh';se.after(w);se.style.display='none';}
  put(sr,'sensCh',hbars(sn,function(v){return S$(v)+'/kg';}));
 },
 P:function(d,PR,dv){
  var sr=document.getElementById('hT').shadowRoot,host=sr.getElementById('vP');
  if(!sr.getElementById('pc1')){var a=card('pc1','Peso de cada animal en el tiempo','Pasa el dedo o el cursor sobre un punto para ver el detalle.',true),b=card('pc2','Ganancia diaria en el último pesaje','Verde: igual o mayor al promedio del lote. Ámbar: menor.',true);var f=host.firstElementChild;f.before(a);a.after(b);}
  var by={};PR.forEach(function(r,i){if(r.a!==''&&r.f&&r.p>0)(by[r.a]=by[r.a]||[]).push({t:Date.parse(r.f),p:r.p,i:i});});
  var names=Object.keys(by).sort(function(x,y){return x.localeCompare(y,'es',{numeric:true});}),ser=[],bars=[];
  names.forEach(function(n){var a=by[n].sort(function(x,y){return x.t-y.t;});ser.push({n:n,pts:a.map(function(q){return [q.t,q.p];})});
   var last=a[a.length-1],o=dv.out[last.i];if(o&&isFinite(o.g))bars.push({n:n,v:o.g});});
  put(sr,'pc1b',lines(ser,'kg'));
  var avg=bars.length?bars.reduce(function(s,b){return s+b.v;},0)/bars.length:0;
  put(sr,'pc2b',bars.length?vbars(bars,function(v){return nf0.format(Math.round(v));},function(r){return r.v<0?PAL[3]:r.v>=avg?PAL[0]:PAL[1];})+'<p class="sub" style="margin:6px 0 0">Promedio del lote: <b>'+nf0.format(Math.round(avg))+' g/día</b></p>':'<p class="none">Se necesitan dos pesajes del mismo animal.</p>');
 },
 V:function(d,VR){
  var sr=document.getElementById('hL').shadowRoot,host=sr.getElementById('vV');
  if(!sr.getElementById('vc1')){var a=card('vc1','Ventas por mes','Últimos 12 meses.',true);host.firstElementChild.after(a);}
  var now=new Date(),rows=[],i;for(i=11;i>=0;i--){var m=new Date(now.getFullYear(),now.getMonth()-i,1);rows.push({k:m.getFullYear()+'-'+('0'+(m.getMonth()+1)).slice(-2),n:['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'][m.getMonth()],v:0});}
  VR.forEach(function(r){var k=(r.f||'').slice(0,7),x=rows.filter(function(q){return q.k===k;})[0];if(x)x.v+=r.l*r.p;});
  var tot=rows.reduce(function(a,q){return a+q.v;},0);
  put(sr,'vc1b',tot>0?vbars(rows,function(v){return v>=1e6?nf1.format(v/1e6)+'M':nf0.format(Math.round(v/1000))+'k';},function(){return PAL[0];}):'<p class="none">Aún no hay ventas en los últimos 12 meses.</p>');
 },
 A:function(d,AN,aDep){
  var sr=document.getElementById('hL').shadowRoot,host=sr.getElementById('vA');
  if(!sr.getElementById('ac1')){var a=card('ac1','Valor en libros por categoría',null,false);host.firstElementChild.after(a);}
  var g={};AN.forEach(function(r){g[r.c]=(g[r.c]||0)+aDep(r).lib;});
  var rows=Object.keys(g).map(function(k){return {n:k,v:g[k]};}).filter(function(r){return r.v>0;}).sort(function(a,b){return b.v-a.v;}),tot=rows.reduce(function(a,r){return a+r.v;},0);
  put(sr,'ac1b',rows.length?donut(rows,tot):'<p class="none">Aún no hay animales registrados.</p>');
 }
};
})();
