import { el } from './common';
import { SOURCES, type Safety } from './guides';

/** The precautions for one practice. They always come before its steps. */
export function precautions(safety: Safety) {
  const row = (term: string, words: string) => el('div', { class: 'sm:grid sm:grid-cols-[11rem_1fr] sm:gap-4' }, el('dt', { class: 'font-700' }, term), el('dd', {}, words));
  return el('div', { class: 'rounded-xl bg-dawn px-5 py-5 md:px-6' },
    el('h3', { class: 'text-xl' }, 'Read this first'),
    el('dl', { class: 'mt-3 space-y-3 text-base leading-relaxed' },
      row('Who should avoid or change it', safety.avoid), row('Blood pressure', safety.bp), row('Pregnant', safety.pregnant), row('Breastfeeding or recently gave birth', safety.baby)));
}
export const stepList = (steps: string[]) => el('ol', { class: 'mt-3 list-decimal space-y-2 pl-6' }, ...steps.map((step) => el('li', { class: 'pl-1' }, step)));
export function sources() {
  return el('ul', { class: 'mt-4 space-y-2' }, ...SOURCES.map(([name, href]) => el('li', {}, el('a', { class: 'underline underline-offset-4', href, rel: 'noopener' }, name))));
}
export function svg(view: string, inner: string, alt = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  node.setAttribute('viewBox', view);
  if (alt) { node.setAttribute('role', 'img'); node.setAttribute('aria-label', alt); } else node.setAttribute('aria-hidden', 'true');
  node.innerHTML = inner; // drawn by our own code, never from visitors
  return node;
}
