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
  function search(query, limit = 8) {
    const q = norm(query);
    const geographic = /\b(tierra del fuego|tdf|fueguin\w*|ushuaia|rio grande|tolhuin)\b/.test(q);
    const national = /\b(milei|gobierno nacional|gestion nacional|medidas nacionales|nacion|nacional|bcra|indec|desregulacion|rigi|presidencial|ministerio de seguridad)\b/.test(q);
    const unfinished = /\b(no (?:estan|fueron|se han) implementad\w*|sin implement\w*|pendientes|solo anunciad\w*)\b/.test(q);
    const queryYears = words(q).filter(t=>/^20\d{2}$/.test(t));
    const historicalSeries = queryYears.length>0 && /\b(inflacion|ipc|desempleo|empleo|pobreza|eph|snic|equilibrio fiscal)\b/.test(q);
    if (!national && (geographic || (!unfinished && !historicalSeries))) return [];
    const terms = words(q).filter(word=>word.length>2 && !stop.has(word) && !/^20\d{2}$/.test(word));
    const aliases = groups.filter(([pattern])=>pattern.test(q)).flatMap(([,items])=>items);
    const targets = new Set([...terms,...aliases]);
    const wantsSpeech = /\b(dijo|discurs\w*|declar\w*|promet\w*|disert\w*)\b/.test(q);
    const wantsData = /\b(indicador\w*|estadistic\w*|evolucion|evolucionaron|tasa|cifra\w*|serie\w*|evidencia)\b/.test(q);
    const wantsMeasures = /\b(medid\w*|reform\w*|implement\w*|decret\w*)\b/.test(q) && !wantsData;
    const leadingTerms = aliases.length ? aliases : terms.filter(t=>!['tierra','fuego','tdf','ushuaia','fueguinas','resultados','medidas','fuentes','reformas','impacto','gestion','implementadas','indicadores','evidencia'].includes(t));
    const candidates = ordered.flatMap(r=>{
      if (geographic && r.scope!=='tdf' ||
          unfinished && !['anuncio','proyecto','pendiente'].includes(r.status) ||
          wantsSpeech && r.kind!=='discurso') return [];
      const tokens = indexed.get(r.id);
      const hit = token=>tokens.has(token)||token.length>=5&&[...tokens].some(w=>w.startsWith(token));
      if (leadingTerms.length && !leadingTerms.some(hit) && !unfinished && (!geographic||aliases.length)) return [];
      const title = new Set(words(r.title+' '+r.topics.join(' ')));
      let score = [...targets].reduce((sum,t)=>sum+(title.has(t)?3:hit(t)?1:0),0);
      if (score===0 && !unfinished && !geographic) return [];
      if (queryYears.some(y=>r.date.startsWith(y)||tokens.has(y))) score+=3;
      if (wantsSpeech && r.kind==='discurso' || wantsData && r.kind==='indicador' || wantsMeasures && r.kind==='medida') score+=7;
      if (wantsMeasures && !unfinished && r.status==='implementada') score+=4;
      return [{r,score}];
    });
    return candidates.sort((a,b)=>b.score-a.score).slice(0,Math.max(0,limit)).map(({r})=>asResult(r));
  }
  return {filter, search, asResult, sources, related, recordById};
}

