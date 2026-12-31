import { json, type Env } from '../../../server/lib';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { results } = await env.DB.prepare(
    `SELECT slug, shelf, title, substr(body, 1, 220) AS opening, created_at FROM posts
     WHERE published = 1 ORDER BY created_at DESC, id DESC LIMIT 500`,
  ).all();
  return json(results);
};
