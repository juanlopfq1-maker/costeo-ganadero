// Varias fincas: cada finca guarda sus datos con su propio sufijo en localStorage. La primera (f1) usa los nombres de siempre.
(function(){
var P=Storage.prototype,g=P.getItem,s=P.setItem,r=P.removeItem,ls=window.localStorage,DEF='f1';
var L=[{id:DEF,n:'Finca Triángulo'}];
try{var x=JSON.parse(g.call(ls,'fincas_v1'));if(Array.isArray(x)&&x.length&&x[0].id===DEF)L=x;}catch(e){}
var act=g.call(ls,'finca_activa')||DEF;if(!L.some(function(f){return f.id===act;}))act=DEF;
var base=['costeo_lecheria_v1','costeo_ternos_v1','ventas_animales_v1','animales_dep_v1','pesajes_ternos_v1','hojas_vida_v1','crias_cfg_v1','inventario_v1'],map={};
base.forEach(function(k){map[k]=1;map['ts_'+k]=1;});['sync_fid','sync_rol','sync_last'].forEach(function(k){map[k]=1;});
function nm(k,id){return (id!==DEF&&map[k])?k+'@'+id:k;}
P.getItem=function(k){return g.call(this,this===ls?nm(k,act):k);};
P.setItem=function(k,v){return s.call(this,this===ls?nm(k,act):k,v);};
P.removeItem=function(k){return r.call(this,this===ls?nm(k,act):k);};
function save(){s.call(ls,'fincas_v1',JSON.stringify(L));}
function cur(){return L.filter(function(f){return f.id===act;})[0]||L[0];}
window.__fz={
 list:function(){return L.slice();},act:function(){return act;},name:function(){return cur().n;},isDef:function(){return act===DEF;},
 add:function(n){var id='f'+Date.now().toString(36);L.push({id:id,n:n});save();s.call(ls,'finca_activa',id);try{sessionStorage.setItem('lp_skip','1');}catch(e){}location.reload();},
 rename:function(n){cur().n=n;save();},
 mods:function(id){var x=L.filter(function(f){return f.id===(id||act);})[0]||L[0];return Object.assign({l:1,c:1,t:1},x.m||{});},
 setMod:function(k,v,id){var x=L.filter(function(f){return f.id===(id||act);})[0]||L[0];x.m=Object.assign({l:1,c:1,t:1},x.m||{});x.m[k]=v?1:0;save();},
 all:function(){return base.concat(base.map(function(k){return 'ts_'+k;}),['sync_fid','sync_rol','sync_last']);},
 snap:function(id){var o={};this.all().forEach(function(k){var v=g.call(ls,nm(k,id));if(v!=null)o[k]=v;});return o;},
 hidden:function(){try{return JSON.parse(g.call(ls,'fincas_ocultas_v1'))||[];}catch(e){return [];}},
 hide:function(c,on){if(!c)return;var h=this.hidden().filter(function(x){return x!==c;});if(on)h.push(c);s.call(ls,'fincas_ocultas_v1',JSON.stringify(h));},
 adopt:function(n,c,ro){var id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);L.push({id:id,n:n});save();s.call(ls,nm('sync_fid',id),c);s.call(ls,nm('sync_rol',id),ro||'dueno');return id;},
 del:function(id){if(id===DEF)return false;var self=this;self.hide(g.call(ls,nm('sync_fid',id)),1);self.all().forEach(function(k){r.call(ls,nm(k,id));});L=L.filter(function(f){return f.id!==id;});save();if(id===act){s.call(ls,'finca_activa',DEF);try{sessionStorage.setItem('lp_skip','1');}catch(e){}location.reload();}return true;},
 back:function(f,o){this.hide(o&&o.sync_fid,0);if(!L.some(function(x){return x.id===f.id;}))L.push(f);save();Object.keys(o).forEach(function(k){s.call(ls,nm(k,f.id),o[k]);});},
 peek:function(id,k){return g.call(ls,nm(k,id));},
 poke:function(id,k,v){s.call(ls,nm(k,id),v);},
 go:function(id){if(id===act)return;s.call(ls,'finca_activa',id);try{sessionStorage.setItem('lp_skip','1');}catch(e){}location.reload();},
 linked:function(){var o=[];L.forEach(function(f){var v=g.call(ls,nm('sync_fid',f.id));if(v)o.push(v);});return o;},
 wipeAll:function(){L.forEach(function(f){base.concat(base.map(function(k){return 'ts_'+k;}),['sync_fid','sync_rol','sync_last']).forEach(function(k){r.call(ls,nm(k,f.id));});});r.call(ls,'fincas_v1');r.call(ls,'finca_activa');r.call(ls,'fincas_ocultas_v1');}
};
})();
