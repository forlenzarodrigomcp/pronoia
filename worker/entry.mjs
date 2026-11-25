import html from '../index.html';
import { serve } from './serve.mjs';
import { makeCorpus } from './corpus.mjs';
const corpus = makeCorpus(html);
export default { fetch: (request, env) => serve(request, env, html, corpus) };
