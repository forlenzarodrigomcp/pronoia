import html from '../index.html';
import { serve } from './serve.mjs';
import { renderCensusHtml } from './census2022-view.mjs';
import census from '../data/censo2022-tdf.json';

import barrios from '../data/barrios_sspe.json';
import { buildBarriosReference } from './barrios-reference.mjs';

const page=renderCensusHtml(html,census,buildBarriosReference(barrios));
export default { fetch: (request, env) => serve(request, env, page) };
