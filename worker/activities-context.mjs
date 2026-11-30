// Preparación de actividades: contexto esencial, breve y revisable, armado con datos existentes de PRONOIA.
// No es un buscador de coincidencias: reglas explícitas por tema y localidad eligen pocas fichas pertinentes.

// Consigna única de la ficha de dos páginas (camino principal y búsqueda específica).
// El criterio institucional se condensa aquí; el compositor ya agrega «no adaptar mensajes a participantes».
export const activityQuestion = [
 'Prepará una ficha de dos páginas A4 (PDF o DOCX si podés generar archivos; si no, dos bloques «Página 1» y «Página 2»), de hasta 420 palabras, para un dirigente de La Libertad Avanza en Tierra del Fuego.',
 '',
 'PÁGINA 1 · INFORMACIÓN',
 'Qué es la actividad y por qué importa. Después, una visión general del tema y del lugar en 3 a 5 datos o antecedentes vigentes, cada uno con fuente, período y alcance; dejá de lado trámites y detalles administrativos. Cerrá con los problemas documentados y las medidas en curso.',
 'Usá primero los antecedentes adjuntos. Lo que falte, buscalo en fuentes oficiales (INDEC, IPIEC, Boletín Oficial y portales nacionales, provinciales y municipales) y citá el enlace; si no lo encontrás, omitilo.',
 '',
 'PÁGINA 2 · COMUNICACIÓN',
 'Idea central en una frase. Guion de 30 a 45 segundos en primera persona del dirigente, como se habla: abrí con el hecho concreto, explicá con uno o dos datos por qué importa y cerrá de forma constructiva, sin prometer lo que no está confirmado. Copy para redes de dos a cuatro líneas, con el mismo tono.',
 'Escribila en pasado. Si la actividad todavía no ocurrió, poné una sola vez arriba «Borrador para publicar después de la actividad». Si no consta que el dirigente participó, no digas que estuvo.',
 '',
 'CRITERIOS',
 '- Atribución: distinguí lo que hizo la gestión nacional, lo que hizo el dirigente o su bloque (solo si figura en la descripción) y lo que hicieron otros gobiernos, con organismo, jurisdicción, fecha y estado (anuncio, vigente o con resultados medidos). No presentes medidas de terceros como logros propios ni omitas información pertinente por su autoría.',
 '- Hechos: la descripción es el relato del usuario y las opiniones de participantes son percepciones, no hechos comprobados. No inventes asistentes, declaraciones, cifras, acuerdos ni compromisos, ni presentes datos provinciales o nacionales como propios del barrio o la localidad.',
 '- Estilo: español rioplatense, claro y natural; sin consignas, portada, anexos ni conclusiones de relleno.'
].join('\n');

// Recursos públicos productivos ya relevados (29/11/2026). Se reutilizan; no se amplían.
export const productiveResources=[
  {
    "id": "rg-escuela-emprendedores",
    "label": "Escuela Municipal de Emprendedores · Río Grande",
    "scope": "rg",
    "topics": ["emprendedurismo","emprendedores","capacitación","formalización","comercialización","gestión de negocios"],
    "source": "Municipio de Río Grande",
    "url": "https://emprende.riogrande.gob.ar/escuela-municipal-de-emprendedores/",
    "body": "La escuela municipal describe formación para emprendimientos locales en planificación de negocios, formalización, marketing y herramientas digitales, además de orientación personalizada y acceso a alternativas financieras. Alcance: municipio de Río Grande; no se informan resultados ni cobertura específicos de Margen Sur. La oferta, inscripción y disponibilidad deben consultarse en el portal."
  },
  {
    "id": "tdf-financiamiento-emprendedores",
    "label": "Financiamiento provincial para emprendimientos y PyMEs · Tierra del Fuego",
    "scope": "prov",
    "topics": ["emprendedurismo","emprendedores","pymes","financiamiento","producción"],
    "source": "Ministerio de Producción y Ambiente de Tierra del Fuego",
    "url": "https://prodyambiente.tierradelfuego.gob.ar/financiamiento-provincial/",
    "body": "El portal provincial describe créditos no bancarios para actividades productivas y apoyos no reembolsables para determinados emprendimientos y MiPyMEs formalizados. Entre los destinos publicados figuran bienes de capital, capital de trabajo y habilitaciones, según línea. Alcance: provincial. La página no acredita por sí sola cupos, apertura, montos actualizados ni concesión; consultar requisitos y disponibilidad con el organismo."
  },
  {
    "id": "ar-registro-mipyme",
    "label": "Registro y certificado MiPyME para emprendimientos · Argentina",
    "scope": "nacional",
    "topics": ["emprendedurismo","emprendedores","pymes","formalización","registro","certificado"],
    "source": "Argentina.gob.ar · Ministerio de Economía / ARCA",
    "url": "https://www.argentina.gob.ar/servicio/registrar-una-pyme",
    "body": "El trámite nacional gratuito permite solicitar la categorización MiPyME por vía electrónica. Entre los requisitos publicados figuran CUIT, clave fiscal, inscripción tributaria y declaraciones correspondientes; la obtención del certificado depende de cumplir los requisitos de categorización. Alcance: nacional. No es un subsidio ni un crédito automático; consultar requisitos actualizados para cada caso."
  }
];

