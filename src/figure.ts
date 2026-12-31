// Draws and moves the yoga figure. Limb lengths are fixed, and hands and feet that rest on the
// floor are given as points, so they stay planted while the body moves.

export type P = [number, number];
/** An arm: a hand position, or an angle and reach from the shoulder (0 = forward, -90 = up). */
export interface Arm { w?: P; polar?: [angle: number, reach: number]; e?: P; bend?: 1 | -1; hand: number }
export interface Leg { a: P; k?: P; bend?: 1 | -1; foot: number; length?: number }
export interface SidePose { hip: P; sh: P; curve: number; head: P; face: number; arm: Arm; leg: Leg; far?: { arm?: Arm; leg?: Leg } }
export interface FrontPose { arms: [Arm, Arm]; legs: [Leg, Leg]; rise?: number; handsInFront?: boolean }

const UPPER = 36, FORE = 32, THIGH = 52, SHIN = 50;
export const COLORS = { skin: '#b97f5b', skinFar: '#9d6847', top: '#b4506d', topFar: '#963f59', legs: '#2f5a56', legsFar: '#234643', hair: '#2a211d' };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const deg = Math.PI / 180;
const at = (p: P, angle: number, d: number): P => [p[0] + Math.cos(angle * deg) * d, p[1] + Math.sin(angle * deg) * d];

/** The elbow or knee between two fixed points. */
function joint(a: P, b: P, la: number, lb: number, bend: number): P {
  const dx = b[0] - a[0], dy = b[1] - a[1], real = Math.hypot(dx, dy) || 0.01, d = Math.min(real, la + lb - 0.01);
  const x = (la * la - lb * lb + d * d) / (2 * d), y = Math.sqrt(Math.max(0, la * la - x * x)) * bend;
  return [a[0] + (dx / real) * x - (dy / real) * y, a[1] + (dy / real) * x + (dx / real) * y];
}
const f = (n: number) => n.toFixed(1);
/** The outline around two circles: one tapered piece of a limb. */
function hull(a: P, b: P, ra: number, rb: number) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const circle = (p: P, r: number) => `M${f(p[0] - r)} ${f(p[1])}a${f(r)} ${f(r)} 0 1 1 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 1 ${f(-2 * r)} 0Z`;
  if (d <= Math.abs(ra - rb)) return ra > rb ? circle(a, ra) : circle(b, rb);
  const base = Math.atan2(b[1] - a[1], b[0] - a[0]), off = Math.acos((ra - rb) / d);
  const q = (p: P, r: number, t: number) => `${f(p[0] + Math.cos(t) * r)} ${f(p[1] + Math.sin(t) * r)}`;
  return `${circle(a, ra)}${circle(b, rb)}M${q(a, ra, base - off)}L${q(b, rb, base - off)}L${q(b, rb, base + off)}L${q(a, ra, base + off)}Z`;
}
const shape = (d: string, fill: string) => `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="0.8" stroke-linejoin="round"/>`;

