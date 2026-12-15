// Menu lateral: dos rubros (ganaderia de leche / ganaderia de carne). Mueve los botones existentes sin cambiar su logica.
(function(){
var nav=document.querySelector('.nav'),nL=document.getElementById('nL'),nT=document.getElementById('nT'),nA=document.getElementById('nA'),nC=document.getElementById('nC');
if(!nav||!nL||!nT)return;
nav.setAttribute('aria-label','Secciones');
nL.textContent='Costeo lechería';if(nA)nA.textContent='Animales adultos';nT.textContent='Costeo carne';
function grp(t,btns){var g=document.createElement('div');g.className='mg';var h=document.createElement('div');h.className='mh';h.textContent=t;g.appendChild(h);btns.forEach(function(b){if(b)g.appendChild(b);});return g;}
var gl=grp('Ganadería de leche',[nL,nA,nC]),gc=grp('Ganadería de carne',[nT]);
nav.appendChild(gl);nav.appendChild(gc);
var css='.mg{display:contents}.mh{display:none}'+
'@media (min-width:900px){body{padding-left:236px!important;padding-bottom:0!important}'+
'.nav{position:fixed!important;top:0!important;bottom:0!important;left:0!important;right:auto!important;width:236px;flex-direction:column!important;justify-content:flex-start!important;align-items:stretch;gap:6px!important;padding:60px 12px 16px!important;border:0!important;border-right:1px solid var(--line)!important;overflow:auto;z-index:25}'+
'.nav button{flex:none!important;width:100%;text-align:left;padding:10px 12px!important}'+
'.mg{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}.mg[hidden]{display:none}'+
'.mh{display:block;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:6px 4px 2px;border-bottom:1px solid var(--line);margin-bottom:2px}'+
'#mBtn{display:none!important}}'+
'@media (max-width:899px){body{padding-bottom:0!important}'+
'.nav{position:fixed!important;top:0!important;bottom:0!important;left:0!important;right:auto!important;width:min(82vw,290px);flex-direction:column!important;align-items:stretch;gap:6px!important;padding:64px 12px 16px!important;border:0!important;border-right:1px solid var(--line)!important;overflow:auto;transform:translateX(-102%);transition:transform .2s;z-index:40;box-shadow:none}'+
'.nav.open{transform:none;box-shadow:0 0 0 100vmax rgba(0,0,0,.35)}'+
'.nav button{flex:none!important;width:100%;text-align:left;padding:12px!important}'+
'.mg{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}.mg[hidden]{display:none}'+
'.mh{display:block;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:6px 4px 2px;border-bottom:1px solid var(--line)}'+
'#mBtn{position:fixed;top:10px;left:10px;z-index:45;font:inherit;font-weight:700;font-size:.9rem;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:8px 12px;cursor:pointer}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var mb=document.createElement('button');mb.type='button';mb.id='mBtn';mb.textContent='☰ Menú';mb.setAttribute('aria-expanded','false');document.body.appendChild(mb);
function close(){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');}
mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);});
nav.addEventListener('click',function(e){if(e.target.closest('button'))close();});
document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
function sync(){gl.hidden=nL.style.display==='none';}
try{new MutationObserver(sync).observe(nL,{attributes:true,attributeFilter:['style']});}catch(e){}
sync();
})();
