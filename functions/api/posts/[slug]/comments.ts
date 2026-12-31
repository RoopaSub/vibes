import { fail, saveComment, slugFrom, type Env } from '../../../../server/lib';

export const onRequestPost: PagesFunction<Env, 'slug'> = async ({ env, params, request }) => {
  const post = await env.DB.prepare('SELECT id FROM posts WHERE slug = ? AND published = 1')
    .bind(slugFrom(params.slug)).first<{ id: number }>();
  return post ? saveComment(env, request, post.id) : fail('This page is not here any more.', 404);
};
