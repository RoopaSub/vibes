// Draws every picture on the site as SVG. Run `npm run draw` after changing it.
import { writeFileSync, mkdirSync } from 'node:fs';

const C = {
  sky: '#cfdfdc', mist: '#e6eeea', dawn: '#f3d9ca', sun: '#f6e6da',
  ridge: ['#b3cbc8', '#8fb0ae', '#628a88', '#3b6664', '#234a48'],
  water: '#a9c6c7', deep: '#1d3d3b', moss: '#6d8b6b', leaf: '#4f7a63',
  stone: ['#8d9693', '#737d7b', '#a3a9a3', '#5f6b6a', '#b4b3a9'], lotus: '#dc8fa6', petal: '#f8dfe4', wood: '#7a5b48',
};
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const n = (v) => +v.toFixed(1);
let uid = 0;
const id = () => `g${uid++}`;

function noise(seed) {
  const r = rng(seed), v = Array.from({ length: 512 }, r);
  return (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return v[i & 511] * (1 - u) + v[(i + 1) & 511] * u; };
}
const grad = (stops, x2 = 0, y2 = 1) => {
  const g = id();
  return [`url(#${g})`, `<linearGradient id="${g}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`];
};
// A mountain ridge that dissolves into mist at its foot.
function ridge({ seed, y, amp, W, depth, color, freq = 3, octaves = 5, fade = 0 }) {
  const f = noise(seed); let d = '';
  for (let x = -10; x <= W + 10; x += 6) {
    let a = 1, q = freq, s = 0, t = 0;
    for (let o = 0; o < octaves; o++) { const v = f((x / W) * q + o * 37); s += a * (o < 3 ? 1 - Math.abs(2 * v - 1) : v); t += a; a *= 0.45; q *= 2.15; }
    d += `${d ? 'L' : 'M'}${x} ${n(y - amp * (s / t))}`;
  }
  const [fill, def] = grad([[0, color], [0.45, color, 0.85], [1, color, fade]]);
  return `<defs>${def}</defs><path d="${d}V${y + depth}H-10Z" fill="${fill}"/>`;
}
function smooth(p) {
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < p.length; i++) {
    const a = p[(i - 1 + p.length) % p.length], b = p[i], c = p[(i + 1) % p.length], e = p[(i + 2) % p.length];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d + 'Z';
}
function stone(cx, cy, rx, ry, color, seed) {
  const r = rng(seed), p = [];
  for (let i = 0; i < 16; i++) {
    const t = (i / 16) * Math.PI * 2, k = 0.97 + r() * 0.06, e = 0.78;
    p.push([cx + Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** e * rx * k, cy + Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** e * ry * k]);
  }
  const d = smooth(p), clip = id();
  const [shade, def] = grad([[0, '#fff', 0.34], [0.42, '#fff', 0], [0.6, '#10302f', 0.06], [1, '#10302f', 0.55]], 0.12, 1);
  let marks = '';
  for (let i = 0; i < 46; i++) marks += `<circle cx="${n(cx + (r() * 2 - 1) * rx)}" cy="${n(cy + (r() * 2 - 1) * ry)}" r="${n(0.6 + r() * 1.8)}" fill="${r() > 0.5 ? '#fff' : '#17312f'}" opacity="${n(0.1 + r() * 0.2)}"/>`;
  const v = cy - ry * 0.2;
  marks += `<path d="M${n(cx - rx)} ${n(v)}Q${n(cx - rx * 0.2)} ${n(v + ry * 0.7)} ${n(cx + rx)} ${n(v + ry * 0.1)}" fill="none" stroke="#fff" stroke-width="${n(ry * 0.07)}" opacity=".2"/>`;
  return `<defs>${def}<clipPath id="${clip}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${color}"/><g clip-path="url(#${clip})">${marks}</g><path d="${d}" fill="${shade}"/>`;
}
// Stones stacked from the bottom up; each rests on the one below.
function stack(cx, base, s, seed = 5) {
  const rows = [[108, 40, 0], [82, 31, 8], [60, 27, -7], [43, 19, 5], [25, 17, -2]];
  let y = base, out = '';
  rows.forEach(([rx, ry, dx], i) => { y -= ry * s; out += stone(cx + dx * s, y, rx * s, ry * s, C.stone[i], seed + i); y -= ry * s * 0.9; });
  return out;
}
const petal = (w, h) => `M0 0C${-w} ${n(-h * 0.3)} ${n(-w * 0.8)} ${n(-h * 0.76)} 0 ${-h}C${n(w * 0.8)} ${n(-h * 0.76)} ${w} ${n(-h * 0.3)} 0 0Z`;
function lotus(cx, cy, s) {
  const [a, da] = grad([[0, C.lotus], [0.75, C.petal], [1, '#fff']]);
  const [b, db] = grad([[0, '#e9aebd'], [0.6, '#fbebee'], [1, '#fff']]);
  const row = (angles, w, h, f, y = 0) => angles.map((r) => `<path transform="translate(0 ${y}) rotate(${r})" d="${petal(w, h)}" fill="${f}" stroke="#c97b93" stroke-opacity=".3" stroke-width="1"/>`).join('');
  return `<defs>${da}${db}</defs><g transform="translate(${cx} ${cy}) scale(${s})">${row([-78, 78, -52, 52, -26, 26, 0], 25, 100, a)}${row([-62, 62, -36, 36, -12, 12], 23, 82, b, 4)}${row([-74, 74, -44, 44, 0], 21, 56, a, 8)}</g>`;
}
const pad = (cx, cy, rx, color, turn = 0.5) => {
  const ry = rx * 0.3, a = turn, b = turn + 5.85, P = (t) => `${n(cx + Math.cos(t) * rx)} ${n(cy + Math.sin(t) * ry)}`;
  let veins = '';
  for (let i = 1; i < 9; i++) veins += `M${cx} ${cy}L${P(a + (i / 9) * 5.85)}`;
  return `<ellipse cx="${cx}" cy="${n(cy + rx * 0.05)}" rx="${rx}" ry="${n(ry)}" fill="${C.deep}" opacity=".28"/><path d="M${cx} ${cy}L${P(a)}A${rx} ${n(ry)} 0 1 1 ${P(b)}Z" fill="${color}"/><path d="${veins}" stroke="#fff" stroke-opacity=".17" stroke-width="1.5"/>`;
};
const rings = (cx, cy, rx, k, color = '#fff', o = 0.5) => Array.from({ length: k }, (_, i) => `<ellipse cx="${cx}" cy="${cy}" rx="${n(rx * (1 + i * 0.42))}" ry="${n(rx * 0.2 * (1 + i * 0.42))}" fill="none" stroke="${color}" stroke-width="2" opacity="${n(o / (1 + i * 0.6))}"/>`).join('');
function glints(W, y0, y1, k, seed) {
  const r = rng(seed); let d = '';
  for (let i = 0; i < k; i++) { const t = r(), y = y0 + t * (y1 - y0), w = 20 + t * 150 * r(), x = r() * W; d += `M${n(x)} ${n(y)}q${n(w / 2)} ${n(2 + t * 4)} ${n(w)} 0`; }
  return `<path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".38"/>`;
}
const rect = (W, H, stops, y = 0) => { const [f, d] = grad(stops); return `<defs>${d}</defs><rect y="${y}" width="${W}" height="${H}" fill="${f}"/>`; };
const save = (name, W, H, body) => writeFileSync(`public/art/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${body}</svg>`);

