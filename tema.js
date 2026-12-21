// Tema visual común: colores de potrero, letra Archivo con ancho variable y chapetas amarillas para los números de los animales.
// Solo cambia la apariencia. Se aplica al documento y a cada sección con shadow DOM (adoptedStyleSheets va después de los estilos propios, así que manda).
(function(){
var L='--bg:#ecf0e9;--card:#fff;--ink:#15261c;--muted:#56685c;--line:#d3dcd1;--field:#f1f5ee;--pasto:#1f5c38;--on-pasto:#fff;--pasto-bg:#dcebdf;--chapeta:#f2c12e;--monte:#163d27;--rojo:#b42318;--rojo-bg:#fbe4e1;color-scheme:light';
var D='--bg:#0c150f;--card:#142019;--ink:#e6efe7;--muted:#9cb1a3;--line:#253629;--field:#1a2a20;--pasto:#7cd3a0;--on-pasto:#0c150f;--pasto-bg:#1b3a29;--chapeta:#f2c12e;--monte:#08100b;--rojo:#ff8a7a;--rojo-bg:#3a1f1b;color-scheme:dark';
// carne conserva su acento tierra, pero sobre la misma base de la app
var TL='--ac:#8a4b2a;--ok:#2b6a49',TD='--ac:#e0a07a;--ok:#73cf9c';
var TAG='display:inline-block;position:relative;background:var(--chapeta);color:#2a2306;font-weight:800;font-stretch:85%;letter-spacing:.01em;line-height:1;padding:9px 9px 5px;border-radius:46% 46% 7px 7px/34% 34% 7px 7px;box-shadow:inset 0 -2px 0 rgba(0,0,0,.12);font-variant-numeric:tabular-nums';
var HOLE='content:"";position:absolute;top:3px;left:50%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:var(--card);box-shadow:inset 0 1px 1px rgba(0,0,0,.25)';
var H='h1,h2,h3{font-stretch:84%;letter-spacing:-.005em}h1{font-weight:800}h2{font-weight:750}';
var NUM='font-stretch:84%;font-weight:750;letter-spacing:-.01em;font-variant-numeric:tabular-nums';
var FOC=':focus-visible{outline:2px solid var(--pasto);outline-offset:2px}';
var PRI='background:var(--pasto)!important;color:var(--on-pasto)!important;border-color:var(--pasto)!important';

var SHADOW=[
':host{'+L+'}',
'@media (prefers-color-scheme:dark){:host(:not([data-theme="light"])){'+D+'}}',
':host([data-theme="dark"]){'+D+'}',
H,FOC,
'.card{border-radius:16px}',
'.card h2,.card>h2{font-size:1.14rem}',
// cifras grandes y casillas de indicadores
'.big{font-stretch:76%;font-weight:800}',
'.stat b,.k b{'+NUM+';font-size:1.3rem}',
'.stat,.k{background:var(--field);border:1px solid transparent}',
'.hero{border-top:4px solid var(--pasto)}',
// botones
'.btn.pri,.ch.on{'+PRI+'}',
'.btn{background:var(--card);border-color:var(--line)}.btn:hover{border-color:var(--muted)}',
'.add{border-style:solid;border-width:1px;background:var(--pasto-bg)}',
'.tabs button.on{box-shadow:inset 0 -3px 0 var(--pasto),0 1px 2px rgba(0,0,0,.1)}',
'.mini{background:var(--monte);color:#eef5ef}',
// lista de animales: chapeta
'.tg{'+TAG+';font-size:.95rem;min-width:3.1em;text-align:center}',
'.tg::before{'+HOLE+'}',
'.it .sep{font-size:0}.it .nm{margin-left:8px;font-weight:650}',
'.it{padding:9px 6px;border-radius:10px;border-bottom-color:transparent;margin-bottom:2px}',
'.it.on{background:var(--pasto-bg)}',
'h1 .tg{font-size:1.25rem;padding:12px 11px 6px;vertical-align:middle}h1 .sep{font-size:0}h1 .nm{margin-left:10px}',
// alertas y tareas con fondo más limpio
'.btn.sm[data-go]{'+TAG+';border:0;font-size:.82rem;padding:8px 7px 4px}',
'.btn.sm[data-go]::before{'+HOLE+';top:2px;width:4px;height:4px;margin-left:-2px}',
'.hero h1,h3{font-stretch:100%}',
'.al li button{background:var(--card);border-top:1px solid var(--line);border-right:1px solid var(--line);border-bottom:1px solid var(--line)}'
].join('');
var SHADOW_T=':host{'+TL+'}@media (prefers-color-scheme:dark){:host(:not([data-theme="light"])){'+TD+'}}:host([data-theme="dark"]){'+TD+'}';

var DOC=[
':root{'+L+'}',
'@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){'+D+'}}',
':root[data-theme="dark"]{'+D+'}',
FOC,
'#hE h1,#hI h1,#hG h1,#hR h1{font-stretch:84%;font-weight:800;font-size:1.6rem;letter-spacing:-.01em}',
'#hE h2,#hI h2,#hG h2,#hR h2{font-stretch:84%}',
'#hE .ek b{'+NUM+';font-size:1.6rem}',
'#hE .ef label,.if label{text-transform:none;letter-spacing:0;font-size:.8rem;font-weight:650}',
'.rh3{text-transform:none!important;letter-spacing:0!important;font-size:.85rem!important}',
'#hE .eb.p,.it button.on,.ib.p,.gc .pri,.gc .gt button.on,#syncDlg button.pri{'+PRI+'}',
// menú lateral: franja de monte oscuro con marca chapeta en la sección activa
'.nav{background:var(--monte)!important;border-color:transparent!important;color:#dfeae2}',
'.nav .mh{text-transform:none!important;letter-spacing:0!important;font-size:.8rem!important;font-weight:700!important;font-stretch:84%;color:rgba(223,234,226,.55)!important;border-bottom:0!important;padding:10px 12px 0!important}',
'.nav .mg{gap:2px!important;margin-bottom:6px!important}',
'.nav button{background:transparent!important;border:0!important;color:#d3e1d7!important;border-radius:9px!important;font-weight:550!important;position:relative}',
'.nav button:hover{background:rgba(255,255,255,.07)!important;color:#fff!important}',
'.nav button.on{background:rgba(255,255,255,.11)!important;color:#fff!important;font-weight:700!important;box-shadow:inset 4px 0 0 var(--chapeta)}',
'.nav button:focus-visible{outline:2px solid var(--chapeta)!important;outline-offset:1px}',
'.nav .mf label{text-transform:none!important;letter-spacing:0!important;font-size:.8rem!important;font-weight:700!important;color:rgba(223,234,226,.55)!important}',
'.nav .mf select{background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.16)!important;color:#fff!important;font-stretch:84%;font-size:1.1rem!important;font-weight:750!important}',
'.nav .mf select option{color:#15261c;background:#fff}',
'.nav .mfb button{border:1px solid rgba(255,255,255,.16)!important;color:#d3e1d7!important;font-size:.78rem!important;padding:7px 4px!important;text-align:center!important}',
'.nav .mf details,.nav .mf summary{color:rgba(223,234,226,.75)!important}',
'.nav .mf details label{color:#dfeae2!important;font-weight:500!important}',
'#mBtn{font-stretch:84%;font-weight:800!important;background:var(--monte)!important;color:#fff!important;border-color:var(--monte)!important}',
'#syncBtn{box-shadow:0 1px 2px rgba(0,0,0,.08)}',
'#syncToast{background:var(--monte);color:#eef5ef}',
// pantalla de entrada
'.gh{background:var(--monte)!important}',
'.gh::after{display:none}',
'.gl{background:var(--chapeta)!important;border-color:transparent!important;color:#2a2306;border-radius:46% 46% 9px 9px/34% 34% 9px 9px!important}',
'.gk{font-stretch:80%;font-weight:800;font-size:clamp(2rem,3.4vw,2.9rem)!important;line-height:1.02!important;letter-spacing:-.015em}',
'.gf i{background:rgba(255,255,255,.07)!important;border-color:rgba(255,255,255,.12)!important}',
'.gc h1,.gc h2{font-stretch:84%;font-weight:800}',
'@media (prefers-reduced-motion:reduce){*{transition:none!important}}'
].join('');

function sheet(t){try{var s=new CSSStyleSheet();s.replaceSync(t);return s;}catch(e){return null;}}
var sS=sheet(SHADOW),sT=sheet(SHADOW_T),sD=sheet(DOC);
if(!sS||!sD||!('adoptedStyleSheets' in Document.prototype))return; // navegador viejo: se queda con el diseño anterior
document.adoptedStyleSheets=document.adoptedStyleSheets.concat([sD]);
var att=Element.prototype.attachShadow;
Element.prototype.attachShadow=function(o){var r=att.call(this,o),el=this;
 // los estilos propios de la sección van con <style> dentro; el tema se adopta después para ganar
 try{r.adoptedStyleSheets=r.adoptedStyleSheets.concat(el.id==='hT'?[sS,sT]:[sS]);}catch(e){}
 return r;};
})();
