const navAnchor = '<a class="nav-child" data-id="fuentes" href="#fuentes">';
const pageAnchor = '<section class="page" id="fuentes">';
const providerId = 'gestion-nacional';
const kinds = {medida:'Medidas y resultados', discurso:'Biblioteca discursiva', indicador:'Indicadores', documento:'Fuentes y metodología'};
const states = {
  anuncio:'Anuncio', proyecto:'Proyecto', aprobada:'Medida aprobada', reglamentada:'Medida reglamentada',
  implementada:'Implementación documentada', oficial:'Resultado informado', estadistico:'Evidencia estadística',
  discurso:'Declaración original', documento:'Documento de gestión', pendiente:'Estado pendiente de verificación'
};
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);

export function validateNationalData(data) {
  if (data?.version!==1 || !Array.isArray(data.topics) || !Array.isArray(data.sources) || !Array.isArray(data.records)) {
    throw Error('Catálogo nacional inválido');
  }
  const date = input => /^\d{4}-\d{2}-\d{2}$/.test(input) && !Number.isNaN(Date.parse(input)) &&
    new Date(input).toISOString().slice(0,10)===input;
  const nonempty = value => typeof value==='string' && value.trim().length>0;
  const topics = new Set(data.topics);
  const sourceIds = new Set(), urls = new Set(), recordIds = new Set();
  if (!date(data.verified) || topics.size!==data.topics.length || data.topics.some(t=>!nonempty(t))) {
    throw Error('Cobertura de Gestión Nacional inválida');
  }
  for (const source of data.sources) {
    const url = new URL(source.url);
    if (!nonempty(source.id) || sourceIds.has(source.id) || url.protocol!=='https:' ||
        url.username || url.password || urls.has(url.href) || !nonempty(source.title) ||
        !nonempty(source.org) || !nonempty(source.role) || !date(source.checked) || source.checked>data.verified) {
      throw Error('Fuente inválida o duplicada: '+source.id);
    }
    sourceIds.add(source.id);
    urls.add(url.href);
  }
  const validState = {
    medida:['anuncio','proyecto','aprobada','reglamentada','implementada','oficial','pendiente'],
    discurso:['discurso'], indicador:['estadistico','oficial'], documento:['documento']
  };
  for (const r of data.records) {
    if (!nonempty(r.id) || recordIds.has(r.id) || !validState[r.kind]?.includes(r.status) ||
        !date(r.date) || r.date<'2023-12-10' || r.date>data.verified ||
        !date(r.checked) || r.checked<r.date || r.checked>data.verified ||
        !nonempty(r.title) || !nonempty(r.org) || !nonempty(r.summary) || !nonempty(r.limits) ||
        !Array.isArray(r.topics) || !r.topics.length || r.topics.some(t=>!topics.has(t)) ||
        !Array.isArray(r.sources) || !r.sources.length || r.sources.some(id=>!sourceIds.has(id)) ||
        !['nacional','tdf'].includes(r.scope) || !r.details || Array.isArray(r.details) ||
        Object.entries(r.details).some(([k,v])=>!nonempty(k)||!nonempty(v))) {
      throw Error('Ficha inválida o duplicada: '+r.id);
    }
    if ((r.scope==='tdf' && !nonempty(r.details['Vínculo con Tierra del Fuego'])) ||
        (r.kind==='discurso' && !['Autor','Cargo','Tipo de intervención','Contexto'].every(k=>nonempty(r.details[k]))) ||
        (r.kind==='indicador' && !['Período y universo','Unidad'].every(k=>nonempty(r.details[k])))) {
      throw Error('Falta trazabilidad específica: '+r.id);
    }
    if (r.quote && (r.kind!=='discurso' || !nonempty(r.quote.text) ||
        r.quote.text.trim().split(/\s+/).length>25 || !r.sources.includes(r.quote.source))) {
      throw Error('Cita sin fuente o demasiado extensa: '+r.id);
    }
    recordIds.add(r.id);
  }
  for (const r of data.records) {
    if (r.related && (!Array.isArray(r.related) || r.related.some(id=>id===r.id || !recordIds.has(id)))) {
      throw Error('Relación sin ficha de destino: '+r.id);
    }
  }
  return data;
}

