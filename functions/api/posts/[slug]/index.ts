import { LIVE, fail, json, slugFrom, type Env } from '../../../../server/lib';

export const onRequestGet: PagesFunction<Env, 'slug'> = async ({ env, params }) => {
  const post = await env.DB.prepare(
    `SELECT id, slug, shelf, title, body, moral, source, created_at FROM posts WHERE slug = ? AND ${LIVE}`,
  ).bind(slugFrom(params.slug)).first<{ id: number }>();
  if (!post) return fail('This page is not here any more.', 404);
  const { results } = await env.DB.prepare(
    'SELECT name, feeling, body, created_at FROM comments WHERE post_id = ? AND approved = 1 ORDER BY id LIMIT 500',
  ).bind(post.id).all();
  const { id: _id, ...rest } = post;
  return json({ ...rest, comments: results });
};