function solveArm(arm: Arm, sh: P) {
  const w = arm.w ?? at(sh, arm.polar![0], arm.polar![1]);
  return { e: arm.e ?? joint(sh, w, UPPER, FORE, arm.bend ?? 1), w };
}
function drawArm(arm: Arm, sh: P, skin: string, top: string, forearmOver = false) {
  const { e, w } = solveArm(arm, sh);
  const sleeve = mix(sh, e, 0.62);
  const upper = hull(sh, e, 7, 5.6), lower = hull(e, w, 5.6, 4) + hull(w, at(w, arm.hand, 11), 4, 2.8), cloth = shape(hull(sh, sleeve, 8.6, 7.6), top);
  return forearmOver ? shape(upper, skin) + cloth + shape(lower, skin) : shape(upper + lower, skin) + cloth;
}
function drawLeg(leg: Leg, hip: P, skin: string, cloth: string) {
  const k = leg.k ?? joint(hip, leg.a, THIGH, SHIN, leg.bend ?? 1);
  const cuff = mix(k, leg.a, 0.86);
  return shape(hull(leg.a, at(leg.a, leg.foot, leg.length ?? 19), 5.4, 3.4) + hull(leg.a, at(leg.a, leg.foot + 180, 4), 5, 4.4) + hull(k, leg.a, 7, 5), skin)
    + shape(hull(hip, k, 13.5, 9) + hull(k, cuff, 9, 6.6), cloth);
}
function drawTorso(hip: P, sh: P, curve: number) {
  const nx = -(sh[1] - hip[1]), ny = sh[0] - hip[0], len = Math.hypot(nx, ny) || 1;
  const c: P = [(hip[0] + sh[0]) / 2 + (nx / len) * curve * 2, (hip[1] + sh[1]) / 2 + (ny / len) * curve * 2];
  const point = (t: number): P => [(1 - t) ** 2 * hip[0] + 2 * t * (1 - t) * c[0] + t * t * sh[0], (1 - t) ** 2 * hip[1] + 2 * t * (1 - t) * c[1] + t * t * sh[1]];
  const width = (t: number) => (t < 0.35 ? lerp(13.5, 11.5, t / 0.35) : t < 0.75 ? lerp(11.5, 13.5, (t - 0.35) / 0.4) : lerp(13.5, 9, (t - 0.75) / 0.25));
  let top = '', waist = '';
  for (let i = 0; i < 12; i++) {
    const a = i / 12, b = (i + 1) / 12, piece = hull(point(a), point(b), width(a), width(b));
    if (i < 2) waist += piece; else top += piece;
  }
  return shape(top, COLORS.top) + shape(waist, COLORS.legs);
}
/** A head seen from the side. `face` is the direction of the gaze in degrees. */
function drawSideHead(head: P, face: number, sh: P) {
  const back = at(head, face + 180, 3);
  return shape(hull(sh, back, 7, 5.6), COLORS.skin)
    + `<g transform="translate(${f(head[0])} ${f(head[1])}) rotate(${f(face)})"><path d="M-12 -4C-12 -13 -4 -16 3 -15C9 -14 11 -9 11 -4L14.500 1.500C14.800 2.600 13 3 11.800 3.200L12 6L10.800 8L11 10C10.500 13 7 14 2 13.500C-6 13 -12 6 -12 -4Z" fill="${COLORS.skin}"/><path d="M10 -9C7 -16 -1 -19 -8 -15.500C-15 -12 -16 -3 -12 5C-9 8.500 -5 8 -4 3C-3.500 0 -3 -3 1 -4C5 -5 8.500 -6 10 -9Z" fill="${COLORS.hair}"/><circle cx="-9" cy="-17" r="6.500" fill="${COLORS.hair}"/><path d="M6 -1.500Q8 0 10 -1.200" fill="none" stroke="${COLORS.hair}" stroke-width="1.300" stroke-linecap="round"/></g>`;
}
export function drawSide(p: SidePose) {
  const far = (p.far?.leg ? drawLeg(p.far.leg, p.hip, COLORS.skinFar, COLORS.legsFar) : '') + (p.far?.arm ? drawArm(p.far.arm, p.sh, COLORS.skinFar, COLORS.topFar) : '');
  return far + drawLeg(p.leg, p.hip, COLORS.skin, COLORS.legs) + drawSideHead(p.head, p.face, p.sh) + drawTorso(p.hip, p.sh, p.curve) + drawArm(p.arm, p.sh, COLORS.skin, COLORS.top);
}

