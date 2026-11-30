export const analysis = String.raw`// The retrieval layer operates on complete evidence records; never on a rendered library.
const structuredPages=new Set(['legislativo','gestion-nacional','normativa','conocimiento','perfil-sociodemografico','agenda','actividades']);
const electoralPages=new Set(['elecciones','geografia-electoral','geolocalizacion']);
const normal=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const tokens=s=>normal(s).match(/[a-z0-9]+/g)||[];
const stop=new Set('tengo tenemos quilombo problema problemas actividad actividades reunion reuniones junto reunir juntarme grupo lugar situacion hago hacer necesito conocer entender quiero saber explicar explicame preparar prepara informe informes breve detallado analisis comparar comparacion evolucion evoluciono actual actualmente principales relevante relevantes datos cifras informacion contexto tema provincia provincial provincias nacional nacionales argentina tierra fuego rio grande ushuaia tolhuin margen sur barrio barrios zona localidad pais ciudad cual cuales son bien puede podria sobre que como cuando cuanto cuantos donde con por para del de las los una uno este esta eso estoy hay me voy nos acerca entre segun respecto'.split(' '));
const groups=[
 ['econom','emprend','pyme','comerci','productiv','empresa','industr','negocio','cuentaprop'],
 ['emple','trabaj','laboral','ocupac','desocup','desemple','salari','remunerac','ingreso'],
 ['educac','escolar','escuela','docent','matricula','aprendiz','alfabetiz'],
 ['salud','sanitari','hospital','medic','osef','prepaga','obra social'],
 ['vivienda','habitacional','alquiler','hacinamiento','nbi','cloaca','saneamiento','agua potable'],
 ['inflacion','ipc','precio'],['presupuest','fiscal','gasto','recaudacion','tribut','impuesto'],
 ['turismo','turistic'],['energia','hidrocarbur','petroleo','gas'],
 ['transporte','infraestructura','vial','puerto'],['pobreza','indigencia','ingreso insuficiente'],
 ['poblacion','habitante','demograf','censo'],['seguridad','delit','homicid'],
 ['ambiente','ambiental','residu','reciclaje'],['discapacidad','prestacion']
];
const matches=(words,t)=>words.some(w=>w===t||(t.length>=4&&w.startsWith(t)));
const concepts=(words,str)=>groups.map((g,i)=>g.some(t=>t.includes(' ')?str.includes(t):matches(words,t))?i:-1).filter(i=>i>=0);
function uniqueLines(value){
 // Only deduplicate repeated citation/URL lines; identical data rows may have distinct meaning.
 const seen=new Set();
 return String(value||'').split('\n').filter(line=>{
  const key=line.trim();
  if(!/^(?:https?:\/\/|fuentes?:|seccion de pronoia:|sección de pronoia:)/i.test(key))return true;
  if(seen.has(key))return false;
  seen.add(key);return true;
 }).join('\n').trim();
}
function queryProfile(query){
 const n=normal(query),words=tokens(n),terms=[...new Set(words.filter(w=>w.length>=3&&!stop.has(w)).map(w=>w.length>5&&w.endsWith('es')?w.slice(0,-2):w.length>4&&w.endsWith('s')?w.slice(0,-1):w))];
 const deep=/\b(exhaustiv[oa]|investigacion profunda|informe integral|revision integral)\b/.test(n);
 const complex=deep||/\b(diferencia|diferencias|ambas|ambos|compara|comparar|comparacion|comparame|evolucion\w*|serie historica|informe detallado|analisis detallado|historico|historica)\b/.test(n)||concepts(words,n).length>=3;
 const election=/\b(electoral\w*|eleccion\w*|votos?|escrutinio|sufragio|comicios|circuito electoral|mesa (?:numero |nro |n )?\d+)\b/.test(n);
 const geo=election||/\b(cartografia|geolocalizacion|mapas?|calles?|avenidas?|direcciones?|ubicacion|donde queda|donde esta|perimetro|circuitos? \d+|sedes de votacion)\b/.test(n)||/^\d{5}$/.test(n.trim());
 const opinion=/\b(encuestas?|opinion publica|sondeos?|haime|vox populi|focus groups?|percepcion|preocupaciones)\b/.test(n);
 const policy=/\b(propuestas?|proyectos?|iniciativas?|politicas publicas|alternativas?|programas?|medidas?|reformas?|normativa|leyes|ley|ordenanzas?)\b/.test(n);
 // Explicit requests for enacted measures are not requests for political declarations.
 const measureEvidence=/\b(?:medidas?|programas?|instrumentos?|reformas?|normas?|decretos?|resoluciones?)\b/.test(n)&&/\b(?:nacionales?|provinciales?|municipales?|adoptad\w*|aprobad\w*|reglamentad\w*|implementad\w*|publicad\w*|vigent\w*)\b/.test(n);
 const omitSpeeches=/\b(?:sin|exclui(?:r)?|evita(?:r)?|no incluir|no quiero)\s+(?:los\s+)?discursos?\b/.test(n);
 const speechEvidence=!omitSpeeches&&/\b(?:discursos?|transcripciones?|citas textuales|declaracion(?:es)? original(?:es)?|que dijo)\b/.test(n);
 const places=[['rg','rio grande'],['ush','ushuaia'],['tol','tolhuin']].filter(([,p])=>n.includes(p)).map(([key])=>key);
 // Geographic aliases only select broader documented public statistics, never neighborhood estimates.
 if(n.includes('margen sur')&&!places.includes('rg'))places.push('rg');
 if(n.includes('rio pipo')&&!places.includes('ush'))places.push('ush');
 return {n,words,terms,topics:concepts(words,n),budget:deep?25000:complex?12000:6000,maxEach:deep?10000:complex?6500:3500,deep,complex,election,geo,opinion,policy,measureEvidence,speechEvidence,omitSpeeches,places,
  namedProvince:/\b(tierra del fuego|tdf|fueguin\w*)\b/.test(n),
  namedNational:/\b(nacional|nacion|argentina|milei|presidente|bcra|rigi)\b/.test(n),
  legalNumbers:[...n.matchAll(/\b(?:ley|decreto|resolucion)(?: provincial| nacional| territorial)?\s+(\d+(?:\.\d+)*)/g)].map(m=>m[1].replace(/\./g,''))};
}
`;
