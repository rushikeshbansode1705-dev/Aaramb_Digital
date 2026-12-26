// Worker entry. Files in public/ are served first; everything else comes here.
import { saveLead } from './lead.js';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/lead') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
      return saveLead({ request, env });
    }
    return env.ASSETS.fetch(request);
  }
};
