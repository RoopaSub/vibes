import { $, SHELVES, api, date, el, markCurrent, messageForm, type PostCard } from './common';

interface Comment { name: string; feeling: string; body: string; created_at: string }
type Post = Omit<PostCard, 'opening'> & { body: string; moral: string; source: string; comments: Comment[] };

const slug = location.pathname.split('/').filter(Boolean)[1] ?? '';

api<Post>(`posts/${slug}`).then((post) => {
  const shelf = SHELVES[post.shelf];
  document.title = `${post.title} · Vibes`;
  markCurrent(post.shelf);
  $('post').replaceChildren(
    el('article', {},
      el('a', { class: 'inline-flex min-h-11 items-center text-soft underline underline-offset-4', href: `/${post.shelf}` }, `More in ${shelf.name}`),
      el('h1', { class: 'mt-4 text-4xl md:text-6xl' }, post.title),
      el('p', { class: 'mt-4 text-soft' }, [post.source, date(post.created_at)].filter(Boolean).join('. ')),
      el('div', { class: 'prose-post mt-10' }, ...post.body.split(/\n{2,}/).map((part) => el('p', {}, part))),
      post.moral ? el('p', { class: 'mt-10 border-t border-lake pt-6 font-display text-2xl leading-snug text-moss' }, post.moral) : null));

  const comments = el('section', { class: 'mt-20 bg-sky', 'aria-labelledby': 'comments-title' },
    el('div', { class: 'mx-auto max-w-[42rem] px-5 py-16 md:py-20' },
      el('h2', { id: 'comments-title', class: 'text-3xl md:text-4xl' }, post.shelf === 'discussions' ? 'Join in' : 'What do you think?'),
      post.comments.length ? el('ul', { class: 'mt-8 space-y-8' }, ...post.comments.map((c) => el('li', {},
        el('p', {}, el('strong', {}, c.name || 'A reader'), el('span', { class: 'text-soft' }, `, ${date(c.created_at)}${c.feeling ? `. Felt ${c.feeling.toLowerCase()}` : ''}`)),
        el('p', { class: 'mt-1 whitespace-pre-line wrap-anywhere' }, c.body)))) : el('p', { class: 'mt-3 text-soft' }, 'No comments yet. Yours could be the first.'),
      el('div', { class: 'mt-12' }, messageForm(`posts/${slug}/comments`, { label: 'Your comment', button: 'Send your comment', done: 'Thank you. Roopa will read your comment before it appears here.' })),
      el('p', { class: 'mt-4 text-base text-soft' }, 'Roopa reads every comment before it appears here.')));
  $('main').append(comments);
}).catch((error: Error) => {
  $('post').replaceChildren(el('h1', { class: 'text-4xl' }, 'This could not be opened'), el('p', { class: 'mt-4' }, error.message), el('a', { class: 'button mt-8 mb-20', href: '/' }, 'Go to the home page'));
});
