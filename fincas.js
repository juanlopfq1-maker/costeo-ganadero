// Varias fincas: cada finca guarda sus datos con su propio sufijo en localStorage. La primera (f1) usa los nombres de siempre.
(function(){
var P=Storage.prototype,g=P.getItem,s=P.setItem,r=P.removeItem,ls=window.localStorage,DEF='f1';
var L=[{id:DEF,n:'Finca Triángulo'}];
try{var x=JSON.parse(g.call(ls,'fincas_v1'));if(Array.isArray(x)&&x.length&&x[0].id===DEF)L=x;}catch(e){}
if(L.every(function(f){return f.x;}))L[0].x=0;
var act=g.call(ls,'finca_activa')||DEF;if(!L.some(function(f){return f.id===act&&!f.x;}))act=L.filter(function(f){return !f.x;})[0].id;
var base=['costeo_lecheria_v1','costeo_ternos_v1','ventas_animales_v1','animales_dep_v1','pesajes_ternos_v1','hojas_vida_v1','crias_cfg_v1','inventario_v1','finca_perfil_v1','entregas_leche_v1','costeo_levante_v1'],map={};
base.forEach(function(k){map[k]=1;map['ts_'+k]=1;map['srv_'+k]=1;});['sync_fid','sync_rol','sync_perm','sync_last'].forEach(function(k){map[k]=1;});
function nm(k,id){return (id!==DEF&&map[k])?k+'@'+id:k;}
P.getItem=function(k){return g.call(this,this===ls?nm(k,act):k);};
P.setItem=function(k,v){return s.call(this,this===ls?nm(k,act):k,v);};
P.removeItem=function(k){return r.call(this,this===ls?nm(k,act):k);};
function nk(n){return String(n==null?'':n).trim().toLowerCase();}
function save(){s.call(ls,'fincas_v1',JSON.stringify(L));}
function cur(){return L.filter(function(f){return f.id===act;})[0]||L[0];}
var PK='finca_perfil_v1',DEP=['Amazonas','Antioquia','Arauca','Atlántico','Bogotá D.C.','Bolívar','Boyacá','Caldas','Caquetá','Casanare','Cauca','Cesar','Chocó','Córdoba','Cundinamarca','Guainía','Guaviare','Huila','La Guajira','Magdalena','Meta','Nariño','Norte de Santander','Putumayo','Quindío','Risaralda','San Andrés','Santander','Sucre','Tolima','Valle del Cauca','Vaupés','Vichada'];
function ex(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function pfld(i,l,v,x,w){return '<div style="grid-column:span '+(w||1)+'"><label for="pf_'+i+'" style="display:block;font-size:.8rem;margin:8px 0 3px">'+l+'</label><input id="pf_'+i+'" value="'+ex(v)+'" '+(x||'')+' style="width:100%;box-sizing:border-box"></div>';}
window.__fz={
 perfil:function(){try{return JSON.parse(g.call(ls,nm(PK,act)))||{};}catch(e){return {};}},
 setPerfil:function(p){s.call(ls,nm(PK,act),JSON.stringify(p));},
 perfilForm:function(v){v=v||{};return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 10px">'+pfld('n','Nombre de la finca *',v.n,'maxlength="40" autocomplete="off" placeholder="Ej.: Finca La Esperanza"',2)+pfld('dep','Departamento',v.dep,'list="pf_dl" autocomplete="off"')+'<datalist id="pf_dl">'+DEP.map(function(d){return '<option value="'+d+'">';}).join('')+'</datalist>'+pfld('mun','Municipio',v.mun,'autocomplete="off"')+pfld('ver','Vereda o sector',v.ver,'autocomplete="off"')+pfld('ha','Hectáreas',v.ha,'type="number" min="0" step="0.1" inputmode="decimal"')+'<div><label for="pf_act" style="display:block;font-size:.8rem;margin:8px 0 3px">Actividad principal</label><select id="pf_act" style="width:100%;box-sizing:border-box;height:42px;border-radius:10px;border:1px solid transparent;background:var(--field,#eff1ee);color:inherit;font:inherit;padding:0 10px">'+['','Leche','Doble propósito','Cría y levante','Ceba','Otra'].map(function(o){return '<option'+(v.act===o?' selected':'')+'>'+o+'</option>';}).join('')+'</select></div>'+pfld('an','Animales (aprox.)',v.an,'type="number" min="0" step="1" inputmode="numeric"')+pfld('tel','Teléfono de contacto',v.tel,'type="tel" autocomplete="off"')+pfld('nota','Cómo llegar o notas',v.nota,'maxlength="200" autocomplete="off"',2)+'</div>';},
 perfilRead:function(r){var o={};['n','dep','mun','ver','ha','act','an','tel','nota'].forEach(function(k){var e=r.querySelector('#pf_'+k);o[k]=e?String(e.value).trim():'';if(!o[k])delete o[k];});return o;},
 list:function(){return L.filter(function(f){return !f.x;});},act:function(){return act;},name:function(){return cur().n;},isDef:function(){return act===DEF;},
 add:function(n){var id='f'+Date.now().toString(36);L.push({id:id,n:n});save();s.call(ls,'finca_activa',id);try{sessionStorage.setItem('lp_skip','1');}catch(e){}location.reload();},
 rename:function(n){cur().n=n;save();},
 mods:function(id){var x=L.filter(function(f){return f.id===(id||act);})[0]||L[0];return Object.assign({l:1,c:1,t:1},x.m||{});},
 setMod:function(k,v,id){var x=L.filter(function(f){return f.id===(id||act);})[0]||L[0];x.m=Object.assign({l:1,c:1,t:1},x.m||{});x.m[k]=v?1:0;save();},
 all:function(){return base.concat(base.map(function(k){return 'ts_'+k;}),base.map(function(k){return 'srv_'+k;}),['sync_fid','sync_rol','sync_perm','sync_last']);},
 snap:function(id){var o={};this.all().forEach(function(k){var v=g.call(ls,nm(k,id));if(v!=null)o[k]=v;});return o;},
 hidden:function(){try{return JSON.parse(g.call(ls,'fincas_ocultas_v1'))||[];}catch(e){return [];}},
 hidN:function(){try{return JSON.parse(g.call(ls,'fincas_ocultas_n_v1'))||[];}catch(e){return [];}},
 isHidN:function(n){return this.hidN().indexOf(nk(n))>=0;},
 hideN:function(n,on){var k=nk(n);if(!k)return;var h=this.hidN().filter(function(x){return x!==k;});if(on)h.push(k);s.call(ls,'fincas_ocultas_n_v1',JSON.stringify(h));},
 delQ:function(){try{return JSON.parse(g.call(ls,'fincas_borrar_nube_v1'))||[];}catch(e){return [];}},
 setDelQ:function(q){if(q.length)s.call(ls,'fincas_borrar_nube_v1',JSON.stringify(q));else r.call(ls,'fincas_borrar_nube_v1');},
 marks:function(){try{return JSON.parse(g.call(ls,'fincas_marca_nube_v1'))||{};}catch(e){return {};}},
 setMarks:function(m){if(Object.keys(m).length)s.call(ls,'fincas_marca_nube_v1',JSON.stringify(m));else r.call(ls,'fincas_marca_nube_v1');},
 mark:function(c,rol,on){if(!c||(rol&&rol!=='dueno'))return;var m=this.marks();m[c]=!!on;this.setMarks(m);},
 drop:function(id){this.all().forEach(function(k){r.call(ls,nm(k,id));});if(id===DEF)L[0]={id:DEF,n:L[0].n,x:1};else L=L.filter(function(f){return f.id!==id;});var v=L.filter(function(f){return !f.x;});if(!v.length){L[0].x=0;v=[L[0]];}save();if(!v.some(function(f){return f.id===act;})){act=v[0].id;s.call(ls,'finca_activa',act);}},
 hide:function(c,on){if(!c)return;var h=this.hidden().filter(function(x){return x!==c;});if(on)h.push(c);s.call(ls,'fincas_ocultas_v1',JSON.stringify(h));},
 adopt:function(n,c,ro){var id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);L.push({id:id,n:n});save();s.call(ls,nm('sync_fid',id),c);s.call(ls,nm('sync_rol',id),ro||'dueno');return id;},
 del:function(id){var self=this;if(self.list().length<2||!L.some(function(f){return f.id===id&&!f.x;}))return false;self.hide(g.call(ls,nm('sync_fid',id)),1);self.mark(g.call(ls,nm('sync_fid',id)),g.call(ls,nm('sync_rol',id)),1);self.hideN((L.filter(function(f){return f.id===id;})[0]||{}).n,1);self.all().forEach(function(k){r.call(ls,nm(k,id));});if(id===DEF)L[0]={id:DEF,n:L[0].n,x:1};else L=L.filter(function(f){return f.id!==id;});save();if(id===act){s.call(ls,'finca_activa',L.filter(function(f){return !f.x;})[0].id);try{sessionStorage.setItem('lp_skip','1');}catch(e){}location.reload();}return true;},
 back:function(f,o){this.hide(o&&o.sync_fid,0);this.mark(o&&o.sync_fid,o&&o.sync_rol,0);this.hideN(f&&f.n,0);var i=L.map(function(x){return x.id;}).indexOf(f.id);if(i<0)L.push(f);else if(L[i].x)L[i]=f;save();Object.keys(o).forEach(function(k){s.call(ls,nm(k,f.id),o[k]);});},
 peek:function(id,k){return g.call(ls,nm(k,id));},
 poke:function(id,k,v){s.call(ls,nm(k,id),v);},
 go:function(id){if(id===act)return;s.call(ls,'finca_activa',id);try{sessionStorage.setItem('lp_skip','1');}catch(e){}location.reload();},
 linked:function(){var o=[];L.forEach(function(f){var v=g.call(ls,nm('sync_fid',f.id));if(v)o.push(v);});return o;},
 wipeAll:function(){L.forEach(function(f){base.concat(base.map(function(k){return 'ts_'+k;}),base.map(function(k){return 'srv_'+k;}),['sync_fid','sync_rol','sync_perm','sync_last']).forEach(function(k){r.call(ls,nm(k,f.id));});});r.call(ls,'fincas_v1');r.call(ls,'finca_activa');r.call(ls,'fincas_ocultas_n_v1');L=[{id:DEF,n:'Finca Triángulo'}];act=DEF;}
};
})();
