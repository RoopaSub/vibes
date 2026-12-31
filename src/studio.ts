import { $, SHELVES, api, date, el, type ShelfId } from './common';

interface Post { id: number; slug: string; shelf: ShelfId; title: string; body: string; moral: string; source: string; published: number; created_at: string }
interface Comment { id: number; name: string; feeling: string; body: string; approved: number; created_at: string; post_title: string | null; post_slug: string | null }

// The password lasts until this browser tab is closed.
let key = sessionStorage.getItem('studio') ?? '';
const call = <T>(path: string, method = 'GET', body?: unknown) => api<T>(`studio/${path}`, {
  method, body: body === undefined ? undefined : JSON.stringify(body),
  headers: { Authorization: `Bearer ${encodeURIComponent(key)}`, 'Content-Type': 'application/json' },
});

const waiting = (post: Post) => post.created_at > new Date().toISOString();
let editing: Post | null = null;
const message = el('p', { class: 'mt-4 font-700', role: 'status' });
const say = (words: string) => { message.textContent = words; };

const field = (id: string, label: string, control: HTMLElement, hint = '') => {
  control.id = id;
  control.classList.add('mt-2');
  return el('div', { class: 'mt-5' }, el('label', { class: 'font-700', for: id }, label), hint ? el('p', { class: 'text-base text-soft' }, hint) : null, control);
};
const shelf = el('select', {}, ...Object.entries(SHELVES).map(([id, s]) => el('option', { value: id }, s.name)));
const title = el('input', { maxlength: '150' });
const body = el('textarea', { rows: '14', maxlength: '30000' });
const source = el('input', { maxlength: '150' });
const moral = el('input', { maxlength: '160' });
const heading = el('h2', { class: 'text-3xl' });
const publish = el('button', { type: 'button', class: 'button' });
const draft = el('button', { type: 'button', class: 'button-quiet' });
const cancel = el('button', { type: 'button', class: 'button-quiet' }, 'Write a new post instead');
const inbox = el('div'), posts = el('div');

function load(post: Post | null) {
  editing = post;
  shelf.value = post?.shelf ?? 'zen';
  title.value = post?.title ?? '';
  body.value = post?.body ?? '';
  source.value = post?.source ?? '';
  moral.value = post?.moral ?? '';
  heading.textContent = post ? 'Edit this post' : 'Write something new';
  publish.textContent = post?.published ? 'Save changes' : 'Publish now';
  draft.textContent = post?.published ? 'Take off the site' : 'Save as draft';
  cancel.hidden = !post;
}
async function save(published: boolean) {
  publish.disabled = draft.disabled = true;
  say('Saving…');
  const later = editing?.published && waiting(editing);
  try {
    await call(editing ? `posts/${editing.id}` : 'posts', editing ? 'PUT' : 'POST', { shelf: shelf.value, title: title.value, body: body.value, source: source.value, moral: moral.value, published });
    load(null);
    say(published ? (later ? 'Saved. It will appear on its day.' : 'Saved. It is on the site now.') : 'Saved as a draft. Only you can see it.');
    await refresh();
  } catch (error) { say((error as Error).message); }
  publish.disabled = draft.disabled = false;
}
publish.addEventListener('click', () => save(true));
draft.addEventListener('click', () => save(false));
cancel.addEventListener('click', () => { load(null); say(''); });

const act = (label: string, run: () => Promise<unknown>) => {
  const button = el('button', { type: 'button', class: 'button-quiet' }, label);
  button.addEventListener('click', async () => {
    button.disabled = true;
    try { await run(); await refresh(); } catch (error) { alert((error as Error).message); }
    button.disabled = false;
  });
  return button;
};
const remove = (label: string, question: string, path: string, after?: () => void) => act(label, async () => {
  if (!confirm(question)) return;
  await call(path, 'DELETE');
  after?.();
});

