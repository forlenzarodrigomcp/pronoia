export const activityModelScript = String.raw`
const ACT_TYPES=['Reunión institucional','Visita a establecimiento','Reunión vecinal','Encuentro sectorial','Otra'];
const ACT_PLACES=['Río Grande','Ushuaia','Tolhuin','Otra localidad'];
const ACT_STATES=['Prevista','Realizada','Cancelada'];
const ACT_FIELDS={title:120,date:10,time:5,place:40,location:160,type:40,state:20,topic:120,objective:600,notes:1800,followup:1800,references:1200};
function actDate(s){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'1900-01-01'||s>'2100-12-31')return false;
 const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===s;
}
function actRecord(raw,id,now){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||!/^a-[a-z0-9-]{1,80}$/.test(id))throw Error('Registro inválido');
 const r={id};
 for(const [k,max] of Object.entries(ACT_FIELDS)){
  const v=raw[k]??'';if(typeof v!=='string'||v.length>max)throw Error('Revisá el campo '+k);
  r[k]=v.trim();
 }
 if(!r.title||!actDate(r.date)||r.time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)||!ACT_TYPES.includes(r.type)||!ACT_PLACES.includes(r.place)||!ACT_STATES.includes(r.state))throw Error('Completá título, fecha, localidad, tipo y estado.');
 r.createdAt=typeof raw.createdAt==='string'&&Number.isFinite(Date.parse(raw.createdAt))?raw.createdAt:now;
 r.updatedAt=now;
 return r;
}
function actLoad(value){
 if(typeof value!=='string'||value.length>1500000)throw Error('Archivo local inválido');
 const data=JSON.parse(value);
 if(data?.version!==1||!Array.isArray(data.records)||data.records.length>200)throw Error('Versión o cantidad de actividades no compatible');
 const ids=new Set();
 return data.records.map(raw=>{
  if(ids.has(raw?.id))throw Error('Identificador duplicado');
  const r=actRecord(raw,raw?.id,typeof raw?.updatedAt==='string'&&Number.isFinite(Date.parse(raw.updatedAt))?raw.updatedAt:new Date().toISOString());
  ids.add(r.id);return r;
 });
}
function actList(records,filter={}){
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const terms=norm(filter.query).trim().split(/\s+/).filter(Boolean);
 return records.filter(r=>(!filter.state||r.state===filter.state)&&(!filter.place||r.place===filter.place)&&terms.every(t=>norm([r.title,r.topic,r.location,r.date].join(' ')).includes(t))).sort((a,b)=>(a.date+' '+a.time).localeCompare(b.date+' '+b.time)||a.title.localeCompare(b.title,'es'));
}
function actContext(r){
 const body=['Actividad registrada por el usuario (no verificada externamente).','Título: '+r.title,'Fecha local: '+r.date+(r.time?' '+r.time:'' )+' (Tierra del Fuego)','Localidad declarada: '+r.place,'Lugar orientativo: '+(r.location||'Sin especificar'),'Tipo: '+r.type,'Estado: '+r.state,'Tema: '+(r.topic||'Sin especificar'),'Objetivo informativo: '+(r.objective||'Sin especificar'),'Observaciones aportadas: '+(r.notes||'Sin registrar'),'Seguimiento institucional: '+(r.followup||'Sin registrar'),'Referencias aportadas (pendientes de comprobación): '+(r.references||'Sin referencias')].join('\n');
 return {title:'Actividad institucional',label:r.title,body,referenceText:body+'\nOrigen: ficha local del usuario; no constituye encuesta, fuente oficial ni certificación territorial. Sección: #actividades',sourceId:'actividades-locales'};
}
`;
