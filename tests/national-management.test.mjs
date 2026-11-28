import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {validateNationalData, renderNationalManagement, createNationalCatalog, nationalScript} from '../worker/national-management.mjs';
import {serve} from '../worker/serve.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const data=JSON.parse(read('data/gestion-nacional.json'));
const catalog=createNationalCatalog(data,{estadistico:'Evidencia estadística'},'gestion-nacional');
const ids=results=>results.map(item=>item.recordId);

test('Gestión Nacional: enlaces únicos, fuentes enlazadas y fichas con trazabilidad',()=>{
  assert.equal(validateNationalData(data),data);
  assert.ok(data.records.every(r=>catalog.sources(r).length));
  assert.throws(()=>validateNationalData({...data,sources:[...data.sources,data.sources[0]]}),/duplicada/);
  const first=data.records[0];
  assert.throws(()=>validateNationalData({...data,records:[{...first,sources:['inexistente']}]}),/inválida/);
  assert.throws(()=>validateNationalData({...data,records:[{...first,quote:{text:'Texto',source:'sin-origen'}}]}),/Cita/);
  assert.ok(data.records.some(r=>r.kind==='discurso'&&r.quote));
});

test('Gestión Nacional: filtros compuestos y vínculo territorial documentado',()=>{
  const tdf=catalog.filter({view:'tdf'});
  assert.ok(tdf.length>0);
  assert.ok(tdf.every(r=>r.details['Vínculo con Tierra del Fuego']));
  assert.deepEqual(ids(catalog.filter({view:'indicador',year:'2026',org:'INDEC',topic:'Inflación',query:'octubre'})
    .map(catalog.asResult)),['ipc-2026']);
  assert.equal(catalog.filter({query:'ornitorrinco'}).length,0);
  assert.ok(catalog.filter({view:'medida',status:'reglamentada'}).every(r=>r.kind==='medida'&&r.status==='reglamentada'));
});

test('Gestión Nacional: consultas de gestión, discursos, evolución y evidencia contradictoria',()=>{
  assert.ok(ids(catalog.search('¿Qué medidas implementó el Gobierno nacional en materia de desregulación?')).includes('simplificacion-2024'));
  assert.equal(catalog.search('¿Cómo evolucionaron los indicadores de empleo desde diciembre del 2023?')[0].recordId,'empleo-serie');
  const spoken=catalog.search('¿Qué dijo Javier Milei sobre el equilibrio fiscal?');
  assert.ok(ids(spoken).includes('sesiones-2025'));
  assert.ok(spoken.every(item=>catalog.recordById.get(item.recordId).kind==='discurso'));
  const security=catalog.search('¿Qué resultados informó el Ministerio de Seguridad y qué evidencia los respalda?',8);
  assert.ok(ids(security).includes('snic-2025'));
  assert.match(security.find(r=>r.recordId==='snic-2025').referenceText,/registro|registros administrativos/i);
  const nationalFiscal=catalog.search('¿Qué fuentes del Gobierno nacional permiten evaluar el equilibrio fiscal en 2025?');
  assert.ok(ids(nationalFiscal).includes('fiscal-spn-2025'));
  assert.ok(ids(nationalFiscal).includes('fiscal-apn-2025'));
  assert.ok(ids(catalog.search('¿Qué medidas nacionales afectan directamente a Tierra del Fuego?')).includes('celulares-tdf'));
  assert.ok(catalog.search('¿Qué medidas nacionales afectan directamente a Tierra del Fuego?')
    .every(item=>catalog.recordById.get(item.recordId).scope==='tdf'));
  assert.equal(catalog.search('IPC de Tierra del Fuego').length,0);
  assert.equal(catalog.search('empleo').length,0);
  assert.equal(catalog.search('Gestión Nacional: ornitorrinco de Neptuno').length,0);
  const pending=catalog.search('¿Qué reformas fueron anunciadas pero todavía no están implementadas?');
  assert.ok(ids(pending).includes('regla-fiscal-propuesta'));
  assert.ok(pending.every(item=>['anuncio','pendiente','proyecto'].includes(catalog.recordById.get(item.recordId).status)));
});

test('Gestión Nacional: navegación, sintaxis y hash CSP exacto con conexión bloqueada',async()=>{
  const html=renderNationalManagement(read('index.html'),data);
  assert.match(html,/data-id="gestion-nacional" href="#gestion-nacional"/);
  assert.match(html,/id="gestion-nacional"/);
  assert.match(html,/data-id="fuentes" href="#fuentes"/);
  new Function(nationalScript);
  const response=await serve(new Request('https://test.invalid/'),{},html);
  const csp=response.headers.get('content-security-policy');
  const hash=createHash('sha256').update(nationalScript).digest('base64');
  assert.match(csp,/connect-src 'none'/);
  assert.ok(csp.includes("'sha256-"+hash+"'"));
});

test('Gestión Nacional: la biblioteca se puede leer y desplegar sin ejecución de su script',()=>{
  const html=renderNationalManagement(read('index.html'),data);
  const section=html.slice(html.indexOf('<section class="page" id="gestion-nacional">'),html.indexOf('<section class="page" id="fuentes">'));
  assert.equal((section.match(/<details class="gn-card"/g)||[]).length,data.records.length);
  assert.equal((section.match(/class="gn-preview"/g)||[]).length,data.records.length);
  assert.match(section,/54 de 54 fichas|[0-9]+ de [0-9]+ fichas/);
  assert.match(section,/data-gn-id="retenciones-industria-2025"/);
  assert.match(section,/data-gn-id="davos-2024"/);
  assert.match(section,/https:\/\/www\.argentina\.gob\.ar\/node\/464345/);
});

test('Gestión Nacional: preguntas naturales y búsquedas de exportación',()=>{
  const general=catalog.search('¿Cuáles son los logros del gobierno?');
  assert.ok(general.length>1);
  assert.ok(general.every(item=>['implementada','oficial','estadistico'].includes(catalog.recordById.get(item.recordId).status)));
  assert.ok(ids(catalog.search('¿Qué dijo el presidente sobre la inflación?')).includes('asuncion-2023'));
  assert.ok(ids(catalog.search('¿Qué discursos dio Milei?')).includes('davos-2026'));
  const exports=catalog.search('¿Qué medidas tomó el Gobierno nacional para abrir las exportaciones?');
  assert.ok(ids(exports).includes('exporta-simple-2026'));
  assert.ok(ids(exports).includes('retenciones-industria-2025'));
  assert.equal(catalog.search('¿Cuáles son los logros del gobierno provincial?').length,0);
  assert.equal(catalog.search('Gestión Nacional: ornitorrinco de Neptuno').length,0);
});
