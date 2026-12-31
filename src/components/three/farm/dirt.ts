import { bandOf, hash, noise } from "../survey/dirt";
import { clamp, smooth } from "../survey/ease";
import type { P2, P3 } from "../survey/shapes";
import { HOME, PANEL, ROWS, TABLE, byTrailer, groundAt, inRow, placeOn, toFrame, toWorld } from "./site";
import { REEL } from "../survey/trailer";

/**
 * The clean of the farm: how dirty each half of each panel is, and the strips the drone washes, one at a time. A row is
 * washed in two passes, the upper half of its slope on the way out from the open end and the lower half on the way
 * back, and the rows one after another from the north to the south.
 */

/* ---- the dirt ---- */

/** A cell is half a panel wide and half a panel's half high: how many there are along the longest row, and up a slope. */
export const ACROSS = 108;
export const UP = 8;
export const CELL = [TABLE.step / 54, TABLE.up / UP] as const;

/** The dirt's score, 0 to 100: in soft patches, heavier along the lower edge of every panel where the water dries, beside the access track, at the open field in the south and under the trees in the east. */
function score(row: number, along: number, up: number): number {
  const { table, along: at } = inRow(row, along);
  const [x, , z] = placeOn(table, at, up);
  const wide = noise(x * 0.085 + 7, z * 0.07 + 3) * 0.6 + noise(x * 0.31 + 19, z * 0.24 + 11) * 0.4;
  const low = Math.exp(-(up % PANEL.long) / 0.42);
  const track = Math.exp(-Math.hypot(x - 28, z - 31) / 11);
  const trees = Math.exp(-Math.max(0, 27 - x) / 5.5);
  const field = smooth(z, 16, 36);
  return clamp((wide - 0.4) * 96 + 17 + low * 22 + track * 36 + trees * 17 + field * 17 + (hash(row * 9.1 + along * 3.7, up * 2.3) - 0.5) * 9, 5, 100);
}
/** Every cell's score, row over row, for the shader, the panel and the pack alike. */
export const SCORES: Uint8Array = (() => {
  const list = new Uint8Array(ACROSS * UP * ROWS.length);
  ROWS.forEach(({ long }, row) => {
    for (let j = 0; j < UP; j++) for (let i = 0; i < ACROSS; i++) list[(row * UP + j) * ACROSS + i] = Math.round(score(row, Math.min(long, (i + 0.5) * CELL[0]), (j + 0.5) * CELL[1]) * 2.55);
  });
  return list;
})();
export const scoreAt = (row: number, along: number, up: number) => SCORES[(row * UP + clamp(Math.floor(up / CELL[1]), 0, UP - 1)) * ACROSS + clamp(Math.floor(along / CELL[0]), 0, ACROSS - 1)] / 2.55;

/* ---- the strips ---- */

/** The clean's own seconds: the points settle row by row, the finished farm stands a moment, the dirt comes up over it, and the wash runs. */
export const SETTLE: [number, number] = [-0.1, 1.65];
export const DIRTY: [number, number] = [1.95, 2.6];
/** By then the drone has left the trailer, flown round the open end of the rows and turned to the first of them. */
const START = 4.9;
/** The first row is washed slowly enough to follow, and the last one a little; the ones between go by as in a timelapse, still one strip at a time. */
const SLOW = [2.9, 1.4];
const FAST = 0.33;
const LAST = 0.7;
/** Down the slope for the way back, and on to the next row. */
const DROP = 0.1;
const NEXT = 0.2;

