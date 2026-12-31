export type ShelfId = 'zen' | 'stories' | 'thoughts' | 'experiences' | 'jokes' | 'discussions';
export interface PostCard { slug: string; shelf: ShelfId; title: string; opening: string; created_at: string }

export const SHELVES: Record<ShelfId, { name: string; about: string; empty: string }> = {
  zen: { name: 'Zen', about: 'Short, old stories with room to think afterwards.', empty: 'The first Zen story is on its way.' },
  stories: { name: 'Stories', about: 'Tales to read slowly, new and old.', empty: 'The first story is on its way.' },
  thoughts: { name: 'Thoughts', about: 'Things on my mind, written down while I am still thinking about them.', empty: 'I have not written down a thought here yet. Please come back soon.' },
  experiences: { name: 'Experiences', about: 'Moments from my own life, and what they left with me.', empty: 'I have not shared an experience here yet. Please come back soon.' },
  jokes: { name: 'Jokes', about: 'Something small to smile at.', empty: 'The first joke is on its way.' },
  discussions: { name: 'Discussions', about: 'Questions to talk about together. Read one, then add your side in the comments.', empty: 'The first question is on its way.' },
};
export const FEELINGS = ['Calm', 'Hopeful', 'Amused', 'Understood', 'Thoughtful', 'Sad'];

type Child = Node | string | null | false;
/** Builds an element. Text always goes in as text, never as HTML, so a comment cannot inject markup. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string | boolean> = {}, ...children: Child[]) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === true) node.setAttribute(key, '');
    else if (value !== false) node.setAttribute(key, value);
  }
  node.append(...children.filter((c): c is Node | string => c !== null && c !== false));
  return node;
}
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/${path}`, init);
  } catch {
    throw new Error('There is no connection right now. Please try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) throw new Error((data as { error?: string } | null)?.error ?? 'Something went wrong. Please try again.');
  return data as T;
}
export const date = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export function postList(posts: PostCard[], showShelf: boolean) {
  return el('ul', { class: 'space-y-10' }, ...posts.map((post) => {
    const opening = post.opening.replace(/\s+/g, ' ').trim();
    const short = opening.length > 150 ? `${opening.slice(0, 150).replace(/[\s,.;:]+\S*$/, '')}…` : opening;
    return el('li', {}, el('a', { href: `/read/${encodeURIComponent(post.slug)}`, class: 'group block' },
      el('h3', { class: 'text-2xl md:text-[1.75rem] underline decoration-transparent underline-offset-8 decoration-2 group-hover:decoration-lotus' }, post.title),
      el('p', { class: 'mt-2 max-w-[62ch]' }, short),
      el('p', { class: 'mt-2 text-base text-soft' }, showShelf ? `${SHELVES[post.shelf].name}, ${date(post.created_at)}` : date(post.created_at))));
  }));
}

/** The form for comments and private notes. */
export function messageForm(path: string, options: { ask?: string; label: string; button: string; done: string }) {
  const status = el('p', { class: 'mt-4', role: 'status' });
  const button = el('button', { class: 'button mt-6' }, options.button);
  const form = el('form', { novalidate: true },
    el('fieldset', { class: 'flex flex-wrap gap-2' },
      el('legend', { class: 'mb-2 font-700' }, options.ask ?? 'How did this make you feel? (optional)'),
      ...FEELINGS.map((feeling) => el('label', { class: 'choice relative' }, el('input', { type: 'radio', name: 'feeling', value: feeling }), el('span', {}, feeling)))),
    el('label', { class: 'mt-6 block font-700', for: 'message-body' }, options.label),
    el('textarea', { id: 'message-body', name: 'body', rows: '5', maxlength: '2000', class: 'mt-2', required: true }),
    el('label', { class: 'mt-5 block font-700', for: 'message-name' }, 'Your name (optional)'),
    el('input', { id: 'message-name', name: 'name', maxlength: '60', autocomplete: 'given-name', class: 'mt-2' }),
    el('div', { class: 'hidden', 'aria-hidden': 'true' }, el('input', { name: 'website', tabindex: '-1', autocomplete: 'off' })),
    el('p', { class: 'mt-5 max-w-[56ch] text-base text-soft' }, 'Please leave out phone numbers, addresses and other private details. Messages are not read straight away, so if you need help now, use the helpline link at the bottom of this page.'),
    button, status);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const data = Object.fromEntries(new FormData(form));
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      await api(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      form.reset();
      status.textContent = options.done;
    } catch (error) {
      status.textContent = (error as Error).message;
    }
    button.disabled = false;
  });
  return form;
}

document.documentElement.classList.add('js');
const menuButton = $('menu-button'), menu = $('menu');
function setMenu(open: boolean) {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Close' : 'Menu';
}
menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', (event) => { if ((event.target as Element).closest('a')) setMenu(false); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuButton.focus(); }
});
document.addEventListener('click', (event) => {
  if (!(event.target as Element).closest('.site-header')) setMenu(false);
});
export function markCurrent(shelf: string) {
  menu.querySelector(`a[href="/${shelf}"]`)?.setAttribute('aria-current', 'page');
}
