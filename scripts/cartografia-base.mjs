// Compile a static, separately licensed street layer. No network or dependencies.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const sections={'1':'Ushuaia','2':'Río Grande','5':'Tolhuin'};
const MAX_BYTES=1536*1024;
const licenses=new Set(['ODbL-1.0','CC-BY-4.0','CC0-1.0']);
const project=([lon,lat])=>[+(lon*600).toFixed(3),+(-lat*1000).toFixed(3)];
function point(p){
  if(!Array.isArray(p)||p.length<2||!Number.isFinite(p[0])||!Number.isFinite(p[1])||p[0]<-70||p[0]>-64||p[1]<-56||p[1]>-52)throw new Error('Coordenada inválida: se requiere WGS84 de Tierra del Fuego.');
  return project(p);
}
function lines(g){
  if(g?.type==='LineString')return [g.coordinates];
  if(g?.type==='MultiLineString')return g.coordinates;
  throw new Error('Se requieren ejes LineString/MultiLineString.');
}
export function compileBase(manifest,load){
  if(!Array.isArray(manifest)||manifest.length!==3||new Set(manifest.map(x=>String(x.section))).size!==3||manifest.some(x=>!Object.hasOwn(sections,String(x.section))))throw new Error('Se requieren las secciones 1, 2 y 5.');
  const result={version:1,projection:'x=lon*600; y=-lat*1000',layers:{}};
  for(const entry of manifest){
    const {section,file,source,license,attribution,nameField,sha256,records,null_geometry_ids=[]}=entry;
    if(typeof file!=='string'||!file||typeof source!=='string'||!source.startsWith('https://')||!licenses.has(license)||typeof attribution!=='string'||!attribution.trim())throw new Error('Faltan fuente, licencia o atribución.');
    if(license==='ODbL-1.0'&&!/OpenStreetMap/i.test(attribution))throw new Error('ODbL: incluir atribución a OpenStreetMap y sus colaboradores conforme a la ficha.');
    const raw=load(file),digest=createHash('sha256').update(raw).digest('hex');
    if(sha256&&sha256!==digest)throw new Error('SHA-256 distinto: '+file);
    const geo=JSON.parse(raw);
    if(geo.type!=='FeatureCollection'||!Array.isArray(geo.features)||!geo.features.length)throw new Error('GeoJSON inválido: '+file);
    if(geo.crs&&!/4326|CRS84/i.test(geo.crs.properties?.name||''))throw new Error('Se requiere WGS84: '+file);
    if(records!==undefined&&records!==geo.features.length)throw new Error('Recuento distinto: '+file);
    if(!Array.isArray(null_geometry_ids)||new Set(null_geometry_ids).size!==null_geometry_ids.length)throw new Error('Lista de exclusiones inválida');
    const paths=[],labels=[],seen=new Set(),labelCells=new Set(),missing=[];
    let features=0,sourceLines=0,collapsed=0,duplicates=0;
    for(const f of geo.features){
      if(f.geometry===null){if(!null_geometry_ids.includes(f.id))throw new Error('Geometría nula no documentada: '+f.id);missing.push(f.id);continue;}
      const name=nameField?f.properties?.[nameField]:null;
      for(const line of lines(f.geometry)){
        sourceLines++;
        if(!Array.isArray(line)||line.length<2)throw new Error('Eje inválido: '+file);
        const coords=line.map(point).filter((p,i,a)=>!i||p[0]!==a[i-1][0]||p[1]!==a[i-1][1]);
        if(coords.length<2){collapsed++;continue;}
        const path='M'+coords.map(p=>p.join(',')).join('L');
        if(seen.has(path)){duplicates++;continue;}
        seen.add(path);paths.push(path);
        if(typeof name==='string'&&name.trim()&&name.length<=100&&!/\bSIN NOMBRE\b/i.test(name)){
          const i=Math.floor((coords.length-1)/2),a=coords[i],b=coords[i+1];
          const x=+((a[0]+b[0])/2).toFixed(3),y=+((a[1]+b[1])/2).toFixed(3);
          const key=[name.trim(),Math.floor(x/3),Math.floor(y/3)].join('|');
          if(!labelCells.has(key)){labelCells.add(key);labels.push({name:name.trim(),x,y});}
        }
      }
      features++;
    }
    if(missing.length!==null_geometry_ids.length||missing.some(x=>!null_geometry_ids.includes(x))||new Set(missing).size!==missing.length)throw new Error('Exclusiones no coinciden: '+file);
    if(!paths.length||paths.length+collapsed+duplicates!==sourceLines)throw new Error('Recuento de ejes inconsistente: '+file);
    result.layers[String(section)]={city:sections[String(section)],source,license,attribution,sha256:digest,features,sourceFeatures:geo.features.length,sourceLines,excludedNull:missing,collapsed,duplicates,paths,labels};
  }
  if(Buffer.byteLength(JSON.stringify(result),'utf8')>MAX_BYTES)throw new Error('Base superior a 1536 KiB; revisar tamaño y estrategia de entrega sin habilitar costos.');
  return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const [,,manifestPath,out]=process.argv;
  if(!manifestPath||!out)throw new Error('Uso: node scripts/cartografia-base.mjs manifest.json calles-base.json');
  const manifest=JSON.parse(readFileSync(manifestPath,'utf8'));
  const result=compileBase(manifest,file=>readFileSync(resolve(dirname(manifestPath),file),'utf8'));
  writeFileSync(out,JSON.stringify(result)+'\n',{flag:'wx'});
  console.log(JSON.stringify(Object.fromEntries(Object.entries(result.layers).map(([k,l])=>[k,{city:l.city,features:l.features,sourceLines:l.sourceLines,paths:l.paths.length,labels:l.labels.length,collapsed:l.collapsed,duplicates:l.duplicates,excludedNull:l.excludedNull}]))));
}
