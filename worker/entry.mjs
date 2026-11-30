import html from '../index.html';
import { serve } from './serve.mjs';
import { withAuth } from './auth.mjs';
import { renderCensusHtml } from './census2022-view.mjs';
import census from '../data/censo2022-tdf.json';

import barrios from '../data/barrios_sspe.json';
import { buildBarriosReference } from './barrios-reference.mjs';

import legislativeBank from '../data/banco-legislativo-federal.json';
import { renderLegislativeBank } from './legislative-bank.mjs';

import agenda from '../data/agenda-fueguina.json';
import { renderAgenda } from './agenda.mjs';

import knowledge from '../data/knowledge-criteria.json';
import { renderKnowledge } from './knowledge.mjs';
import national from '../data/gestion-nacional.json';
import { renderNationalManagement } from './national-management.mjs';

import statisticalSeries from '../data/series-estadisticas-tdf.json';
import normative from '../data/normativa-tdf.json';
import { renderStatisticalSeries } from './statistical-series.mjs';

const localPage=renderKnowledge(renderAgenda(renderLegislativeBank(renderCensusHtml(renderStatisticalSeries(html, statisticalSeries),census,buildBarriosReference(barrios)),legislativeBank),agenda),knowledge);
import { renderActivities } from './activities.mjs';
import { createContextCatalog } from './activities-context.mjs';
import { renderContextBudget } from './context-budget.mjs';
const page=renderContextBudget(renderActivities(renderNationalManagement(localPage,national),createContextCatalog(national,statisticalSeries,census,normative)));
export default { fetch: (request, env) => withAuth(request, env, () => {
  if (env.PRONOIA_INSTANCE !== 'tdf') {
    return new Response(null, {status:503, headers:{'Cache-Control':'private, no-store'}});
  }
  return serve(request, env, page);
}) };