export type Strip = { row: number; /** 0: the upper half of the slope; 1: the lower one. */ half: 0 | 1; /** Along the row, the way it is flown. */ from: number; to: number; t: [number, number] };
/** Whether the next row ends well short of this one: the drone and its hose first clear this one's end. */
const further = (row: number) => row + 1 < ROWS.length && ROWS[row + 1].u + ROWS[row + 1].long < ROWS[row].u + ROWS[row].long - 1;
export const ROUTE: Strip[] = (() => {
  let at = START;
  return ROWS.flatMap(({ long }, row) => ([0, 1] as const).map((half): Strip => {
    const run = row === 0 ? SLOW[half] : row === ROWS.length - 1 ? LAST : FAST;
    const strip: Strip = { row, half, from: half ? 0 : long, to: half ? long : 0, t: [at, at + run] };
    at += run + (half ? NEXT : DROP) * (half && further(row) ? 4 : row === 0 ? 1.8 : 1);
    return strip;
  }));
})();
export const STRIPS = ROUTE.length;
export const WASH: [number, number] = [START, ROUTE[STRIPS - 1].t[1]];
const doneOf = ({ t }: Strip, c: number) => clamp((c - t[0]) / (t[1] - t[0]));
/** How high up the slope a strip lies: its lower and its upper edge. */
export const bandOn = (half: 0 | 1): P2 => (half ? [0, PANEL.long] : [PANEL.long, TABLE.up]);

/* ---- the flight ---- */

/** Off the grass beside the trailer, and back to it. */
export const AWAY: [number, number] = [WASH[0] - 2.35, WASH[1] + 1.9];
/** Where the drone holds for each half: how far north of the low edge, and how high over it. */
const HOLD = [[0.35, 2.4], [0.95, 1.95]] as const;
/** The way it takes along the east of the rows. */
const STRIP = 1.75;

type Spot = { u: number; v: number; y: number; /** Where the hose lies: the line along the row, and the corner it comes round. */ lane: number; gate: number };
/** The hose lies on the grass in the lane north of a row. */
const laneOf = (row: number) => ROWS[row].v - 1.55;
const gateOf = (row: number) => ROWS[row].u + ROWS[row].long + STRIP;
function spotOn({ row, half }: Strip, along: number): Spot {
  const { v, u } = ROWS[row];
  const { table, along: at } = inRow(row, along);
  const low = table.y[0] + ((table.y[1] - table.y[0]) * at) / TABLE.long;
  const [out, over] = HOLD[half];
  return { u: u + along, v: v - out, y: low + over, lane: laneOf(row), gate: gateOf(row) };
}
const mix = (a: Spot, b: Spot, k: number, e = k): Spot => ({ u: a.u + (b.u - a.u) * k, v: a.v + (b.v - a.v) * k, y: a.y + (b.y - a.y) * e, lane: a.lane + (b.lane - a.lane) * k, gate: a.gate + (b.gate - a.gate) * k });
/** Everything the drone and its hose need, a hundred and twenty times a second. */
const RATE = 120;
const FLOWN = (() => {
  const many = Math.ceil((WASH[1] - WASH[0]) * RATE) + 1;
  let list = Array.from({ length: many }, (_, i): Spot => {
    const c = Math.min(WASH[1], WASH[0] + i / RATE);
    const n = Math.max(0, ROUTE.findLastIndex((r) => c >= r.t[0]));
    const [strip, next] = [ROUTE[n], ROUTE[n + 1]];
    const own = spotOn(strip, strip.from + (strip.to - strip.from) * doneOf(strip, c));
    if (!next || c <= strip.t[1]) return own;
    const k = (c - strip.t[1]) / (next.t[0] - strip.t[1]);
    const to = spotOn(next, next.from);
    if (!strip.half) return mix(own, to, smooth(k, 0, 1));
    // On to the next row round the end of this one, never over its panels: first south, then along.
    const [south, along] = further(strip.row) ? [smooth(k, 0, 0.62), smooth(k, 0.46, 1)] : [smooth(k, 0, 1), smooth(k, 0, 1)];
    const at = mix(own, to, south);
    const wide = 1.6 * Math.sin(Math.PI * Math.min(1, k * (further(strip.row) ? 1.3 : 1)));
    return { ...at, u: own.u + (to.u - own.u) * along + wide, gate: own.gate + (to.gate - own.gate) * along, y: at.y + 0.5 * Math.sin(Math.PI * k) };
  });
  // A drone rounds its corners, and a hose never jumps.
  for (const reach of [5, 4, 3]) {
    list = list.map((_, i) => {
      const sum: Spot = { u: 0, v: 0, y: 0, lane: 0, gate: 0 };
      for (let j = -reach; j <= reach; j++) {
        const from = list[clamp(i + j, 0, many - 1)];
        for (const k of ["u", "v", "y", "lane", "gate"] as const) sum[k] += from[k] / (2 * reach + 1);
      }
      return sum;
    });
  }
  return list;
})();
const flown = (c: number): Spot => {
  const x = clamp((c - WASH[0]) * RATE, 0, FLOWN.length - 1.001);
  return mix(FLOWN[Math.floor(x)], FLOWN[Math.floor(x) + 1], x % 1);
};
const GRASS = groundAt(...HOME) + 0.42;
const [HU, HV] = toFrame(...HOME);

