import { clamp, smooth } from "../survey/ease";
import { grown, type P2, type P3 } from "../survey/shapes";
import { BALCONIES, WALLS, type Side } from "./plan";
import { DOCK } from "./roof";
import { FLOORS, G0, OUTLINE, PARAPET, ROOF, STOREY, toWorld } from "./site";

/**
 * The clean of the block: where the dirt lies on each of its sides, cell by cell, and the strips the drone washes, one
 * at a time from the parapet to the ground, one side after another. In the building's own frame, as the rest of it is:
 * a side is read along its own length (u for the north and the south, v for the east and the west) and up it.
 */
export const SIDES = ["North", "East", "South", "West"] as const;
export const TOP = ROOF + PARAPET;
const OUT: readonly P2[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/** The sides in the order they are washed: the one the hose reaches first, then on round the building. */
export const ORDER: readonly Side[] = [2, 3, 0, 1];

/* ---- the dirt ---- */

/** The side of a cell in metres, how many there are along a side and up it, and where the first one starts. */
export const CELL = 0.75;
export const ACROSS = 44;
export const UP = 34;
export const FIRST = -15;

const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x: number, y: number): number {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [a, b] = [smooth(x - i, 0, 1), smooth(y - j, 0, 1)];
  const top = hash(i, j) * (1 - a) + hash(i + 1, j) * a;
  return top * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}
/** The dirt's score, 0 to 100: heavier under every ledge, near the ground, and on the sides that stay in the shade. */
function score(side: Side, along: number, up: number): number {
  const ledge = Math.exp(-(STOREY - (up % STOREY)) / 0.8);
  const ground = Math.exp(-up / 2.6);
  const cap = Math.exp(-Math.max(0, TOP - G0 - up) / 1.3);
  const shade = [9, 0, 7, 15][side];
  const s = side * 31;
  const n = noise(along * 0.34 + s, up * 0.11 + s) * 0.6 + noise(along * 0.95 + s + 9, up * 0.42 + 5) * 0.4;
  return clamp((n - 0.36) * 92 + 12 + ledge * 25 + ground * 46 + cap * 20 + shade + (hash(along * 3.1 + s, up * 2.7) - 0.5) * 12, 0, 100);
}
/** Every cell's score, side by side, for the shader, the panel and the pack alike. */
export const SCORES: Uint8Array = (() => {
  const list = new Uint8Array(ACROSS * UP * 4);
  for (const side of [0, 1, 2, 3] as const) for (let j = 0; j < UP; j++) for (let i = 0; i < ACROSS; i++) list[(side * UP + j) * ACROSS + i] = Math.round(score(side, FIRST + (i + 0.5) * CELL, (j + 0.5) * CELL) * 2.55);
  return list;
})();
export const scoreAt = (side: number, along: number, y: number) => SCORES[(side * UP + clamp(Math.floor((y - G0) / CELL), 0, UP - 1)) * ACROSS + clamp(Math.floor((along - FIRST) / CELL), 0, ACROSS - 1)] / 2.55;

/** The bands the software names, from its own key. */
export const BANDS = [
  { name: "Very dirty", from: 60, ink: "#4a2b15" },
  { name: "Dirty", from: 35, ink: "#b1752f" },
  { name: "A little", from: 15, ink: "#ecc77a" },
  { name: "Clean", from: 0, ink: "#dfe9e7" },
] as const;
export const bandOf = (s: number) => BANDS.findIndex((b) => s >= b.from);

/** The no-go areas: the open sides of the balconies, from the ground to the roof. */
export const KEEP_OUT = BALCONIES.flatMap(({ u, v, open }) => open.map(([a, b, side]) => {
  const [p, q] = side % 2 ? [a[1], b[1]] : [a[0], b[0]];
  return { side, from: Math.min(p, q), to: Math.max(p, q), wall: side % 2 ? a[0] : a[1], u, v };
}));

/* ---- the strips ---- */

/** The clean's own seconds: the points settle, the finished building stands a moment, the dirt comes up over it, and the wash runs. */
export const SETTLE: [number, number] = [-0.1, 1.75];
export const DIRTY: [number, number] = [2.05, 2.75];
/**
 * How long each strip gets, in the order they are washed. The strips the view comes round to are washed at one steady
 * pace; the ones it has not reached yet go by faster, as in any timelapse.
 */