function landscape(name, W, H, o) {
  const L = o.lake, m = (seed, y, amp, i, freq, octaves = 5) => ridge({ seed, y, amp, W, depth: L - y + 8, color: C.ridge[i], freq, octaves, fade: 0.08 });
  save(name, W, H, [
    rect(W, L, [[0, C.sky], [0.55, C.mist], [0.85, C.dawn], [1, C.mist]]),
    `<circle cx="${o.sun[0]}" cy="${o.sun[1]}" r="${o.sun[2]}" fill="${C.sun}"/>`,
    m(11, L - H * 0.13, H * 0.36, 0, 2.6 * o.f), m(23, L - H * 0.08, H * 0.3, 1, 3.1 * o.f), m(38, L - H * 0.03, H * 0.22, 2, 3.4 * o.f, 6), m(52, L, H * 0.1, 3, 2.4 * o.f, 6),
    rect(W, H - L, [[0, C.mist], [0.12, C.water], [0.6, '#6f9c9e'], [1, '#2f5f5f']], L),
    glints(W, L + 14, H, 60, 9),
    `<ellipse cx="${o.stones[0]}" cy="${o.stones[1] + 4}" rx="${165 * o.stones[2]}" ry="${22 * o.stones[2]}" fill="${C.deep}" opacity=".35"/>`,
    rings(o.stones[0], o.stones[1] + 4, 150 * o.stones[2], 4),
    stack(...o.stones),
    ...o.pads.map((p) => pad(...p)), ...o.lotus.map((l) => lotus(...l)),
  ].join(''));
}

