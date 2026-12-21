// Íconos de navegación: agrega un símbolo SVG al inicio de los botones del menú, las pestañas y las acciones principales.
// Solo decora: no cambia el texto (el SVG no tiene texto), ni los ids, ni la lógica de ningún botón.
// Si una sección vuelve a dibujar sus botones, el observador les pone el ícono otra vez.
(function(){
var P={
 resumen:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
 bodega:'<path d="M3 21V8.5l9-5 9 5V21"/><path d="M7 21v-8h10v8"/><path d="M7 17h10"/>',
 gota:'<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
 camion:'<path d="M2.5 6h11v10h-11z"/><path d="M13.5 9.5h4l3.5 3.5v3h-7.5"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',
 vaca:'<path d="M8 8.5C6 8.5 5 7 5 4.5"/><path d="M16 8.5c2 0 3-1.5 3-4"/><path d="M8 9.5H4c.4 1.6 1.8 2.5 3.8 2.5"/><path d="M16 9.5h4c-.4 1.6-1.8 2.5-3.8 2.5"/><path d="M8 8h8l-.6 6H8.6z"/><rect x="7.5" y="14" width="9" height="6.5" rx="3.25"/><path d="M10.5 17.3h0M13.5 17.3h0"/>',
 tetero:'<path d="M11 2.5h2l.6 3h-3.2z"/><rect x="8.5" y="5.5" width="7" height="2.5" rx=".8"/><path d="M9 8h6v11a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z"/><path d="M9 12h2.5M9 15.5h2.5"/>',
 pesa:'<circle cx="12" cy="5.5" r="2.5"/><path d="M7 8.5h10l3 12.5H4z"/><path d="M12 13v3.5"/>',
 caja:'<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/>',
 personas:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18 14.8c2 .6 3.3 2.3 3.5 5.2"/>',
 lapiz:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
 ficha:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2.5h6v3H9z"/><path d="M9 11h6M9 15h4"/>',
 basura:'<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
 papelera:'<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8"/><path d="M10 12h4"/>',
 calculadora:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6h8v3.5H8z"/><path d="M8.5 13.5h0M12 13.5h0M15.5 13.5h0M8.5 17.5h0M12 17.5h0M15.5 17.5h0"/>',
 etiqueta:'<path d="M3 12V3.5h8.5l9.5 9.5-8 8z"/><circle cx="7.5" cy="8" r="1.5"/>',
 grafica:'<path d="M4 4v16h16"/><path d="M8.5 16v-4M12.5 16V8M16.5 16v-6"/>',
 ajustes:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
 copo:'<path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>',
 bulto:'<path d="M8 3h8l-1.5 3c3 2 4.5 5 4.5 9a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6c0-4 1.5-7 4.5-9z"/><path d="M9.5 6h5"/>',
 trigo:'<path d="M12 22V7"/><path d="M12 7.5c-2-1-3-3-3-5 2 1 3 3 3 5zM12 7.5c2-1 3-3 3-5-2 1-3 3-3 5z"/><path d="M12 12.5c-2.5-.5-4-2-4.5-4.5 2.5.5 4 2 4.5 4.5zM12 12.5c2.5-.5 4-2 4.5-4.5-2.5.5-4 2-4.5 4.5z"/><path d="M12 17.5c-2.5-.5-4-2-4.5-4.5 2.5.5 4 2 4.5 4.5zM12 17.5c2.5-.5 4-2 4.5-4.5-2.5.5-4 2-4.5 4.5z"/>',
 pastilla:'<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
 frasco:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/>',
 historial:'<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5"/><path d="M3.5 3.5v5h5"/><path d="M12 7.5V12l3 2"/>',
 traslado:'<path d="M4 8h15M15 4l4 4-4 4"/><path d="M20 16H5M9 12l-4 4 4 4"/>',
 deshacer:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
 jeringa:'<g transform="rotate(45 12 12)"><rect x="9" y="6" width="6" height="10" rx="1"/><path d="M12 16v6M9.5 2.5h5M12 2.5V6M9 9.5h2.5M9 12.5h2.5"/></g>'
};
// [selector, ícono, clase de tamaño]. "n" = menú lateral, "s" = botón pequeño.
var REG=[
 ['#nR','resumen','n'],['#nG','bodega','n'],['#nL','gota','n'],['#nE','camion','n'],['#nA','vaca','n'],['#nC','tetero','n'],['#nV','calculadora','n'],['#nT','pesa','n'],['#nI','caja','n'],['#nPm','personas','n'],
 ['#mRen','lapiz','s'],['#mDat','ficha','s'],['#mDel','basura','s'],['#mPap','papelera','s'],
 ['#tC','calculadora',''],['#tV','etiqueta',''],['#tP','pesa',''],
 ['.it [data-tab="toro"]','copo',''],['.it [data-tab="conc"]','bulto',''],['.it [data-tab="forr"]','trigo',''],['.it [data-tab="med"]','pastilla',''],['.it [data-tab="otro"]','frasco',''],['.it [data-tab="mov"]','historial',''],
 ['[data-tro]','traslado',''],['[data-tru]','deshacer',''],['[data-trua]','deshacer',''],['[data-jo]','jeringa','']
];
var SEG={'Resultados':'grafica','Variables':'ajustes'};
var NS='http://www.w3.org/2000/svg';
var CSS='.ico{width:1.1em;height:1.1em;flex:none;vertical-align:-.2em;margin-right:.45em;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}'+
 '.ico.s{display:block;width:15px;height:15px;margin:0 auto 3px}'+
 '.nav button .ico.n{width:20px;height:20px;margin-right:10px;vertical-align:-5px;opacity:.85}'+
 '.nav button.on .ico.n{opacity:1;color:var(--chapeta,#f2c12e)}';
function mk(k,c){var s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');s.setAttribute('class','ico'+(c?' '+c:''));s.innerHTML=P[k];return s;}
function put(b,k,c){var f=b.firstElementChild;if(f&&f.classList&&f.classList.contains('ico'))return;b.insertBefore(mk(k,c),b.firstChild);}
// Algunas secciones redibujan su raíz completa (innerHTML), así que el estilo se revisa en cada pasada.
function styl(r){var t=r===document?document.head:r;if(t.querySelector('style[data-ico]'))return;var st=document.createElement('style');st.setAttribute('data-ico','');st.textContent=CSS;t.appendChild(st);}
function apply(r){styl(r);
 REG.forEach(function(x){var L=r.querySelectorAll(x[0]);for(var i=0;i<L.length;i++)put(L[i],x[1],x[2]);});
 var sg=r.querySelectorAll('.seg button');for(var i=0;i<sg.length;i++){var k=SEG[sg[i].textContent.trim()];if(k)put(sg[i],k,'');}}
var roots=[],busy=false;
function scan(){busy=false;
 ['hL','hT','hA'].forEach(function(id){var h=document.getElementById(id),r=h&&h.shadowRoot;if(r&&roots.indexOf(r)<0){roots.push(r);watch(r);}});
 roots.forEach(apply);}
function later(){if(!busy){busy=true;(window.requestAnimationFrame||setTimeout)(scan);}}
function watch(r){try{new MutationObserver(later).observe(r===document?document.body:r,{childList:true,subtree:true});}catch(e){}}
roots.push(document);watch(document);scan();
setTimeout(scan,300);setTimeout(scan,1500);
})();
