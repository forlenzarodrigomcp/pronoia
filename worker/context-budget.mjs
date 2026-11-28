import {recordsModule} from './documental/records.mjs';
import {analysis} from './documental/analysis.mjs';
import {selection} from './documental/selection.mjs';
import {adapters} from './documental/adapters.mjs';
import {retrieval} from './documental/retrieval.mjs';
import {composition} from './documental/composition.mjs';

export const contextScript = ['(()=>{',analysis,selection,recordsModule,adapters,retrieval,composition,'})();'].join('\n');
export function renderContextBudget(html){if(html.split('</body>').length!==2)throw Error('Contexto: anclaje incompatible');return html.replace('</body>',()=>'<script>'+contextScript+'</script></body>');}
