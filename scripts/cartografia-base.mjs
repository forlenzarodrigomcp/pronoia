// Prepare static, separately licensed street geometry. No network or dependencies.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const sections = {'1':'Ushuaia','2':'Río Grande','5':'Tolhuin'};
const MAX_BYTES = 512 * 1024;
const licenses = new Set(['ODbL-1.0','CC-BY-4.0','CC0-1.0']);
const project = ([lon,lat])=>[+(lon*600).toFixed(2),+(-lat*1000).toFixed(2)];
function point(p) {
  if(!Array.isArray(p)||p.length<2||!Number.isFinite(p[0])||!Number.isFinite(p[1])||
    p[0]<-70||p[0]>-64||p[1]<-56||p[1]>-52)
    throw new Error('Coordenada inválida o fuera de Tierra del Fuego continental/insular: exportar WGS84 (EPSG:4326).');
  return project(p);
}
function lines(geometry) {
  if(geometry?.type==='LineString') return [geometry.coordinates];
  if(geometry?.type==='MultiLineString') return geometry.coordinates;
  throw new Error('La fuente debe contener exclusivamente ejes LineString/MultiLineString.');
}
export function compileBase(manifest, load) {
  if(!Array.isArray(manifest)||manifest.length!==3||
    new Set(manifest.map(x=>String(x.section))).size!==3||
    manifest.some(x=>!Object.hasOwn(sections,String(x.section))))
    throw new Error('Se requiere una capa verificada por sección urbana: 1, 2, 5.');
  const result={version:1,projection:'x=lon*600; y=-lat*1000',layers:{}};
  for(const entry of manifest) {
    const {section,file,source,license,attribution,nameField}=entry;
    if(typeof file!=='string'||!file||typeof source!=='string'||!source.startsWith('https://')||
      !licenses.has(license)||typeof attribution!=='string'||!attribution.trim())
      throw new Error('Faltan fuente pública, archivo local, licencia verificada o atribución.');
    if(license==='ODbL-1.0'&&!/OpenStreetMap/i.test(attribution))
      throw new Error('ODbL: incluir atribución a OpenStreetMap y sus colaboradores.');
    const raw=load(file);
    const geo=JSON.parse(raw);
    if(geo.type!=='FeatureCollection'||!Array.isArray(geo.features)||!geo.features.length)
      throw new Error('GeoJSON FeatureCollection vacío o inválido: '+file);
    if(geo.crs&&!/4326|CRS84/i.test(geo.crs.properties?.name||''))
      throw new Error('Exportar a WGS84 (EPSG:4326): '+file);
    const paths=[], labels=[], seen=new Set();
    let features=0;
    for(const f of geo.features) {
      const name=nameField?f.properties?.[nameField]:null;
      for(const line of lines(f.geometry)) {
        if(!Array.isArray(line)||line.length<2)throw new Error('Eje inválido: '+file);
        const coords=line.map(point).filter((p,i,a)=>!i||p[0]!==a[i-1][0]||p[1]!==a[i-1][1]);
        if(coords.length<2)continue;
        const path='M'+coords.map(p=>p.join(',')).join('L');
        if(seen.has(path))continue;
        seen.add(path);paths.push(path);
        if(typeof name==='string'&&name.trim()&&name.length<=100) {
          const i=Math.floor((coords.length-1)/2),a=coords[i],b=coords[i+1];
          labels.push({name:name.trim(),x:+((a[0]+b[0])/2).toFixed(2),y:+((a[1]+b[1])/2).toFixed(2)});
        }
      }
      features++;
    }
    if(!paths.length)throw new Error('No hay ejes representables: '+file);
    result.layers[String(section)]={city:sections[String(section)],source,license,attribution,
      sha256:createHash('sha256').update(raw).digest('hex'),features,paths,labels};
  }
  if(Buffer.byteLength(JSON.stringify(result),'utf8')>MAX_BYTES)
    throw new Error('Supera presupuesto de 512 KiB. Simplificar geometría fuera de línea y documentar la tolerancia antes de reintentar.');
  return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const [, ,manifestPath,out]=process.argv;
  if(!manifestPath||!out)throw new Error('Uso: node scripts/cartografia-base.mjs manifest.json calles-base.json');
  const manifest=JSON.parse(readFileSync(manifestPath,'utf8'));
  const result=compileBase(manifest,file=>readFileSync(resolve(dirname(manifestPath),file),'utf8'));
  writeFileSync(out,JSON.stringify(result)+'\n',{flag:'wx'});
  console.log('Capas procesadas:',Object.keys(result.layers).length);
}
