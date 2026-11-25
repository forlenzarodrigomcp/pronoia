import html from '../index.html';
import { serve } from './serve.mjs';

export default { fetch: (request, env) => serve(request, env, html) };