function zen() {
  let sand = '';
  for (let i = 0; i < 17; i++) sand += `<ellipse cx="440" cy="480" rx="${190 + i * 42}" ry="${46 + i * 19}"/>`;
  save('zen', 1000, 700, rect(1000, 700, [[0, '#dbe5df'], [0.5, '#e4e6dc'], [1, '#cfd3c6']]) + ridge({ seed: 71, y: 330, amp: 190, W: 1000, depth: 60, color: C.ridge[1], freq: 2.4 })
    + rect(1000, 340, [[0, '#e2e3d8'], [1, '#c6ccbf']], 360) + `<svg y="360" height="340" width="1000" viewBox="0 360 1000 340"><g fill="none" stroke="#8b9a8d" stroke-width="3" opacity=".5">${sand}</g></svg>`
    + `<ellipse cx="450" cy="486" rx="190" ry="30" fill="${C.deep}" opacity=".25"/>` + stack(440, 492, 1.42, 15) + stone(730, 505, 74, 40, C.stone[3], 31));
}
function stories() {
  save('stories', 1000, 700, rect(1000, 700, [[0, '#b9d0d0'], [0.6, C.dawn], [1, C.mist]]) + `<circle cx="650" cy="250" r="82" fill="#fbeee4"/>`
    + ridge({ seed: 82, y: 470, amp: 330, W: 1000, depth: 230, color: C.ridge[1], freq: 2.2, fade: 0.2 }) + ridge({ seed: 93, y: 560, amp: 230, W: 1000, depth: 140, color: C.ridge[2], freq: 2.6, fade: 0.3 }) + ridge({ seed: 65, y: 650, amp: 130, W: 1000, depth: 60, color: C.ridge[4], freq: 1.6, octaves: 6, fade: 1 })
    + `<g transform="translate(330 548)"><path d="M-62 0Q-20 -10 0 -48Q20 -10 62 0L52 8H-52Z" fill="#17312f"/><rect x="-38" y="6" width="76" height="50" fill="#2b4f4b"/><rect x="-14" y="16" width="28" height="40" fill="#f5cf9a"/><path d="M0 16V56M-14 35H14" stroke="#7a5b48" stroke-width="2"/></g>`);
}
function thoughts() {
  const cloud = (x, y, s, o) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-150 0Q-150 -34 -106 -34Q-92 -76 -42 -66Q-8 -106 44 -72Q92 -84 104 -38Q152 -36 152 0Z" fill="#eaf1ef" opacity="${o}"/>`;
  save('thoughts', 1000, 700, rect(1000, 480, [[0, '#44706f'], [1, '#a5c3c1']]) + `<circle cx="520" cy="230" r="120" fill="#f7ead9"/>` + cloud(660, 330, 1.35, 0.9) + cloud(330, 260, 0.95, 0.55)
    + ridge({ seed: 44, y: 470, amp: 90, W: 1000, depth: 14, color: C.ridge[3], freq: 2, fade: 1 }) + rect(1000, 220, [[0, '#86aeae'], [1, '#2f5f5f']], 480)
    + Array.from({ length: 8 }, (_, i) => `<rect x="${520 - 105 + i * 8}" y="${496 + i * 23}" width="${210 - i * 16}" height="7" rx="3.5" fill="#f7ead9" opacity="${n(0.8 - i * 0.08)}"/>`).join(''));
}
function experiences() {
  const posts = [300, 400, 500, 600, 700].map((x) => { const y = 440 - 74 * Math.sin(((x - 240) / 520) * Math.PI); return `<path d="M${x} ${n(y)}V${n(y - 52)}" stroke="#8c4b46" stroke-width="9" stroke-linecap="round"/>`; }).join('');
  save('experiences', 1000, 700, rect(1000, 450, [[0, '#d5e3de'], [1, C.dawn]]) + ridge({ seed: 27, y: 400, amp: 260, W: 1000, depth: 60, color: C.ridge[1], freq: 2.4 }) + ridge({ seed: 19, y: 450, amp: 110, W: 1000, depth: 20, color: C.moss, freq: 1.8, fade: 1, octaves: 6 })
    + rect(1000, 260, [[0, '#a9c6c7'], [1, '#3f7071']], 440) + glints(1000, 460, 700, 26, 4)
    + `<path d="M-10 440Q120 415 260 448Q290 560 180 710H-10ZM1010 436Q880 412 740 448Q712 560 830 710H1010Z" fill="${C.leaf}"/><path d="M-10 440Q120 415 260 448Q262 470 256 490Q120 450 -10 480ZM1010 436Q880 412 740 448Q738 470 744 490Q880 450 1010 476Z" fill="#7fa07b"/>`
    + `<path d="M225 462Q500 290 775 462L748 474Q500 340 252 474Z" fill="#a85f57"/><path d="M225 410Q500 236 775 410" fill="none" stroke="#a85f57" stroke-width="11" stroke-linecap="round"/>${posts}<path d="M300 520Q500 620 700 520" fill="none" stroke="#a85f57" stroke-width="16" opacity=".25"/>`);
}
function jokes() {
  save('jokes', 1000, 700, rect(1000, 700, [[0, '#a9c9c4'], [1, '#4c8080']]) + glints(1000, 40, 690, 34, 12) + pad(200, 170, 130, '#7aa27f', 2) + pad(850, 590, 170, '#6d9875', 4) + rings(500, 500, 330, 3) + pad(500, 500, 310, '#5d8a69', 0.4)
    + `<g><ellipse cx="500" cy="492" rx="170" ry="26" fill="${C.deep}" opacity=".3"/><path d="M352 480Q318 400 392 392Q440 392 440 484ZM648 480Q682 400 608 392Q560 392 560 484Z" fill="#6f9f58"/><path d="M372 400Q380 250 500 250Q620 250 628 400Q628 492 500 492Q372 492 372 400Z" fill="#8bb96b"/><path d="M414 420Q430 480 500 480Q570 480 586 420Q500 452 414 420Z" fill="#dfe9bd"/><circle cx="428" cy="262" r="42" fill="#8bb96b"/><circle cx="572" cy="262" r="42" fill="#8bb96b"/><path d="M404 262Q428 238 452 262M548 262Q572 238 596 262" fill="none" stroke="#1d3d3b" stroke-width="8" stroke-linecap="round"/><path d="M424 338Q500 404 576 338" fill="none" stroke="#1d3d3b" stroke-width="8" stroke-linecap="round"/><ellipse cx="410" cy="330" rx="20" ry="12" fill="${C.lotus}" opacity=".6"/><ellipse cx="590" cy="330" rx="20" ry="12" fill="${C.lotus}" opacity=".6"/><path d="M430 494q-26 -22 -48 2M570 494q26 -22 48 2" stroke="#6f9f58" stroke-width="16" fill="none" stroke-linecap="round"/></g>` + pad(820, 330, 120, '#6d9875', 1) + lotus(820, 322, 0.95));
}
function discussions() {
  const cup = (x, y, c, flip) => { const [f, d] = grad([[0, '#fff', 0.3], [0.5, '#fff', 0], [1, '#10302f', 0.4]], 1, 0.3); const shape = `M${x - 105} ${y}Q${x - 100} ${y + 145} ${x - 44} ${y + 152}H${x + 44}Q${x + 100} ${y + 145} ${x + 105} ${y}Z`;
    return `<defs>${d}</defs><ellipse cx="${x + 14}" cy="${y + 154}" rx="112" ry="19" fill="${C.deep}" opacity=".25"/><path d="${shape}" fill="${c}"/><path d="${shape}" fill="${f}"/><ellipse cx="${x}" cy="${y}" rx="105" ry="27" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="105" ry="27" fill="#fff" opacity=".25"/><ellipse cx="${x}" cy="${y + 5}" rx="88" ry="19" fill="#8a9a55"/><path d="M${x - 22} ${y - 34}q${26 * flip} -34 0 -70t0 -70M${x + 24} ${y - 40}q${22 * flip} -30 0 -58t0 -54" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/>`; };
  save('discussions', 1000, 700, rect(1000, 470, [[0, '#c4d6d0'], [1, '#e6ebe2']]) + `<circle cx="500" cy="250" r="190" fill="#f3dccd"/>` + ridge({ seed: 91, y: 440, amp: 150, W: 1000, depth: 34, color: C.ridge[1], freq: 2.4, fade: 0.4 }) + rect(1000, 240, [[0, '#a07c64'], [1, C.wood]], 462)
    + `<path d="M0 520H1000M0 598H1000" stroke="#5c4335" stroke-width="3" opacity=".35"/>` + cup(345, 400, '#5f8f8c', 1) + cup(655, 425, '#c98a92', -1));
}
function fountain() {
  const bamboo = (x, w, y, h) => { const [f, d] = grad([[0, '#a9bf85'], [0.4, '#7f9f64'], [1, '#47663f']], 1, 0); return `<defs>${d}</defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>` + Array.from({ length: Math.ceil(h / 150) }, (_, i) => `<path d="M${x - 2} ${y + 70 + i * 150}h${w + 4}" stroke="#3b5636" stroke-width="5"/>`).join(''); };
  const r = rng(3); let leaves = '';
  for (let i = 0; i < 46; i++) { const x = r() * 820, y = r() * 240 - 10, s = 0.6 + r(); leaves += `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(60 + r() * 70)}) scale(${n(s)})" d="M0 0Q34 -11 78 0Q34 11 0 0Z" fill="${r() > 0.5 ? '#7a9c74' : '#54805f'}" opacity="${n(0.5 + r() * 0.5)}"/>`; }
  const spout = grad([[0, '#c3d19a'], [0.4, '#8fac6c'], [1, '#4d6c43']]);
  save('fountain', 800, 1000, rect(800, 1000, [[0, '#c5d8d0'], [0.6, '#e3ebe4'], [1, '#a9bfa8']]) + `<g opacity=".32">${bamboo(90, 34, 0, 760)}${bamboo(200, 24, 0, 740)}${bamboo(690, 30, 0, 760)}</g>` + leaves
    + `<path d="M0 730Q200 670 420 712T800 690V1000H0Z" fill="#6d8b6b"/><path d="M0 830Q260 770 800 815V1000H0Z" fill="#4f7258"/>` + stone(130, 800, 120, 72, C.stone[3], 8) + stone(705, 790, 95, 58, C.stone[0], 18)
    + bamboo(196, 46, 360, 420) + `<defs>${spout[1]}</defs><g transform="rotate(9 220 420)"><rect x="150" y="396" width="270" height="44" rx="6" fill="${spout[0]}"/><ellipse cx="420" cy="418" rx="11" ry="22" fill="#33492f"/><path d="M250 396v44M345 396v44" stroke="#3b5636" stroke-width="5"/></g>`
    + `<path d="M414 440Q452 470 454 742H438Q436 500 408 462Z" fill="#fff" opacity=".78"/><path d="M430 480Q444 560 446 742" stroke="#9fc3c6" stroke-width="3" fill="none"/>`
    + stone(450, 830, 250, 105, C.stone[1], 41) + `<ellipse cx="450" cy="752" rx="196" ry="38" fill="#48615f"/><ellipse cx="450" cy="758" rx="184" ry="32" fill="#8fb9bb"/>` + rings(446, 757, 40, 6, '#fff', 0.9) + pad(345, 762, 42, '#5d8a69', 1) + lotus(345, 756, 0.42));
}

mkdirSync('public/art', { recursive: true });
landscape('hero', 1800, 1100, { f: 1, lake: 760, sun: [1180, 330, 104], stones: [1290, 930, 1.55], pads: [[330, 960, 150, '#5d8a69', 0.6], [560, 1040, 120, '#4f7a63', 2.4], [120, 1050, 110, '#6d9875', 4]], lotus: [[330, 950, 1.25], [585, 1034, 0.72]] });
landscape('hero-phone', 800, 1500, { f: 0.62, lake: 1080, sun: [560, 660, 84], stones: [540, 1320, 1.3], pads: [[150, 1330, 130, '#5d8a69', 0.6], [300, 1440, 100, '#4f7a63', 2.4]], lotus: [[150, 1322, 0.95]] });
zen(); stories(); thoughts(); experiences(); jokes(); discussions(); fountain();
writeFileSync('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${C.deep}"/>${lotus(32, 47, 0.36)}</svg>`);