export function createNationalCatalog(data, labels, id) {
  const norm = value => String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  const words = value => norm(value).match(/[a-z0-9]+/g)??[];
  const sourceById = new Map(data.sources.map(s=>[s.id,s]));
  const recordById = new Map(data.records.map(r=>[r.id,r]));
  const ordered = [...data.records].sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
  const details = r => Object.entries(r.details);
  const sources = r => r.sources.map(key=>sourceById.get(key));
  const related = r => (r.related??[]).map(key=>recordById.get(key));
  const list = r => [r.title,r.org,r.summary,r.date,r.status,...r.topics,...(r.tags??[]),
    ...details(r).flat(),r.quote?.text,r.scope==='tdf'?'Tierra del Fuego fueguino TDF':'Gobierno nacional'];
  const indexed = new Map(ordered.map(r=>[r.id,new Set(words(list(r).join(' ')))]));
  const stop = new Set('que cuales cual como en el la las los a de del por un una y o se al sobre desde para con fueron estan son su este esta hoy gobierno nacional gestion milei argentina argentinos'.split(' '));
  const groups = [
    [/desregul|burocrac|tramite/,['desregulacion','modernizacion','burocracia']],
    [/empleo|desempleo|salari|laboral|desocup/,['empleo','desempleo','desocupacion','laboral','salarios']],
    [/fiscal|presupuest|superavit|deficit/,['fiscal','presupuestaria','superavit','deficit']],
    [/seguridad|delito|homicid/,['seguridad','snic','homicidios']],
    [/inflacion|ipc|precios/,['inflacion','ipc','precios']],
    [/monetari|cambiari|bcra/,['monetaria','bcra','bandas','cambiario']]
  ];
  function filter({view, topic, year, org, status, query}) {
    const terms = words(query);
    return ordered.filter(r=>
      (view==='tdf'?r.scope==='tdf':!view||view===r.kind) &&
      (!topic||r.topics.includes(topic)) && (!year||r.date.startsWith(year)) &&
      (!org||r.org===org) && (!status||r.status===status) &&
      terms.every(t=>[...indexed.get(r.id)].some(w=>w.includes(t))));
  }
  function asResult(r) {
    const documentLinks = sources(r).map(s=>s.title+' · '+s.role+' · '+s.url);
    return {
      title:'Gestión Nacional', label:r.title, body:r.summary, sourceId:id, recordId:r.id,
      referenceText:[
        r.title, r.date+' · '+r.org+' · '+labels[r.status],
        'Alcance: '+(r.scope==='tdf'?'vínculo documentado con Tierra del Fuego':'Nacional'),
        r.summary, ...details(r).map(([key,value])=>key+': '+value),
        ...(r.quote ? ['Cita documental: «'+r.quote.text+'» ('+sourceById.get(r.quote.source).title+')'] : []),
        'Límites: '+r.limits, 'Verificación: '+r.checked, ...documentLinks,
        ...related(r).map(item=>'Relacionado: '+item.title+' · '+item.date+' · '+sources(item)[0].url)
      ].join('\n')
    };
  }
  function search(query, limit=8) {
    const q=norm(query);
    const geo=/\b(tierra del fuego|tdf|fueguin\w*|ushuaia|rio grande|tolhuin)\b/.test(q);
    const national=/\b(milei|presidente|presidencial|gobierno nacional|gestion nacional|medidas nacionales|nacion|nacional|bcra|indec|desregulacion|rigi|ministerio de seguridad)\b/.test(q);
    const local=/\b(gobernador|gobierno provincial|melella|municipal|intendente)\b/.test(q);
    const pending=/\b(no (?:estan|fueron|se han) implementad\w*|sin implement\w*|pendientes|solo anunciad\w*)\b/.test(q);
    const speech=/\b(dijo|discurs\w*|declar\w*|promet\w*|disert\w*)\b/.test(q);
    const results=/\b(logr\w*|resultad\w*|avanc\w*)\b/.test(q);
    const stats=/\b(indicador\w*|estadistic\w*|evolucion\w*|tasa|cifra\w*|serie\w*|evidencia)\b/.test(q);
    const measures=/\b(medid\w*|reform\w*|implement\w*|decret\w*)\b/.test(q);
    const years=words(q).filter(w=>/^20\d{2}$/.test(w));
    const historic=years.length&&/\b(inflacion|ipc|desempleo|empleo|pobreza|eph|snic|equilibrio fiscal)\b/.test(q);
    if(!national&&(geo||local||(!pending&&!historic&&!(results&&/\bgobierno\b/.test(q)))))return [];
    const ignore=new Set([...stop,...'presidente presidencial javier hizo hacer hecho tuvo tener tomo cuales fueron dio dijo decir discursos discurso declaraciones declaracion logro logros resultados resultado avances avance medidas medida reformas reforma implemento implementadas implementados implementacion implementado anunciadas anunciados todavia pendientes pendiente fuentes fuente evidencia indicadores indicador datos dato cifras cifra evolucion evolucionaron evoluciono diciembre hasta durante informacion cuanto cuantos impacta afectan directamente impacto materia nivel abrir apertura mejorar cambio cambios compara comparar explica gobierno nacional gestion nacion nacionales tierra fuego tdf fueguino fueguinas fueguinos ushuaia rio grande tolhuin ministerio'.split(' ')]);
    const terms=words(q).filter(w=>w.length>2&&!ignore.has(w)&&!/^20\d{2}$/.test(w));
    const extra=[
      [/export|retencion|comercio exterior|aduan|courier|import/,['exportacion','exportaciones','exportar','retenciones','aduana','aduanera','comercio','exterior','courier','importacion']],
      [/educacion|escolar|alfabetiz|escuela|docent/,['educacion','alfabetizacion','escolar','escuelas','formacion']],
      [/salud|hospital|vacuna|sanitar/,['salud','hospital','vacunas','sanitaria']],
      [/energia|hidrocarbur|petroleo|gas\b/,['energia','hidrocarburos','petroleo','gas']],
      [/pobreza|indigencia/,['pobreza','indigencia']]
    ];
    const aliases=[...groups,...extra].filter(([p])=>p.test(q)).flatMap(([,items])=>items);
    const targets=[...new Set([...terms,...aliases])];
    const broad=targets.length===0&&(national||pending||results||speech);
    return ordered.flatMap(r=>{
      if(geo&&r.scope!=='tdf'||pending&&!['anuncio','proyecto','pendiente'].includes(r.status)||speech&&r.kind!=='discurso')return [];
      if(speech&&/\b(milei|presidente|presidencial)\b/.test(q)&&r.details.Autor!=='Javier Milei')return [];
      const tokens=indexed.get(r.id);
      const hit=t=>tokens.has(t)||(t.length>=5&&[...tokens].some(w=>w.startsWith(t)||t.startsWith(w)&&w.length>=5));
      if(!broad&&!pending&&!(aliases.length?aliases.some(hit):targets.some(hit)))return [];
      if(broad&&results&&!speech&&!stats&&!['implementada','oficial','estadistico'].includes(r.status))return [];
      const title=new Set(words(r.title+' '+r.topics.join(' ')));
      let score=targets.reduce((sum,t)=>sum+(title.has(t)?4:hit(t)?1:0),0);if(aliases.length&&aliases.some(t=>title.has(t)))score+=5;
      if(years.some(y=>r.date.startsWith(y)||tokens.has(y)))score+=3;
      if(speech&&r.kind==='discurso'||stats&&r.kind==='indicador'||measures&&r.kind==='medida')score+=8;
      if(results&&['implementada','oficial','estadistico'].includes(r.status))score+=6;
      if(measures&&r.status==='implementada')score+=4;
      return [{r,score}];
    }).sort((a,b)=>b.score-a.score).slice(0,Math.max(0,limit)).map(({r})=>asResult(r));
  }
  return {filter, search, asResult, sources, related, recordById};
}


