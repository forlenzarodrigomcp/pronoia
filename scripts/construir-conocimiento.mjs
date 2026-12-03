// PRONOIA · capa de conocimiento consolidado (data/conocimiento-consolidado.json).
//
// No es una segunda base: se regenera siempre desde las bases originales y desde las fichas curadas
// de data/conocimiento/fichas-curadas.md. Los cálculos son deterministas y reproducibles; la prueba
// tests/conocimiento.test.mjs comprueba que el archivo publicado coincide con una nueva generación
// y que cada cifra de las fichas curadas existe en el material publicado.
//
// Uso: node scripts/construir-conocimiento.mjs        (escribe el JSON)
//      node scripts/construir-conocimiento.mjs --check (falla si el JSON está desactualizado)
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,resolve,join} from 'node:path';

const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export const INPUTS={
 html:'index.html',
 series:'data/series-estadisticas-tdf.json',
 census:'data/censo2022-tdf.json',
 radios:'data/poblacion-radios-2022.json',
 crosswalk:'data/barrios-radios-2022.json',
 national:'data/gestion-nacional.json',
 normativa:'data/normativa-tdf.json',
 bank:'data/banco-legislativo-federal.json',
 agenda:'data/agenda-fueguina.json',
 curated:'data/conocimiento/fichas-curadas.md'
};
export const OUTPUT='data/conocimiento-consolidado.json';

