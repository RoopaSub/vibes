import { $, api, el, messageForm, postList, type PostCard } from './common';
import { svg as drawing } from './guide-parts';
import { calmMusic } from './music';
import { MOVES, picture } from './poses';

const MOODS: { mood: string; say: string; label: string; href: string }[] = [
  { mood: 'Restless', say: 'Then there is nothing to read yet. Start with six slow breaths.', label: 'Go to the breathing lotus', href: '#breathe' },
  { mood: 'Worried', say: 'Try coming back to the room you are in. The list of five things is a gentle way to do it.', label: 'Go to the grounding list', href: '#ground-title' },
  { mood: 'Low', say: 'I am glad you are here. A short, quiet story may be enough for now.', label: 'Read Zen stories', href: '/zen' },
  { mood: 'Lonely', say: 'Come and sit with a question that other people are thinking about too.', label: 'Join a discussion', href: '/discussions' },
  { mood: 'Tired', say: 'Something light, then. No thinking needed.', label: 'Read a joke', href: '/jokes' },
  { mood: 'Quite well', say: 'Lovely. Take your time and read something longer.', label: 'Read a story', href: '/stories' },
];
$('moods').append(...MOODS.map(({ mood }) => el('label', { class: 'choice relative' }, el('input', { type: 'radio', name: 'mood', value: mood, autocomplete: 'off' }), el('span', {}, mood))));
$('moods').addEventListener('change', (event) => {
  const pick = MOODS.find((m) => m.mood === (event.target as HTMLInputElement).value)!;
  $('mood-answer').replaceChildren(el('p', { class: 'max-w-[46ch] text-lg' }, pick.say), el('a', { class: 'button mt-4', href: pick.href }, pick.label));
});

api<PostCard[]>('posts')
  .then((posts) => $('latest').replaceChildren(posts.length ? postList(posts.slice(0, 4), true) : el('p', {}, 'The first post is on its way.')))
  .catch((error: Error) => $('latest').replaceChildren(el('p', {}, `The latest posts could not be loaded. ${error.message}`)));

$('note-form').append(messageForm('notes', { ask: 'How do you feel after your visit? (optional)', label: 'Your note', button: 'Send your note', done: 'Thank you. Your note has been sent to Roopa.' }));

$('move-art').append(drawing(MOVES.shashankasana.view, picture(MOVES.shashankasana), 'A person resting in hare pose, folded forward over the knees'));

// The breathing lotus
const svg = document.getElementById('lotus')!;
const word = $('breathe-word'), button = $('breathe-button');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const petals: { path: SVGPathElement; angle: number }[] = [];
const shape = (w: number, h: number) => `M0 0C${-w} ${-h * 0.3} ${-w * 0.8} ${-h * 0.76} 0 ${-h}C${w * 0.8} ${-h * 0.76} ${w} ${-h * 0.3} 0 0Z`;
for (const [angles, w, h, fill] of [
  [[-80, 80, -54, 54, -27, 27, 0], 48, 200, 'petal-back'],
  [[-64, 64, -38, 38, -13, 13], 44, 164, 'petal-front'],
  [[-78, 78, -46, 46, 0], 40, 112, 'petal-back'],
] as [number[], number, number, string][]) {
  for (const angle of angles) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    for (const [key, value] of Object.entries({ d: shape(w, h), fill: `url(#${fill})`, stroke: '#c97b93', 'stroke-opacity': '.35' })) path.setAttribute(key, value);
    svg.append(path);
    petals.push({ path, angle });
  }
}
function bloom(open: number) {
  for (const { path, angle } of petals) path.style.transform = `rotate(${angle * open}deg) scale(${0.86 + 0.14 * open})`;
}
const CLOSED = 0.3;
bloom(still.matches ? 1 : 0.8);

const musicBox = document.querySelector<HTMLInputElement>('#breathe-music')!;
let audio: AudioContext | null = null, music: ReturnType<typeof calmMusic> | null = null;
function playMusic() {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    music = calmMusic(audio, musicBox.checked);
  } catch { music = null; } // the breathing works without sound
}
musicBox.addEventListener('change', () => music?.audible(musicBox.checked));

let timer = 0, running = false;
function stop(message: string, fade = 1.5) {
  running = false;
  music?.end(fade);
  music = null;
  clearTimeout(timer);
  svg.classList.remove('out');
  bloom(still.matches ? 1 : 0.8);
  word.textContent = message;
  button.textContent = 'Start breathing';
}
function breath(left: number) {
  if (left === 0) return stop('Well done. How do you feel?', 6);
  svg.classList.remove('out');
  if (!still.matches) bloom(1);
  word.textContent = 'Breathe in';
  music?.breath('in', 4);
  timer = window.setTimeout(() => {
    svg.classList.add('out');
    if (!still.matches) bloom(CLOSED);
    word.textContent = 'Breathe out';
    music?.breath('out', 6);
    timer = window.setTimeout(() => breath(left - 1), 6000);
  }, 4000);
}
button.addEventListener('click', () => {
  if (running) return stop('Ready when you are');
  running = true;
  playMusic();
  button.textContent = 'Stop';
  word.textContent = 'Let your shoulders drop';
  if (!still.matches) bloom(CLOSED);
  timer = window.setTimeout(() => breath(6), 4000);
});
