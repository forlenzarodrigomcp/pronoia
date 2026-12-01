import html from '../index.html';
import { serve } from './serve.mjs';
import { withAuth } from './auth.mjs';
import { renderCensusHtml } from './census2022-view.mjs';
import census from '../data/censo2022-tdf.json';
import population from '../data/poblacion-radios-2022.json';
import crosswalk from '../data/barrios-radios-2022.json';

import barrios from '../data/barrios_sspe.json';
import { buildBarriosReference } from './barrios-reference.mjs';

import legislativeBank from '../data/banco-legislativo-federal.json';
import { renderLegislativeBank } from './legislative-bank.mjs';

import agenda from '../data/agenda-fueguina.json';
import { renderAgenda } from './agenda.mjs';

import { renderManual } from './manual.mjs';
import national from '../data/gestion-nacional.json';
import { renderNationalManagement } from './national-management.mjs';

import statisticalSeries from '../data/series-estadisticas-tdf.json';
import { renderStatisticalSeries } from './statistical-series.mjs';

const localPage=renderManual(renderAgenda(renderLegislativeBank(renderCensusHtml(renderStatisticalSeries(html, statisticalSeries),census,buildBarriosReference(barrios),population,crosswalk),legislativeBank),agenda));
import { renderActivities } from './activities.mjs';
import { renderContextBudget } from './context-budget.mjs';
import { renderHandoff } from './handoff.mjs';
import { renderNavigation } from './navigation.mjs';
import core from '../data/nucleo-pronoia.json';
// La navegación se genera al final, desde el registro único de secciones (worker/navigation.mjs).
const page=renderNavigation(renderHandoff(renderContextBudget(renderActivities(renderNationalManagement(localPage,national)),core)));
export default { fetch: (request, env) => withAuth(request, env, () => {
  if (env.PRONOIA_INSTANCE !== 'tdf') {
    return new Response(null, {status:503, headers:{'Cache-Control':'private, no-store'}});
  }
  return serve(request, env, page);
}) };
