// Preparación local de datos censales agregados. Sin dependencias ni red.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

function radioCode(value) {
  if (typeof value !== 'string' && typeof value !== 'number') throw Error('Código de radio ausente');
  const code=String(value).trim();
  if(!/^94\d{7}$/.test(code)) throw Error('Código de radio TDF inválido: '+code);
  return code;
}
function text(value,label) {
  if(typeof value!=='string'||!value.trim())throw Error('Falta '+label);
  return value.trim();
}
function source(src,label){
  if(!src||typeof src!=='object')throw Error('Falta fuente '+label);
  const title=text(src.title,label+' título'), url=text(src.url,label+' URL'), release=text(src.release,label+' versión'), universe=text(src.universe,label+' universo'), reuse=text(src.reuse,label+' condiciones de reutilización');
  if(!/^https:\/\//.test(url))throw Error('URL de fuente inválida');
  return {title,url,release,universe,reuse};
}
function checkGeometry(g,code){
  if(!g||!['Polygon','MultiPolygon'].includes(g.type))throw Error('Geometría no poligonal '+code);
  const polygons=g.type==='Polygon'?[g.coordinates]:g.coordinates;
  if(!Array.isArray(polygons)||!polygons.length)throw Error('Polígono vacío '+code);
  for(const polygon of polygons){
    if(!Array.isArray(polygon)||!polygon.length)throw Error('Polígono vacío '+code);
    for(const ring of polygon){
      if(!Array.isArray(ring)||ring.length<4)throw Error('Anillo inválido '+code);
      for(const pos of ring){
        if(!Array.isArray(pos)||pos.length!==2||!pos.every(Number.isFinite)||pos[0]<-180||pos[0]>180||pos[1]<-90||pos[1]>90)throw Error('Coordenadas inválidas/WGS84 requerido '+code);
      }
      if(ring[0][0]!==ring.at(-1)[0]||ring[0][1]!==ring.at(-1)[1])throw Error('Anillo no cerrado '+code);
    }
  }
}
function measure(value,kind,code,key){
  if(value===undefined||value===null||value==='')return null;
  // No convertir marcas de secreto estadístico ni símbolos en ceros.
  if(typeof value!=='number'&&!(typeof value==='string'&&/^\d+(\.\d+)?$/.test(value.trim())))throw Error('Valor no numérico '+code+' '+key+'; normalizar faltantes explícitamente a null');
  const n=Number(value);
  if(!Number.isFinite(n)||n<0||(kind==='count'&&!Number.isSafeInteger(n))||(kind==='percent'&&n>100))throw Error('Valor fuera de dominio '+code+' '+key);
  return n;
}
export function buildCensusData(geo,rows,manifest){
  if(manifest?.year!==2022||manifest?.crs!=='EPSG:4326')throw Error('Se requiere Censo 2022 y EPSG:4326');
  const geometrySource=source(manifest.geometrySource,'cartografía'), statisticsSource=source(manifest.statisticsSource,'estadística');
  const geoCode=text(manifest.geometryCodeField,'campo código cartográfico'), rowCode=text(manifest.statisticsCodeField,'campo código estadístico');
  if(geo?.type!=='FeatureCollection'||!Array.isArray(geo.features)||!geo.features.length||!Array.isArray(rows)||!rows.length)throw Error('Se requieren geometrías y tabla reales no vacías');
  if(geo.crs&&!JSON.stringify(geo.crs).includes('4326')&&!JSON.stringify(geo.crs).includes('CRS84'))throw Error('CRS de archivo incompatible');
  if(!Array.isArray(manifest.indicators)||!manifest.indicators.length)throw Error('Faltan indicadores documentados');
  const keys=new Set(), indicators=manifest.indicators.map(i=>{
    const key=text(i.key,'clave indicador');
    if(!/^[a-z][a-z0-9_]*$/.test(key)||keys.has(key))throw Error('Clave de indicador inválida o repetida '+key);
    keys.add(key);
    if(!['count','percent','density','ratio'].includes(i.kind))throw Error('Tipo de indicador inválido '+key);
    return {key,field:text(i.field,'columna'),label:text(i.label,'etiqueta'),kind:i.kind,unit:text(i.unit,'unidad'),universe:text(i.universe,'universo'),definition:text(i.definition,'definición'),reference:text(i.reference,'referencia metodológica')};
  });
  const byCode=new Map();
  for(const row of rows){
    const code=radioCode(row?.[rowCode]);
    if(byCode.has(code))throw Error('Duplicado estadístico '+code);
    byCode.set(code,row);
  }
  const seen=new Set(),coverage=Object.fromEntries(indicators.map(i=>[i.key,{available:0,missing:0}]));
  let matched=0;
  const features=geo.features.map(f=>{
    const code=radioCode(f?.properties?.[geoCode]);
    if(seen.has(code))throw Error('Duplicado cartográfico '+code);
    seen.add(code);checkGeometry(f.geometry,code);
    const row=byCode.get(code);if(row)matched++;
    const values=Object.fromEntries(indicators.map(i=>{
      const value=measure(row?.[i.field],i.kind,code,i.key);
      coverage[i.key][value===null?'missing':'available']++;
      return [i.key,value];
    }));
    // No deducir localidad, barrio ni circuito desde el código.
    const locality=manifest.localityField?f.properties[manifest.localityField]??null:null;
    if(locality!==null&&typeof locality!=='string')throw Error('Localidad no textual '+code);
    return {type:'Feature',geometry:f.geometry,properties:{code,locality,values}};
  });
  const unmatched=[...byCode.keys()].filter(code=>!seen.has(code));
  if(unmatched.length)throw Error('Registros estadísticos sin geometría: '+unmatched.join(', '));
  if(!matched||indicators.some(i=>coverage[i.key].available===0))throw Error('Indicadores sin datos verificados');
  const missingGeometryStats=features.filter(f=>!byCode.has(f.properties.code)).map(f=>f.properties.code);
  return {year:2022,crs:'EPSG:4326',geometrySource,statisticsSource,indicators:indicators.map(({field,...i})=>i),coverage:{radios:features.length,matched,missingGeometryStats,indicators:coverage},data:{type:'FeatureCollection',features}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [geo,rows,manifest,out]=process.argv.slice(2);
  if(!geo||!rows||!manifest||!out)throw Error('Uso: node scripts/prepare-census2022.mjs radios.geojson tabla.json manifiesto.json salida.json');
  const read=p=>JSON.parse(readFileSync(p,'utf8'));
  const result=buildCensusData(read(geo),read(rows),read(manifest));
  writeFileSync(out,JSON.stringify(result));
  console.log(JSON.stringify(result.coverage,null,2));
}
