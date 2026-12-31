import { el } from './common';
import { MOVES, picture } from './poses';

let pauseOther: (() => void) | null = null;

/** A pose picture that moves only when someone asks it to. */
export function player(id: string, alt: string, svg: (view: string, inner: string, alt: string) => SVGSVGElement) {
  const moves = MOVES[id];
  const art = svg(moves.view, picture(moves), alt);
  art.setAttribute('class', 'mx-auto max-h-[24rem] w-full');
  const box = el('div', { class: 'self-start rounded-xl bg-dew p-4' }, art);
  if (!moves.steps.length) { box.append(el('p', { class: 'mt-2 text-center text-base text-soft' }, 'Seen from above')); return box; }

  const say = el('p', { class: 'min-h-14 text-center text-lg leading-snug', role: 'status' });
  const button = el('button', { type: 'button', class: 'button-quiet' }, 'Show the movement');
  box.append(say, el('div', { class: 'mt-2 text-center' }, button));

  let frame = 0, playing = false;
  function pause() {
    playing = false;
    pauseOther = null;
    cancelAnimationFrame(frame);
    art.innerHTML = picture(moves);
    say.textContent = '';
    button.textContent = 'Show the movement';
  }
  function play() {
    pauseOther?.();
    playing = true;
    pauseOther = pause;
    button.textContent = 'Stop';
    let step = 0, from = moves.steps[moves.steps.length - 1].to, began = performance.now();
    say.textContent = moves.steps[0].say;
    const draw = (now: number) => {
      if (!playing) return;
      let part = moves.steps[step], t = (now - began) / 1000 / part.seconds;
      if (t >= 1) {
        from = part.to;
        step = (step + 1) % moves.steps.length;
        began = now;
        part = moves.steps[step];
        t = 0;
        say.textContent = part.say;
      }
      const eased = (1 - Math.cos(Math.PI * Math.max(0, t))) / 2;
      art.innerHTML = picture(moves, from, part.to, eased);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
  }
  button.addEventListener('click', () => (playing ? pause() : play()));
  return box;
}
