// Admin API used by public/admin.html.
// Needs the secrets ADMIN_USER, ADMIN_PASSWORD and DATABASE_URL. Never put them in this file.
import { neon } from '@neondatabase/serverless';

const HOURS = 8;                 // how long a login lasts
const LIMIT = 500;               // newest leads shown per folder
const STATUSES = ['New', 'Qualified', 'Disqualified'];
const FOLDERS = ['Leads', 'Archive', 'Bin'];
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const enc = new TextEncoder();
const reply = (status, body, headers = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

// Changing the password or DATABASE_URL logs everyone out.
async function sign(env, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(JSON.stringify([env.ADMIN_USER, env.ADMIN_PASSWORD, env.DATABASE_URL])),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
  return [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Compares signatures, so the time taken reveals nothing about the real value
async function same(env, a, b) {
  const [x, y] = await Promise.all([sign(env, 'cmp:' + a), sign(env, 'cmp:' + b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

function cookie(request, value, maxAge) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `admin_session=${value}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

async function loggedIn(request, env) {
  const match = /(?:^|;\s*)admin_session=(\d+)\.([0-9a-f]{64})(?:;|$)/.exec(request.headers.get('Cookie') || '');
  return !!match && Number(match[1]) > Date.now() && same(env, match[2], await sign(env, 'session:' + match[1]));
}

async function login(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  if (!(await env.LOGIN_LIMITER.limit({ key: ip })).success) return reply(429, { ok: false });
  let data;
  try {
    const raw = await request.text();
    if (raw.length > 1000) return reply(413, { ok: false });
    data = JSON.parse(raw);
  } catch { return reply(400, { ok: false }); }
  const [userOk, passwordOk] = await Promise.all([
    same(env, String(data?.username ?? ''), env.ADMIN_USER),
    same(env, String(data?.password ?? ''), env.ADMIN_PASSWORD)
  ]);
  if (!userOk || !passwordOk) return reply(401, { ok: false });
  const expires = String(Date.now() + HOURS * 3600e3);
  return reply(200, { ok: true }, { 'Set-Cookie': cookie(request, `${expires}.${await sign(env, 'session:' + expires)}`, HOURS * 3600) });
}

async function leads(request, env) {
  const folder = new URL(request.url).searchParams.get('folder') || 'Leads';
  if (!FOLDERS.includes(folder)) return reply(400, { ok: false });
  try {
    const sql = neon(env.DATABASE_URL);
    const [rows, groups] = await Promise.all([
      sql`SELECT id, created_at, name, category, phone, scope, status, remark FROM leads WHERE folder = ${folder} ORDER BY created_at DESC LIMIT ${LIMIT}`,
      sql`SELECT folder, count(*)::int AS n FROM leads GROUP BY folder`
    ]);
    const counts = Object.fromEntries(FOLDERS.map(f => [f, groups.find(g => g.folder === f)?.n ?? 0]));
    return reply(200, { ok: true, counts, leads: rows });
  } catch (err) {
    console.error('Leads not loaded:', err.message);
    return reply(500, { ok: false });
  }
}

async function updateLead(request, env) {
  let data;
  try {
    const raw = await request.text();
    if (raw.length > 5000) return reply(413, { ok: false });
    data = JSON.parse(raw);
  } catch { return reply(400, { ok: false }); }
  const { id, status, remark } = data || {};
  if (typeof id !== 'string' || !UUID.test(id) || !STATUSES.includes(status)
    || typeof remark !== 'string' || remark.length > 500) return reply(400, { ok: false });
  try {
    const sql = neon(env.DATABASE_URL);
    const rows = await sql`UPDATE leads SET status = ${status}, remark = ${remark.trim()} WHERE id = ${id} RETURNING status, remark`;
    return rows.length ? reply(200, { ok: true, ...rows[0] }) : reply(404, { ok: false });
  } catch (err) {
    console.error('Lead not updated:', err.message);
    return reply(500, { ok: false });
  }
}

async function moveLead(request, env) {
  let data;
  try {
    const raw = await request.text();
    if (raw.length > 1000) return reply(413, { ok: false });
    data = JSON.parse(raw);
  } catch { return reply(400, { ok: false }); }
  const { id, folder } = data || {};
  if (typeof id !== 'string' || !UUID.test(id) || !FOLDERS.includes(folder)) return reply(400, { ok: false });
  try {
    const sql = neon(env.DATABASE_URL);
    const rows = await sql`UPDATE leads SET folder = ${folder} WHERE id = ${id} RETURNING id`;
    return rows.length ? reply(200, { ok: true }) : reply(404, { ok: false });
  } catch (err) {
    console.error('Lead not moved:', err.message);
    return reply(500, { ok: false });
  }
}

export async function admin(request, env) {
  if (!env.ADMIN_USER || !env.ADMIN_PASSWORD || !env.DATABASE_URL) {
    console.error('Set ADMIN_USER, ADMIN_PASSWORD and DATABASE_URL');
    return reply(503, { ok: false });
  }
  const url = new URL(request.url), origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return reply(403, { ok: false });

  const route = `${request.method} ${url.pathname}`;
  if (route === 'POST /api/admin/login') return login(request, env);
  if (route === 'POST /api/admin/logout') return reply(200, { ok: true }, { 'Set-Cookie': cookie(request, '', 0) });
  if (!(await loggedIn(request, env))) return reply(401, { ok: false });
  if (route === 'GET /api/admin/leads') return leads(request, env);
  if (route === 'POST /api/admin/lead') return updateLead(request, env);
  if (route === 'POST /api/admin/move') return moveLead(request, env);
  return reply(404, { ok: false });
}
