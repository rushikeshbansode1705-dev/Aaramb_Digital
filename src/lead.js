// POST /api/lead: saves one contact form submission to Neon Postgres.
// Needs the secret DATABASE_URL in the Cloudflare Worker settings (Variables and Secrets). Never put it in this file.
import { neon } from '@neondatabase/serverless';

const SCOPES = ['Starter Live', 'Local Growth', 'Business Plus'];
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const text = v => (typeof v === 'string' ? v.trim() : '');

export async function saveLead({ request, env }) {
  // Only accept the form on this same website
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return reply(403, { ok: false });
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) return reply(415, { ok: false });

  let data;
  try {
    const raw = await request.text();
    if (raw.length > 2000) return reply(413, { ok: false });
    data = JSON.parse(raw);
  } catch { return reply(400, { ok: false }); }
  if (!data || typeof data !== 'object') return reply(400, { ok: false });

  // Hidden field that people never see. Only bots fill it in.
  if (text(data.website)) return reply(200, { ok: true });

  const name = text(data.name), category = text(data.category), phone = text(data.phone), scope = text(data.scope);
  const valid = name.length >= 2 && name.length <= 80 && category.length >= 2 && category.length <= 80
    && /^[6-9]\d{9}$/.test(phone) && SCOPES.includes(scope);
  if (!valid) return reply(400, { ok: false });
  const id = UUID.test(text(data.id)) ? data.id.trim() : crypto.randomUUID();

  try {
    const sql = neon(env.DATABASE_URL);
    // Values are sent separately from the SQL, so form text can never run as a command.
    // If a visitor edits and resends, their row is updated instead of duplicated.
    await sql`
      INSERT INTO leads (id, name, category, phone, scope)
      VALUES (${id}, ${name}, ${category}, ${phone}, ${scope})
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name, category = EXCLUDED.category, phone = EXCLUDED.phone, scope = EXCLUDED.scope`;
    return reply(200, { ok: true });
  } catch (err) {
    console.error('Lead not saved:', err.message);
    return reply(500, { ok: false });
  }
}
