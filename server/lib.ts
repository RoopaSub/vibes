export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  STUDIO_KEY?: string;
}

export const SHELVES = ['zen', 'stories', 'thoughts', 'experiences', 'jokes', 'discussions'];
/** A post is public once it is published and its date has come. Posts with a later date wait their turn. */
export const LIVE = "published = 1 AND created_at <= strftime('%Y-%m-%dT%H:%M:%SZ', 'now')";
export const FEELINGS = ['Calm', 'Hopeful', 'Amused', 'Understood', 'Thoughtful', 'Sad'];

export const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
export const fail = (error: string, status = 400) => json({ error }, status);

/** Titles can be in any script, and Pages passes the address part still percent-encoded. */
export function slugFrom(param: string | string[]) {
  try { return decodeURIComponent(String(param)); } catch { return ''; }
}

export async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  if (Number(request.headers.get('Content-Length') ?? 0) > 100_000) return null;
  try {
    const data = await request.json();
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
export const text = (value: unknown) => (typeof value === 'string' ? value.replace(/\r\n?/g, '\n').trim() : '');

const hex = (buffer: ArrayBuffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
const digest = (value: string) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));

/** Identifies a visitor for today only. The salt is deleted the next day, so the hash cannot be traced back. */
async function visitor(env: Env, request: Request, kind: string) {
  const day = new Date().toISOString().slice(0, 10);
  let row = await env.DB.prepare('SELECT salt FROM salts WHERE day = ?').bind(day).first<{ salt: string }>();
  if (!row) {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM salts WHERE day <> ?').bind(day),
      env.DB.prepare('DELETE FROM hits WHERE day <> ?').bind(day),
      env.DB.prepare('INSERT OR IGNORE INTO salts (day, salt) VALUES (?, ?)').bind(day, crypto.randomUUID()),
    ]);
    row = await env.DB.prepare('SELECT salt FROM salts WHERE day = ?').bind(day).first<{ salt: string }>();
  }
  const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
  return { day, who: hex(await digest(`${row?.salt}|${kind}|${ip}`)) };
}

/** Counts one use and says whether the visitor is still within today's limit. */
export async function withinLimit(env: Env, request: Request, kind: string, limit: number) {
  const { day, who } = await visitor(env, request, kind);
  const row = await env.DB.prepare(
    'INSERT INTO hits (day, who, count) VALUES (?, ?, 1) ON CONFLICT (day, who) DO UPDATE SET count = count + 1 RETURNING count',
  ).bind(day, who).first<{ count: number }>();
  return (row?.count ?? 1) <= limit;
}
async function used(env: Env, request: Request, kind: string) {
  const { day, who } = await visitor(env, request, kind);
  const row = await env.DB.prepare('SELECT count FROM hits WHERE day = ? AND who = ?').bind(day, who).first<{ count: number }>();
  return row?.count ?? 0;
}

/** Returns a refusal, or null when the request carries the right studio password. */
export async function refuse(env: Env, request: Request): Promise<Response | null> {
  // Spaces at either end are easy to paste by accident and impossible to see, so they never count.
  const password = (env.STUDIO_KEY ?? '').trim();
  if (password.length < 12) return fail('The studio password has not been set up yet.', 503);
  if ((await used(env, request, 'signin')) >= 20) return fail('Too many wrong passwords today. Try again tomorrow.', 429);
  const given = (request.headers.get('Authorization') ?? '').replace(/^Bearer /, '');
  let sent = '';
  try { sent = decodeURIComponent(given).trim(); } catch { /* not a valid password */ }
  const [a, b] = await Promise.all([digest(sent), digest(password)]);
  if (crypto.subtle.timingSafeEqual(a, b)) return null;
  await withinLimit(env, request, 'signin', 20);
  return fail('That password is not right.', 401);
}

export async function saveComment(env: Env, request: Request, postId: number | null) {
  const data = await readBody(request);
  if (!data) return fail('That could not be read. Please try again.');
  if (text(data.website)) return json({ ok: true }, 201); // a hidden field that only bots fill in
  const body = text(data.body), name = text(data.name), feeling = text(data.feeling);
  if (!body) return fail('Write a few words first.');
  if (body.length > 2000) return fail('Please keep it under 2,000 characters.');
  if (name.length > 60) return fail('Please keep the name under 60 characters.');
  if (feeling && !FEELINGS.includes(feeling)) return fail('Choose a feeling from the list, or leave it out.');
  if (!(await withinLimit(env, request, 'comment', 10))) return fail('You have sent 10 messages today. Please come back tomorrow.', 429);
  await env.DB.prepare('INSERT INTO comments (post_id, name, feeling, body) VALUES (?, ?, ?, ?)').bind(postId, name, feeling, body).run();
  return json({ ok: true }, 201);
}
