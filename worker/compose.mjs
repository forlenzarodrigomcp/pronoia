// Composición de la página de PRONOIA: aplica, en orden, los módulos de contenido y la navegación.
// Se ejecuta durante la compilación (scripts/prerender.mjs), no al iniciar el Worker: el arranque tiene un
// límite de CPU y la página pesa 6 MB. Las pruebas y la QA usan esta misma función.
import { renderCensusHtml } from './census2022-view.mjs';
import { buildBarriosReference } from './barrios-reference.mjs';
import { renderLegislativeBank } from './legislative-bank.mjs';
import { renderAgenda } from './agenda.mjs';
import { renderManual } from './manual.mjs';
import { renderNationalManagement } from './national-management.mjs';
import { renderStatisticalSeries } from './statistical-series.mjs';
import { renderActivities } from './activities.mjs';
import { renderContextBudget } from './context-budget.mjs';
import { renderHandoff } from './handoff.mjs';
import { renderNavigation } from './navigation.mjs';
import { renderDesign } from './design.mjs';

export function composePage(html, data) {
  const local = renderManual(renderAgenda(renderLegislativeBank(renderCensusHtml(renderStatisticalSeries(html, data.statisticalSeries),
    data.census, buildBarriosReference(data.barrios), data.population, data.crosswalk), data.legislativeBank), data.agenda));
  // La navegación se genera al final, desde el registro único de secciones (worker/navigation.mjs); después, la
  // capa de diseño (worker/design.mjs) aplica el sistema visual y la carcasa.
  return renderDesign(renderNavigation(renderHandoff(renderContextBudget(renderActivities(renderNationalManagement(local, data.national)), data.core,data.consolidado))));
}

// Archivos de origen de la composición, relativos a la raíz del repositorio.
export const SOURCES = {
  html: 'index.html',
  statisticalSeries: 'data/series-estadisticas-tdf.json',
  census: 'data/censo2022-tdf.json',
  barrios: 'data/barrios_sspe.json',
  population: 'data/poblacion-radios-2022.json',
  crosswalk: 'data/barrios-radios-2022.json',
  legislativeBank: 'data/banco-legislativo-federal.json',
  agenda: 'data/agenda-fueguina.json',
  national: 'data/gestion-nacional.json',
  core: 'data/nucleo-pronoia.json',
  consolidado: 'data/conocimiento-consolidado.json'
};
