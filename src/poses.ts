// How each yogasana looks and moves. Positions follow the photographs and steps in the
// Common Yoga Protocol (Ministry of Ayush, Government of India); cat-cow follows Cleveland Clinic.
import { drawFront, drawSide, mixFront, mixSide, type FrontPose, type Leg, type P, type SidePose } from './figure';

/** One part of the movement: go to `to` over `seconds`, then show the next. */
interface Step { to: number; seconds: number; say: string }
export interface Moves { view: string; floor: number; frames: (a: number, b: number, t: number) => string; rest: number; steps: Step[] }

const side = (poses: SidePose[]) => (a: number, b: number, t: number) => drawSide(mixSide(poses[a], poses[b], t));
const front = (poses: FrontPose[]) => (a: number, b: number, t: number) => drawFront(mixFront(poses[a], poses[b], t));

// Standing, seen from the side
const stand = (lift: number, foot: number): Leg => ({ a: [198 - lift * 0.25, 279 - lift], k: [201, 229 - lift], foot });
const palm = (angle: number, reach: number, hand: number, lift: number, foot: number): SidePose => ({
  hip: [198, 178 - lift], sh: [199, 107 - lift], curve: 2, head: [203, 79 - lift], face: 0,
  arm: { polar: [angle, reach], bend: angle < -45 ? 1 : -1, hand }, leg: stand(lift, foot),
});

// Kneeling on heels: knees and feet stay where they are
const kneel: Leg = { a: [166, 245], k: [216, 242], foot: 178 };
const sit = (up: number): SidePose => ({ hip: [172, 221], sh: [175, 150 - up], curve: 2, head: [179, 122 - up], face: 0, arm: { w: [207, 209], bend: 1, hand: 25 }, leg: kneel });
const hare: SidePose = { hip: [168, 220], sh: [236, 231], curve: -11, head: [263, 232], face: 8, arm: { w: [302, 246], bend: -1, hand: 0 }, leg: kneel };

// Hands and knees
const table = (hip: P, sh: P, curve: number, head: P, face: number): SidePose => ({
  hip, sh, curve, head, face, arm: { w: [222, 244], bend: 1, hand: 4 }, leg: { a: [100, 245], k: [150, 242], foot: 178 },
});
const cow = table([148, 190], [222, 177], 9, [247, 159], -14);
const cat = table([153, 193], [222, 177], -17, [241, 203], 112);

// Lying on the front, forearms on the floor
const prone: Leg = { a: [58, 245], k: [108, 242], foot: 176 };
const cobraDown: SidePose = { hip: [160, 236], sh: [232, 237], curve: 0, head: [258, 236], face: 84, arm: { e: [237, 244], w: [268, 246], hand: 2 }, leg: prone };
const cobraUp: SidePose = { hip: [160, 237], sh: [229, 209], curve: 7, head: [241, 183], face: -8, arm: { e: [237, 244], w: [268, 246], hand: 2 }, leg: prone };

// Lying on the back, head to the left, feet flat
const bridgeLeg = (k: P): Leg => ({ a: [208, 244], k, foot: 4 });
const bridgeDown: SidePose = { hip: [186, 235], sh: [122, 239], curve: 0, head: [95, 238], face: -88, arm: { e: [160, 244], w: [194, 243], hand: 0 }, leg: bridgeLeg([213, 193]) };
const bridgeUp: SidePose = { hip: [166, 188], sh: [122, 239], curve: -9, head: [95, 238], face: -88, arm: { e: [158, 244], w: [193, 243], hand: 0 }, leg: bridgeLeg([211, 194]) };

// Tree, seen from the front
const left: Leg = { a: [209, 279], k: [209, 229], foot: 82, length: 6 };
const tree = (legUp: boolean, armsUp: boolean): FrontPose => ({
  arms: armsUp
    ? [{ polar: [284, 70], bend: -1, hand: 280 }, { polar: [-104, 70], bend: 1, hand: -100 }]
    : [{ polar: [98, 67], bend: 1, hand: 92 }, { polar: [82, 67], bend: -1, hand: 88 }],
  legs: [legUp ? { a: [199, 200], k: [148, 207], foot: 74 } : { a: [191, 279], k: [191, 229], foot: 98, length: 6 }, left],
});

// Lying flat, seen from above
const shava = (rise: number): FrontPose => ({ rise, arms: [{ polar: [122, 67], bend: 1, hand: 122 }, { polar: [58, 67], bend: -1, hand: 58 }], legs: [{ a: [174, 277], k: [182, 228], foot: 118, length: 10 }, { a: [226, 277], k: [218, 228], foot: 62, length: 10 }] });