function commentRow(c: Comment) {
  return el('li', {},
    el('p', {}, el('strong', {}, c.name || 'A reader'), `, ${date(c.created_at)}${c.feeling ? `. Felt ${c.feeling.toLowerCase()}` : ''}`),
    el('p', { class: 'text-base text-soft' }, c.post_title ? `On “${c.post_title}”` : 'Private note to you'),
    el('p', { class: 'mt-2 whitespace-pre-line wrap-anywhere' }, c.body),
    el('div', { class: 'mt-3 flex flex-wrap gap-2' },
      c.post_title !== null && act(c.approved ? 'Hide this comment' : 'Show on the site', () => call(`comments/${c.id}`, 'PUT', { approved: !c.approved })),
      remove(c.post_title === null ? 'Delete this note' : 'Delete this comment', 'Delete this for good? It cannot be brought back.', `comments/${c.id}`)));
}
const group = (name: string, rows: Comment[], empty: string) => el('section', { class: 'mt-14' }, el('h2', { class: 'text-3xl' }, name),
  rows.length ? el('ul', { class: 'mt-6 space-y-9' }, ...rows.map(commentRow)) : el('p', { class: 'mt-3 text-soft' }, empty));

async function refresh() {
  const data = await call<{ posts: Post[]; comments: Comment[] }>('all');
  const onPosts = data.comments.filter((c) => c.post_title !== null);
  inbox.replaceChildren(
    group('Comments waiting for you', onPosts.filter((c) => !c.approved), 'Nothing is waiting.'),
    group('Private notes', data.comments.filter((c) => c.post_title === null), 'No notes yet.'),
    group('Comments on the site', onPosts.filter((c) => c.approved), 'No comments are showing yet.'));
  posts.replaceChildren(el('section', { class: 'mt-14' }, el('h2', { class: 'text-3xl' }, 'Your posts'),
    el('ul', { class: 'mt-6 space-y-7' }, ...data.posts.map((p) => {
      const edit = el('button', { type: 'button', class: 'button-quiet' }, 'Edit this post');
      edit.addEventListener('click', () => { load(p); say(''); heading.scrollIntoView(); title.focus({ preventScroll: true }); });
      return el('li', { class: 'flex flex-wrap items-center justify-between gap-3' },
        el('div', {}, p.published && !waiting(p) ? el('a', { class: 'text-lg underline underline-offset-4', href: `/read/${encodeURIComponent(p.slug)}` }, p.title) : el('span', { class: 'text-lg' }, p.title),
          el('p', { class: 'text-base text-soft' }, `${SHELVES[p.shelf].name}, ${!p.published ? 'draft' : waiting(p) ? `appears on ${date(p.created_at)}` : date(p.created_at)}`)),
        el('div', { class: 'flex flex-wrap gap-2' }, edit,
          remove('Delete this post', `Delete “${p.title}” and its comments for good? This cannot be undone.`, `posts/${p.id}`, () => { if (editing?.id === p.id) load(null); })));
    }))));
}

function open() {
  load(null);
  const signOut = el('button', { type: 'button', class: 'button-quiet' }, 'Sign out');
  signOut.addEventListener('click', () => { sessionStorage.removeItem('studio'); location.reload(); });
  $('studio').replaceChildren(
    el('div', { class: 'mt-6 grid gap-x-14 lg:grid-cols-[1.25fr_1fr]' },
      el('section', { class: 'mt-6' }, heading,
        field('p-shelf', 'Section', shelf), field('p-title', 'Title', title),
        field('p-body', 'Your words', body, 'Leave an empty line between paragraphs.'),
        field('p-moral', 'Moral (optional)', moral, 'One short line at the end of a story.'),
        field('p-source', 'Where it comes from (optional)', source, 'For example: Traditional Zen story, retold.'),
        el('div', { class: 'mt-6 flex flex-wrap gap-3' }, publish, draft, cancel), message),
      el('div', { class: 'lg:-mt-8' }, inbox)),
    posts, el('div', { class: 'mt-16' }, signOut));
}
async function signIn() {
  open();
  await refresh();
  sessionStorage.setItem('studio', key);
  $('signin').hidden = true;
  $('studio').hidden = false;
}
$('show-key').addEventListener('change', (event) => {
  $<HTMLInputElement>('key').type = (event.target as HTMLInputElement).checked ? 'text' : 'password';
});
$('signin').addEventListener('submit', async (event) => {
  event.preventDefault();
  key = $<HTMLInputElement>('key').value;
  $('signin-message').textContent = '';
  try { await signIn(); } catch (error) { $('signin-message').textContent = (error as Error).message; }
});
if (key) signIn().catch(() => sessionStorage.removeItem('studio'));
