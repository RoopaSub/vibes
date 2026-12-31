import { $, el, markCurrent } from './common';
import { precautions, sources, stepList, svg } from './guide-parts';
import { PRACTICES, type Phase, type Practice } from './guides';
import { SEATED, SEATED_NOSTRIL, SEATED_VIEW } from './poses';

markCurrent('breathe');
let stopRunning: (() => void) | null = null;

// A soft bell, so people can keep their eyes closed. The in-breath is higher than the out-breath.
let audio: AudioContext | null = null;
function bell(pitch: number) {
  if (!audio) return;
  const tone = audio.createOscillator(), volume = audio.createGain(), now = audio.currentTime;
  tone.frequency.value = pitch;
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(0.16, now + 0.03);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
  tone.connect(volume).connect(audio.destination);
  tone.start(now);
  tone.stop(now + 1.4);
}

function counter(practice: Practice) {
  const { id } = practice;
  const choice = (name: string, options: [string, string][], legend: string) => el('fieldset', { class: 'flex flex-wrap gap-2' }, el('legend', { class: 'mb-2 font-700' }, legend),
    ...options.map(([value, label], i) => el('label', { class: 'choice relative' }, el('input', { type: 'radio', name: `${id}-${name}`, value, checked: i === 0, autocomplete: 'off' }), el('span', {}, label))));
  const rounds = choice('rounds', practice.rounds.map((n) => [String(n), `${n} rounds`]), 'How many rounds?');
  const paces = practice.paces.length > 1 ? choice('pace', practice.paces.map((p, i) => [String(i), p.label]), 'How long is each breath?') : null;
  const sound = el('input', { type: 'checkbox', class: 'size-5 accent-moss' });
  const number = el('p', { class: 'relative font-display text-7xl tabular-nums', 'aria-hidden': 'true' }, String(practice.rounds[0]));
  const disc = el('div', { class: 'breath-disc', 'aria-hidden': 'true' });
  const say = el('p', { class: 'mt-5 min-h-[4.5rem] font-display text-2xl leading-snug', role: 'status' }, 'Ready when you are');
  const round = el('p', { class: 'min-h-7' }, `${practice.rounds[0]} rounds`);
  const sideMarks = practice.figure === 'nostril' ? (['left', 'right'] as const).map((side) => el('span', { class: 'nostril', 'data-side': side }, side === 'left' ? 'Your left' : 'Your right')) : [];
  const button = el('button', { type: 'button', class: 'button mt-5 min-w-44' }, 'Start counting');
  const settings = el('div', { class: 'space-y-5' }, rounds, paces, el('label', { class: 'flex min-h-11 items-center gap-3' }, sound, 'Play a soft bell at each change'));
  const picked = (name: string) => settings.querySelector<HTMLInputElement>(`input[name="${id}-${name}"]:checked`)?.value ?? '0';
  settings.addEventListener('change', () => { if (!running) { round.textContent = `${picked('rounds')} rounds`; number.textContent = picked('rounds'); } });

  let running = false, timer = 0;
  function finish(words: string) {
    running = false;
    clearInterval(timer);
    stopRunning = null;
    settings.querySelectorAll('input').forEach((input) => { input.disabled = false; });
    disc.style.transitionDuration = '1s';
    disc.style.transform = 'scale(0.55)';
    sideMarks.forEach((mark) => mark.classList.remove('open'));
    number.textContent = picked('rounds');
    round.textContent = `${picked('rounds')} rounds`;
    say.textContent = words;
    button.textContent = 'Start counting';
  }
  function start() {
    stopRunning?.();
    running = true;
    stopRunning = () => finish('Stopped');
    const total = Number(picked('rounds')), phases = practice.paces[Number(picked('pace'))].phases;
    if (sound.checked) { audio ??= new AudioContext(); void audio.resume(); }
    settings.querySelectorAll('input').forEach((input) => { input.disabled = true; });
    button.textContent = 'Stop';

    // Every breath is worked out from one clock, so the count never drifts, even if the page is busy.
    const READY = 4, plan: { phase: Phase | null; from: number; round: number }[] = [{ phase: null, from: 0, round: 0 }];
    let end = READY;
    for (let r = 1; r <= total; r++) for (const phase of phases) { plan.push({ phase, from: end, round: r }); end += phase.seconds; }
    const began = performance.now();
    let current = -1;
    const tick = () => {
      const now = (performance.now() - began) / 1000;
      if (now >= end) { if (sound.checked) bell(330); return finish('Well done. Sit quietly for a moment'); }
      let i = Math.max(current, 0);
      while (i + 1 < plan.length && plan[i + 1].from <= now) i++;
      const { phase, from, round: r } = plan[i];
      if (i !== current) {
        current = i;
        say.textContent = phase ? phase.say : 'Sit tall and relax your shoulders';
        round.textContent = phase ? `Round ${r} of ${total}` : 'Starting';
        disc.style.transitionDuration = `${phase?.seconds ?? 2}s`;
        disc.style.transform = `scale(${phase?.way === 'in' ? 1 : 0.55})`;
        sideMarks.forEach((mark) => mark.classList.toggle('open', mark.dataset.side === phase?.side));
        if (phase && sound.checked) bell(phase.way === 'in' ? 528 : 396);
      }
      number.textContent = phase ? String(Math.floor(now - from) + 1) : String(READY - Math.floor(now));
    };
    tick();
    timer = window.setInterval(tick, 50);
  }
  button.addEventListener('click', () => (running ? finish('Stopped. Breathe as you normally do') : start()));

  return el('div', { class: 'grid gap-8 rounded-xl bg-sky px-5 py-8 md:grid-cols-2 md:items-center md:px-8' },
    settings,
    el('div', { class: 'text-center' },
      el('div', { class: 'breath-ring' }, disc, number),
      sideMarks.length ? el('div', { class: 'mt-5 flex justify-center gap-3', 'aria-hidden': 'true' }, ...sideMarks) : null,
      say, round, button));
}

$('practices').append(...PRACTICES.map((practice) => el('section', { id: practice.id, class: 'scroll-mt-6 border-t border-lake py-14 md:py-20', 'aria-labelledby': `${practice.id}-title` },
  el('div', { class: 'grid gap-8 md:grid-cols-[1fr_1.7fr] md:gap-14' },
    el('div', { class: 'md:sticky md:top-8 md:self-start' },
      el('h2', { id: `${practice.id}-title`, class: 'text-3xl md:text-4xl' }, practice.name),
      el('p', { class: 'mt-1 text-lg text-soft' }, practice.also),
      el('p', { class: 'mt-4 max-w-[42ch]' }, practice.about),
      (() => { const figure = svg(SEATED_VIEW, practice.figure === 'nostril' ? SEATED_NOSTRIL : SEATED, practice.figure === 'nostril' ? 'A person sitting cross-legged with the right hand at the nose and the left hand on the knee' : 'A person sitting cross-legged with a straight back and hands on the knees'); figure.setAttribute('class', 'mt-6 w-52 md:w-64'); return figure; })()),
    el('div', { class: 'space-y-8' },
      precautions(practice.safety),
      el('div', {}, el('h3', { class: 'text-xl' }, 'How to do it'), stepList(practice.steps), practice.note ? el('p', { class: 'mt-4 text-soft' }, practice.note) : null),
      counter(practice))))));
$('sources').append(sources());