const PACE = [0.74, 0.58, 0.72, 0.66, 0.46, 0.44, /* west */ 0.34, 0.34, 0.4, 0.58, 0.6, /* north */ 0.32, 0.3, 0.3, 0.3, 0.34, 0.38, 0.46, 0.52, 0.58, /* east */ 0.5, 0.54, 0.48, 0.56, 0.64];
/** Of that, the part it washes for; in the rest it climbs back up to the next one. */
const DOWN = 0.66;
const START = 3.1;

export type Strip = { side: Side; /** Along the side, the way it moves on. */ from: number; to: number; /** Where the wall stands: v for the north and the south, u for the east and the west. */ wall: number; t: [number, number] };
export const ROUTE: Strip[] = (() => {
  let at = START;
  let n = 0;
  return ORDER.flatMap((side) => WALLS.filter((w) => w.side === side && !w.in && Math.abs(w.b[0] - w.a[0] + w.b[1] - w.a[1]) > 1.35).flatMap(({ a, b }) => {
    const [p, q, wall] = side % 2 ? [a[1], b[1], a[0]] : [a[0], b[0], a[1]];
    const many = Math.ceil(Math.abs(q - p) / 3.4);
    return Array.from({ length: many }, (_, i): Strip => {
      const t: [number, number] = [at, at + PACE[n] * DOWN];
      at += PACE[n++];
      return { side, from: p + ((q - p) * i) / many, to: p + ((q - p) * (i + 1)) / many, wall, t };
    });
  }));
})();
export const STRIPS = ROUTE.length;
export const WASH: [number, number] = [START, ROUTE[STRIPS - 1].t[1]];
/** How much of a strip is washed at a moment, from the top. */
const doneOf = ({ t }: Strip, c: number) => clamp((c - t[0]) / (t[1] - t[0]));
export const heightOf = (share: number) => TOP - (TOP - G0) * share;
const plan = ({ side, wall }: Strip, along: number, out = 0): P2 => {
  const [nu, nv] = OUT[side];
  return side % 2 ? [wall + nu * out, along] : [along, wall + nv * out];
};

/** When each place along a side starts to be washed and when its strip reaches the ground, every 5 cm: for the shader. */
export const FINE = 0.05;
export const TIMES = (() => {
  const across = Math.round((ACROSS * CELL) / FINE);
  const list = new Float32Array(across * 4 * 4);
  for (let side = 0; side < 4; side++) {
    const own = ROUTE.filter((r) => r.side === side);
    for (let i = 0; i < across; i++) {
      const along = FIRST + (i + 0.5) * FINE;
      const far = (r: Strip) => Math.max(0, Math.min(r.from, r.to) - along, along - Math.max(r.from, r.to));
      const strip = own.reduce((best, r) => (far(r) < far(best) ? r : best));
      list.set([...strip.t, 0, 1], (side * across + i) * 4);
    }
  }
  return { list, across };
})();

/* ---- the flight ---- */

/** How far from the wall the drone holds, and the lowest it comes. */
const HOLD = 2.5;
const LOW = 1.5;
/** Over the way in it stays above the roof of the porch, and its water reaches down past it. */
const lowest = (u: number, v: number) => (u > 4.6 && u < 9 && v > 0.8 && v < 6.6 ? 4.2 : LOW);

/** The way round the building the drone moves along from strip to strip. */
const RING = grown(OUTLINE, HOLD);
const LONG = RING.map((p, i) => Math.hypot(RING[(i + 1) % RING.length][0] - p[0], RING[(i + 1) % RING.length][1] - p[1]));
const AROUND = LONG.reduce((a, b) => a + b, 0);
const nearest = (ring: readonly P2[], [u, v]: P2): { at: P2; run: number } => {
  let best = Infinity;
  let found: { at: P2; run: number } = { at: ring[0], run: 0 };
  let run = 0;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const [du, dv] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(du, dv);
    const k = clamp(((u - a[0]) * du + (v - a[1]) * dv) / (l * l));
    const at: P2 = [a[0] + du * k, a[1] + dv * k];
    const far = Math.hypot(at[0] - u, at[1] - v);
    if (far < best) [best, found] = [far, { at, run: run + l * k }];
    run += l;
  });
  return found;
};
const onRing = (run: number): P2 => {
  let left = ((run % AROUND) + AROUND) % AROUND;
  let i = 0;
  while (i < RING.length - 1 && left > LONG[i]) left -= LONG[i++];
  const [a, b] = [RING[i], RING[(i + 1) % RING.length]];
  return [a[0] + ((b[0] - a[0]) * left) / LONG[i], a[1] + ((b[1] - a[1]) * left) / LONG[i]];
};
const HOVER = ROUTE.map((r) => nearest(RING, plan(r, (r.from + r.to) / 2, HOLD)));

