// Medición del núcleo de conocimiento: qué panorama recibe cada consulta de un banco con expectativas.
// Ejecuta el módulo real del núcleo en un entorno aislado (sin navegador ni red).
// Uso: node scripts/medir-nucleo.mjs banco.json [salida.json]
// Clases del banco: tema (área esperada), general (panorama provincial), sin_dato (no debe recibir
// el panorama provincial genérico), exacto (identificador concreto), sin_contexto (Creador sin datos).
// Las clases se informan por separado: un tema no reconocido no se compensa con un panorama genérico.
import vm from 'node:vm';
import {readFileSync,writeFileSync} from 'node:fs';
import {nucleo} from '../worker/documental/nucleo.mjs';

const [bankFile,outFile]=process.argv.slice(2);
const core=readFileSync(new URL('../data/nucleo-pronoia.json',import.meta.url),'utf8');
const box={window:{},document:{getElementById:id=>id==='pronoia-nucleo'?{textContent:core}:null}};
vm.createContext(box);vm.runInContext(nucleo,box);
const pc=box.window.pronoiaCore;
const bank=JSON.parse(readFileSync(bankFile,'utf8'));
const cases=bank.casos||bank;

function received(c){
 if(c.tool==='creador'&&!c.context)return {cards:[],exact:false};
 const exact=pc.explicit(c.input);
 if(c.tool==='asistente'&&exact)return {cards:[],exact:true};
 const options=c.tool==='actividades'?{places:true}:c.tool==='creador'?{places:false}:{};
 return {cards:Array.from(pc.context(c.input,options),x=>x.coreId),exact};
}
const places=new Set(['ush','rg','tol']);
const rows=cases.map(c=>{
 const {cards,exact}=received(c);
 const areas=cards.filter(id=>!places.has(id));
 let ok,detalle='';
 if(c.clase==='tema'){ok=areas.includes(c.esperado);detalle=!areas.length?'sin panorama':ok?(areas[0]===c.esperado?'primero':'no primero'):'otra área';}
 else if(c.clase==='general'){ok=areas.includes('provincia');detalle=ok?'':'sin panorama provincial';}
 else if(c.clase==='sin_dato'){ok=!areas.includes('provincia');detalle=ok?(areas.length?'área afín: '+areas.join('+'):'sin panorama'):'panorama genérico agregado';}
 else if(c.clase==='exacto'){ok=exact;detalle=ok?'detalle por identificador':'no reconocido como identificador';}
 else {ok=!cards.length;detalle=ok?'':'contexto no pedido';}
 return {id:c.id,tool:c.tool,clase:c.clase,esperado:c.esperado,input:c.input,recibido:cards,ok,detalle};
});
const summary={};
for(const r of rows){
 const s=summary[r.clase]??={total:0,ok:0};s.total++;if(r.ok)s.ok++;
 if(r.clase==='tema'){s.primero=(s.primero||0)+(r.detalle==='primero'?1:0);s.sin_panorama=(s.sin_panorama||0)+(r.detalle==='sin panorama'?1:0);s.otra_area=(s.otra_area||0)+(r.detalle==='otra área'?1:0);}
}
if(outFile)writeFileSync(outFile,JSON.stringify({resumen:summary,casos:rows},null,1));
console.log(JSON.stringify(summary));
for(const r of rows.filter(r=>!r.ok||r.detalle==='no primero'))console.log(r.ok?'~':'✘',r.id.padEnd(5),r.clase.padEnd(9),(r.esperado||'').padEnd(16),(r.recibido.join('+')||'—').padEnd(28),r.detalle.padEnd(26),r.input.slice(0,70));
