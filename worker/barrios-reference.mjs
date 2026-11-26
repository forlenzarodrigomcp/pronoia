// Approximate inverse transverse Mercator for screen reference only; not a census crosswalk.
export function buildBarriosReference(source){
 if(source?.crs?.properties?.name!=='urn:ogc:def:crs:EPSG::5344'||source.features?.length!==293||source.numberReturned!==293)throw Error('Exportación IDETDF incompatible');
 const invalid=new Set([144,166,170,224,225,228,235,243,260]);
 const a=6378137,f=1/298.257223563,e2=f*(2-f),ep=e2/(1-e2),e4=e2*e2,e6=e4*e2;
 const m0=-a*(1-e2/4-3*e4/64-5*e6/256)*Math.PI/2,e1=(1-Math.sqrt(1-e2))/(1+Math.sqrt(1-e2));
 function inverse(x,y){
  const mu=(y+m0)/(a*(1-e2/4-3*e4/64-5*e6/256)),p=mu+(3*e1/2-27*e1**3/32)*Math.sin(2*mu)+(21*e1**2/16-55*e1**4/32)*Math.sin(4*mu)+151*e1**3/96*Math.sin(6*mu)+1097*e1**4/512*Math.sin(8*mu);
  const s=Math.sin(p),c=Math.cos(p),t=Math.tan(p),T=t*t,C=ep*c*c,N=a/Math.sqrt(1-e2*s*s),R=a*(1-e2)/(1-e2*s*s)**1.5,D=(x-2500000)/N;
  const lat=p-N*t/R*(D**2/2-(5+3*T+10*C-4*C*C-9*ep)*D**4/24+(61+90*T+298*C+45*T*T-252*ep-3*C*C)*D**6/720);
  const lon=-69*Math.PI/180+(D-(1+2*T+C)*D**3/6+(5-2*C+28*T-3*C*C+8*ep+24*T*T)*D**5/120)/c;
  return [lon*180/Math.PI,lat*180/Math.PI];
 }
 const groups=new Map(),ids=new Set();
 for(const feature of source.features){
  const p=feature.properties,id=p.ogc_fid,department=p.dep,name=p.nam?.trim();
  if(!Number.isInteger(id)||ids.has(id)||feature.id!=='barrios_sspe.'+id||!['Río Grande','Ushuaia','Tolhuin'].includes(department)||!name||feature.geometry?.type!=='MultiPolygon')throw Error('Registro de barrio inválido');
  ids.add(id);
  const unnamed=/^(s\/n|s\/ord\.)$/i.test(name),key=department+'|'+name+(unnamed?'|'+id:'');
  if(!groups.has(key))groups.set(key,{id:key,department,name,unnamed,records:[],excluded:[],paths:[],bounds:null});
  const g=groups.get(key);g.records.push(id);
  if(invalid.has(id)){g.excluded.push(id);continue;}
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const poly of feature.geometry.coordinates){
   const path=poly.map(ring=>ring.map((pt,i)=>{
    const [lon,lat]=inverse(...pt);
    if(!Number.isFinite(lon)||!Number.isFinite(lat)||lon< -70||lon> -65||lat< -56||lat> -52)throw Error('Coordenada de barrio fuera de rango');
    const x=Number((lon*.6).toFixed(7)),y=Number((-lat).toFixed(7));minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
    return (i?'L':'M')+x+' '+y;
   }).join(' ')+'Z').join(' ');
   g.paths.push(path);
  }
  const b=g.bounds;g.bounds=b?[Math.min(b[0],minX),Math.min(b[1],minY),Math.max(b[2],maxX),Math.max(b[3],maxY)]:[minX,minY,maxX,maxY];
 }
 return {source:'IDETDF · capa barrios_sspe · publicación 24/04/2024 · dominio público · https://tiles.tierradelfuego.gob.ar/datasets/geonode_data:geonode:barrios_sspe/metadata_detail',originalSha256:'9f0fbfcd02e6e94d07b91aa14da638b1066b5ac1648c81e2a7442822c6d27786',records:293,excluded:[...invalid],groups:[...groups.values()].sort((a,b)=>a.department.localeCompare(b.department,'es')||a.name.localeCompare(b.name,'es'))};
}