/** Everything the drone and its hose need, a hundred and twenty times a second: u, v, the height, the way to the wall, and where the hose leaves the roof. */
const RATE = 120;
const PARTS = 14;
const FLOWN = (() => {
  const many = Math.ceil((WASH[1] - WASH[0]) * RATE) + 1;
  let list = new Float32Array(many * PARTS);
  const edge = grown(OUTLINE, -0.12);
  for (let i = 0; i < many; i++) {
    const c = Math.min(WASH[1], WASH[0] + i / RATE);
    let n = ROUTE.findLastIndex((r) => c >= r.t[0]);
    if (n < 0) n = 0;
    const [r, next] = [ROUTE[n], ROUTE[n + 1]];
    let [u, v] = HOVER[n].at;
    let y = Math.max(heightOf(doneOf(r, c)) + 0.35, G0 + lowest(u, v));
    let to = plan(r, (r.from + r.to) / 2);
    if (next && c > r.t[1]) {
      // Up again and on to the next strip, standing further off on the way.
      const k = (c - r.t[1]) / (next.t[0] - r.t[1]);
      const e = smooth(k, 0, 1);
      let way = HOVER[n + 1].run - HOVER[n].run;
      if (way > AROUND / 2) way -= AROUND;
      if (way < -AROUND / 2) way += AROUND;
      [u, v] = onRing(HOVER[n].run + way * e);
      const wall = nearest(OUTLINE, [u, v]).at;
      const off = Math.hypot(u - wall[0], v - wall[1]) || 1;
      const more = 1.3 * Math.sin(Math.PI * k) * Math.min(1, Math.abs(way) / 3);
      const a = to;
      const b = plan(next, (next.from + next.to) / 2);
      to = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      [u, v] = [u + ((u - wall[0]) / off) * more, v + ((v - wall[1]) / off) * more];
      y += (TOP + 0.35 - y) * e;
    }
    const l = Math.hypot(to[0] - u, to[1] - v) || 1;
    const leave = nearest(edge, [u, v]).at;
    list.set([u, v, y, (to[0] - u) / l, (to[1] - v) / l, ...leave, ...roofWay(leave).flat(), 0], i * PARTS);
  }
  // A drone rounds its corners, and a hose never jumps.
  for (const reach of [5, 4, 3]) {
    const soft = new Float32Array(list.length);
    for (let i = 0; i < many; i++) {
      for (let j = -reach; j <= reach; j++) {
        const from = clamp(i + j, 0, many - 1) * PARTS;
        for (let p = 0; p < PARTS; p++) soft[i * PARTS + p] += list[from + p] / (2 * reach + 1);
      }
    }
    list = soft;
  }
  return { list, many };
})();

/** The hose's way over the roof from its reel to where it goes over the edge: past the dock and the lift room, and clear of the units and the panels. */
function roofWay([u, v]: P2): [P2, P2, P2] {
  const on = ([a, b]: P2, k: number): P2 => [a + (u - a) * k, b + (v - b) * k];
  if (v > 13) return [[-3.2, 9], [-3.1, 12.1], on([-3.1, 12.1], 0.5)];
  if (v > 3.3 && u > 0) return [[-0.6, 8.2], [2.4, clamp(v, 5, 8.3)], on([2.4, clamp(v, 5, 8.3)], 0.6)];
  if (v > 3.3) return [[-2.6, 8.4], on([-2.6, 8.4], 0.35), on([-2.6, 8.4], 0.7)];
  if (u > 5 && v > -6.2) return [[5.05, 3.5], [5.8, 1.2], [Math.min(15.75, u), u > 15 ? Math.min(1.2, Math.max(-6.3, v)) : 1.2]];
  if (v < -6.2) return u > 7 ? [[-3.5, 3.4], [-3.5, -2.6], [6.9, -6.35]] : [[-3.5, 3.4], [-3.5, -2.8], [-3.5 + (u + 3.5) * 0.35, -6.2]];
  return u < -13 ? [[-3.5, 3.4], [-4.2, 0.9], [-13.3, 0.7]] : [[-3.5, 3.4], [-3.9, 1.6], [Math.max(u, -13.3), 1.1]];
}

