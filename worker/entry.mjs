import html from '../index.html';
import { serve } from './serve.mjs';
import { renderCensusHtml } from './census2022-view.mjs';
import census from '../data/censo2022-tdf.json';

const page=renderCensusHtml(html,census);
export default { fetch: (request, env) => serve(request, env, page) };
