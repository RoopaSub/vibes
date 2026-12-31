import { $, el, markCurrent } from './common';
import { precautions, sources, stepList, svg } from './guide-parts';
import { POSES } from './guides';
import { player } from './player';

markCurrent('yoga');
$('pose-links').append(...POSES.map((pose) => el('li', {}, el('a', { class: 'inline-flex min-h-11 items-center underline underline-offset-4', href: `#${pose.id}` }, pose.name))));

// The precautions come before the moving picture, on phones too.
$('poses').append(...POSES.map((pose) => el('section', { id: pose.id, class: 'scroll-mt-6 border-t border-lake py-14 md:py-20', 'aria-labelledby': `${pose.id}-title` },
  el('div', { class: 'grid gap-8 md:grid-cols-2 md:gap-x-14 md:gap-y-10' },
    el('div', {},
      el('h2', { id: `${pose.id}-title`, class: 'text-3xl md:text-4xl' }, pose.name),
      el('p', { class: 'mt-1 text-lg text-soft' }, pose.also),
      el('p', { class: 'mt-3 max-w-[44ch]' }, pose.about)),
    precautions(pose.safety),
    player(pose.id, pose.alt, svg),
    el('div', { class: 'space-y-8' },
      el('div', {}, el('h3', { class: 'text-xl' }, 'How to do it'), stepList(pose.steps)),
      el('div', {}, el('h3', { class: 'text-xl' }, 'To make it easier'), el('p', { class: 'mt-2' }, pose.easier)))))));
$('sources').append(sources());
