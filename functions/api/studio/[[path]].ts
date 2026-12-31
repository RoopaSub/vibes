import { SHELVES, fail, json, readBody, refuse, text, type Env } from '../../../server/lib';

const slugify = (title: string) =>
  title.normalize('NFKC').toLowerCase().replace(/['\u2019]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').slice(0, 70).replace(/^-|-$/g, '') || 'post';

async function freeSlug(env: Env, title: string) {
  const base = slugify(title);
  for (let i = 1; ; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    if (!(await env.DB.prepare('SELECT 1 FROM posts WHERE slug = ?').bind(slug).first())) return slug;
  }
}

export const onRequest: PagesFunction<Env, 'path'> = async ({ env, params, request }) => {
  const refusal = await refuse(env, request);
  if (refusal) return refusal;

  const [kind, rawId] = Array.isArray(params.path) ? params.path : [];
  const id = Number(rawId);
  const route = `${request.method} ${kind}${rawId ? '/id' : ''}`;
  if (rawId && !Number.isInteger(id)) return fail('Not found.', 404);

  if (route === 'GET all') {
    const [posts, comments] = await env.DB.batch([
      env.DB.prepare('SELECT id, slug, shelf, title, body, moral, source, published, created_at FROM posts ORDER BY created_at DESC, id DESC'),
      env.DB.prepare(`SELECT c.id, c.name, c.feeling, c.body, c.approved, c.created_at, p.title AS post_title, p.slug AS post_slug
        FROM comments c LEFT JOIN posts p ON p.id = c.post_id ORDER BY c.approved, c.id DESC LIMIT 1000`),
    ]);
    return json({ posts: posts.results, comments: comments.results });
  }

  if (route === 'POST posts' || route === 'PUT posts/id') {
    const data = await readBody(request);
    if (!data) return fail('That could not be read. Please try again.');
    const title = text(data.title), body = text(data.body), shelf = text(data.shelf), source = text(data.source).slice(0, 150), moral = text(data.moral);
    if (!title || !body) return fail('Add a title and some words first.');
    if (title.length > 150) return fail('Please keep the title under 150 characters.');
    if (body.length > 30_000) return fail('Please keep the post under 30,000 characters.');
    if (moral.length > 160) return fail('Please keep the moral to one line, under 160 characters.');
    if (!SHELVES.includes(shelf)) return fail('Choose a section.');
    const published = data.published === true ? 1 : 0;
    if (route === 'POST posts') {
      const row = await env.DB.prepare('INSERT INTO posts (slug, shelf, title, body, source, published, moral) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id, slug')
        .bind(await freeSlug(env, title), shelf, title, body, source, published, moral).first();
      return json(row, 201);
    }
    // The address stays the same after a title change, so shared links keep working.
    // A draft takes the date on which it is published.
    const row = await env.DB.prepare(`UPDATE posts SET shelf = ?1, title = ?2, body = ?3, source = ?4,
        created_at = CASE WHEN published = 0 AND ?5 = 1 THEN strftime('%Y-%m-%dT%H:%M:%SZ', 'now') ELSE created_at END,
        published = ?5, moral = ?7 WHERE id = ?6 RETURNING id, slug`).bind(shelf, title, body, source, published, id, moral).first();
    return row ? json(row) : fail('That post no longer exists.', 404);
  }
  if (route === 'DELETE posts/id') {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM comments WHERE post_id = ?').bind(id),
      env.DB.prepare('DELETE FROM posts WHERE id = ?').bind(id),
    ]);
    return json({ ok: true });
  }
  if (route === 'PUT comments/id') {
    const data = await readBody(request);
    await env.DB.prepare('UPDATE comments SET approved = ? WHERE id = ? AND post_id IS NOT NULL').bind(data?.approved === true ? 1 : 0, id).run();
    return json({ ok: true });
  }
  if (route === 'DELETE comments/id') {
    await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }
  return fail('Not found.', 404);
};
