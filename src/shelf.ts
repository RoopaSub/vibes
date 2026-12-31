import { $, SHELVES, api, el, markCurrent, postList, type PostCard, type ShelfId } from './common';

const id = location.pathname.replace(/^\/|\/$/g, '') as ShelfId;
if (!Object.hasOwn(SHELVES, id)) location.replace('/');
else {
  const shelf = SHELVES[id];
  document.title = `${shelf.name} · Vibes`;
  $('shelf-title').textContent = shelf.name;
  $('shelf-about').textContent = shelf.about;
  $<HTMLImageElement>('shelf-art').src = `/art/${id}.svg`;
  markCurrent(id);
  api<PostCard[]>('posts')
    .then((all) => {
      const posts = all.filter((post) => post.shelf === id);
      $('posts').replaceChildren(posts.length ? postList(posts, false) : el('div', {},
        el('p', { class: 'font-display text-2xl' }, shelf.empty),
        el('a', { class: 'button mt-6', href: '/zen' }, 'Read Zen stories')));
    })
    .catch((error: Error) => $('posts').replaceChildren(el('p', {}, `These posts could not be loaded. ${error.message}`)));
}