const CENSUS_SOURCE='De Grande y Salvia, Indicadores del Censo 2022 (Poblaciones, procesamiento REDATAM de INDEC), CC BY 4.0 · https://poblaciones.org/@257701';
// Índices de data/censo2022-tdf.json usados por los perfiles departamentales.
const CENSUS_INDICATORS=[0,5,6,7,9,11,13,15,16,18,19,20,22];
const DEPARTMENTS=['Ushuaia','Río Grande','Tolhuin'];

export function createContextCatalog(national, statisticalSeries, census, normative) {
 const fmt=(v,d=1)=>new Intl.NumberFormat('es-AR',{maximumFractionDigits:d}).format(v);
 const date=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s))?String(s).split('-').reverse().join('/'):String(s||'');
 const sources=new Map((national?.sources||[]).map(s=>[s.id,s]));
 const records=new Map((national?.records||[]).map(r=>[r.id,r]));
 const status={aprobada:'aprobada',implementada:'implementada',vigente:'vigente',anunciada:'anunciada'};
 const cards={};
 const add=(id,card)=>{if(card)cards[id]=card;};
 // Gestión Nacional: síntesis, organismo, fecha, alcance y fuente original.
 for(const r of records.values()){
  const refs=(r.sources||[]).map(x=>sources.get(x)).filter(Boolean);
  if(!refs.length)continue;
  add(r.id,{title:r.title,body:[
   r.summary,
   date(r.date)+' · '+r.org+' · '+(r.scope==='tdf'?'vínculo con Tierra del Fuego':'ámbito nacional')+(status[r.status]?' · '+status[r.status]:''),
   'Alcance: '+r.limits,
   'Fuente: '+refs.slice(0,2).map(s=>s.title+' · '+s.url).join(' ; ')
  ].join('\n')});
 }
 // Series estadísticas: últimas lecturas disponibles, con fuente y alcance.
 const series=(id,title,labels,last=3)=>{
  const g=(statisticalSeries||[]).find(x=>x.title===title);if(!g)return;
  const lines=labels.map(label=>{
   const s=g.series.find(x=>x.label===label);if(!s)return '';
   const pairs=g.periods.map((p,i)=>[p,s.values[i]]).filter(([,v])=>Number.isFinite(v)).slice(-last);
   if(!pairs.length)return '';
   const prefix=labels.length>1?label+': ':'';
   // Una sola lectura: valor y período entre paréntesis.
   return pairs.length===1?prefix+fmt(pairs[0][1],2)+' '+s.unit+' ('+pairs[0][0]+')':prefix+pairs.map(([p,v])=>p+': '+fmt(v,2)+' '+s.unit).join('; ');
  }).filter(Boolean);
  if(!lines.length)return;
  add(id,{title:g.title,body:lines.join('\n')+'\nFuente: '+g.source+' · '+g.url+'\nAlcance: '+g.limits});
 };
 series('empleo-provincial','Puestos privados registrados · Tierra del Fuego',['Sector privado']);
 series('mipymes-territorial','Distribución territorial de MiPyMEs fueguinas',['Ushuaia','Río Grande','Tolhuin'],1);
 series('coparticipacion-municipal','Coparticipación transferida a los municipios fueguinos',['Ushuaia','Río Grande','Tolhuin'],2);
 // Biblioteca Normativa: marco legal de referencia, con advertencia de vigencia.
 for(const it of normative?.items||[]){
  if(['19640','1071','1018'].includes(it.id))add('norma-'+it.id,{title:it.title,body:it.summary+' '+(it.review||'')+'\nEstado de la ficha: '+it.status+'\nFuente: '+it.url});
 }
 // Recursos productivos ya relevados.
 for(const r of productiveResources)add(r.id,{title:r.label,body:r.body+'\nFuente: '+r.source+' · '+r.url+' (consulta 29/11/2026)'});
 // Censo 2022 por departamento: sumas de numeradores y denominadores por radio.
 const territory={};
 if(census?.features?.length&&census.indicators){
  const profile=name=>{
   const feats=census.features.filter(f=>!name||DEPARTMENTS.includes(f.department)&&f.department===name);
   const out={name:name||'Tierra del Fuego',radios:feats.length,values:{}};
   for(const i of CENSUS_INDICATORS){
    const d=census.indicators[i];if(!d)continue;
    const valid=feats.map(f=>f.stats?.[d.table]).filter(t=>t&&Number.isFinite(t[d.n])&&(d.d===null||Number.isFinite(t[d.d])&&t[d.d]>0));
    if(!valid.length)continue;
    const n=valid.reduce((v,t)=>v+t[d.n],0);
    if(d.d===null){out.values[i]={label:d.label,text:fmt(n,0)+' '+d.unit,valid:valid.length};continue;}
    const den=valid.reduce((v,t)=>v+t[d.d],0);
    if(den>0)out.values[i]={label:d.label,text:fmt(100*n/den)+' '+d.unit,valid:valid.length};
   }
   return out;
  };
  for(const name of DEPARTMENTS)territory[name]=profile(name);
  territory.provincia=profile(null);
 }
 // Solo viajan al navegador las fichas que las reglas pueden elegir.
 const used=new Set([...contextSelectorSource.matchAll(/cards:\[([^\]]*)\]/g)].flatMap(m=>m[1].match(/'[^']+'/g)||[]).map(x=>x.slice(1,-1)));
 for(const id of Object.keys(cards))if(!used.has(id))delete cards[id];
 return {cards,territory,censusSource:CENSUS_SOURCE};
}