export const HOSE = 64;
const REEL_AT = ((): P3 => {
  const [x, z] = byTrailer(REEL.along, 0);
  const [u, v] = toFrame(x, z);
  return [u, groundAt(x, z) + REEL.up + 0.2, v];
})();
/** The way over the grass from the reel to the lane beside a row: round the power unit, up the open strip in the east and round the end of the row, its corners round, as a hose lies. */
type Way = { long: number; at: (metres: number) => P2 };
function wayTo({ lane, gate }: Pick<Spot, "lane" | "gate">, leave: number): Way {
  const near = smooth(gate, 4, 20);
  // Each row stands a little further east than the one before it: it goes clear of the last of them.
  const corner: P2 = [Math.max(gate, 29.6) * near + (gate + 5) * (1 - near), Math.max(lane, 26.9 - 0.8 * near)];
  const start: P2 = [REEL_AT[0] + 0.3, REEL_AT[2] - 1.3];
  // To the long rows it first goes north over the open grass, then along the tenth of them, clear of the power unit's slab.
  const past: P2 = [start[0] + ((corner[0] - start[0]) * (1 - near)) / 2 + 1.6 * near, (start[1] + (corner[1] - start[1]) / 2) * (1 - near) + 26.3 * near];
  const lay: P2[] = [start, past, corner, [gate, lane], [leave, lane]];
  const soft: P2[] = [];
  lay.forEach((p, i) => {
    const [a, b] = [lay[i - 1], lay[i + 1]];
    if (!a || !b) return void soft.push(p);
    const cut = (o: P2): P2 => {
      const l = Math.hypot(o[0] - p[0], o[1] - p[1]) || 1;
      const by = Math.min(2.2, l * 0.45) / l;
      return [p[0] + (o[0] - p[0]) * by, p[1] + (o[1] - p[1]) * by];
    };
    const [s, e] = [cut(a), cut(b)];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      soft.push([s[0] * (1 - t) ** 2 + 2 * p[0] * t * (1 - t) + e[0] * t * t, s[1] * (1 - t) ** 2 + 2 * p[1] * t * (1 - t) + e[1] * t * t]);
    }
  });
  const run = [0];
  soft.slice(1).forEach((p, i) => run.push(run[i] + Math.hypot(p[0] - soft[i][0], p[1] - soft[i][1])));
  return {
    long: run[run.length - 1],
    at(metres) {
      let j = 1;
      while (j < run.length - 1 && run[j] < metres) j++;
      const k = clamp((metres - run[j - 1]) / (run[j] - run[j - 1] || 1));
      return [soft[j - 1][0] + (soft[j][0] - soft[j - 1][0]) * k, soft[j - 1][1] + (soft[j][1] - soft[j - 1][1]) * k];
    },
  };
}
/** Out to the first row, the drone flies over the way its hose will lie, and lays it on the grass behind it. */
const FIRST = flown(WASH[0]);
const OUTWARD = wayTo(FIRST, FIRST.gate);
/** How far along that way it is, in metres. */
const outward = (c: number) => OUTWARD.long * smooth(c, AWAY[0] + 0.3, WASH[0]);
const spotAlong = (metres: number): P2 => {
  const [u, v] = OUTWARD.at(metres);
  const [from, to] = [OUTWARD.at(0), OUTWARD.at(OUTWARD.long)];
  const [near, end] = [1 - smooth(metres, 0, 10), smooth(metres, OUTWARD.long - 10, OUTWARD.long)];
  return [u + (HU - from[0]) * near + (FIRST.u - to[0]) * end, v + (HV - from[1]) * near + (FIRST.v - to[1]) * end];
};

