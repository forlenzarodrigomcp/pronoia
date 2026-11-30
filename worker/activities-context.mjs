// Contexto esencial: evidencia breve y revisable, no un buscador de coincidencias.
export const contextualQuestion = 'Prepará una ficha A4 de dos páginas (PDF; si no es posible, dos bloques de texto), hasta 420 palabras. Interpretá primero el propósito de la actividad. INFORMACIÓN: síntesis del contexto territorial y del tema, situación general, desafíos documentados y antecedentes institucionales útiles. Preferí 2 o 3 datos amplios con fuente, período y alcance a trámites o detalles marginales. El material adjunto es un punto de partida, no un límite: si tenés acceso autorizado al repositorio PRONOIA, consultá sus fuentes pertinentes; si disponés de investigación web, verificá los antecedentes necesarios en fuentes oficiales. Si no tenés acceso, trabajá con lo sustentado y reconocé brevemente los faltantes. COMUNICACIÓN: idea central, guion oral de 30 a 45 segundos y copy breve. Redactá para después de la actividad: apertura concreta, desarrollo del tema y cierre constructivo u optimista. Primera persona cuando la participación del protagonista esté confirmada. Si aún no ocurrió, rotulá el borrador una sola vez fuera de las piezas. Los datos respaldan el texto, no lo dominan. No inventes conversaciones, logros, compromisos, cifras ni atribuciones. Distinguí hechos, propuestas y resultados, y jurisdicciones. No adaptes mensajes políticos a opiniones o características de participantes. Redacción argentina, directa y natural.';

export function createContextCatalog(national, statisticalSeries, census) {
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const sources=new Map((national?.sources||[]).map(s=>[s.id,s]));
 const records=new Map((national?.records||[]).map(r=>[r.id,r]));
 const nationalCard=id=>{
  const r=records.get(id);if(!r)return null;
  const refs=(r.sources||[]).map(x=>sources.get(x)).filter(Boolean);
  if(!refs.length)return null;
  return {id,title:r.title,body:[r.summary,'Fecha: '+r.date+' · '+r.org,'Ámbito: '+(r.scope==='tdf'?'Tierra del Fuego':'nacional'),'Estado: '+r.status,'Alcance: '+r.limits,'Fuentes: '+refs.map(s=>s.title+' · '+s.url).join(' ; ')].join('\n')};
 };
 const seriesCard=(title,label,periods,id)=>{
  const g=(statisticalSeries||[]).find(x=>x.title===title),s=g?.series.find(x=>x.label===label);
  if(!g||!s)return null;
  const pairs=g.periods.map((p,i)=>[p,s.values[i]]).filter(([p,v])=>Number.isFinite(v)&&(!periods||periods.includes(p)));
  if(!pairs.length)return null;
  const fmt=new Intl.NumberFormat('es-AR',{maximumFractionDigits:2});
  return {id,title:g.title+' · '+s.label,body:pairs.map(([p,v])=>p+': '+fmt.format(v)+' '+s.unit).join('; ')+'\nFuente: '+g.source+' · '+g.url+'\nAlcance: '+g.limits};
 };
 const group=(...cards)=>cards.filter(Boolean);
 const privateJobs=seriesCard('Puestos privados registrados · Tierra del Fuego','Sector privado',['4°T 2023','4°T 2024','1°T 2025'],'empleo-provincial');
 // Indicadores de contexto, no perfiles de públicos ni predicciones.
 const coverage=[];
 if(census?.features?.length&&census.indicators?.[20]){
  const d=census.indicators[20], valid=census.features.map(f=>f.stats?.[d.table]).filter(t=>t&&Number.isFinite(t[d.n])&&Number.isFinite(t[d.d])&&t[d.d]>0);
  const n=valid.reduce((v,t)=>v+t[d.n],0),den=valid.reduce((v,t)=>v+t[d.d],0);
  if(den>0)coverage.push({id:'cobertura-provincial',title:d.label+' · Tierra del Fuego',body:new Intl.NumberFormat('es-AR',{maximumFractionDigits:1}).format(100*n/den)+' '+d.unit+'; Censo 2022, agregado de '+valid.length+' de '+census.features.length+' radios disponibles, no total municipal ni dato de barrio. Denominador: '+den+' ('+d.denominator+'). Fuente: De Grande y Salvia, Poblaciones, procesamiento REDATAM INDEC, https://poblaciones.org/@257701'});
 }
 const themes={
  economia:group(privateJobs,nationalCard('ipc-2025'),nationalCard('eph-ushuaia-riogrande-2026t2'),nationalCard('ipc-2026')),
  educacion:group(nationalCard('aprender-primaria-2025'),nationalCard('alfabetizacion-2024')),
  salud:coverage,
  seguridad:group(nationalCard('snic-2025')),
  energia:group(nationalCard('opex-tdf-2025'),nationalCard('balanza-energetica-sep-2026')),
  finanzas:group(nationalCard('fiscal-spn-2025'),nationalCard('fiscal-spn-oct-2026')),
  vivienda:[],
  general:[]
 };
 return {themes,extra:{comercio:group(nationalCard('pequenos-envios-tdf')),infancia:group(nationalCard('mortalidad-infantil-2025-parcial'))}};
}

