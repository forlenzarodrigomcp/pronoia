// Integración local reproducible: ninguna consulta de red ni dependencia de ejecución.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const sha=s=>createHash('sha256').update(s.replace(/\r\n?/g,'\n')).digest('base64');
const once=(s,a,b)=>{if(s.split(a).length!==2)throw new Error('Ancla no única: '+a.slice(0,90));return s.replace(a,b)};
const number='-?\\d+(?:\\.\\d+)?';
const roadPath=new RegExp('^M'+number+','+number+'(?:L'+number+','+number+')+$');
const licenseLinks={'ODbL-1.0':'https://opendatacommons.org/licenses/odbl/1-0/','CC-BY-4.0':'https://creativecommons.org/licenses/by/4.0/','CC0-1.0':'https://creativecommons.org/publicdomain/zero/1.0/'};
export function integrate(html,worker,base){
  if(base?.version!==1||base.projection!=='x=lon*600; y=-lat*1000'||Object.keys(base.layers||{}).sort().join(',')!=='1,2,5')throw new Error('Base vial no compatible');
  for(const [section,layer] of Object.entries(base.layers)){
    if(!Object.hasOwn(licenseLinks,layer.license)||typeof layer.attribution!=='string'||!layer.attribution.trim()||!/^https:\/\//.test(layer.source)||!/^[0-9a-f]{64}$/.test(layer.sha256)||!Array.isArray(layer.paths)||!layer.paths.length||layer.paths.some(p=>typeof p!=='string'||!roadPath.test(p))||!Array.isArray(layer.labels)||layer.labels.some(x=>typeof x.name!=='string'||x.name.length>100||!Number.isFinite(x.x)||!Number.isFinite(x.y)))throw new Error('Capa vial inválida '+section);
    if(layer.license==='ODbL-1.0'&&!/OpenStreetMap/i.test(layer.attribution))throw new Error('Atribución ODbL incompleta');
  }
  const json=JSON.stringify(base).replace(/</g,'\\u003c');
  if(Buffer.byteLength(json)>1536*1024)throw new Error('Base superior a 1536 KiB; revisar tamaño del Worker antes de publicar.');
  if(html.includes('id="e25-streets"'))throw new Error('Ya existe una capa vial; regenerar desde la versión sin capa para evitar duplicados');
  const match=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes("document.getElementById('e25-data')"));
  if(!match)throw new Error('No se encontró el script electoral');
  const old=match[1];let js=old;
  js=once(js,"  const id = name => document.getElementById('e25-' + name);","  const id = name => document.getElementById('e25-' + name);\n  const streetLayers=JSON.parse(id('streets').textContent).layers;");
  js=once(js,"  let full = false, fit = null, drag = null, suppressClick = false;",[
    "  let full = false, fit = null, drag = null, suppressClick = false;",
    "  const streetToggle=id('street-toggle');",
    "  const svgNode=tag=>document.createElementNS(svg.namespaceURI,tag);",
    "  function drawStreetLayer() {",
    "    const layer=streetLayers[section.value], info=id('street-attribution');",
    "    streetToggle.disabled=!layer;",
    "    info.textContent=layer?layer.attribution+' · '+layer.license:'Sin cartografía vial de referencia para esta sección.';",
    "    id('street-license').hidden=!layer;",
    "    if(layer)id('street-license').href=("+JSON.stringify(licenseLinks)+")[layer.license];",
    "    id('street-source').hidden=!layer;",
    "    if(layer)id('street-source').href=layer.source;",
    "    if(!layer)return;",
    "    const g=svgNode('g');g.setAttribute('class','e25-roads');g.setAttribute('aria-hidden','true');g.style.display=streetToggle.checked?'':'none';",
    "    const p=svgNode('path');p.setAttribute('d',layer.paths.join(' '));g.append(p);",
    "    const labels=svgNode('g');labels.setAttribute('class','e25-road-labels');g.append(labels);svg.append(g);",
    "  }",
    "  function updateStreetLabels(v) {",
    "    const g=svg.querySelector('.e25-road-labels'), layer=streetLayers[section.value];",
    "    if(!g||!layer)return;",
    "    g.replaceChildren();",
    "    const [x,y,w,h]=v;",
    "    if(w>36||!streetToggle.checked)return;",
    "    const rect=svg.getBoundingClientRect();",
    "    const scale=Math.min(rect.width/w,rect.height/h);",
    "    if(scale<=0)return;",
    "    const font=12/scale, occupied=[], names=new Set();",
    "    for(const l of layer.labels) {",
    "      if(names.has(l.name)||l.x<x||l.x>x+w||l.y-font<y||l.y>y+h)continue;",
    "      const right=l.x+font*l.name.length*.76;",
    "      if(right>x+w||occupied.some(b=>l.x<b.right && right>b.left && l.y-font<b.bottom && l.y>b.top))continue;",
    "      const t=svgNode('text');t.setAttribute('x',l.x);t.setAttribute('y',l.y);t.setAttribute('font-size',font);t.textContent=l.name;g.append(t);",
    "      occupied.push({left:l.x-font/2,right:right+font/2,top:l.y-font*1.25,bottom:l.y+font*.35});",
    "      names.add(l.name);",
    "      if(names.size>=30)break;",
    "    }",
    "  }",
    "  streetToggle.addEventListener('change',()=>{const g=svg.querySelector('.e25-roads');if(g)g.style.display=streetToggle.checked?'':'none';if(fit)updateStreetLabels(view());});"
  ].join('\n'));
  js=once(js,"    svg.setAttribute('viewBox',v.join(' '));","    svg.setAttribute('viewBox',v.join(' '));\n    updateStreetLabels(v);");
  js=once(js,"    const markers=[];","    drawStreetLayer();\n    const markers=[];");
  html=once(html,match[0],'<script type="application/json" id="e25-streets">'+json+'</script><script>'+js+'</script>');
  html=once(html,'<div class="e25-map-actions">','<div class="e25-map-actions"><label class="e25-street-toggle"><input id="e25-street-toggle" type="checkbox" checked/> Calles de referencia</label>');
  html=once(html,'<div class="e25-detail-pane"','<div class="e25-detail-pane"');
  html=once(html,'La residencia de los votantes y los límites de mesa quedan fuera de esta cartografía.</p></div>','La residencia de los votantes y los límites de mesa quedan fuera de esta cartografía.</p><p class="source"><span id="e25-street-attribution"></span> · <a id="e25-street-source" target="_blank" rel="noopener noreferrer">Fuente vial</a> · <a id="e25-street-license" target="_blank" rel="noopener noreferrer">Licencia</a> · <a href="/calles-base.json" download>Datos viales derivados (JSON)</a></p></div>');
  html=once(html,'#electoral25 #e25-map:active{cursor:grabbing}',[
    '#electoral25 #e25-map:active{cursor:grabbing}',
    '#electoral25 #e25-map .e25-roads{pointer-events:none}',
    '#electoral25 #e25-map .e25-roads path{fill:none;stroke:#f7f8f6;stroke-width:1.2;vector-effect:non-scaling-stroke;cursor:inherit}',
    '#electoral25 #e25-map .e25-roads text{fill:#444d50;stroke:#f8faf9;stroke-width:2;vector-effect:non-scaling-stroke;paint-order:stroke;stroke-linejoin:round}',
    '#electoral25 .e25-street-toggle{display:flex;align-items:center;gap:.3rem;font-size:.8rem}'
  ].join('\n'));
  worker=once(worker,'sha256-'+sha(old),'sha256-'+sha(js));
  worker=once(worker,"  if (!['/', '/index.html'].includes(new URL(request.url).pathname))",[
    "  if (new URL(request.url).pathname === '/calles-base.json') {",
    "    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});",
    '    const data=html.match(/<script type="application\\/json" id="e25-streets">([\\s\\S]*?)<\\/script>/)?.[1];',
    "    if(!data)return new Response(null,{status:404,headers});",
    "    return new Response(request.method==='HEAD'?null:data,{headers:{...headers,'Content-Type':'application/json; charset=utf-8','Content-Disposition':'attachment; filename=\"calles-base.json\"'}});",
    "  }",
    "  if (!['/', '/index.html'].includes(new URL(request.url).pathname))"
  ].join('\n'));
  return {html,worker};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const [,,basePath,htmlPath,workerPath,outHtml,outWorker]=process.argv;
  if(![basePath,htmlPath,workerPath,outHtml,outWorker].every(Boolean))throw new Error('Uso: node scripts/integrar-cartografia-base.mjs calles-base.json index.html worker/serve.mjs salida.html salida-worker.mjs');
  const result=integrate(readFileSync(htmlPath,'utf8'),readFileSync(workerPath,'utf8'),JSON.parse(readFileSync(basePath,'utf8')));
  // No sobrescribir originales: revisar diff y ejecutar pruebas antes de reemplazar archivos.
  writeFileSync(outHtml,result.html,{flag:'wx'});writeFileSync(outWorker,result.worker,{flag:'wx'});
}