function attachNationalLibrary(data, catalog, states, providerId) {
  const page = document.getElementById('gestion-nacional');
  if (!page) return;
  const q = suffix=>document.getElementById('gn-'+suffix);
  const make = (tag, value)=>{
    const node=document.createElement(tag);
    if (value!==undefined) node.textContent=value;
    return node;
  };
  const appendOptions = (field, items)=>items.forEach(item=>{
    const option=make('option',item);
    option.value=item;
    field.append(option);
  });
  appendOptions(q('topic'),data.topics);
  appendOptions(q('year'),[...new Set(data.records.map(r=>r.date.slice(0,4)))].sort().reverse());
  appendOptions(q('org'),[...new Set(data.records.map(r=>r.org))].sort((a,b)=>a.localeCompare(b,'es')));
  for (const [key,label] of Object.entries(states)) {
    const option=make('option',label);
    option.value=key;
    q('status').append(option);
  }
  let view='';
  const priorReference=researchReference;
  researchReference=function(item) {
    if (item?.sourceId!==providerId) return priorReference(item);
    return item.referenceText+'\nSección de Pronoia: '+location.origin+location.pathname+'#gestion-nacional';
  };
  registerAssistantSource(providerId,{search:catalog.search});
  function sourceLink(s) {
    const a=make('a',s.title);
    a.href=s.url;
    a.target='_blank';
    a.rel='noopener noreferrer';
    return a;
  }
  function card(row) {
    const disclosure=make('details');
    disclosure.className='gn-card';
    disclosure.dataset.gnId=row.id;
    disclosure.append(make('summary',row.title));
    const content=make('div');
    content.append(make('p',row.date+' · '+row.org+' · '+states[row.status]),make('p',row.summary));
    const metadata=make('dl');
    for (const [key,value] of Object.entries(row.details)) metadata.append(make('dt',key),make('dd',value));
    content.append(metadata);
    if (row.quote) {
      const citation=make('blockquote',row.quote.text);
      const source=catalog.sources(row).find(item=>item.id===row.quote.source);
      citation.cite=source.url;
      content.append(citation);
    }
    content.append(make('p','Límites: '+row.limits),make('p','Verificado: '+row.checked));
    const refs=make('ul');
    for (const source of catalog.sources(row)) {
      const ref=make('li');
      ref.append(sourceLink(source),document.createTextNode(' · '+source.role));
      refs.append(ref);
    }
    content.append(refs);
    const linked=catalog.related(row);
    if (linked.length) {
      const links=make('ul');
      for (const record of linked) {
        const li=make('li');
        const open=make('button',record.title);
        open.type='button';
        open.addEventListener('click',()=>{
          resetFilters();
          selectView('');
          const target=[...q('list').children].find(node=>node.dataset.gnId===record.id);
          if (target) {
            target.open=true;
            target.querySelector('summary').focus();
          }
        });
        li.append(open);
        links.append(li);
      }
      content.append(make('p','Fichas relacionadas'),links);
    }
    const ask=make('button','Consultar ficha en el asistente');
    ask.type='button';
    ask.addEventListener('click',()=>setAssistantContext(catalog.asResult(row),
      'Gestión Nacional: explicá '+row.title+' y distinguí la evidencia, el alcance y sus límites.'));
    content.append(ask);
    disclosure.append(content);
    return disclosure;
  }
  function draw() {
    const rows=catalog.filter({
      view, topic:q('topic').value, year:q('year').value, org:q('org').value,
      status:q('status').value, query:q('search').value
    });
    q('count').textContent=rows.length+' de '+data.records.length+' fichas';
    q('empty').hidden=rows.length!==0;
    q('list').replaceChildren(...rows.map(card));
    q('inventory').hidden=view!=='documento';
  }
  const sources=q('source-list');
  for (const source of data.sources) {
    const li=make('li');
    li.append(sourceLink(source),document.createTextNode(' · '+source.org+' · '+source.role));
    sources.append(li);
  }
  const tabs=[...page.querySelectorAll('[data-gn-view]')];
  function selectView(id) {
    view=id;
    for (const button of tabs) button.setAttribute('aria-pressed',String(button.dataset.gnView===id));
    q('overview').hidden=Boolean(id);
    draw();
  }
  function resetFilters() {
    for (const field of ['search','topic','year','org','status']) q(field).value='';
  }
  for (const tab of tabs) tab.addEventListener('click',()=>selectView(tab.dataset.gnView));
  q('reset').addEventListener('click',()=>{resetFilters();draw();q('search').focus();});
  q('search').addEventListener('input',draw);
  for (const name of ['topic','year','org','status']) q(name).addEventListener('change',draw);
  draw();
}