// Static browser source. Never serialize a function at runtime: Wrangler transforms functions and injects module-local helpers.
export const nationalScript = "(()=>{\nfunction createNationalCatalog(data, labels, id) {\n  const norm = value => String(value??'').normalize('NFD').replace(/\\p{M}/gu,'').toLowerCase();\n  const words = value => norm(value).match(/[a-z0-9]+/g)??[];\n  const sourceById = new Map(data.sources.map(s=>[s.id,s]));\n  const recordById = new Map(data.records.map(r=>[r.id,r]));\n  const ordered = [...data.records].sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));\n  const details = r => Object.entries(r.details);\n  const sources = r => r.sources.map(key=>sourceById.get(key));\n  const related = r => (r.related??[]).map(key=>recordById.get(key));\n  const list = r => [r.title,r.org,r.summary,r.date,r.status,...r.topics,...(r.tags??[]),\n    ...details(r).flat(),r.quote?.text,r.scope==='tdf'?'Tierra del Fuego fueguino TDF':'Gobierno nacional'];\n  const indexed = new Map(ordered.map(r=>[r.id,new Set(words(list(r).join(' ')))]));\n  const stop = new Set('que cuales cual como en el la las los a de del por un una y o se al sobre desde para con fueron estan son su este esta hoy gobierno nacional gestion milei argentina argentinos'.split(' '));\n  const groups = [\n    [/desregul|burocrac|tramite/,['desregulacion','modernizacion','burocracia']],\n    [/empleo|desempleo|salari|laboral|desocup/,['empleo','desempleo','desocupacion','laboral','salarios']],\n    [/fiscal|presupuest|superavit|deficit/,['fiscal','presupuestaria','superavit','deficit']],\n    [/seguridad|delito|homicid/,['seguridad','snic','homicidios']],\n    [/inflacion|ipc|precios/,['inflacion','ipc','precios']],\n    [/monetari|cambiari|bcra/,['monetaria','bcra','bandas','cambiario']]\n  ];\n  function filter({view, topic, year, org, status, query}) {\n    const terms = words(query);\n    return ordered.filter(r=>\n      (view==='tdf'?r.scope==='tdf':!view||view===r.kind) &&\n      (!topic||r.topics.includes(topic)) && (!year||r.date.startsWith(year)) &&\n      (!org||r.org===org) && (!status||r.status===status) &&\n      terms.every(t=>[...indexed.get(r.id)].some(w=>w.includes(t))));\n  }\n  function asResult(r) {\n    const documentLinks = sources(r).map(s=>s.title+' · '+s.role+' · '+s.url);\n    return {\n      title:'Gestión Nacional', label:r.title, body:r.summary, sourceId:id, recordId:r.id,\n      referenceText:[\n        r.title, r.date+' · '+r.org+' · '+labels[r.status],\n        'Alcance: '+(r.scope==='tdf'?'vínculo documentado con Tierra del Fuego':'Nacional'),\n        r.summary, ...details(r).map(([key,value])=>key+': '+value),\n        ...(r.quote ? ['Cita documental: «'+r.quote.text+'» ('+sourceById.get(r.quote.source).title+')'] : []),\n        'Límites: '+r.limits, 'Verificación: '+r.checked, ...documentLinks,\n        ...related(r).map(item=>'Relacionado: '+item.title+' · '+item.date+' · '+sources(item)[0].url)\n      ].join('\\n')\n    };\n  }\n  function search(query, limit=8) {\n    const q=norm(query);\n    const geo=/\\b(tierra del fuego|tdf|fueguin\\w*|ushuaia|rio grande|tolhuin)\\b/.test(q);\n    const national=/\\b(milei|presidente|presidencial|gobierno nacional|gestion nacional|medidas nacionales|nacion|nacional|bcra|indec|desregulacion|rigi|ministerio de seguridad)\\b/.test(q);\n    const local=/\\b(gobernador|gobierno provincial|melella|municipal|intendente)\\b/.test(q);\n    const pending=/\\b(no (?:estan|fueron|se han) implementad\\w*|sin implement\\w*|pendientes|solo anunciad\\w*)\\b/.test(q);\n    const speech=/\\b(dijo|discurs\\w*|declar\\w*|promet\\w*|disert\\w*)\\b/.test(q);\n    const results=/\\b(logr\\w*|resultad\\w*|avanc\\w*)\\b/.test(q);\n    const stats=/\\b(indicador\\w*|estadistic\\w*|evolucion\\w*|tasa|cifra\\w*|serie\\w*|evidencia)\\b/.test(q);\n    const measures=/\\b(medid\\w*|reform\\w*|implement\\w*|decret\\w*)\\b/.test(q);\n    const years=words(q).filter(w=>/^20\\d{2}$/.test(w));\n    const historic=years.length&&/\\b(inflacion|ipc|desempleo|empleo|pobreza|eph|snic|equilibrio fiscal)\\b/.test(q);\n    if(!national&&(geo||local||(!pending&&!historic&&!(results&&/\\bgobierno\\b/.test(q)))))return [];\n    const ignore=new Set([...stop,...'presidente presidencial javier hizo hacer hecho tuvo tener tomo cuales fueron dio dijo decir discursos discurso declaraciones declaracion logro logros resultados resultado avances avance medidas medida reformas reforma implemento implementadas implementados implementacion implementado anunciadas anunciados todavia pendientes pendiente fuentes fuente evidencia indicadores indicador datos dato cifras cifra evolucion evolucionaron evoluciono diciembre hasta durante informacion cuanto cuantos impacta afectan directamente impacto materia nivel abrir apertura mejorar cambio cambios compara comparar explica gobierno nacional gestion nacion nacionales tierra fuego tdf fueguino fueguinas fueguinos ushuaia rio grande tolhuin ministerio'.split(' ')]);\n    const terms=words(q).filter(w=>w.length>2&&!ignore.has(w)&&!/^20\\d{2}$/.test(w));\n    const extra=[\n      [/export|retencion|comercio exterior|aduan|courier|import/,['exportacion','exportaciones','exportar','retenciones','aduana','aduanera','comercio','exterior','courier','importacion']],\n      [/educacion|escolar|alfabetiz|escuela|docent/,['educacion','alfabetizacion','escolar','escuelas','formacion']],\n      [/salud|hospital|vacuna|sanitar/,['salud','hospital','vacunas','sanitaria']],\n      [/energia|hidrocarbur|petroleo|gas\\b/,['energia','hidrocarburos','petroleo','gas']],\n      [/pobreza|indigencia/,['pobreza','indigencia']]\n    ];\n    const aliases=[...groups,...extra].filter(([p])=>p.test(q)).flatMap(([,items])=>items);\n    const targets=[...new Set([...terms,...aliases])];\n    const broad=targets.length===0&&(national||pending||results||speech);\n    return ordered.flatMap(r=>{\n      if(geo&&r.scope!=='tdf'||pending&&!['anuncio','proyecto','pendiente'].includes(r.status)||speech&&r.kind!=='discurso')return [];\n      if(speech&&/\\b(milei|presidente|presidencial)\\b/.test(q)&&r.details.Autor!=='Javier Milei')return [];\n      const tokens=indexed.get(r.id);\n      const hit=t=>tokens.has(t)||(t.length>=5&&[...tokens].some(w=>w.startsWith(t)||t.startsWith(w)&&w.length>=5));\n      if(!broad&&!pending&&!(aliases.length?aliases.some(hit):targets.some(hit)))return [];\n      if(broad&&results&&!speech&&!stats&&!['implementada','oficial','estadistico'].includes(r.status))return [];\n      const title=new Set(words(r.title+' '+r.topics.join(' ')));\n      let score=targets.reduce((sum,t)=>sum+(title.has(t)?4:hit(t)?1:0),0);if(aliases.length&&aliases.some(t=>title.has(t)))score+=5;\n      if(years.some(y=>r.date.startsWith(y)||tokens.has(y)))score+=3;\n      if(speech&&r.kind==='discurso'||stats&&r.kind==='indicador'||measures&&r.kind==='medida')score+=8;\n      if(results&&['implementada','oficial','estadistico'].includes(r.status))score+=6;\n      if(measures&&r.status==='implementada')score+=4;\n      return [{r,score}];\n    }).sort((a,b)=>b.score-a.score).slice(0,Math.max(0,limit)).map(({r})=>asResult(r));\n  }\n  return {filter, search, asResult, sources, related, recordById};\n}\nfunction attachNationalLibrary(data,catalog,labels,id) {\n  const page=document.getElementById('gestion-nacional');\n  if(!page)return;\n  const q=name=>document.getElementById('gn-'+name);\n  const list=q('list');\n  const cards=new Map([...list.querySelectorAll('[data-gn-id]')].map(node=>[node.dataset.gnId,node]));\n  if(cards.size!==data.records.length)throw Error('Biblioteca nacional incompleta');\n  const tabs=[...page.querySelectorAll('[data-gn-view]')];\n  let view='';\n  function draw(){\n    const rows=catalog.filter({view,topic:q('topic').value,year:q('year').value,org:q('org').value,status:q('status').value,query:q('search').value});\n    list.replaceChildren(...rows.map(row=>cards.get(row.id)));\n    q('count').textContent=rows.length+' de '+data.records.length+' fichas';\n    q('empty').hidden=rows.length!==0;\n    q('inventory').hidden=view!=='documento';\n  }\n  function reset(){for(const name of ['search','topic','year','org','status'])q(name).value='';}\n  function choose(next){\n    view=next;\n    reset();\n    for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.gnView===view));\n    q('overview').hidden=Boolean(view);\n    q('topics').hidden=Boolean(view);\n    draw();\n  }\n  for(const tab of tabs)tab.addEventListener('click',()=>choose(tab.dataset.gnView));\n  for(const button of page.querySelectorAll('[data-gn-topic]'))button.addEventListener('click',()=>{\n    choose('');q('topic').value=button.dataset.gnTopic;draw();\n  });\n  q('reset').addEventListener('click',()=>{reset();draw();q('search').focus();});\n  q('search').addEventListener('input',draw);\n  for(const name of ['topic','year','org','status'])q(name).addEventListener('change',draw);\n  for(const [key,node] of cards){\n    for(const button of node.querySelectorAll('[data-gn-related]'))button.addEventListener('click',()=>{\n      choose('');const target=cards.get(button.dataset.gnRelated);\n      if(target){target.open=true;target.querySelector('summary').focus();}\n    });\n  }\n  draw();\n  q('interactive').hidden=false;\n  q('fallback').hidden=true;\n  page.dataset.gnReady='true';\n  if(typeof registerAssistantSource==='function'&&typeof researchReference==='function'&&typeof setAssistantContext==='function'){\n    const prior=researchReference;\n    researchReference=function(item){return item?.sourceId===id?item.referenceText+'\\nSección de Pronoia: '+location.origin+location.pathname+'#gestion-nacional':prior(item);};\n    registerAssistantSource(id,{search:catalog.search, enumerate:()=>Array.from(catalog.recordById.values(),r=>({...catalog.asResult(r),documentKind:r.kind,documentDate:r.date,documentTopics:r.topics,instrumentText:[r.summary,r.details.Instrumento,r.details.Instrumentos].filter(Boolean).join(' '),scopeLabel:r.scope}))});\n    for(const [key,node] of cards){\n      const ask=node.querySelector('[data-gn-ask]');\n      ask.hidden=false;\n      ask.addEventListener('click',()=>{\n        const row=catalog.recordById.get(key);\n        setAssistantContext(catalog.asResult(row),'Gestión Nacional: explicá '+row.title+' y distinguí la evidencia, el alcance y sus límites.');\n      });\n    }\n    page.dataset.gnAssistantReady='true';\n  }\n}\nconst data=JSON.parse(document.getElementById('gn-data').textContent);\nconst labels={\"anuncio\":\"Anuncio\",\"proyecto\":\"Proyecto\",\"aprobada\":\"Medida aprobada\",\"reglamentada\":\"Medida reglamentada\",\"implementada\":\"Implementación documentada\",\"oficial\":\"Resultado informado\",\"estadistico\":\"Evidencia estadística\",\"discurso\":\"Declaración original\",\"documento\":\"Documento de gestión\",\"pendiente\":\"Estado pendiente de verificación\"};\nconst id='gestion-nacional';\nattachNationalLibrary(data,createNationalCatalog(data,labels,id),labels,id);\n})();";