// Sitting with legs crossed, for breathing practices
const crossed: [Leg, Leg] = [{ a: [216, 243], k: [150, 234], foot: 8 }, { a: [184, 243], k: [250, 234], foot: 172 }];
const knee = (x: number, hand: number, bend: 1 | -1) => ({ w: [x, 213] as P, bend, hand });
export const SEATED = drawFront({ rise: 44, legs: crossed, arms: [knee(158, 105, 1), knee(242, 75, -1)] });
export const SEATED_NOSTRIL = drawFront({ rise: 44, handsInFront: true, legs: crossed, arms: [{ e: [160, 168], w: [188, 141], hand: -62 }, knee(242, 75, -1)] });
export const SEATED_VIEW = '110 45 180 215';

const HOLD = 'Stay for 10 to 30 seconds. Breathe normally';
export const MOVES: Record<string, Moves> = {
  tadasana: {
    view: '70 -5 260 300', floor: 283, rest: 2,
    frames: side([palm(88, 67, 88, 0, 4), palm(0, 67, 0, 0, 4), palm(-92, 67, -92, 12, 38)]),
    steps: [{ to: 1, seconds: 3, say: 'Breathe in. Lift your arms to shoulder level' }, { to: 2, seconds: 3, say: 'Raise your arms and heels' }, { to: 2, seconds: 5, say: HOLD }, { to: 1, seconds: 3, say: 'Breathe out. Heels and arms come down' }, { to: 0, seconds: 3, say: 'Rest' }],
  },
  vrikshasana: {
    view: '70 -5 260 300', floor: 288, rest: 2,
    frames: front([tree(false, false), tree(true, false), tree(true, true)]),
    steps: [{ to: 1, seconds: 4, say: 'Breathe out. Bring your foot to the inner thigh' }, { to: 2, seconds: 4, say: 'Breathe in. Raise your arms and join your palms' }, { to: 2, seconds: 5, say: HOLD }, { to: 1, seconds: 4, say: 'Breathe out. Lower your arms' }, { to: 0, seconds: 3, say: 'Lower your foot. Repeat on the other side' }],
  },
  marjari: {
    view: '40 100 260 170', floor: 250, rest: 1,
    frames: side([cow, cat]),
    steps: [{ to: 0, seconds: 4, say: 'Breathe in. Belly softens down, chest and head lift' }, { to: 1, seconds: 4, say: 'Breathe out. Round your back, chin towards your chest' }],
  },
  vajrasana: {
    view: '60 85 260 185', floor: 250, rest: 0,
    frames: side([sit(0), sit(3)]),
    steps: [{ to: 1, seconds: 4, say: 'Breathe in gently, back upright' }, { to: 0, seconds: 4, say: 'Breathe out and relax your shoulders' }],
  },
  shashankasana: {
    view: '90 85 260 185', floor: 250, rest: 1,
    frames: side([sit(0), hare]),
    steps: [{ to: 1, seconds: 5, say: 'Breathe out. Fold forward and stretch your arms' }, { to: 1, seconds: 5, say: 'Stay as long as it is comfortable. Breathe normally' }, { to: 0, seconds: 5, say: 'Breathe in. Come up slowly' }, { to: 0, seconds: 2, say: 'Rest' }],
  },
  bhujangasana: {
    view: '30 110 270 160', floor: 250, rest: 1,
    frames: side([cobraDown, cobraUp]),
    steps: [{ to: 1, seconds: 4, say: 'Breathe in. Lift your head and chest' }, { to: 1, seconds: 5, say: 'Stay comfortably. Breathe normally' }, { to: 0, seconds: 4, say: 'Breathe out. Lower your forehead to the floor' }, { to: 0, seconds: 2, say: 'Rest' }],
  },
  setubandhasana: {
    view: '40 120 260 150', floor: 250, rest: 1,
    frames: side([bridgeDown, bridgeUp]),
    steps: [{ to: 1, seconds: 4, say: 'Breathe in. Slowly raise your hips' }, { to: 1, seconds: 5, say: HOLD }, { to: 0, seconds: 4, say: 'Breathe out. Slowly come down' }, { to: 0, seconds: 2, say: 'Rest' }],
  },
  shavasana: {
    view: '20 0 300 170', floor: 0, rest: 0,
    frames: () => `<g transform="rotate(-90) translate(-287 -22)">${drawFront(shava(0))}</g>`,
    steps: [],
  },
};
const FLOOR = (y: number, x: number, w: number) => `<rect x="${x + 10}" y="${y}" width="${w - 20}" height="6" rx="3" fill="#8fb0ae"/>`;
export function picture(moves: Moves, a = moves.rest, b = a, t = 0) {
  const [x, , w] = moves.view.split(' ').map(Number);
  return (moves.floor ? FLOOR(moves.floor, x, w) : '<rect x="28" y="18" width="284" height="134" rx="10" fill="#bcd0cc"/>') + moves.frames(a, b, t);
}