const FRONT = { hip: 178, sh: 107, head: 78, x: 200 };
export function drawFront(p: FrontPose) {
  const y = p.rise ?? 0, X = FRONT.x;
  const hips: [P, P] = [[X - 9, FRONT.hip + y], [X + 9, FRONT.hip + y]], sh: [P, P] = [[X - 18, FRONT.sh + y], [X + 18, FRONT.sh + y]];
  const waist: [P, P] = [[X - 5, 148 + y], [X + 5, 148 + y]];
  const body = hull(sh[0], sh[1], 8, 8) + hull(sh[0], waist[0], 8, 9.5) + hull(sh[1], waist[1], 8, 9.5) + hull(sh[0], waist[1], 8, 9.5) + hull(waist[0], [X - 6, 170 + y], 9.5, 12) + hull(waist[1], [X + 6, 170 + y], 9.5, 12) + hull([X - 5, 150 + y], [X + 5, 170 + y], 9, 12);
  const chest = hull([X, FRONT.sh + 3 + y], [X, 150 + y], 9, 10);
  const h = FRONT.head + y;
  const arms = drawArm(p.arms[0], sh[0], COLORS.skin, COLORS.top, p.handsInFront) + drawArm(p.arms[1], sh[1], COLORS.skin, COLORS.top);
  return drawLeg(p.legs[1], hips[1], COLORS.skin, COLORS.legs) + drawLeg(p.legs[0], hips[0], COLORS.skin, COLORS.legs)
    + shape(hull(hips[0], hips[1], 13, 13), COLORS.legs) + shape(hull([X, 108 + y], [X, h + 8], 7, 6), COLORS.skinFar) + shape(body + chest, COLORS.top) + (p.handsInFront ? '' : arms)
    + `<g transform="translate(${X} ${f(h)})"><circle cy="-19" r="7" fill="${COLORS.hair}"/><path d="M-14 0C-15 -13 -9 -17 0 -17C9 -17 15 -13 14 0C13.500 5 13 6 12 7L-12 7C-13 6 -13.500 5 -14 0Z" fill="${COLORS.hair}"/><path d="M-11.500 -3C-11.500 9 -6 16 0 16C6 16 11.500 9 11.500 -3C8 -5 3 -8 0 -12C-3 -8 -8 -5 -11.500 -3Z" fill="${COLORS.skin}"/><path d="M-7.500 1.500Q-5 3.500 -2.500 1.500M2.500 1.500Q5 3.500 7.500 1.500M-3 9.500Q0 11.500 3 9.500" fill="none" stroke="${COLORS.hair}" stroke-width="1.300" stroke-linecap="round"/></g>`
    + (p.handsInFront ? arms : '');
}

const mixArm = (a: Arm, b: Arm, t: number): Arm => ({
  w: a.w && b.w ? mix(a.w, b.w, t) : undefined,
  polar: a.polar && b.polar ? [lerp(a.polar[0], b.polar[0], t), lerp(a.polar[1], b.polar[1], t)] : undefined,
  e: a.e && b.e ? mix(a.e, b.e, t) : undefined, bend: b.bend, hand: lerp(a.hand, b.hand, t),
});
const mixLeg = (a: Leg, b: Leg, t: number): Leg => ({ a: mix(a.a, b.a, t), k: a.k && b.k ? mix(a.k, b.k, t) : undefined, bend: b.bend, foot: lerp(a.foot, b.foot, t), length: lerp(a.length ?? 19, b.length ?? 19, t) });
export function mixSide(a: SidePose, b: SidePose, t: number): SidePose {
  return {
    hip: mix(a.hip, b.hip, t), sh: mix(a.sh, b.sh, t), curve: lerp(a.curve, b.curve, t), head: mix(a.head, b.head, t), face: lerp(a.face, b.face, t),
    arm: mixArm(a.arm, b.arm, t), leg: mixLeg(a.leg, b.leg, t),
    far: a.far && b.far ? { arm: a.far.arm && b.far.arm ? mixArm(a.far.arm, b.far.arm, t) : undefined, leg: a.far.leg && b.far.leg ? mixLeg(a.far.leg, b.far.leg, t) : undefined } : undefined,
  };
}
export const mixFront = (a: FrontPose, b: FrontPose, t: number): FrontPose => ({
  arms: [mixArm(a.arms[0], b.arms[0], t), mixArm(a.arms[1], b.arms[1], t)], legs: [mixLeg(a.legs[0], b.legs[0], t), mixLeg(a.legs[1], b.legs[1], t)], rise: lerp(a.rise ?? 0, b.rise ?? 0, t),
});