export const nationalScript = '(()=>{const data=JSON.parse(document.getElementById("gn-data").textContent);'+
  'const labels='+JSON.stringify(states)+',id='+JSON.stringify(providerId)+';'+
  '('+attachNationalLibrary.toString()+')(data,('+createNationalCatalog.toString()+')(data,labels,id),labels,id);})();';

export function renderNationalManagement(html, data) {
  validateNationalData(data);
  const slots=[navAnchor,pageAnchor,'</body>'];
  if (slots.some(slot=>html.split(slot).length!==2)) throw Error('Anclaje de Gestión Nacional incompatible');
  const select=(id, label)=>'<label>'+label+'<select id="gn-'+id+'"><option value="">Todos</option></select></label>';
  const views=[['','Vista general'],['medida',kinds.medida],['discurso',kinds.discurso],['indicador',kinds.indicador],
    ['tdf','Tierra del Fuego'],['documento',kinds.documento]];
  const tabs=views.map(([id,label])=>'<button type="button" data-gn-view="'+id+'" aria-pressed="'+String(!id)+'">'+label+'</button>').join('');
  const count=kind=>data.records.filter(r=>r.kind===kind).length;
  const overview='<p id="gn-overview">'+count('medida')+' medidas y resultados · '+count('discurso')+
    ' intervenciones · '+count('indicador')+' fichas de indicadores · '+data.sources.length+' fuentes.</p>';
  const markup='<section class="page" id="gestion-nacional"><h1>Gestión Nacional</h1>'+
    '<p class="lead">Discursos, medidas e indicadores del Gobierno nacional desde el 10 de diciembre de 2023. Última verificación '+escapeHtml(data.verified)+'.</p>'+
    '<div class="gn-views" role="group" aria-label="Vistas de Gestión Nacional">'+tabs+'</div>'+overview+
    '<div class="gn-controls"><label>Buscar fichas<input id="gn-search" type="search"></label>'+
    select('topic','Tema')+select('year','Año de ficha')+select('org','Organismo')+select('status','Estado')+
    '<button id="gn-reset" type="button">Limpiar filtros</button></div>'+
    '<div id="gn-inventory" hidden><h2>Inventario de fuentes</h2><p>Las normas prueban su publicación y las declaraciones documentan lo informado. Cada indicador conserva período y cobertura. Los cambios observados requieren evidencia adicional para atribuirlos a una política.</p><ul id="gn-source-list"></ul></div>'+
    '<p id="gn-count" role="status"></p><p id="gn-empty" hidden>No se encontraron fichas para los filtros seleccionados.</p><div id="gn-list"></div></section>';
  const css='#gestion-nacional [hidden]{display:none!important}#gestion-nacional .gn-views{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}#gestion-nacional [aria-pressed=true]{background:#3e2755;color:#fff}#gestion-nacional .gn-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:12px}#gestion-nacional .gn-controls label{display:grid;gap:4px;min-width:0}#gestion-nacional .gn-controls :is(input,select){width:100%;min-width:0}#gestion-nacional .gn-card{overflow-wrap:anywhere;margin:10px 0}#gestion-nacional .gn-card dt{font-weight:700}#gestion-nacional .gn-card dd{margin:0 0 8px}#gestion-nacional .gn-card blockquote{margin:12px 0;padding-inline-start:12px;border-inline-start:3px solid #705488}';
  return html.replace(navAnchor,()=>'<a class="nav-child" data-id="gestion-nacional" href="#gestion-nacional">Gestión Nacional</a>'+navAnchor)
    .replace(pageAnchor,()=>markup+pageAnchor).replace('</style>',()=>css+'</style>')
    .replace('</body>',()=>'<script type="application/json" id="gn-data">'+JSON.stringify(data).replace(/</g,'\\u003c')+
      '</script><script>'+nationalScript+'</script></body>');
}