export type WashFlight = { u: number; v: number; y: number; /** How far it is on its way out, 0 beside the trailer. */ out: number; /** The way it looks on its way out, nothing at any other time. */ looks: number | null };
/** Where the drone is at a moment of the clean, from the grass beside the trailer and back to it. */
export function flightAt(c: number): WashFlight {
  if (c < WASH[0]) {
    const metres = outward(c);
    const [u, v] = spotAlong(metres);
    const over = groundAt(...toWorld(u, v)) + 0.42 + 3 * smooth(c, AWAY[0], AWAY[0] + 0.75);
    const [a, b] = [spotAlong(Math.max(0, metres - 1.5)), spotAlong(Math.min(OUTWARD.long, metres + 1.5))];
    return { u, v, y: over + (FIRST.y - over) * smooth(metres, OUTWARD.long - 14, OUTWARD.long), out: metres / OUTWARD.long, looks: Math.atan2(b[0] - a[0], a[1] - b[1]) };
  }
  const at = flown(c);
  const out = 1 - smooth(c, WASH[1] + 0.15, WASH[1] + 1.45);
  const high = GRASS + 2.6;
  const y = high + (at.y - high) * (1 - smooth(c, WASH[1], WASH[1] + 0.6));
  return { u: HU + (at.u - HU) * out, v: HV + (at.v - HV) * out, y: GRASS + (y - GRASS) * (1 - smooth(c, WASH[1] + 0.95, AWAY[1])), out, looks: null };
}

/** The strip being washed and how far along it the water is; nothing while the drone moves on. */
export function washing(c: number): { strip: Strip; along: number; on: number } | null {
  const strip = ROUTE.find((r) => c >= r.t[0] && c <= r.t[1]);
  if (!strip) return null;
  return { strip, along: strip.from + (strip.to - strip.from) * doneOf(strip, c), on: smooth(c, strip.t[0], strip.t[0] + 0.04) * (1 - smooth(c, strip.t[1] - 0.04, strip.t[1])) };
}
/** The two ends of the water on the glass, across a strip. */
export function endsOf(strip: Strip, along: number): [P3, P3] {
  const { table, along: at } = inRow(strip.row, along);
  const [a, b] = bandOn(strip.half);
  return [placeOn(table, at, a + 0.04, 0.03), placeOn(table, at, b - 0.04, 0.03)];
}

/* ---- the hose ---- */

/** The hose from its reel over the grass, round the end of the row into the lane north of it, and up to the drone; never over a panel. */
export function hoseAt(c: number, craft: P3): P3[] {
  const spot = flown(c);
  const { out } = flightAt(c);
  const [cu, cv] = toFrame(craft[0], craft[2]);
  const going = c < WASH[0];
  const way = going ? OUTWARD : wayTo(spot, Math.min(spot.gate, cu + 2.4));
  // On the way out it lies as far as the drone has flown.
  const laid = going ? Math.max(0.5, outward(c) - 2.4 * (1 - smooth(outward(c), way.long - 8, way.long))) : way.long;
  const HANG = 14;
  const flat = HOSE - 3 - HANG;
  const own: P3[] = [REEL_AT, [REEL_AT[0] + 0.12, REEL_AT[1] - 0.35, REEL_AT[2] - 0.75], [REEL_AT[0] + 0.24, groundAt(...toWorld(REEL_AT[0], REEL_AT[2] - 1.2)) + 0.12, REEL_AT[2] - 1.15]];
  for (let i = 0; i < flat; i++) {
    const at = (laid * i) / (flat - 1);
    // It never lies quite straight.
    const [u, v] = way.at(at);
    const wave = 0.16 * Math.sin(at * 0.55) * Math.min(1, at / 3, (laid - at) / 3);
    own.push([u + wave * 0.7, groundAt(...toWorld(u, v)) + 0.07, v + wave]);
  }
  const from = own[own.length - 1];
  const before = own[own.length - 4];
  const step = Math.hypot(from[0] - before[0], from[2] - before[2]) || 1;
  // Up from the grass in one long curve, off the way it lies: its own weight has it nearly upright under the drone.
  const on = Math.min(2, Math.hypot(cu - from[0], cv - from[2]) * 0.75);
  const off: P3 = [from[0] + ((from[0] - before[0]) / step) * on, from[1] - 0.05, from[2] + ((from[2] - before[2]) / step) * on];
  const under: P3 = [cu, from[1] + (craft[1] - from[1]) * 0.22, cv];
  for (let i = 1; i <= HANG; i++) {
    const k = i / HANG;
    const [a, b, d, e] = [(1 - k) ** 3, 3 * k * (1 - k) ** 2, 3 * k * k * (1 - k), k ** 3];
    own.push([from[0] * a + off[0] * b + under[0] * d + cu * e, from[1] * a + off[1] * b + under[1] * d + craft[1] * e, from[2] * a + off[2] * b + under[2] * d + cv * e]);
  }
  const k = going ? smooth(outward(c), 1, 7) : smooth(out, 0.55, 1);
  return own.map(([u, y, v], i): P3 => {
    const s = i / (own.length - 1);
    // As the drone lifts off and lands, it hangs from it to the trailer.
    const lift: P3 = [REEL_AT[0] + (cu - REEL_AT[0]) * s, REEL_AT[1] + (craft[1] - REEL_AT[1]) * s - 1.2 * Math.sin(Math.PI * s), REEL_AT[2] + (cv - REEL_AT[2]) * s];
    const at: P3 = [lift[0] + (u - lift[0]) * k, lift[1] + (y - lift[1]) * k, lift[2] + (v - lift[2]) * k];
    const [x, z] = toWorld(at[0], at[2]);
    return [x, Math.max(at[1], groundAt(x, z) + 0.05), z];
  });
}