// Fuente estática del selector, independiente de helpers del empaquetador.
export const contextSelectorSource=String.raw`function selectActivityContext(description,catalog){
 const text=String(description||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
 // Cada regla: tema, expresión, fichas en orden de prioridad e indicadores censales del departamento.
 const rules=[
  {name:'economia',label:'economía',re:/\b(econom\w*|actividad productiva|desarrollo productivo)\b/,cards:['empleo-provincial','ipc-2026','opex-tdf-2025','eph-ushuaia-riogrande-2026t2']},
  {name:'empleo',label:'empleo',re:/\b(empleo\w*|desemple\w*|desocupa\w*|salari\w*|puestos de trabajo|mercado laboral|trabajadores)\b/,cards:['empleo-provincial','eph-ushuaia-riogrande-2026t2','laboral-2026']},
  {name:'emprendimientos',label:'emprendimientos',re:/\b(emprend\w*|microemprend\w*)\b/,cards:['empleo-provincial','ipc-2026','ipc-2025','tdf-financiamiento-emprendedores','rg-escuela-emprendedores']},
  {name:'comercio',label:'comercio y pymes',re:/\b(pymes?|mipymes?|comerci\w*|negocio\w*)\b/,cards:['empleo-provincial','ipc-2026','mipymes-territorial']},
  {name:'financiamiento',label:'financiamiento productivo',re:/\b(financiamiento|creditos?|microcredit\w*)\b/,cards:['tdf-financiamiento-emprendedores']},
  {name:'precios',label:'precios y costos',re:/\b(precios?|costos?|inflacion|tarifas?|canasta)\b/,cards:['ipc-2026','ipc-2025']},
  {name:'industria',label:'industria y régimen de promoción',re:/\b(industr\w*|fabric\w*|19\.?640|promocion industrial|subregimen|electronic\w*|importacion\w*|aranceles?)\b/,cards:['norma-19640','celulares-tdf','pequenos-envios-tdf']},
  {name:'educacion',label:'educación',re:/\b(escuel\w*|educa\w*|docent\w*|alfabetiz\w*|alumn\w*|aprendizaj\w*|lectura|colegio\w*|jardin de infantes|jardines)\b/,cards:['aprender-primaria-2025','alfabetizacion-2024','escuelas-alfa-25','norma-1018'],census:[16,19]},
  {name:'universidad',label:'universidad',re:/\b(universid\w*|universitari\w*|untdf|utn|facultad\w*)\b/,cards:['cin-funcionamiento-24','presupuesto-2026']},
  {name:'salud',label:'salud',re:/\b(salud|hospital\w*|medic\w*|sanitari\w*|osef|guardias?|especialistas?|pami|enfermer\w*)\b/,cards:[],census:[20,22]},
  {name:'osef',label:'obra social provincial',re:/\b(osef|obra social)\b/,cards:['norma-1071']},
  {name:'infancia',label:'salud infantil',re:/\b(mortalidad infantil|salud infantil|neonat\w*)\b/,cards:['mortalidad-infantil-2025-parcial']},
  {name:'discapacidad',label:'discapacidad',re:/\b(discapacidad\w*)\b/,cards:['discapacidad-2026']},
  {name:'seguridad',label:'seguridad',re:/\b(seguridad|inseguridad|delitos?|robos?|hurtos?|polic\w*|violencia)\b/,cards:['snic-2025']},
  {name:'vivienda',label:'vivienda y suelo',re:/\b(viviendas?|habitacional\w*|suelo urbano|acceso al suelo|lotes?|terrenos?|alquiler\w*|inquilin\w*|urbaniz\w*|hacinamiento)\b/,cards:[],census:[9,7,6]},
  {name:'saneamiento',label:'agua, cloacas y gas',re:/\b(agua|cloaca\w*|saneamiento|red de gas|garrafa\w*)\b/,cards:[],census:[13,11,15]},
  {name:'alumbrado',label:'alumbrado público',re:/\b(alumbrado|luminaria\w*)\b/,cards:[]},
  {name:'colectivos',label:'transporte urbano',re:/\b(transporte|colectivo\w*|omnibus)\b/,cards:[]},
  {name:'rutas',label:'rutas',re:/\b(ruta nacional|ruta 3|rn ?3|rutas? provincial\w*|corredor vial)\b/,cards:['rn3-inventario']},
  {name:'aereo',label:'transporte aéreo',re:/\b(vuelos?|aere\w*|aerolinea\w*|aeropuerto\w*)\b/,cards:['transporte-2024']},
  // Cruceros es turismo: el plan de obras y la intervención del puerto entran solo si se nombra el puerto.
  {name:'puerto',label:'puerto',re:/\b(puertos?|portuari\w*)\b/,cards:['puerto-plan','puerto-ushuaia']},
  {name:'turismo',label:'turismo',re:/\b(turis\w*|temporada|hotel\w*|cruceros?)\b/,cards:[]},
  {name:'pesca',label:'pesca',re:/\b(pesca\w*|pesquer\w*|pescador\w*)\b/,cards:[]},
  {name:'energia',label:'energía e hidrocarburos',re:/\b(energia|hidrocarbur\w*|petrol\w*|gasifer\w*|offshore)\b/,cards:['opex-tdf-2025','gas-tdf-2024','fenix-inicio-2024','balanza-energetica-sep-2026']},
  {name:'finanzas',label:'finanzas públicas',re:/\b(presupuesto(?! universitario)|fiscal\w*|coparticip\w*|impuesto\w*)\b/,cards:[]},
  {name:'coparticipacion',label:'coparticipación',re:/\b(coparticip\w*)\b/,cards:['coparticipacion-municipal']},
  {name:'social',label:'pobreza y asistencia',re:/\b(pobreza|indigencia|comedor\w*|alimentar|asistencia social)\b/,cards:['pobreza-eph','comedores-24','alimentar-ampliacion-2024'],census:[6]},
  {name:'jubilados',label:'jubilados y PAMI',re:/\b(pami|jubilad\w*|adultos mayores)\b/,cards:['pami-medicamentos-24']},
  {name:'parques',label:'parques nacionales',re:/\b(parque nacional|parques nacionales|areas? protegidas?)\b/,cards:['parques-permisos-25']},
  {name:'defensa',label:'defensa y Antártida',re:/\b(base naval|armada|antartid\w*|defensa nacional)\b/,cards:['bniu-platea-25','petrel-modulos-25']},
  {name:'malvinas',label:'Malvinas',re:/\b(malvinas|veteranos|excombatientes)\b/,cards:['malvinas-expedientes-24','malvinas-2024']}
 ];
 const themes=rules.map(rule=>({rule,index:text.search(rule.re)})).filter(x=>x.index>=0).sort((a,b)=>a.index-b.index).map(x=>x.rule);
 const places=[
  ['Ushuaia',/\bushuaia\b/],
  ['Río Grande',/\b(rio grande|margen sur|chacra\w*)\b/],
  ['Tolhuin',/\btolhuin\b/]
 ].map(([name,re])=>({name,index:text.search(re)})).filter(x=>x.index>=0).sort((a,b)=>a.index-b.index).map(x=>x.name).slice(0,2);
 const barrio=/\b(margen sur|chacra\w*|barrio\w*)\b/.test(text);
 const tolhuinOnly=places.length===1&&places[0]==='Tolhuin';
 const usable=id=>{
  if(id==='eph-ushuaia-riogrande-2026t2'&&tolhuinOnly)return false;
  if(id==='rg-escuela-emprendedores'&&!places.includes('Río Grande'))return false;
  return Boolean(catalog.cards&&catalog.cards[id]);
 };
 // Perfil censal del departamento: población y, si corresponde, indicadores del tema.
 const indicators=[];for(const t of themes)for(const i of t.census||[])if(!indicators.includes(i))indicators.push(i);
 const territorial=[];
 const profileCard=(p,withPopulation)=>{
  const keys=(withPopulation?[0,5]:[]).concat(indicators).filter(i=>p&&p.values[i]);
  if(!keys.length)return null;
  const radios=p.values[keys[0]].valid;
  const lines=keys.map(i=>p.values[i].label+': '+p.values[i].text);
  const scope=p.name==='Tierra del Fuego'?'total de radios con datos de la provincia':'departamento '+p.name+'; no es dato de un barrio ni del ejido municipal';
  return {id:'censo-'+p.name,title:(p.name==='Tierra del Fuego'?'Tierra del Fuego':'Departamento '+p.name)+' · Censo 2022',body:lines.join('\n')+'\nAlcance: '+scope+'. Suma de '+radios+' de '+p.radios+' radios censales; personas y hogares en viviendas particulares familiares.'+(barrio&&p.name!=='Tierra del Fuego'?' No hay apertura por barrio en este dato.':'')+'\nFuente: '+catalog.censusSource};
 };
 const territory=catalog.territory||{};
 for(const name of places){const c=profileCard(territory[name],true);if(c)territorial.push(c);}
 if(!places.length&&indicators.length){const c=profileCard(territory.provincia,false);if(c)territorial.push(c);}
 // Fichas temáticas: alternar entre los primeros temas para no saturar con uno solo.
 const thematic=[],seen=new Set();
 // Visión general primero: programas, trámites y distribuciones administrativas son detalle (como máximo uno, al final).
 const detail=new Set(['tdf-financiamiento-emprendedores','rg-escuela-emprendedores','ar-registro-mipyme','mipymes-territorial']);
 const general=id=>!detail.has(id);
 // Hasta cuatro fichas temáticas y no más de tres por tema.
 for(let i=0;i<3&&thematic.length<4;i++)for(const t of themes.slice(0,3)){
  const id=(t.cards||[]).filter(x=>usable(x)&&general(x))[i];
  if(id&&!seen.has(id)&&thematic.length<4){seen.add(id);thematic.push({id,...catalog.cards[id]});}
 }
 if(thematic.length<4){
  const extra=themes.slice(0,3).flatMap(t=>(t.cards||[]).filter(x=>usable(x)&&!general(x))).find(id=>!seen.has(id));
  if(extra){seen.add(extra);thematic.push({id:extra,...catalog.cards[extra]});}
 }
 const covered=t=>(t.cards||[]).some(usable)||((t.census||[]).length>0&&territorial.length>0);
 const gaps=themes.filter(t=>!covered(t)&&!(t.name==='finanzas'&&themes.some(x=>x.name==='coparticipacion'))).map(t=>t.label);
 return {themes:themes.map(t=>t.name),places,cards:territorial.concat(thematic),gaps:[...new Set(gaps)]};
}`;

