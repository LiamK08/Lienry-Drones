import { bandOf, hash, noise } from "../survey/dirt";
import { clamp, smooth } from "../survey/ease";
import { grown, type P2, type P3 } from "../survey/shapes";
import { REEL } from "../survey/trailer";
import { BALCONIES, GROUND, WALLS, type Side } from "./plan";
import { FLOORS, G0, HOME, OUTLINE, PARAPET, ROOF, STOREY, TRAILER, floorAt, toWorld } from "./site";

/**
 * The clean of the block: where the dirt lies on each of its sides, cell by cell, and the strips the drone washes, one
 * at a time from the parapet to the ground, one side after another. In the building's own frame, as the rest of it is:
 * a side is read along its own length (u for the north and the south, v for the east and the west) and up it.
 */
export const SIDES = ["North", "East", "South", "West"] as const;
export const TOP = ROOF + PARAPET;
const OUT: readonly P2[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/** The sides in the order they are washed: the one the trailer stands beside first, then on round the building. */
export const ORDER: readonly Side[] = [2, 3, 0, 1];

/* ---- the dirt ---- */

/** The side of a cell in metres, how many there are along a side and up it, and where the first one starts. */
export const CELL = 0.5;
export const ACROSS = 66;
export const UP = 51;
export const FIRST = -15;

/** The windows of each side, for what gathers under their sills. */
const SILLS = Array.from({ length: FLOORS }, (_, floor) => (floor ? WALLS : GROUND).filter((w) => !w.in).flatMap((w) => w.open.map((o) => ({ side: w.side, ...o }))));
/** The dirt's score, 0 to 100: heavier under every ledge and sill, near the ground, and on the sides that see least of Sydney's sun, the west and the south. */
function score(side: Side, along: number, up: number): number {
  const floor = Math.min(FLOORS - 1, Math.floor(up / STOREY));
  const down = STOREY - 0.3 - (up - floor * STOREY);
  const ledge = down < 0 ? 0.3 : Math.exp(-down / 0.5);
  const sill = SILLS[floor].some((o) => o.side === side && along > o.from - 0.2 && along < o.to + 0.2 && o.sill > 0.4 && up - floor * STOREY < o.sill && up - floor * STOREY > o.sill - 0.6) ? 1 : 0;
  const ground = Math.exp(-up / 2.6);
  const cap = Math.exp(-Math.max(0, TOP - G0 - up) / 1.3);
  const shade = [3, 0, 10, 14][side];
  const s = side * 31;
  const n = noise(along * 0.34 + s, up * 0.11 + s) * 0.65 + noise(along * 0.95 + s + 9, up * 0.42 + 5) * 0.35;
  return clamp((n - 0.36) * 70 + 9 + ledge * 32 + sill * 14 + ground * 46 + cap * 14 + shade + (hash(along * 3.1 + s, up * 2.7) - 0.5) * 9, 17, 100);
}
/** Every cell's score, side by side, for the shader, the panel and the pack alike. */
export const SCORES: Uint8Array = (() => {
  const list = new Uint8Array(ACROSS * UP * 4);
  for (const side of [0, 1, 2, 3] as const) for (let j = 0; j < UP; j++) for (let i = 0; i < ACROSS; i++) list[(side * UP + j) * ACROSS + i] = Math.round(score(side, FIRST + (i + 0.5) * CELL, (j + 0.5) * CELL) * 2.55);
  return list;
})();
export const scoreAt = (side: number, along: number, y: number) => SCORES[(side * UP + clamp(Math.floor((y - G0) / CELL), 0, UP - 1)) * ACROSS + clamp(Math.floor((along - FIRST) / CELL), 0, ACROSS - 1)] / 2.55;

/** The no-go areas: the open sides of the balconies, from the ground to the roof. */
export const KEEP_OUT = BALCONIES.flatMap(({ u, v, open }) => open.map(([a, b, side]) => {
  const [p, q] = side % 2 ? [a[1], b[1]] : [a[0], b[0]];
  return { side, from: Math.min(p, q), to: Math.max(p, q), wall: side % 2 ? a[0] : a[1], u, v };
}));

/* ---- the strips ---- */

/** The clean's own seconds: the points settle, the finished building stands a moment, the dirt comes up over it, and the wash runs. */
export const SETTLE: [number, number] = [-0.1, 1.65];
export const DIRTY: [number, number] = [1.95, 2.6];
const START = 2.9;
/** One strip of each side, the one the view looks at straight on, is washed slowly enough to follow; the others go by as in a timelapse, still one at a time. */
const SLOW = [2, 9, 17, 21];
const DOWN = { slow: 0.95, fast: 0.27 };
/** Back up to the next strip, and round the corner to the next side while the view turns with it. */
const CLIMB = 0.16;
const TURN = 0.7;

export type Strip = { side: Side; /** Along the side, the way it moves on. */ from: number; to: number; /** Where the wall stands: v for the north and the south, u for the east and the west. */ wall: number; t: [number, number] };
export const ROUTE: Strip[] = (() => {
  let at = START;
  const all = ORDER.flatMap((side) => WALLS.filter((w) => w.side === side && !w.in && Math.abs(w.b[0] - w.a[0] + w.b[1] - w.a[1]) > 1.35).flatMap(({ a, b }) => {
    const [p, q, wall] = side % 2 ? [a[1], b[1], a[0]] : [a[0], b[0], a[1]];
    const many = Math.ceil(Math.abs(q - p) / 3.4);
    return Array.from({ length: many }, (_, i): Strip => {
      return { side, from: p + ((q - p) * i) / many, to: p + ((q - p) * (i + 1)) / many, wall, t: [0, 0] };
    });
  }));
  all.forEach((strip, i) => {
    const slow = SLOW.includes(i);
    strip.t = [at, at + (slow ? DOWN.slow : DOWN.fast)];
    at = strip.t[1] + (all[i + 1]?.side === strip.side ? CLIMB * (slow || SLOW.includes(i + 1) ? 1.6 : 1) : TURN);
  });
  return all;
})();
export const STRIPS = ROUTE.length;
export const WASH: [number, number] = [START, ROUTE[STRIPS - 1].t[1]];
/** When each side is washed, counted from the north by the east. */
export const TURNS = ([0, 1, 2, 3] as const).map((side): [number, number] => {
  const own = ROUTE.filter((r) => r.side === side);
  return [own[0].t[0], own[own.length - 1].t[1]];
});
/** How strongly a side's dirt and its marks show: all of them at first, then the side being washed, with the others stepped back. */
export const focusOf = (c: number): number[] => TURNS.map(([a, b]) => Math.max(0.36, 1 - smooth(c, START - 0.1, START + 0.5), smooth(c, a - 0.65, a - 0.05) * (1 - smooth(c, b, b + 0.5))));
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

/** The way round the building the drone moves along from strip to strip, and the one its hose lies along, outside it. Both start at the corner between the west and the north. */
const RING = grown(OUTLINE, HOLD);
const LAY = grown(OUTLINE, HOLD + 1.1);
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
/** The place part of the way from one spot on a ring to another, along the ring, by its shorter side. */
const between = (ring: readonly P2[], from: number, to: number, share: number) => {
  const long = ring.map(([u, v], i) => Math.hypot(ring[(i + 1) % ring.length][0] - u, ring[(i + 1) % ring.length][1] - v));
  const around = long.reduce((a, b) => a + b, 0);
  let way = to - from;
  if (way > around / 2) way -= around;
  if (way < -around / 2) way += around;
  let left = (((from + way * share) % around) + around) % around;
  let i = 0;
  while (i < ring.length - 1 && left > long[i]) left -= long[i++];
  const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
  return { way, at: [a[0] + ((b[0] - a[0]) * left) / long[i], a[1] + ((b[1] - a[1]) * left) / long[i]] as P2 };
};
const HOVER = ROUTE.map((r) => nearest(RING, plan(r, (r.from + r.to) / 2, HOLD)));
const sides = (ring: readonly P2[]) => ring.map(([u, v], i) => Math.hypot(ring[(i + 1) % ring.length][0] - u, ring[(i + 1) % ring.length][1] - v));
const [NEAR, FAR] = [sides(RING), sides(LAY)];
const AROUND = FAR.reduce((a, b) => a + b, 0);
/** How far round the hose's own way a place on the drone's way is: the same share of the same side. */
const beside = (run: number) => {
  let [i, left, far] = [0, run, 0];
  while (i < NEAR.length - 1 && left > NEAR[i]) [left, far, i] = [left - NEAR[i], far + FAR[i], i + 1];
  return far + (FAR[i] * left) / NEAR[i];
};
const WEST: Side = 3;

/** Everything the drone and its hose need, a hundred and twenty times a second: u, v, the height, the way to the wall, and how far round the building the hose lies. */
const RATE = 120;
const PARTS = 6;
const FLOWN = (() => {
  const many = Math.ceil((WASH[1] - WASH[0]) * RATE) + 1;
  let list = new Float32Array(many * PARTS);
  for (let i = 0; i < many; i++) {
    const c = Math.min(WASH[1], WASH[0] + i / RATE);
    let n = ROUTE.findLastIndex((r) => c >= r.t[0]);
    if (n < 0) n = 0;
    const [r, next] = [ROUTE[n], ROUTE[n + 1]];
    let [u, v] = HOVER[n].at;
    let y = Math.max(heightOf(doneOf(r, c)) + 0.35, G0 + lowest(u, v));
    let to = plan(r, (r.from + r.to) / 2);
    // Past the corner it all starts at, the count runs on, so it never jumps.
    const round = (k: number) => beside(HOVER[k].run) + (ORDER.indexOf(ROUTE[k].side) > ORDER.indexOf(WEST) ? AROUND : 0);
    let lies = round(n);
    if (next && c > r.t[1]) {
      // Up again and on to the next strip, standing further off on the way.
      const k = (c - r.t[1]) / (next.t[0] - r.t[1]);
      const e = smooth(k, 0, 1);
      const { way, at } = between(RING, HOVER[n].run, HOVER[n + 1].run, e);
      [u, v] = at;
      lies += (round(n + 1) - lies) * e;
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
    list.set([u, v, y, (to[0] - u) / l, (to[1] - v) / l, lies], i * PARTS);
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

const flown = (c: number): number[] => {
  const x = clamp((c - WASH[0]) * RATE, 0, FLOWN.many - 1.001);
  const i = Math.floor(x);
  return Array.from({ length: PARTS }, (_, p) => FLOWN.list[i * PARTS + p] * (1 - x + i) + FLOWN.list[(i + 1) * PARTS + p] * (x - i));
};
/** The drive behind the trailer, where the drone stands. */
const PAD: P3 = [HOME[0], floorAt(...HOME) + 0.42, HOME[1]];
/** Off the drive, and back to it. */
export const AWAY: [number, number] = [WASH[0] - 1.3, WASH[1] + 1.75];

export type WashFlight = { u: number; v: number; y: number; /** The way it looks, along u and along v. */ look: P2; /** How far it is on its way out, 0 over the drive. */ out: number };
/** Where the drone is at a moment of the clean, from the trailer and back to it. */
export function flightAt(c: number): WashFlight {
  const [u, v, y, lu, lv] = flown(c);
  const out = smooth(c, WASH[0] - 0.75, WASH[0]) * (1 - smooth(c, WASH[1] + 0.1, WASH[1] + 0.9));
  const up = smooth(c, AWAY[0], WASH[0] - 0.05) * (1 - smooth(c, WASH[1] + 0.35, AWAY[1]));
  return { u: PAD[0] + (u - PAD[0]) * out, v: PAD[2] + (v - PAD[2]) * out, y: PAD[1] + (y - PAD[1]) * up, look: [lu, lv], out };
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

/* ---- the hose ---- */

export const HOSE = 72;
/** How many of its places hang between the ground and the drone. */
const HANG = 16;
const off = (along: number): P2 => [TRAILER.at[0] + TRAILER.way[0] * along, TRAILER.at[1] + TRAILER.way[1] * along];
const REEL_AT: P3 = [off(REEL.along)[0], floorAt(...TRAILER.at) + REEL.up + 0.2, off(REEL.along)[1]];
/** Where it comes down behind the trailer, and where it joins the way round the building. */
const DROP = off(-2.3);
const JOIN = nearest(LAY, DROP);
const CORNERS = LAY.map((at, i) => ({ at, run: FAR.slice(0, i).reduce((a, b) => a + b, 0) }));
const onLay = (run: number): P2 => {
  let i = LAY.length - 1;
  while (i && CORNERS[i].run > run) i--;
  const k = (run - CORNERS[i].run) / FAR[i];
  const next = LAY[(i + 1) % LAY.length];
  return [LAY[i][0] + (next[0] - LAY[i][0]) * k, LAY[i][1] + (next[1] - LAY[i][1]) * k];
};
/** How far round the hose lies at a moment. It goes the short way: past the corner between the west and the north it is laid out again round the other end. */
const liesAt = (c: number) => flown(c)[5] % AROUND;
/** How much of the hose shows: out of sight for a moment as it is laid the other way round. */
export const hoseShown = (c: number) => smooth(Math.abs(flown(c)[5] - AROUND), 0.4, 3.2);

/** The hose from its reel, over the ground and round the building, and up to the drone. */
export function hoseAt(c: number, craft: P3): P3[] {
  const { out } = flightAt(c);
  const to = liesAt(c);
  const lead = Math.hypot(JOIN.at[0] - DROP[0], JOIN.at[1] - DROP[1]);
  const long = lead + Math.abs(to - JOIN.run);
  const way = (s: number): P2 => {
    const k = clamp(s, 0, long);
    if (k < lead) return [DROP[0] + ((JOIN.at[0] - DROP[0]) * k) / lead, DROP[1] + ((JOIN.at[1] - DROP[1]) * k) / lead];
    return onLay(JOIN.run + Math.sign(to - JOIN.run) * (k - lead));
  };
  // It lies in easy bends, never quite straight, and leaves the ground a little before the drone.
  const laid = Math.max(0.6, long - 1.6);
  const place = (s: number): P2 => {
    const wide = Math.min(1.8, s, long - s);
    const near = [-1, -0.5, 0, 0.5, 1].map((k) => way(s + k * wide));
    const wave = 0.13 * Math.sin(s * 0.5) * Math.min(1, s / 3, (long - s) / 3);
    return [near.reduce((a, p) => a + p[0], 0) / 5 + wave, near.reduce((a, p) => a + p[1], 0) / 5 + wave];
  };
  const own: P3[] = [REEL_AT, [off(-1.75)[0], REEL_AT[1] - 0.35, off(-1.75)[1]]];
  const flat = HOSE - own.length - HANG;
  for (let i = 0; i < flat; i++) {
    const [u, v] = place((laid * i) / (flat - 1));
    own.push([u, floorAt(u, v) + 0.07, v]);
  }
  const from = own[own.length - 1];
  const before = own[own.length - 4];
  const step = Math.hypot(from[0] - before[0], from[2] - before[2]) || 1;
  const bend = Math.min(2, Math.hypot(craft[0] - from[0], craft[2] - from[2]) * 0.75);
  const first: P3 = [from[0] + ((from[0] - before[0]) / step) * bend, from[1], from[2] + ((from[2] - before[2]) / step) * bend];
  // Its own weight holds it upright under the drone, and it only leans in to it near the top.
  const under: P3 = [first[0] + (craft[0] - first[0]) * 0.55, from[1] + (craft[1] - from[1]) * 0.55, first[2] + (craft[2] - first[2]) * 0.55];
  for (let i = 1; i <= HANG; i++) {
    const k = i / HANG;
    const [a, b, d, e] = [(1 - k) ** 3, 3 * k * (1 - k) ** 2, 3 * k * k * (1 - k), k ** 3];
    own.push([0, 1, 2].map((p) => from[p] * a + first[p] * b + under[p] * d + craft[p] * e) as unknown as P3);
  }
  const k = smooth(out, 0.35, 0.95);
  return own.map(([u, y, v], i): P3 => {
    const s = i / (own.length - 1);
    // As the drone lifts off and lands, it hangs from it to the trailer.
    const lift: P3 = [REEL_AT[0] + (craft[0] - REEL_AT[0]) * s, REEL_AT[1] + (craft[1] - REEL_AT[1]) * s - 1.2 * Math.sin(Math.PI * s), REEL_AT[2] + (craft[2] - REEL_AT[2]) * s];
    const at: P2 = [lift[0] + (u - lift[0]) * k, lift[2] + (v - lift[2]) * k];
    const [x, z] = toWorld(...at);
    return [x, Math.max(lift[1] + (y - lift[1]) * k, floorAt(...at) + 0.05), z];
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
    for (let along = Math.min(r.from, r.to) + 0.1; along < Math.max(r.from, r.to); along += 0.25) for (let up = CELL / 2; up < STOREY; up += CELL) [sum, all] = [sum + scoreAt(side, along, G0 + k * STOREY + up), all + 1];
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