// Fuente estática del selector, independiente de helpers del empaquetador.
export const contextSelectorSource=String.raw`function selectActivityContext(description,catalog){
 const text=String(description||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const rules=[
  ['economia',/\b(emprend\w*|pymes?|mipymes?|empleo|trabajo|econom\w*|producci\w*|industr\w*|comerci\w*|inversi\w*|salarios?|turis\w*)\b/],
  ['educacion',/\b(escuel\w*|educaci\w*|docent\w*|alfabetiz\w*|universidad\w*|estudiant\w*)\b/],
  ['salud',/\b(salud|hospital\w*|medic\w*|sanitari\w*|osef|cobertura|pami)\b/],
  ['seguridad',/\b(seguridad|delitos?|polici\w*)\b/],
  ['energia',/\b(energia|hidrocarbur\w*|petrol\w*|gasifer\w*)\b/],
  ['finanzas',/\b(presupuest\w*|finanzas|fiscal|coparticip\w*)\b/],
  ['vivienda',/\b(viviend\w*|alquiler\w*|urbaniz\w*|saneamiento)\b/]
 ];
 const themes=rules.map(([name,re])=>({name,index:text.search(re)})).filter(x=>x.index>=0).sort((a,b)=>a.index-b.index).map(x=>x.name);
 const hits=[],seen=new Set();
 const tolhuinOnly=/\btolhuin\b/.test(text)&&!/\b(ushuaia|rio grande)\b/.test(text);
 const push=c=>{if(c&&!(tolhuinOnly&&c.id==='eph-ushuaia-riogrande-2026t2')&&!seen.has(c.id)){seen.add(c.id);hits.push(c);}};
 // Balancear los temas en vez de inundar el contexto con un único conjunto.
 for(let i=0;i<4;i++)for(const t of themes.slice(0,2))push(catalog.themes[t]?.[i]);
 if(/\b(ventas? al continente|envios? al continente|comercio electronico|exportaci\w*|comercializ\w* fuera)\b/.test(text))for(const c of catalog.extra.comercio)push(c);
 if(/\b(mortalidad infantil|salud infantil|neonat\w*)\b/.test(text))for(const c of catalog.extra.infancia)push(c);
 return {themes:themes.length?themes:['general'],cards:hits.slice(0,6)};
}`;

export function renderContextualActivityScript(catalog){
 const serialized=JSON.stringify(catalog).replace(/</g,'\\u003c');
 const question=JSON.stringify(contextualQuestion).replace(/</g,'\\u003c');
 return '(()=>{const button=document.getElementById("act-context");if(!button)return;const catalog='+serialized+';const select='+contextSelectorSource+';const question='+question+';button.addEventListener("click",()=>{const description=document.getElementById("act-description").value;const status=document.getElementById("act-status");if(description.trim().length<12){status.textContent="Describí la actividad en dos o tres oraciones.";return;}if(typeof setAssistantContext!=="function"){status.textContent="El asistente no está disponible.";return;}const evidence=document.getElementById("act-evidence");if(evidence)evidence.hidden=true;const context=select(description,catalog);const body="Descripción aportada por el usuario:\\n"+description;const referenceText=body+"\\n\\nCONTEXTO ESENCIAL (antecedentes, no hechos de la actividad)\\n"+(context.cards.length?context.cards.map(c=>c.title+"\\n"+c.body).join("\\n\\n"):"No hay contexto general seleccionado. Consultá fuentes pertinentes si tenés acceso; no rellenes con detalles marginales.")+"\\n\\nBiblioteca PRONOIA (solo si tenés conexión autorizada a GitHub): forlenzarodrigomcp/pronoia, rama main. No supongas acceso; si no está disponible, usá las fuentes citadas o reconocé el faltante.";if(setAssistantContext({title:"Preparación de actividades",label:"Contexto esencial",body,referenceText,sourceId:"actividades-locales"},question))status.textContent="Ficha contextual preparada. Revisala y abrila en ChatGPT.";});})();';
}