export function renderNationalManagement(html, data) {
  validateNationalData(data);
  const slots=[navAnchor,pageAnchor,'</body>'];
  if (slots.some(slot=>html.split(slot).length!==2)) throw Error('Anclaje de Gestión Nacional incompatible');
  const select=(id,label,items)=>'<label>'+escapeHtml(label)+'<select id="gn-'+id+'"><option value="">Todos</option>'+items.map(([value,name])=>'<option value="'+escapeHtml(value)+'">'+escapeHtml(name)+'</option>').join('')+'</select></label>';
  const pairs=values=>values.map(value=>[value,value]);
  const views=[['','Vista general'],['medida',kinds.medida],['discurso',kinds.discurso],['indicador',kinds.indicador],
    ['tdf','Tierra del Fuego'],['documento',kinds.documento]];
  const tabs=views.map(([id,label])=>'<button type="button" data-gn-view="'+id+'" aria-pressed="'+String(!id)+'">'+label+'</button>').join('');
  const count=kind=>data.records.filter(r=>r.kind===kind).length;
  const overview='<div id="gn-overview" class="gn-metrics">'+[['Medidas y resultados',count('medida')],['Intervenciones',count('discurso')],['Indicadores',count('indicador')],['Fuentes',data.sources.length]].map(([label,n])=>'<div><strong>'+n+'</strong><span>'+label+'</span></div>').join('')+'</div>';
  const sourceById=new Map(data.sources.map(s=>[s.id,s]));
  const recordById=new Map(data.records.map(r=>[r.id,r]));
  const sourceLink=source=>'<a href="'+escapeHtml(source.url)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(source.title)+'</a>';
  const fallbackCards=[...data.records].sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id)).map(r=>{
    const linked=(r.related??[]).map(id=>'<li><button type="button" data-gn-related="'+escapeHtml(id)+'">'+escapeHtml(recordById.get(id).title)+'</button></li>').join('');
    return '<details class="gn-card" data-gn-id="'+escapeHtml(r.id)+'"><summary><span class="gn-meta">'+escapeHtml(r.date+' · '+states[r.status]+' · '+r.org)+'</span><strong>'+escapeHtml(r.title)+'</strong><span class="gn-preview">'+escapeHtml(r.summary)+'</span></summary><div><p>'+r.topics.map(escapeHtml).join(' · ')+'</p><dl>'+Object.entries(r.details).map(([k,v])=>'<dt>'+escapeHtml(k)+'</dt><dd>'+escapeHtml(v)+'</dd>').join('')+'</dl>'+(r.quote?'<blockquote cite="'+escapeHtml(sourceById.get(r.quote.source).url)+'">'+escapeHtml(r.quote.text)+'</blockquote>':'')+'<p><strong>Fuentes originales</strong></p><ul>'+r.sources.map(id=>'<li>'+sourceLink(sourceById.get(id))+' · '+escapeHtml(sourceById.get(id).role)+'</li>').join('')+'</ul><p>Alcance y límites: '+escapeHtml(r.limits)+'</p><p>Verificación documental: '+escapeHtml(r.checked)+'</p>'+(linked?'<p>Fichas relacionadas</p><ul>'+linked+'</ul>':'')+'<button type="button" data-gn-ask hidden>Consultar ficha en el asistente</button></div></details>';
  }).join('');
  const sourceList=data.sources.map(source=>'<li>'+sourceLink(source)+' · '+escapeHtml(source.org)+' · '+escapeHtml(source.role)+'</li>').join('');
  const topicButtons='<details id="gn-topics"><summary>Explorar las '+data.topics.length+' temáticas</summary><div class="gn-topics">'+data.topics.map(t=>'<button type="button" data-gn-topic="'+escapeHtml(t)+'">'+escapeHtml(t)+' · '+data.records.filter(r=>r.topics.includes(t)).length+'</button>').join('')+'</div></details>';
  const markup='<section class="page" id="gestion-nacional"><h1>Gestión Nacional</h1>'+
    '<p class="lead">Discursos, medidas e indicadores del Gobierno nacional desde el 10 de diciembre de 2023. Última verificación '+escapeHtml(data.verified)+'.</p>'+
    '<div id="gn-interactive" hidden><div class="gn-views" role="group" aria-label="Vistas de Gestión Nacional">'+tabs+'</div>'+overview+topicButtons+
    '<div class="gn-controls"><label>Buscar fichas<input id="gn-search" type="search"></label>'+
    select('topic','Tema',pairs(data.topics))+select('year','Año de ficha',pairs([...new Set(data.records.map(r=>r.date.slice(0,4)))].sort().reverse()))+select('org','Organismo',pairs([...new Set(data.records.map(r=>r.org))].sort((a,b)=>a.localeCompare(b,'es'))))+select('status','Estado',Object.entries(states))+
    '<button id="gn-reset" type="button">Limpiar filtros</button></div></div>'+
    '<div id="gn-inventory" hidden><h2>Inventario de fuentes</h2><p>Las normas prueban su publicación y las declaraciones documentan lo informado. Cada indicador conserva período y cobertura. Los cambios observados requieren evidencia adicional para atribuirlos a una política.</p><ul id="gn-source-list">'+sourceList+'</ul></div>'+
    '<p id="gn-fallback">Las fichas están disponibles. Los controles interactivos requieren que el módulo se inicialice.</p><p id="gn-count" role="status">'+data.records.length+' de '+data.records.length+' fichas</p><p id="gn-empty" hidden>No se encontraron fichas para los filtros seleccionados.</p><div id="gn-list">'+fallbackCards+'</div></section>';
  const css='#gestion-nacional .gn-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:10px;margin:16px 0}#gestion-nacional .gn-metrics>div{border:1px solid #a49bad;border-radius:12px;padding:14px;display:grid;gap:5px}#gestion-nacional .gn-metrics strong{font-size:1.6rem}#gestion-nacional .gn-topics{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}#gestion-nacional .gn-card{border:1px solid #a49bad;border-radius:12px;padding:14px}#gestion-nacional .gn-card summary{cursor:pointer}#gestion-nacional .gn-card summary strong,#gestion-nacional .gn-meta{display:block}#gestion-nacional .gn-meta{font-size:.83em;opacity:.8;margin-bottom:6px}#gestion-nacional .gn-preview{display:block;font-weight:400;margin:6px 0;line-height:1.5}#gestion-nacional [hidden]{display:none!important}#gestion-nacional .gn-views{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}#gestion-nacional [aria-pressed=true]{background:#3e2755;color:#fff}#gestion-nacional .gn-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:12px}#gestion-nacional .gn-controls label{display:grid;gap:4px;min-width:0}#gestion-nacional .gn-controls :is(input,select){width:100%;min-width:0}#gestion-nacional .gn-card{overflow-wrap:anywhere;margin:10px 0}#gestion-nacional .gn-card dt{font-weight:700}#gestion-nacional .gn-card dd{margin:0 0 8px}#gestion-nacional .gn-card blockquote{margin:12px 0;padding-inline-start:12px;border-inline-start:3px solid #705488}';
  return html.replace(navAnchor,()=>'<a class="nav-child" data-id="gestion-nacional" href="#gestion-nacional">Gestión Nacional</a>'+navAnchor)
    .replace(pageAnchor,()=>markup+pageAnchor).replace('</style>',()=>css+'</style>')
    .replace('</body>',()=>'<script type="application/json" id="gn-data">'+JSON.stringify(data).replace(/</g,'\\u003c')+
      '</script><script>'+nationalScript+'</script></body>');
}