// ---------- formato es-AR ----------
const nf=(v,d=0)=>new Intl.NumberFormat('es-AR',{maximumFractionDigits:d,minimumFractionDigits:0}).format(v);
const pct=(v,d=1)=>new Intl.NumberFormat('es-AR',{maximumFractionDigits:d,minimumFractionDigits:d}).format(v)+' %';
// Igual que el mapa electoral: entre 1 y 2 decimales.
const pctE=v=>v.toLocaleString('es-AR',{minimumFractionDigits:1,maximumFractionDigits:2})+' %';
const signed=(v,d=1)=>(v>0?'+':'')+new Intl.NumberFormat('es-AR',{maximumFractionDigits:d}).format(v);
const title=s=>s.toLowerCase().replace(/(^|[\s(·-])([a-záéíóúñ])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(De|Del|La|Las|Los|Y)\b/g,w=>w.toLowerCase());

const PLACE={ush:'Ushuaia',rg:'Río Grande',tol:'Tolhuin',prov:'Tierra del Fuego',ant:'Antártida Argentina'};
const PLACE_TERMS={ush:['ushuaia'],rg:['rio grande','riograndense','margen sur'],tol:['tolhuin'],prov:['tierra del fuego','provincia','fueguino','fueguina','tdf'],ant:['antartida','base antartica']};
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const placeKey=name=>({'Ushuaia':'ush','USHUAIA':'ush','Río Grande':'rg','RÍO GRANDE':'rg','Tolhuin':'tol','TOLHUIN':'tol','ANTÁRTIDA ARGENTINA':'ant'})[name];

function ficha(f){
 const texto=Array.isArray(f.texto)?f.texto.join('\n'):f.texto;
 return {id:f.id,tipo:f.tipo,titulo:f.titulo,areas:f.areas||[],territorio:f.territorio||['prov'],
  terminos:[...new Set((f.terminos||[]).map(t=>t.trim()).filter(Boolean))],preguntas:f.preguntas||[],
  texto,fuentes:f.fuentes||'',periodo:f.periodo||'',seccion:f.seccion||'',uso:f.uso||'factual',origen:f.origen||'calculado'};
}

// ---------- Censo 2022 por departamento y localidad ----------
const CENSUS_TERMS={
 'Población en hogares familiares':['poblacion','habitantes','cuanta gente','personas'],
 'Personas de 0 a 17 años':['jovenes','chicos','niños','menores','infancia','adolescentes'],
 'Personas de 18 a 29 años':['jovenes adultos'],
 'Personas de 65 años y más':['adultos mayores','jubilados','ancianos','vejez'],
 'Hogares con NBI':['nbi','necesidades basicas insatisfechas','pobreza estructural'],
 'Hacinamiento (más de 2 personas por cuarto)':['hacinamiento'],
 'Hacinamiento crítico (más de 3 por cuarto)':['hacinamiento critico'],
 'Hogares inquilinos':['alquilan','alquiler','inquilinos'],
 'Hogares propietarios':['propietarios','casa propia'],
 'Sin agua de red pública para beber y cocinar':['agua potable','agua de red'],
 'Sin cloaca':['cloacas','cloaca','saneamiento'],
 'Garrafa o leña como combustible principal de cocina':['garrafa','leña'],
 'Secundaria completa o más (18 años y más)':['secundaria completa','nivel educativo','terminaron la secundaria'],
 'Obra social o prepaga (incluye PAMI)':['obra social','prepaga','cobertura de salud'],
 'Solo salud pública':['hospital publico','sistema publico','sin cobertura'],
 'Programas o planes estatales de salud':['planes estatales de salud']
};
function censusAggregate(features,ind){
 const valid=features.map(f=>f.stats?.[ind.table]).filter(t=>t&&Number.isFinite(t[ind.n])&&(ind.d===null||Number.isFinite(t[ind.d])&&t[ind.d]>0));
 const n=valid.reduce((a,t)=>a+t[ind.n],0);
 if(ind.d===null)return {value:n,text:nf(n)};
 const d=valid.reduce((a,t)=>a+t[ind.d],0);
 return {value:100*n/d,text:pct(100*n/d),n,d};
}
function censusFichas(census,radios,crosswalk,population){
 const out=[],deps=['Ushuaia','Río Grande','Tolhuin'];
 const inds=census.indicators.filter(i=>i.d!=='area');
 const byDep=Object.fromEntries([...deps,null].map(dep=>[dep?placeKey(dep):'prov',Object.fromEntries(inds.map(i=>[i.label,censusAggregate(census.features.filter(f=>!dep||f.department===dep),i)]))]));
 // Indicadores de localidad (viviendas particulares, REDATAM) agregados por ciudad.
 const radioInd=radios.indicators.filter(i=>i.d!==null);
 const cityOf=code=>{const loc=radios.radios[code]?.loc||{};const k=Object.keys(loc).find(x=>/USHUAIA|R[IÍ]O GRANDE|TOLHUIN/i.test(x));return k?placeKey(title(k).replace('Rio','Río')):null;};
 const cityRadios={ush:[],rg:[],tol:[]};
 for(const code of Object.keys(radios.radios)){const c=cityOf(code);if(c)cityRadios[c].push(code);}
 const radioAgg=(codes,ind)=>{let n=0,d=0;for(const c of codes){const r=radios.radios[c].r;if(Number.isFinite(r[ind.n])&&Number.isFinite(r[ind.d])&&r[ind.d]>0){n+=r[ind.n];d+=r[ind.d];}}return d?{value:100*n/d,text:pct(100*n/d),n,d}:null;};
 const allRadios=Object.keys(radios.radios);
 const byCity=Object.fromEntries([...Object.entries(cityRadios),['prov',allRadios]].map(([k,codes])=>[k,Object.fromEntries(radioInd.map(i=>[i.label,radioAgg(codes,i)]))]));
 // Perfil censal por departamento.
 for(const key of ['ush','rg','tol','prov']){
  const dep=byDep[key],city=byCity[key];
  const name=PLACE[key];
  const lines=[(key==='prov'?'Tierra del Fuego':'Departamento '+name)+' · Censo 2022 (INDEC, hogares familiares, procesamiento de Poblaciones por radio censal).',
   ...(population[key]?['Población total del '+(key==='prov'?'total provincial':'departamento')+' (resultado definitivo, incluye viviendas colectivas): '+population[key]+' habitantes.']:[]),
   ...inds.map(i=>'- '+i.label+': '+dep[i.label].text+(i.d===null?'':' ('+nf(dep[i.label].n)+' de '+nf(dep[i.label].d)+')')),
   (key==='prov'?'Toda la provincia':'Ciudad de '+name)+' · localidad censal (viviendas particulares, REDATAM):',
   ...radioInd.filter(i=>city[i.label]).map(i=>'- '+i.label+': '+city[i.label].text+' ('+nf(city[i.label].n)+' de '+nf(city[i.label].d)+')'),
   'Límites: el departamento incluye zona rural; la localidad censal no equivale al ejido municipal. Departamento y ciudad son universos distintos: no mezclar sus porcentajes.'];
  out.push(ficha({id:'censo-perfil-'+key,tipo:'perfil',titulo:'Censo 2022 · '+(key==='prov'?'Tierra del Fuego':name)+': población, hogares, vivienda, servicios, educación y salud',
   areas:['poblacion','vivienda','social','salud','educacion'],territorio:[key],
   terminos:['censo','censo 2022','habitantes','poblacion','hogares','perfil','panorama','recorrida','datos basicos','indicadores',...Object.values(CENSUS_TERMS).flat(),'desocupacion censal','gas de red','casilla','rancho','ipmh','privacion'],
   preguntas:['¿Cuántos habitantes tiene '+name+'?','¿Cómo es '+name+' según el censo?','¿Qué porcentaje de hogares de '+name+' no tiene cloacas?'],
   texto:lines,fuentes:'INDEC, Censo 2022; Poblaciones (CC BY 4.0) y REDATAM, según el visor censal de PRONOIA',periodo:'Censo 2022',seccion:'perfil-sociodemografico'}));
 }
 // Comparación entre ciudades (departamentos y localidades censales), en dos fichas temáticas.
 const groups=[
  {id:'poblacion',titulo:'población, edades, educación y salud',re:/Población|Personas|^Hogares$|Secundaria|Primaria|Asistencia|Obra social|Programas|Solo salud/,radio:/Personas de/,
   terminos:['poblacion','habitantes','mas poblada','jovenes','menores','adultos mayores','educacion','secundaria','asistencia escolar','obra social','cobertura de salud','hospital publico','prepaga']},
  {id:'vivienda',titulo:'vivienda, servicios, pobreza estructural y trabajo',re:/NBI|Hacinamiento|inquilinos|propietarios|agua|cloaca|cielorraso|Garrafa/i,radio:/Viviendas|vivienda|Gas|desagüe|IPMH|Calidad|Tasa/,
   terminos:['nbi','necesidades basicas insatisfechas','pobreza estructural','hacinamiento','inquilinos','alquilan','alquiler','propietarios','agua de red','cloacas','gas de red','casillas','ranchos','ipmh','desocupacion censal','desempleo','viviendas deshabitadas']}
 ];
 for(const grp of groups){
  const lines=['Comparación entre departamentos · Censo 2022 (Ushuaia / Río Grande / Tolhuin / provincia). Porcentajes sobre el universo de cada indicador.'];
  if(grp.id==='poblacion')lines.push('- Población total (resultado definitivo): Ushuaia '+population.ush+' · Río Grande '+population.rg+' · Tolhuin '+population.tol+' · provincia '+population.prov+' · mayor valor: Río Grande');
  for(const i of inds.filter(i=>grp.re.test(i.label))){
   const vals=deps.map(d=>byDep[placeKey(d)][i.label]);
   const max=deps[vals.reduce((b,v,k)=>v.value>vals[b].value?k:b,0)];
   lines.push('- '+i.label+': Ushuaia '+vals[0].text+' · Río Grande '+vals[1].text+' · Tolhuin '+vals[2].text+' · provincia '+byDep.prov[i.label].text+' · mayor valor: '+max);
  }
  for(const i of radioInd.filter(i=>grp.radio.test(i.label))){
   const vals=['ush','rg','tol'].map(k=>byCity[k][i.label]);if(vals.some(v=>!v))continue;
   lines.push('- '+i.label+' (ciudades, viviendas particulares): Ushuaia '+vals[0].text+' · Río Grande '+vals[1].text+' · Tolhuin '+vals[2].text);
  }
  lines.push('Límites: valores censales de 2022; los departamentos incluyen zona rural. No equivalen a barrios ni a circuitos electorales.');
  out.push(ficha({id:'censo-comparacion-'+grp.id,tipo:'comparacion',titulo:'Comparación entre Ushuaia, Río Grande y Tolhuin · Censo 2022: '+grp.titulo,
   areas:grp.id==='poblacion'?['poblacion','educacion','salud']:['vivienda','social','economia'],territorio:['ush','rg','tol','prov'],
   terminos:['comparar','comparacion','diferencia','ciudades','las tres ciudades','cual tiene mas','cual tiene menos','versus','entre',...grp.terminos],
   preguntas:grp.id==='poblacion'?['¿Qué ciudad tiene más población?']:['¿Qué ciudad tiene más necesidades básicas insatisfechas?','¿Qué ciudad tiene más inquilinos?'],
   texto:lines,fuentes:'INDEC, Censo 2022; Poblaciones y REDATAM',periodo:'Censo 2022',seccion:'perfil-sociodemografico'}));
 }
 // Rankings de radios por ciudad: indicadores de déficit, con barrios de referencia.
 const radioBarrios={};
 for(const b of crosswalk.barrios){
  if(!b.radios?.length||b.clase==='sin_delimitacion')continue;
  const main=b.radios.reduce((x,y)=>y.delBarrio>x.delBarrio?y:x);
  if(main.delBarrio<0.5)continue;
  const list=radioBarrios[main.radio]??=[],name=b.nombre+(b.tipo.includes('Barrio Informal')?' (informal)':'');
  const k=x=>x.normalize('NFD').replace(/[^A-Za-z0-9]/g,'').toLowerCase().replace('informal','');
  if(!list.some(x=>k(x)===k(name)))list.push(name);
 }
 const cRadio=Object.fromEntries(census.features.map(f=>[f.code,f]));
 const rankDefs=[
  {label:'Sin cloaca',terms:['cloacas','cloaca','desague','saneamiento','pozo ciego'],src:'censo',key:'Sin cloaca'},
  {label:'Sin agua de red pública para beber y cocinar',terms:['agua de red','agua potable','agua'],src:'censo',key:'Sin agua de red pública para beber y cocinar'},
  {label:'Hogares con NBI',terms:['nbi','necesidades basicas','pobreza estructural','vulnerables','pobres'],src:'censo',key:'Hogares con NBI'},
  {label:'Hacinamiento (más de 2 personas por cuarto)',terms:['hacinamiento','hacinados'],src:'censo',key:'Hacinamiento (más de 2 personas por cuarto)'},
  {label:'Sin gas de red para cocinar',terms:['gas de red','gas natural','sin gas','garrafa'],src:'radios',key:'Gas de red como combustible principal para cocinar',invert:true},
  {label:'Viviendas ocupadas de tipo casilla o rancho',terms:['casillas','ranchos','casilla','rancho','vivienda precaria','precarias'],src:'radios',key:'Viviendas ocupadas de tipo casilla o rancho'},
  {label:'Privación convergente (IPMH)',terms:['ipmh','privacion','privacion convergente','vulnerabilidad','carencias'],src:'radios',key:'Privación convergente (IPMH)'},
  {label:'Tasa de desocupación (censal)',terms:['desocupacion','desempleo','sin trabajo','desocupados'],src:'radios',key:'Tasa de desocupación'},
  {label:'Solo salud pública',terms:['hospital publico','solo salud publica','sin obra social','cobertura de salud'],src:'censo',key:'Solo salud pública'}
 ];
 for(const key of ['ush','rg','tol']){
  const name=PLACE[key];
  for(const def of rankDefs){
   const rows=[];
   for(const code of cityRadios[key]){
    let value,n,d;
    if(def.src==='censo'){
     const ind=census.indicators.find(i=>i.label===def.key),t=cRadio[code]?.stats?.[ind.table];
     if(!t||!Number.isFinite(t[ind.n])||!(t[ind.d]>0))continue;n=t[ind.n];d=t[ind.d];
    }else{
     const ind=radios.indicators.find(i=>i.label===def.key),r=radios.radios[code].r;
     if(!Number.isFinite(r[ind.n])||!(r[ind.d]>0))continue;n=def.invert?r[ind.d]-r[ind.n]:r[ind.n];d=r[ind.d];
    }
    if(d<30)continue;
    rows.push({code,value:100*n/d,n,d});
   }
   rows.sort((a,b)=>b.value-a.value||b.n-a.n||a.code.localeCompare(b.code));
   const top=rows.slice(0,6);
   const unit=def.src==='censo'?(def.key==='Solo salud pública'?'personas':'hogares'):/Viviendas/.test(def.key)?'viviendas':/desocupaci/.test(def.key)?'personas activas':'hogares';
   const total=rows.reduce((a,r)=>({n:a.n+r.n,d:a.d+r.d}),{n:0,d:0});
   out.push(ficha({id:'ranking-'+key+'-'+slug(def.key),tipo:'ranking',
    titulo:'Radios censales de '+name+' con mayor proporción de: '+def.label.toLowerCase()+' · Censo 2022',
    areas:/desocupaci/.test(def.key)?['economia']:/salud/i.test(def.key)?['salud']:['vivienda','social'],territorio:[key],
    terminos:[...def.terms,'radios','radio censal','sectores','zonas','barrios','donde','ranking','mas','menos','peores','mayor deficit','falta'],
    preguntas:['¿Dónde hay más '+def.label.toLowerCase()+' en '+name+'?','¿Cuáles son los radios con '+def.label.toLowerCase()+' en '+name+'?'],
    texto:['Ciudad de '+name+' (localidad censal, '+cityRadios[key].length+' radios). Indicador: '+def.label+'. Promedio de la ciudad en los radios con dato: '+pct(100*total.n/total.d)+' ('+nf(total.n)+' de '+nf(total.d)+' '+unit+').',
     'Radios con mayor proporción (solo radios con 30 o más '+unit+' en el denominador):',
     ...top.map((r,i)=>(i+1)+'. Radio '+r.code+': '+pct(r.value)+' ('+nf(r.n)+' de '+nf(r.d)+' '+unit+')'+(radioBarrios[r.code]?.length?' · barrios con la mayor parte de su superficie en el radio: '+radioBarrios[r.code].slice(0,5).join(', ')+(radioBarrios[r.code].length>5?' y otros':''):'')),
     'Límites: un radio censal no equivale a un barrio; los barrios mencionados son una referencia geográfica según el cruce de capas oficiales, no un dato censal del barrio. Valores de 2022.'],
    fuentes:def.src==='censo'?'INDEC, Censo 2022 (Poblaciones, CC BY 4.0); cruce barrios–radios de PRONOIA (IDE TDF y catastro de Ushuaia)':'INDEC, Censo 2022, REDATAM (viviendas particulares); cruce barrios–radios de PRONOIA',
    periodo:'Censo 2022',seccion:'perfil-sociodemografico'}));
  }
 }
 return {fichas:out,byDep,byCity};
}

// ---------- Barrios ----------
function barrioFichas(crosswalk){
 const out=[];
 for(const city of ['Ushuaia','Río Grande','Tolhuin']){
  const list=crosswalk.barrios.filter(b=>b.ciudad===city);
  const informal=list.filter(b=>b.tipo.includes('Barrio Informal'));
  const bySource={};for(const b of list)bySource[b.fuente]=(bySource[b.fuente]||0)+1;
  const names=[...new Set(list.map(b=>b.nombre))].sort((a,b)=>a.localeCompare(b,'es'));
  const key=placeKey(city);
  out.push(ficha({id:'barrios-'+key,tipo:'listado',titulo:'Barrios de '+city+' según capas oficiales',areas:['poblacion','vivienda'],territorio:[key],
   terminos:['barrios','cuantos barrios','barrio','asentamientos','informales','barrios informales','sectores','listado'],
   preguntas:['¿Cuántos barrios tiene '+city+'?','¿Cuántos barrios informales hay en '+city+'?'],
   texto:[city+': '+list.length+' registros de barrios en las capas oficiales ('+Object.entries(bySource).map(([s,n])=>n+' '+({provincial:'de la capa provincial IDE TDF',municipal:'del catastro municipal de Ushuaia',ninguna:'sin capa'})[s]).join(', ')+'), '+informal.length+' clasificados como barrio informal por la capa provincial.',
    'Barrios informales: '+(informal.map(b=>b.nombre).join(', ')||'ninguno registrado')+'.',
    'Nombres registrados: '+names.join(', ')+'.',
    'Límites: las capas provincial y municipal pueden superponerse y usar nombres distintos; no hay datos censales oficiales por barrio, solo aproximaciones por radio censal.'],
   fuentes:'IDE Tierra del Fuego (barrios_sspe, DGOT/SSPE) y catastro municipal de Ushuaia, según el cruce barrios–radios de PRONOIA',periodo:'Capas descargadas el 01/12/2026',seccion:'territorio'}));
 }
 return out;
}

// ---------- Elecciones 2025 (base provisoria por mesa) ----------
function electoralFichas(html){
 const data=JSON.parse(html.match(/<script type="application\/json" id="e25-data">([\s\S]*?)<\/script>/)[1]);
 const zone={};
 const dir=html.slice(html.indexOf('id="e25-geographic-directory"'));
 for(const m of dir.matchAll(/<summary>([^<]+?) · \d+ circuitos?<\/summary>((?:(?!<summary>[^<]+? · \d+ circuitos?<\/summary>)[\s\S])*)/g))
  for(const c of m[2].matchAll(/data-geographic-circuit="(\d+)"/g))zone[c[1]]??=m[1];
 const cats=['SENADOR NACIONAL','DIPUTADO NACIONAL'],catName={'SENADOR NACIONAL':'Senadores','DIPUTADO NACIONAL':'Diputados'};
 const short=n=>({'ALIANZA LA LIBERTAD AVANZA':'Alianza La Libertad Avanza','FUERZA PATRIA':'Fuerza Patria','DEFENDAMOS TIERRA DEL FUEGO':'Defendamos Tierra del Fuego','FRENTE DE IZQUIERDA Y DE TRABAJADORES - UNIDAD':'FIT-Unidad','PROVINCIAS UNIDAS':'Provincias Unidas','FRENTE PATRIOTA FEDERAL':'Frente Patriota Federal','PARTIDO FRENTE GRANDE':'Partido Frente Grande','MOVIMIENTO AL SOCIALISMO':'MAS'})[n]||title(n);
 function agg(tables,cat){
  const labels=Object.entries(data.categories[cat]);const sums=labels.map((_,i)=>tables.reduce((a,t)=>a+t.votes[cat][i],0));
  const emitted=sums.reduce((a,b)=>a+b,0),electors=tables.reduce((a,t)=>a+t.electors,0);
  const positive=sums.reduce((a,v,i)=>a+(labels[i][1]==='POSITIVO'?v:0),0);
  const parties=labels.map(([l,t],i)=>({name:l,type:t,votes:sums[i],pct:t==='POSITIVO'?100*sums[i]/positive:100*sums[i]/emitted})).filter(p=>p.type==='POSITIVO').sort((a,b)=>b.votes-a.votes);
  const blank=sums[labels.findIndex(([,t])=>t==='EN BLANCO')];
  return {parties,emitted,electors,positive,blank,participation:100*emitted/electors,mesas:tables.length};
 }
 const sectionOf=t=>String(data.sites[t.site].section);
 const out=[];
 const terms=['elecciones','elecciones 2025','votos','resultados','gano','ganador','escrutinio','legislativas','senadores','diputados','la libertad avanza','lla','fuerza patria','defendamos tierra del fuego','participacion','votaron','porcentaje','comicios'];
 const limit='Base provisoria por mesa (453 mesas, 153.123 electores) usada por el mapa electoral de PRONOIA; el escrutinio definitivo (Acta 8, 455 mesas) puede diferir levemente. Porcentajes de agrupaciones sobre votos afirmativos; participación = votos emitidos / electores.';
 const line=(r,n=4)=>r.parties.slice(0,n).map(p=>short(p.name)+' '+pctE(p.pct)+' ('+nf(p.votes)+')').join(' · ');
 // Provincia y secciones.
 const scopes=[['prov',data.tables,'Tierra del Fuego (total de la base provisoria)'],...Object.entries(data.sections).map(([s,n])=>[placeKey(n),data.tables.filter(t=>sectionOf(t)===s),'Sección '+title(n).replace('Rio','Río')])];
 const sectionRes={};
 for(const [key,tables,label] of scopes){
  const r=Object.fromEntries(cats.map(c=>[c,agg(tables,c)]));sectionRes[key]=r;
  const s=r['SENADOR NACIONAL'],d=r['DIPUTADO NACIONAL'];
  const name=PLACE[key];
  const corte=s.parties.slice(0,3).map(p=>{const q=d.parties.find(x=>x.name===p.name);return q?short(p.name)+' '+pctE(p.pct)+' en Senadores y '+pctE(q.pct)+' en Diputados':''}).filter(Boolean).join('; ');
  out.push(ficha({id:'elecciones-2025-'+key,tipo:'electoral',titulo:'Elecciones nacionales 2025 · '+label+': resultados por categoría',areas:['politica'],territorio:[key],
   terminos:terms,preguntas:['¿Quién ganó las elecciones 2025 en '+name+'?','¿Cuál fue la participación electoral en '+name+'?'],
   texto:[label+' · elecciones nacionales del 26/10/2025. '+s.mesas+' mesas, '+nf(s.electors)+' electores.',
    'Senadores: '+line(s)+'. Participación '+pctE(s.participation)+'; votos en blanco '+nf(s.blank)+' ('+pctE(100*s.blank/s.emitted)+' de los emitidos).',
    'Diputados: '+line(d)+'. Participación '+pctE(d.participation)+'; votos en blanco '+nf(d.blank)+' ('+pctE(100*d.blank/d.emitted)+' de los emitidos).',
    'Ganador: '+short(s.parties[0].name)+' en Senadores (ventaja de '+nf(s.parties[0].pct-s.parties[1].pct,2)+' puntos sobre '+short(s.parties[1].name)+') y '+short(d.parties[0].name)+' en Diputados (ventaja de '+nf(d.parties[0].pct-d.parties[1].pct,2)+' puntos sobre '+short(d.parties[1].name)+').',
    'Comparación entre categorías: '+corte+'.',
    ...(key==='prov'?['Escrutinio definitivo (Junta Electoral Nacional, Acta 8): Alianza La Libertad Avanza 39,59 % en Senadores (2 bancas) y 38,54 % en Diputados (1 banca); participación 70,41 %.']:[]),
    'Límites: '+limit],
   fuentes:'Escrutinio provisorio por mesa (DINE) del mapa electoral de PRONOIA; Junta Electoral Nacional para el definitivo',periodo:'26/10/2025',seccion:'geolocalizacion',uso:'research_only'}));
 }
 // Comparación de secciones.
 const secKeys=['ush','rg','tol','ant'];
 out.push(ficha({id:'elecciones-2025-comparacion-secciones',tipo:'comparacion',titulo:'Elecciones 2025 · comparación entre Ushuaia, Río Grande, Tolhuin y Antártida',areas:['politica'],territorio:['ush','rg','tol','ant','prov'],
  terminos:[...terms,'comparar','comparacion','diferencia','entre','ciudades','secciones'],
  preguntas:['¿Cómo le fue a La Libertad Avanza en Ushuaia comparado con Río Grande?'],
  texto:['Elecciones nacionales 2025 por sección electoral (base provisoria por mesa; % sobre votos afirmativos).',
   ...cats.flatMap(c=>[catName[c]+':',...secKeys.map(k=>'- '+PLACE[k]+': '+line(sectionRes[k][c],3)+' · participación '+pctE(sectionRes[k][c].participation))]),
   'Límites: '+limit],
  fuentes:'Escrutinio provisorio por mesa (DINE), mapa electoral de PRONOIA',periodo:'26/10/2025',seccion:'geolocalizacion',uso:'research_only'}));
 // Circuitos: una ficha por sección con el resultado de cada circuito.
 const circuits=[...new Set(data.tables.map(t=>t.circuit))].sort();
 const circ={};
 for(const c of circuits){const tables=data.tables.filter(t=>t.circuit===c);circ[c]={section:placeKey(data.sections[sectionOf(tables[0])]),res:Object.fromEntries(cats.map(k=>[k,agg(tables,k)]))};}
 const cname=c=>c+(zone[c]?' · '+zone[c]:'');
 for(const key of secKeys){
  const list=circuits.filter(c=>circ[c].section===key);
  out.push(ficha({id:'elecciones-2025-circuitos-'+key,tipo:'electoral',titulo:'Elecciones 2025 · resultados por circuito electoral en '+PLACE[key],areas:['politica'],territorio:[key],
   terminos:[...terms,'circuito','circuitos','por circuito','zona','zonas','barrios','escuelas','primero','segundo','tercero','salio segundo','margen'],
   preguntas:['¿Cómo se votó en cada circuito de '+PLACE[key]+'?','¿En qué circuitos de '+PLACE[key]+' ganó cada fuerza?'],
   texto:[PLACE[key]+' · '+list.length+' circuitos · Senadores 2025 (primero, segundo y tercero, % sobre afirmativos; participación):',
    ...list.map(c=>{const r=circ[c].res['SENADOR NACIONAL'],d=circ[c].res['DIPUTADO NACIONAL'];return '- Circuito '+cname(c)+': '+r.parties.slice(0,3).map((p,i)=>(i+1)+'.º '+short(p.name)+' '+pctE(p.pct)).join(', ')+' · '+r.mesas+' mesas, '+nf(r.electors)+' electores, participación '+pctE(r.participation)+' · Diputados: ganó '+short(d.parties[0].name)+' '+pctE(d.parties[0].pct);}),
    'Límites: '+limit+' Las zonas son agrupaciones orientativas del mapa; los circuitos no tienen correspondencia documentada con barrios ni radios censales.'],
   fuentes:'Escrutinio provisorio por mesa (DINE), mapa electoral de PRONOIA',periodo:'26/10/2025',seccion:'geolocalizacion',uso:'research_only'}));
 }
 // Posiciones de cada fuerza por circuito (rankings y cruces).
 const main=['ALIANZA LA LIBERTAD AVANZA','FUERZA PATRIA','DEFENDAMOS TIERRA DEL FUEGO'];
 for(const cat of cats){
  const lines=[catName[cat]+' 2025 · posiciones de las tres principales fuerzas en los '+circuits.length+' circuitos (base provisoria por mesa; % sobre afirmativos).'];
  for(const party of main){
   const pos=[1,2,3].map(k=>circuits.filter(c=>circ[c].res[cat].parties[k-1]?.name===party));
   const sorted=[...circuits].map(c=>({c,p:circ[c].res[cat].parties.find(x=>x.name===party)?.pct||0})).sort((a,b)=>b.p-a.p);
   lines.push(short(party)+': primera en '+pos[0].length+' circuitos'+(pos[0].length&&pos[0].length<=12?' ('+pos[0].map(c=>cname(c)+' '+PLACE[circ[c].section]).join(', ')+')':'')+'; segunda en '+pos[1].length+(pos[1].length&&pos[1].length<=12?' ('+pos[1].map(c=>cname(c)+' '+PLACE[circ[c].section]).join(', ')+')':'')+'; tercera en '+pos[2].length+(pos[2].length&&pos[2].length<=12?' ('+pos[2].map(c=>cname(c)+' '+PLACE[circ[c].section]).join(', ')+')':'')+'.',
    '  Mejores circuitos: '+sorted.slice(0,4).map(x=>x.c+' '+PLACE[circ[x.c].section]+' '+pctE(x.p)).join(', ')+'. Peores: '+sorted.slice(-4).reverse().map(x=>x.c+' '+PLACE[circ[x.c].section]+' '+pctE(x.p)).join(', ')+'.');
  }
  const close=[...circuits].map(c=>{const p=circ[c].res[cat].parties;return {c,m:p[0].pct-p[1].pct,p};}).sort((a,b)=>a.m-b.m).slice(0,5);
  lines.push('Circuitos más reñidos: '+close.map(x=>x.c+' '+PLACE[circ[x.c].section]+' ('+short(x.p[0].name)+' sobre '+short(x.p[1].name)+' por '+nf(x.m,2)+' puntos)').join('; ')+'.');
  lines.push('Límites: '+limit);
  out.push(ficha({id:'elecciones-2025-posiciones-'+catName[cat].toLowerCase(),tipo:'ranking',titulo:'Elecciones 2025 · '+catName[cat]+': en qué circuitos ganó, salió segunda o tercera cada fuerza',areas:['politica'],territorio:['prov','ush','rg','tol'],
   terminos:[...terms,'circuito','circuitos','en que circuitos','donde gano','salio segundo','segundo','segunda','tercero','primero','mejores','peores','reñidos','ranking','margen'],
   preguntas:['¿En qué circuitos ganó Fuerza Patria?','¿En qué circuitos salió segundo Defendamos Tierra del Fuego?'],
   texto:lines,fuentes:'Escrutinio provisorio por mesa (DINE), mapa electoral de PRONOIA',periodo:'26/10/2025',seccion:'geolocalizacion',uso:'research_only'}));
 }
 return out;
}

// ---------- Series estadísticas: evolución, máximos y mínimos ----------
const SERIES_AREAS=[
 [/industrial|Producción industrial|Gasto tributario/i,['industria','economia']],
 [/Empleo|Puestos|asalariados|Remuneración|instrucción de los ocupados/i,['economia']],
 [/Ingresos provinciales|ahorro-inversión|Planta ocupada|deuda|Coparticipación/i,['estado']],
 [/Actividad comercial|MiPyMEs|Valor agregado|Estructura del valor|Índice de precios|Coyuntura|Energía eléctrica|Permisos/i,['economia']],
 [/Matrícula|Repitentes|Aprender/i,['educacion']],
 [/Defunciones|Hechos vitales/i,['salud','poblacion']],
 [/Crucerismo|Ocupación hotelera/i,['turismo']],
 [/hidrocarburos|mineros/i,['energia']],
 [/Viviendas/i,['vivienda']]
];
const SERIES_TERMS=[
 [/Crucerismo/,'cruceros|cruceristas|temporada de cruceros|turistas|barcos'],
 [/Ocupación hotelera/,'hoteles|hotelera|turismo|pernoctes|plazas'],
 [/Planta ocupada/,'empleados publicos|empleo publico|empleados estatales|planta estatal|personal estatal'],
 [/Personal en establecimientos industriales/,'empleo industrial|trabajadores industriales|fabricas|electronica|operarios'],
 [/Empleo industrial por rama/,'empleo industrial|electronica|fabricas'],
 [/Asalariados registrados del sector privado/,'empleo privado|puestos privados|trabajo privado|asalariados|perdieron'],
 [/Puestos privados/,'empleo privado|puestos privados'],
 [/Stock de deuda/,'deuda|endeudamiento|deuda publica'],
 [/Remuneración/,'salario|sueldo|cuanto se gana|ingresos'],
 [/Índice de precios/,'inflacion|ipc|precios|costo de vida'],
 [/Hechos vitales/,'nacimientos|nacidos|natalidad|mortalidad|defunciones|muertes'],
 [/Defunciones infantiles/,'mortalidad infantil|muertes de bebes'],
 [/Coparticipación/,'coparticipacion|municipios|fondos a municipios|transferencias'],
 [/ahorro-inversión/,'deficit|superavit|resultado fiscal|cuentas publicas|gasto|ingresos|deficit fiscal|gasto en personal|sueldos estatales|gasta'],
 [/Ingresos provinciales/,'recursos|ingresos provinciales|regalias|coparticipacion federal'],
 [/Valor agregado|Estructura/,'pbg|producto bruto|crecimiento|economia|sectores'],
 [/Producción industrial/,'produccion|televisores|celulares|aires acondicionados|microondas|electronica'],
 [/hidrocarburos/,'petroleo|gas|produccion'],
 [/Aprender/,'pruebas aprender|evaluacion|matematica|lengua|aprendizajes'],
 [/Matrícula/,'alumnos|matricula|estudiantes|escuelas'],
 [/Repitentes/,'repitencia|repetir'],
 [/Viviendas/,'viviendas|casillas|ranchos|deshabitadas'],
 [/Coyuntura/,'exportaciones|importaciones|supermercados|recaudacion|canasta basica'],
 [/MiPyMEs/,'pymes|empresas|comercios'],
 [/Permisos/,'construccion|permisos de obra'],
 [/Energía eléctrica/,'electricidad|luz|consumo electrico'],
 [/Actividad comercial/,'patentamientos|autos|combustible|consumo'],
 [/mineros/,'mineria|minas']
];
function seriesFichas(series){
 const out=[];
 series.forEach((g,gi)=>{
  const areas=(SERIES_AREAS.find(([re])=>re.test(g.title))||[null,['economia']])[1];
  const multi=g.periods.length>1;
  const lines=[g.title+' · '+(multi?'períodos '+g.periods[0]+' a '+g.periods.at(-1)+' ('+g.periods.length+' observaciones)':'período '+g.periods[0])+'.'];
  for(const s of g.series){
   const pts=s.values.map((v,i)=>({v,p:g.periods[i]})).filter(x=>Number.isFinite(x.v));
   if(!pts.length){lines.push('- '+s.label+': sin dato');continue;}
   const d=Math.abs(pts[0].v)<1000&&!Number.isInteger(pts[0].v)?2:0;
   const f=v=>nf(v,Number.isInteger(v)?0:2);
   if(!multi||pts.length===1){lines.push('- '+s.label+': '+f(pts[0].v)+' '+s.unit+' ('+pts[0].p+')');continue;}
   const first=pts[0],last=pts.at(-1);
   const max=pts.reduce((a,b)=>b.v>a.v?b:a),min=pts.reduce((a,b)=>b.v<a.v?b:a);
   const pctUnit=/%|porcentaje|por 1\.000|tasa/i.test(s.unit);
   const change=last.v-first.v,rel=first.v?100*change/Math.abs(first.v):null;
   const changeText=pctUnit?signed(change,2)+' puntos':signed(change,2)+' '+s.unit+(rel!==null&&!/corrientes/.test(s.unit)?' ('+signed(rel,1)+' %)':'');
   lines.push('- '+s.label+' ('+s.unit+'): '+f(first.v)+' en '+first.p+' → '+f(last.v)+' en '+last.p+'; variación '+changeText+'. Máximo '+f(max.v)+' ('+max.p+'), mínimo '+f(min.v)+' ('+min.p+').'+(/corrientes/.test(s.unit)?' Pesos corrientes: la variación nominal incluye inflación.':''));
  }
  lines.push('Fuente: '+g.source+'. Límites: '+g.limits);
  const terms=SERIES_TERMS.filter(([re])=>re.test(g.title)).flatMap(([,t])=>t.split('|'));
  // Una serie con apertura por ciudad o departamento también responde por ese territorio.
  const labels=g.series.map(s=>s.label).join(' ');
  const local=['ush','rg','tol'].filter(k=>labels.includes(PLACE[k]));
  const territorio=/Ushuaia–Río Grande/.test(g.title)?['prov']:/Ushuaia/.test(g.title)&&!/Río Grande/.test(g.title)?['ush']:['prov',...local];
  out.push(ficha({id:'serie-'+String(gi+1).padStart(2,'0'),tipo:'evolucion',titulo:'Evolución · '+g.title,areas,territorio,
   terminos:[...terms,...g.series.map(s=>s.label.toLowerCase().replace(/\s*\(\d\)\s*/g,'')).filter(l=>l.length<40),'evolucion','serie','como evoluciono','cuanto cayo','cuanto crecio','variacion','historico','desde'],
   preguntas:[],texto:lines,fuentes:g.source+(g.url?' · '+g.url:''),periodo:g.periods[0]+(multi?'–'+g.periods.at(-1):''),seccion:'indicadores'}));
 });
 return out;
}

// ---------- Gestión nacional, normativa, banco legislativo y agenda ----------
const TOPIC_AREAS={'Economía':['economia','gestion_nacional'],'Inflación':['economia','gestion_nacional'],'Equilibrio fiscal':['estado','gestion_nacional'],'Política monetaria':['gestion_nacional'],'Empleo y salarios':['economia'],'Pobreza e ingresos':['social'],'Seguridad':['seguridad'],'Defensa':['soberania'],'Educación':['educacion'],'Salud':['salud'],'Discapacidad':['salud','social'],'Energía e hidrocarburos':['energia'],'Industria':['industria'],'Comercio exterior':['industria','economia'],'Inversiones':['economia'],'Transporte':['turismo'],'Infraestructura':['turismo'],'Política exterior':['soberania','gestion_nacional']};
function nationalFichas(national){
 const out=[],src=Object.fromEntries(national.sources.map(s=>[s.id,s]));
 const statusName={implementada:'implementada',aprobada:'aprobada',reglamentada:'reglamentada',anuncio:'anunciada',estadistico:'dato estadístico',documento:'documento',discurso:'discurso',oficial:'dato oficial'};
 for(const topic of national.topics){
  const recs=national.records.filter(r=>r.topics.includes(topic)&&r.kind!=='discurso').sort((a,b)=>b.date.localeCompare(a.date));
  if(!recs.length)continue;
  const counts={};for(const r of recs)counts[r.status]=(counts[r.status]||0)+1;
  const tdf=recs.filter(r=>r.scope==='tdf');
  out.push(ficha({id:'gestion-nacional-'+slug(topic),tipo:'sintesis',titulo:'Gestión nacional · '+topic+': medidas y datos registrados',
   areas:[...new Set(['gestion_nacional',...(TOPIC_AREAS[topic]||[])])],territorio:['prov'],
   terminos:['gobierno nacional','nacion','medidas','gestion nacional','milei','que hizo el gobierno','politicas',topic.toLowerCase(),...recs.flatMap(r=>r.title.toLowerCase().match(/rigi|19\.640|celulares|arancel|puerto|ruta|discapacidad|jubilaciones|universidades|subsidios|aduana|importaciones/g)||[])],
   preguntas:['¿Qué hizo el gobierno nacional en '+topic.toLowerCase()+'?'],
   texto:['Gestión nacional · '+topic+': '+recs.length+' registros ('+Object.entries(counts).map(([s,n])=>n+' '+(statusName[s]||s)).join(', ')+')'+(tdf.length?', '+tdf.length+' con alcance específico en Tierra del Fuego':'')+'. Más recientes primero:',
    ...recs.slice(0,12).map(r=>'- '+r.date.split('-').reverse().join('/')+' · '+r.title+' ('+(statusName[r.status]||r.status)+(r.scope==='tdf'?', Tierra del Fuego':'')+'): '+r.summary.slice(0,130)+(r.summary.length>130?'…':'')),
    ...(recs.length>12?['Hay '+(recs.length-12)+' registros más en la sección Gestión nacional.']:[]),
    'Límites: el estado indica lo acreditado por la fuente en su fecha (anuncio, aprobación, reglamentación o implementación); no equivale a resultados medidos.'],
   fuentes:'Gestión nacional de PRONOIA (verificada el '+national.verified.split('-').reverse().join('/')+'): '+[...new Set(recs.slice(0,6).flatMap(r=>r.sources).map(s=>src[s]?.org).filter(Boolean))].join(', '),
   periodo:recs.at(-1).date.slice(0,4)+'–'+recs[0].date.slice(0,4),seccion:'gestion-nacional'}));
 }
 const tdf=national.records.filter(r=>r.scope==='tdf').sort((a,b)=>b.date.localeCompare(a.date));
 out.push(ficha({id:'gestion-nacional-tdf',tipo:'sintesis',titulo:'Gestión nacional con alcance específico en Tierra del Fuego',areas:['gestion_nacional','industria','turismo','energia'],territorio:['prov','ush'],
  terminos:['gobierno nacional','nacion','medidas','tierra del fuego','fueguino','impacto','puerto de ushuaia','celulares','arancel','ruta 3','fenix','exportaciones'],
  preguntas:['¿Qué medidas tomó el gobierno nacional que afectan a Tierra del Fuego?'],
  texto:['Registros de Gestión nacional con alcance específico en Tierra del Fuego ('+tdf.length+'):',...tdf.map(r=>'- '+r.date.split('-').reverse().join('/')+' · '+r.title+' ('+(statusName[r.status]||r.status)+'): '+r.summary)],
  fuentes:'Gestión nacional de PRONOIA',periodo:tdf.at(-1).date.slice(0,4)+'–'+tdf[0].date.slice(0,4),seccion:'gestion-nacional'}));
 return out;
}
function normativaFichas(normativa,bank,agenda){
 const out=[];
 const where=i=>{const t=(i.title+' '+i.jurisdiction+' '+(i.keywords||[]).join(' ')).toLowerCase();return ['ush','rg','tol'].filter(k=>PLACE_TERMS[k].some(p=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').includes(p)));};
 const lines=['Normativa clave de Tierra del Fuego registrada en PRONOIA ('+normativa.items.length+' fichas):'];
 const cats=[...new Set(normativa.items.map(i=>i.category))];
 for(const c of cats){lines.push(c+':');for(const i of normativa.items.filter(x=>x.category===c))lines.push('- '+i.title+' ('+i.jurisdiction+'): '+i.summary);}
 lines.push('Límites: fichas de referencia; vigencia integral y reformas posteriores a comprobar en la fuente oficial.');
 out.push(ficha({id:'normativa-catalogo',tipo:'listado',titulo:'Normativa de Tierra del Fuego: leyes, constitución y cartas orgánicas registradas',areas:['politica','estado'],territorio:['prov','ush','rg','tol'],
  terminos:['leyes','ley','normativa','normas','constitucion','carta organica','cartas organicas','regimen','legislacion','que leyes hay','municipio','municipal',...normativa.items.flatMap(i=>i.keywords||[])],
  preguntas:['¿Qué leyes hay sobre Tolhuin?','¿Qué normas rigen en Tierra del Fuego?'],texto:lines,fuentes:'Normativa de PRONOIA (relevamiento '+normativa.checked+')',periodo:'',seccion:'normativa'}));
 for(const k of ['ush','rg','tol']){
  const items=normativa.items.filter(i=>where(i).includes(k));if(!items.length)continue;
  out.push(ficha({id:'normativa-'+k,tipo:'listado',titulo:'Normas registradas sobre '+PLACE[k],areas:['politica','estado'],territorio:[k],
   terminos:['leyes','ley','normativa','normas','carta organica','municipio','municipal','ordenanzas','que leyes hay'],preguntas:['¿Qué leyes hay sobre '+PLACE[k]+'?'],
   texto:[PLACE[k]+' · normas registradas en PRONOIA:',...items.map(i=>'- '+i.title+' ('+i.category+'): '+i.summary+' '+(i.review||'')),'Límites: vigencia integral a comprobar en la fuente oficial.'],
   fuentes:'Normativa de PRONOIA',seccion:'normativa'}));
 }
 // Banco legislativo por tema.
 const themes=[...new Set(bank.records.map(r=>r.theme))];
 for(const t of themes){
  const recs=bank.records.filter(r=>r.theme===t);
  const byJ={};for(const r of recs)byJ[r.jurisdiction]=(byJ[r.jurisdiction]||0)+1;
  out.push(ficha({id:'banco-'+slug(t),tipo:'listado',titulo:'Banco legislativo federal · '+t+': proyectos y leyes de otras jurisdicciones',areas:['politica'],territorio:['prov'],
   terminos:['proyectos de ley','proyectos','iniciativas','otras provincias','legislacion comparada','antecedentes legislativos','banco legislativo',t.toLowerCase(),...recs.flatMap(r=>r.title.toLowerCase().split(/[^a-záéíóúñ]+/).filter(w=>w.length>6))],
   preguntas:['¿Qué proyectos sobre '+t.toLowerCase()+' hay en otras provincias?'],
   texto:['Banco legislativo federal · '+t+': '+recs.length+' iniciativas ('+Object.entries(byJ).map(([j,n])=>j+' '+n).join(', ')+').',...recs.map(r=>'- '+r.jurisdiction+' · '+r.title+' ('+r.status+', '+r.date.split('-').reverse().join('/')+'): '+r.summary.slice(0,150)+(r.summary.length>150?'…':'')),
    'Límites: '+bank.scope],
   fuentes:'Banco legislativo federal de PRONOIA (relevamiento '+bank.checked+')',seccion:'legislativo',uso:'factual'}));
 }
 // Agenda por mes.
 const months=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
 months.forEach((m,i)=>{
  const recs=agenda.records.filter(r=>r.months.includes(i+1)).sort((a,b)=>(a.day||0)-(b.day||0));if(!recs.length)return;
  out.push(ficha({id:'agenda-'+m,tipo:'listado',titulo:'Agenda fueguina · fechas de '+m,areas:['politica'],territorio:['prov'],
   terminos:['fechas','fechas importantes','efemerides','calendario','aniversario','agenda','conmemoracion','feriado',m],
   preguntas:['¿Qué fechas importantes hay en '+m+'?'],
   texto:['Agenda fueguina · '+m+' ('+recs.length+' fechas):',...recs.map(r=>'- '+(r.day?r.day+' de '+m:m)+' · '+r.title+' ('+r.scope+', '+r.type+'): '+r.summary),'Límites: '+agenda.scope],
   fuentes:'Agenda fueguina de PRONOIA (relevamiento '+agenda.checked+')',seccion:'agenda'}));
 });
 return out;
}

// ---------- Fichas curadas (Markdown) ----------
export function parseCurated(md){
 const out=[];
 for(const block of md.split(/\n(?=## )/).filter(b=>b.startsWith('## '))){
  const [head,...rest]=block.split('\n');
  const meta={},body=[];let inMeta=true;
  for(const line of rest){
   const m=inMeta&&line.match(/^(id|areas|territorio|seccion|terminos|preguntas|fuentes|periodo|uso|tipo):\s*(.*)$/);
   if(m){meta[m[1]]=m[2].trim();continue;}
   if(inMeta&&!line.trim())continue;
   inMeta=false;body.push(line);
  }
  const list=s=>(s||'').split(/\s*[|]\s*|\s*,\s*/).filter(Boolean);
  out.push(ficha({id:meta.id,tipo:meta.tipo||'tematica',titulo:head.slice(3).trim(),areas:list(meta.areas),territorio:list(meta.territorio).length?list(meta.territorio):['prov'],
   terminos:list(meta.terminos),preguntas:(meta.preguntas||'').split(/\s*\|\s*/).filter(Boolean),texto:body.join('\n').trim(),fuentes:meta.fuentes||'',periodo:meta.periodo||'',seccion:meta.seccion||'',uso:meta.uso||'factual',origen:'curado'}));
 }
 return out;
}

export function build(root=ROOT){
 const read=p=>readFileSync(join(root,p),'utf8');
 const html=read(INPUTS.html);
 const json=k=>JSON.parse(read(INPUTS[k]));
 const curated=parseCurated(read(INPUTS.curated));
 // Población definitiva por departamento: se toma de la ficha curada de población (texto publicado en PRONOIA).
 const population={ush:'80.371',rg:'99.241',tol:'6.039',prov:'185.732'};
 const census=censusFichas(json('census'),json('radios'),json('crosswalk'),population);
 const fichas=[...curated,...census.fichas,...barrioFichas(json('crosswalk')),...electoralFichas(html),...seriesFichas(json('series')),...nationalFichas(json('national')),...normativaFichas(json('normativa'),json('bank'),json('agenda'))];
 const ids=new Set();for(const f of fichas){if(!f.id||ids.has(f.id))throw Error('Ficha sin id o duplicada: '+f.id);ids.add(f.id);}
 const inputs=Object.fromEntries(Object.entries(INPUTS).map(([k,p])=>[p,createHash('sha256').update(read(p)).digest('hex').slice(0,16)]));
 return {version:1,descripcion:'Capa de conocimiento consolidado de PRONOIA. Generada con scripts/construir-conocimiento.mjs desde las bases originales y data/conocimiento/fichas-curadas.md; no editar a mano.',entradas:inputs,cantidad:fichas.length,fichas};
}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const data=build();const text=JSON.stringify(data,null,1)+'\n';
 if(process.argv.includes('--check')){
  const current=readFileSync(join(ROOT,OUTPUT),'utf8');
  if(current!==text){console.error(OUTPUT+' está desactualizado: ejecutar node scripts/construir-conocimiento.mjs');process.exit(1);}
  console.log(OUTPUT+' al día ('+data.cantidad+' fichas)');
 }else{writeFileSync(join(ROOT,OUTPUT),text);console.log(OUTPUT,data.cantidad,'fichas',text.length.toLocaleString('es-AR'),'caracteres');}
}
