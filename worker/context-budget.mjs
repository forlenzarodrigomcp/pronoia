import {ranking} from './documental/ranking.mjs';
import {recordsModule} from './documental/records.mjs';
import {analysis} from './documental/analysis.mjs';
import {selection} from './documental/selection.mjs';
import {adapters} from './documental/adapters.mjs';
import {retrieval} from './documental/retrieval.mjs';
import {nucleo} from './documental/nucleo.mjs';
import {conocimiento} from './documental/conocimiento.mjs';

// Biblioteca documental (búsqueda de detalle a pedido) y núcleo de conocimiento con el armado de las tres herramientas.
export const contextScript = ['(()=>{',analysis,selection,recordsModule,adapters,ranking,retrieval,conocimiento,nucleo,'})();'].join('\n');
// El núcleo viaja como bloque de datos JSON (no ejecutable): la política CSP no cambia.
// La capa de conocimiento consolidado también viaja como bloque JSON no ejecutable.
export function renderContextBudget(html,core=null,consolidado=null){
 if(html.split('</body>').length!==2)throw Error('Contexto: anclaje incompatible');
 const data=core?'<script type="application/json" id="pronoia-nucleo">'+JSON.stringify(core).replace(/</g,'\\u003c')+'</script>':'';
 const kb=consolidado?'<script type="application/json" id="pronoia-conocimiento">'+JSON.stringify(consolidado).replace(/</g,'\\u003c')+'</script>':'';
 return html.replace('</body>',()=>data+kb+'<script>'+contextScript+'</script></body>');
}
