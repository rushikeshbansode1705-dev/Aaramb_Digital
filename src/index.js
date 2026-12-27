// Worker entry. Files in public/ are served first; everything else comes here.
import { saveLead } from './lead.js';
import { admin } from './admin.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/lead') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
      return saveLead({ request, env });
    }
    if (pathname.startsWith('/api/admin/')) return admin(request, env);
    return env.ASSETS.fetch(request);
  }
};
