import { slugFrom, type Env } from '../../server/lib';

// Serves the reading page with the post's own title and description, so shared links look right.
export const onRequestGet: PagesFunction<Env, 'slug'> = async ({ env, params, request }) => {
  const post = await env.DB.prepare('SELECT title, substr(body, 1, 180) AS opening FROM posts WHERE slug = ? AND published = 1')
    .bind(slugFrom(params.slug)).first<{ title: string; opening: string }>();
  const page = await env.ASSETS.fetch(new URL(post ? '/post' : '/404', request.url));
  if (!post) return new Response(page.body, { status: 404, headers: page.headers });
  const title = `${post.title} · Vibes`;
  const about = post.opening.replace(/\s+/g, ' ').trim();
  const set = (value: string) => ({ element(el: Element) { el.setAttribute('content', value); } });
  return new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(title); } })
    .on('meta[property="og:title"]', set(title))
    .on('meta[name="description"]', set(about))
    .on('meta[property="og:description"]', set(about))
    .on('meta[property="og:url"]', set(request.url.split('?')[0]))
    .transform(new Response(page.body, { status: 200, headers: page.headers }));
};