const flown = (c: number): number[] => {
  const x = clamp((c - WASH[0]) * RATE, 0, FLOWN.many - 1.001);
  const i = Math.floor(x);
  return Array.from({ length: PARTS }, (_, p) => FLOWN.list[i * PARTS + p] * (1 - x + i) + FLOWN.list[(i + 1) * PARTS + p] * (x - i));
};
const HOME: P3 = [DOCK.home[0], ROOF + 0.32 + 0.42, DOCK.home[1]];
const REEL: P3 = [-1.8, ROOF + 0.62, 9.45];
/** Off the dock, and home to it. */
export const AWAY: [number, number] = [WASH[0] - 1.05, WASH[1] + 1.75];

export type WashFlight = { u: number; v: number; y: number; /** The way it looks, along u and along v. */ look: P2; /** How much of the hose hangs over the edge. */ out: number };
/** Where the drone is at a moment of the clean, from the dock to the dock. */
export function flightAt(c: number): WashFlight {
  const [u, v, y, lu, lv] = flown(c);
  const out = smooth(c, WASH[0] - 0.75, WASH[0]) * (1 - smooth(c, WASH[1] + 0.4, WASH[1] + 1.15));
  const up = smooth(c, AWAY[0], WASH[0] - 0.45) * (1 - smooth(c, WASH[1] + 1, AWAY[1]));
  const high = ROOF + 3.2;
  // Over the edge and back it goes at the height of the lift room.
  const over = c < WASH[0] ? smooth(c, WASH[0] - 0.45, WASH[0]) : 1 - smooth(c, WASH[1], WASH[1] + 0.8);
  const level = high + (y - high) * over;
  return { u: HOME[0] + (u - HOME[0]) * out, v: HOME[2] + (v - HOME[2]) * out, y: HOME[1] + (level - HOME[1]) * up, look: [lu, lv], out };
}

/** The strip being washed, and the height its water has reached; nothing while the drone moves on. */
export function washing(c: number): { strip: Strip; y: number; on: number } | null {
  const strip = ROUTE.find((r) => c >= r.t[0] && c <= r.t[1]);
  if (!strip) return null;
  return { strip, y: heightOf(doneOf(strip, c)), on: smooth(c, strip.t[0], strip.t[0] + 0.03) * (1 - smooth(c, strip.t[1] - 0.03, strip.t[1])) };
}
/** The two ends of a strip on its wall, in the world. */
export const endsOf = (strip: Strip, y: number): [P3, P3] => [strip.from, strip.to].map((along): P3 => {
  const [x, z] = toWorld(...plan(strip, along, 0.07));
  return [x, y, z];
}) as [P3, P3];