// Texto de referencia de la actividad: relato del usuario, antecedentes elegidos y faltantes.
export const contextTextSource=String.raw`function activityReference(description,context,extra){
 const body='Descripción aportada por el usuario (relato sin verificar):\n'+description;
 const parts=[body];
 parts.push('ANTECEDENTES DE PRONOIA (contexto, no hechos de la actividad)\n'+(context.cards.length?context.cards.map(c=>c.title+'\n'+c.body).join('\n\n'):'PRONOIA no tiene antecedentes propios para esta actividad.'));
 if(extra&&extra.length)parts.push('ANTECEDENTES DE LA BÚSQUEDA DOCUMENTAL ESPECÍFICA (elegidos por el usuario; verificar pertinencia)\n'+extra.join('\n\n---\n\n'));
 const missing=context.gaps.length?'PRONOIA no tiene antecedentes propios sobre: '+context.gaps.join(', ')+'. Buscalos en fuentes oficiales y citalos; si no los encontrás, omitilos.':(context.themes.length?'':'No se identificó un tema con antecedentes en PRONOIA. Si la ficha lo necesita, buscá en fuentes oficiales.');
 if(missing)parts.push(missing);
 return {body,referenceText:parts.join('\n\n')};
}`;

export function renderContextualActivityScript(catalog){
 const serialized=JSON.stringify(catalog).replace(/</g,'\\u003c');
 const question=JSON.stringify(activityQuestion).replace(/</g,'\\u003c');
 return '(()=>{const catalog='+serialized+';const select='+contextSelectorSource+';const reference='+contextTextSource+';const question='+question+';'
  +'window.pronoiaActivityContext=function(description,extra){const context=select(description,catalog);const ref=reference(description,context,extra);return {question,context,body:ref.body,referenceText:ref.referenceText};};'
  +'const button=document.getElementById("act-context");if(!button)return;'
  +'button.addEventListener("click",()=>{const description=document.getElementById("act-description").value;const status=document.getElementById("act-status");if(description.trim().length<12){status.textContent="Describí la actividad en dos o tres oraciones.";return;}if(typeof setAssistantContext!=="function"){status.textContent="El asistente no está disponible.";return;}const evidence=document.getElementById("act-evidence");if(evidence)evidence.hidden=true;const prepared=window.pronoiaActivityContext(description,[]);'
  +'if(setAssistantContext({title:"Preparación de actividades",label:"Contexto esencial",body:prepared.body,referenceText:prepared.referenceText,sourceId:"actividades-locales"},question))status.textContent="Ficha preparada con "+prepared.context.cards.length+(prepared.context.cards.length===1?" antecedente":" antecedentes")+". Revisala y abrila en ChatGPT.";});})();';
}