/* ---- the panel's numbers ---- */

const longOf = (r: Strip) => ROWS[r.row].tables.length * TABLE.long;
/** The glass itself, on its slope. */
export const AREA = Math.round(ROWS.reduce((s, r) => s + r.tables.length * TABLE.long * TABLE.up, 0));
/** Demo figures in the proportions our planner works to: about 0.62 litres and 5.1 seconds a square metre. */
export const LITRES = Math.round(AREA * 0.62);
export const MINUTES = Math.round((AREA * 5.1) / 60);
/** The mean score of each row. */
export const ROW_DIRT: number[] = ROWS.map((r, row) => {
  const cells = Array.from({ length: Math.round(r.long / CELL[0]) }, (_, i) => Array.from({ length: UP }, (__, j) => scoreAt(row, (i + 0.5) * CELL[0], (j + 0.5) * CELL[1]))).flat();
  return Math.round(cells.reduce((a, b) => a + b, 0) / cells.length);
});
/** Square metres of each band on each strip. */
const BY_BAND = ROUTE.map((r) => {
  const list = [0, 0, 0, 0];
  const [a] = bandOn(r.half);
  const many = Math.round(ROWS[r.row].long / CELL[0]);
  for (let i = 0; i < many; i++) for (let j = 0; j < UP / 2; j++) list[bandOf(scoreAt(r.row, (i + 0.5) * CELL[0], a + (j + 0.5) * CELL[1]))] += (longOf(r) / many) * CELL[1];
  return list;
});

export type WashReading = { row: number; strip: number; share: number; area: number; minutes: number; litres: number; /** Square metres still very dirty, dirty and a little so. */ left: number[]; /** How much of each row is washed. */ rows: number[] };
export function washReading(c: number): WashReading {
  const done = ROUTE.map((r) => doneOf(r, c));
  const all = ROUTE.reduce((s, r) => s + longOf(r), 0);
  const share = ROUTE.reduce((s, r, i) => s + longOf(r) * done[i], 0) / all;
  const n = Math.max(0, ROUTE.findLastIndex((r) => c >= r.t[0]));
  return { row: ROUTE[n].row, strip: n + 1, share, area: share * AREA, minutes: share * MINUTES, litres: share * LITRES, left: [0, 1, 2].map((b) => BY_BAND.reduce((s, list, i) => s + list[b] * (1 - done[i]), 0)), rows: ROWS.map((_, row) => (done[row * 2] + done[row * 2 + 1]) / 2) };
}