export const HOSE = 26;
/** The hose from its reel, over the roof and the parapet, and down to the drone. */
export function hoseAt(c: number, craft: P3): P3[] {
  const all = flown(c);
  const [lu, lv, w] = [all[5], all[6], all.slice(7, 13)];
  const { out } = flightAt(c);
  const middle: P2 = [0.8, 4];
  const inn = Math.hypot(middle[0] - lu, middle[1] - lv);
  const back = (by: number): P2 => [lu + ((middle[0] - lu) / inn) * by, lv + ((middle[1] - lv) / inn) * by];
  const lay = ROOF + 0.13;
  const own: P3[] = [REEL, [-1.8, lay, 8.8], [w[0], lay, w[1]], [w[2], lay, w[3]], [w[4], lay, w[5]], [back(0.7)[0], lay, back(0.7)[1]], [back(0.1)[0], TOP + 0.03, back(0.1)[1]]];
  const from = own[own.length - 1];
  const hang = HOSE - own.length;
  for (let i = 1; i <= hang; i++) {
    const k = i / hang;
    // Its own weight holds it straight down until the drone draws it out.
    const side = craft[1] < TOP ? k ** 1.9 : k;
    const deep = craft[1] < TOP ? 0.35 * Math.sin(Math.PI * k) : 0;
    own.push([from[0] + (craft[0] - from[0]) * side, from[1] + (craft[1] - from[1]) * k - deep, from[2] + (craft[2] - from[2]) * side]);
  }
  const k = smooth(out, 0.35, 0.95);
  return own.map(([u, y, v], i): P3 => {
    const s = i / (own.length - 1);
    const lift: P3 = [REEL[0] + (craft[0] - REEL[0]) * s, REEL[1] + (craft[1] - REEL[1]) * s - 0.5 * Math.sin(Math.PI * s), REEL[2] + (craft[2] - REEL[2]) * s];
    const [x, z] = toWorld(lift[0] + (u - lift[0]) * k, lift[2] + (v - lift[2]) * k);
    return [x, lift[1] + (y - lift[1]) * k, z];
  });
}

/* ---- the panel's numbers ---- */

const wide = (r: Strip) => Math.abs(r.to - r.from);
export const AREA = Math.round(ROUTE.reduce((s, r) => s + wide(r), 0) * (TOP - G0));
/** Demo figures in the proportions our planner works to: about 0.62 litres and 5.1 seconds a square metre. */
export const LITRES = Math.round(AREA * 0.62);
export const MINUTES = Math.round((AREA * 5.1) / 60);
/** The mean score of each floor of each side, over what is washed there. */
export const FLOOR_DIRT: number[][] = [0, 1, 2, 3].map((side) => Array.from({ length: FLOORS }, (_, k) => {
  let [sum, all] = [0, 0];
  for (const r of ROUTE) {
    if (r.side !== side) continue;
    for (let along = Math.min(r.from, r.to) + 0.1; along < Math.max(r.from, r.to); along += 0.25) for (let up = 0.375; up < STOREY; up += CELL) [sum, all] = [sum + scoreAt(side, along, G0 + k * STOREY + up), all + 1];
  }
  return Math.round(sum / all);
}));
/** Square metres of each band on each strip. */
const BY_BAND = ROUTE.map((r) => {
  const list = [0, 0, 0, 0];
  const [a, b] = [Math.min(r.from, r.to), Math.max(r.from, r.to)];
  const many = Math.round((b - a) / 0.1);
  for (let i = 0; i < many; i++) for (let y = G0 + 0.125; y < TOP; y += 0.25) list[bandOf(scoreAt(r.side, a + ((i + 0.5) * (b - a)) / many, y))] += ((b - a) / many) * 0.25;
  return list;
});

export type WashReading = { strip: number; side: Side; share: number; area: number; minutes: number; litres: number; /** Square metres still very dirty, dirty and a little so. */ left: number[]; /** How much of each floor of each side is washed. */ floors: number[][] };
export function washReading(c: number): WashReading {
  const done = ROUTE.map((r) => doneOf(r, c));
  const share = ROUTE.reduce((s, r, i) => s + wide(r) * done[i], 0) / ROUTE.reduce((s, r) => s + wide(r), 0);
  const n = Math.max(0, ROUTE.findLastIndex((r) => c >= r.t[0]));
  const floors = [0, 1, 2, 3].map((side) => {
    const own = ROUTE.flatMap((r, i) => (r.side === side ? [[wide(r), done[i]]] : []));
    const all = own.reduce((s, [w]) => s + w, 0);
    // The top floor carries the parapet over it.
    return Array.from({ length: FLOORS }, (_, k) => own.reduce((s, [w, d]) => s + w * clamp(((k === FLOORS - 1 ? TOP : G0 + (k + 1) * STOREY) - heightOf(d)) / (k === FLOORS - 1 ? STOREY + PARAPET : STOREY)), 0) / all);
  });
  return { strip: n + 1, side: ROUTE[n].side, share, area: share * AREA, minutes: share * MINUTES, litres: share * LITRES, left: [0, 1, 2].map((b) => BY_BAND.reduce((s, list, i) => s + list[b] * (1 - done[i]), 0)), floors };
}
