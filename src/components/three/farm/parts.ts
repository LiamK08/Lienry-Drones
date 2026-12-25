import type { Patch } from "../survey/patches";
import type { P2, P3 } from "../survey/shapes";
import { PANEL, POWER, REEL, TABLE, TABLES, TRAILER, groundAt, placeOn, type Table } from "./site";

/** What each solid part is made of, for the shader and for its points. */
export const MAT = { rim: 0, back: 1, steel: 2, cabinet: 3, louvre: 4, slab: 5, rubber: 6, board: 7, hose: 8, battery: 9, plate: 10, pump: 11, hub: 12 } as const;

const plus = (a: P3, b: P3, k = 1): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const times = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k];
const less = (a: P3, b: P3): P3 => plus(a, b, -1);
const long = (a: P3) => Math.hypot(...a);

type Make = { mat: number; dense?: number; /** How finely its faces are cut along e, f and g. */ cut?: P3; /** The faces that are left out, by the side they are on. */ skip?: string; seed?: number };
/** A box from a corner along three ways, which turn as x, y and z do. Its sides: e, f and g, and E, F and G across from them. */
function box(o: P3, e: P3, f: P3, g: P3, { mat, dense = 1, cut = [1, 1, 1], skip = "", seed = 0 }: Make): Patch[] {
  const patch = (name: string, at: P3, a: P3, b: P3, n: [number, number]): Patch[] => (skip.includes(name) ? [] : [{ o: at, e: a, f: b, n, mat, side: 0, floor: 0, seed, dense }]);
  return [
    ...patch("g", o, f, e, [cut[1], cut[0]]), ...patch("G", plus(o, g), e, f, [cut[0], cut[1]]),
    ...patch("f", o, e, g, [cut[0], cut[2]]), ...patch("F", plus(o, f), g, e, [cut[2], cut[0]]),
    ...patch("e", o, g, f, [cut[2], cut[1]]), ...patch("E", plus(o, e), f, g, [cut[1], cut[2]]),
  ];
}
/** A beam between two places, of one width and height, as upright as it can stand. */
function beam(a: P3, b: P3, wide: number, high: number, make: Make): Patch[] {
  const e = less(b, a);
  const side: P3 = times([-e[2], 0, e[0]], 1 / (Math.hypot(e[0], e[2]) || 1));
  const up: P3 = [(side[1] * e[2] - side[2] * e[1]) / long(e), (side[2] * e[0] - side[0] * e[2]) / long(e), (side[0] * e[1] - side[1] * e[0]) / long(e)];
  return box(plus(plus(a, side, -wide / 2), up, -high / 2), e, times(up, high), times(side, wide), make);
}
/** A round thing on its own axis, in flat faces; its ends are laid over with strips, one from each face to the one across. */
function round(middle: P3, axis: P3, r: number, make: Make, ends = make.mat, sides = 18): Patch[] {
  const l = long(axis);
  const n = times(axis, 1 / l);
  const a: P3 = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const b: P3 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
  const foot = plus(middle, axis, -0.5);
  const on = (i: number): P3 => {
    const t = (i / sides) * Math.PI * 2;
    return plus(times(a, Math.cos(t) * r), b, Math.sin(t) * r);
  };
  const list: Patch[] = [];
  for (let i = 0; i < sides; i++) {
    const [p, q] = [on(i), on(i + 1)];
    list.push({ o: plus(foot, p), e: less(q, p), f: axis, n: [1, 1], mat: make.mat, side: 0, floor: 0, seed: make.seed ?? 0, dense: make.dense ?? 1 });
    if (i >= sides / 2) continue;
    const across = less(on(i + sides / 2 + 1), p);
    list.push({ o: plus(plus(foot, axis), p), e: less(q, p), f: across, n: [1, 1], mat: ends, side: 0, floor: 0, seed: 0, dense: make.dense ?? 1 });
    list.push({ o: plus(foot, p), e: across, f: less(q, p), n: [1, 1], mat: ends, side: 0, floor: 0, seed: 0, dense: make.dense ?? 1 });
  }
  return list;
}

/* ---- the tables ---- */

const POSTS = 8;
/** One table without its glass: the panels' frames and backs, four purlins on eight frames, each on two posts. */
function table(t: Table, seed: number): Patch[] {
  const at = (along: number, up: number, off = 0) => placeOn(t, along, up, off);
  const e = less(at(TABLE.long, 0), at(0, 0));
  const way = times(e, 1 / TABLE.long);
  const up = less(at(0, 1), at(0, 0));
  const out = less(at(0, 0, 1), at(0, 0));
  const list = box(at(0, 0, -0.035), e, times(out, 0.035), times(up, TABLE.up), { mat: MAT.rim, dense: 1.4, cut: [9, 1, 2], skip: "Ff" });
  list.push({ o: at(0, 0, -0.035), e, f: times(up, TABLE.up), n: [18, 4], mat: MAT.back, side: 0, floor: 0, seed, dense: 0 });
  for (const q of [0.42, 1.52, 2.4, 3.46]) list.push(...box(at(0.02, q, -0.1), times(way, TABLE.long - 0.04), times(out, 0.065), times(up, 0.05), { mat: MAT.steel, dense: 0, cut: [18, 1, 1], skip: "F" }));
  for (let i = 0; i < POSTS; i++) {
    const s = 1.65 + (i * (TABLE.long - 3.3)) / (POSTS - 1);
    list.push(...box(at(s - 0.03, 0.2, -0.17), times(way, 0.06), times(out, 0.07), times(up, 3.5), { mat: MAT.steel, dense: 0, cut: [1, 1, 4] }));
    const feet = [0.95, 3.0].map((q) => {
      const head = at(s, q, -0.17);
      const foot = groundAt(head[0], head[2]) - 0.12;
      list.push(...box([head[0] - 0.035, foot, head[2] - 0.055], [0.07, 0, 0], [0, head[1] - foot + 0.03, 0], [0, 0, 0.11], { mat: MAT.steel, dense: 0.8, cut: [1, 4, 1], skip: "fF", seed: i * 9 + seed }));
      return { head, foot };
    });
    // A brace from the back post up to the frame.
    list.push(...beam([feet[1].head[0], feet[1].foot + 1, feet[1].head[2] - 0.05], at(s, 1.75, -0.19), 0.045, 0.045, { mat: MAT.steel, dense: 0 }));
  }
  return list;
}

/* ---- the power unit and the trailer ---- */

/** Boxes on a frame of its own: along it, up, and to its right. */
function stand(at: P2, way: P2, foot: number) {
  const right: P2 = [-way[1], way[0]];
  const place = (a: number, y: number, r: number): P3 => [at[0] + way[0] * a + right[0] * r, foot + y, at[1] + way[1] * a + right[1] * r];
  return {
    place,
    box: ([a0, a1]: P2, [y0, y1]: P2, [r0, r1]: P2, make: Make) => box(place(a0, y0, r0), [way[0] * (a1 - a0), 0, way[1] * (a1 - a0)], [0, y1 - y0, 0], [right[0] * (r1 - r0), 0, right[1] * (r1 - r0)], make),
    across: (r: number): P3 => [right[0] * r, 0, right[1] * r],
  };
}

function power(): Patch[] {
  const { at, way, long: l, wide: w } = POWER;
  const foot = Math.max(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, r]) => groundAt(at[0] + (way[0] * a * l - way[1] * r * w) / 2, at[1] + (way[1] * a * l + way[0] * r * w) / 2))) + 0.16;
  const s = stand(at, way, foot);
  const list = s.box([-l / 2, l / 2], [-1.1, 0], [-w / 2, w / 2], { mat: MAT.slab, cut: [6, 2, 3], skip: "f" });
  // The inverter's cabin, with its doors to the rows and its roof a hand's width out over them.
  list.push(...s.box([-3.75, 0.75], [0.05, 2.38], [-1.05, 1.05], { mat: MAT.cabinet, dense: 1.6, cut: [6, 4, 3], skip: "f" }));
  list.push(...s.box([-3.83, 0.83], [2.38, 2.47], [-1.13, 1.13], { mat: MAT.rim, dense: 1.4, cut: [4, 1, 2] }));
  for (const r of [-1.05, 1.05]) for (const a of [-3.3, -1.0]) list.push(...s.box([a, a + 1.25], [1.45, 2.15], [r - 0.025, r + 0.025], { mat: MAT.louvre, cut: [2, 1, 1] }));
  // The transformer beside it, in its own case with the cooling fins on both sides.
  list.push(...s.box([1.5, 3.45], [0.08, 1.62], [-0.72, 0.72], { mat: MAT.cabinet, dense: 1.6, cut: [3, 3, 2], skip: "f", seed: 90 }));
  list.push(...s.box([1.44, 3.51], [1.62, 1.7], [-0.8, 0.8], { mat: MAT.rim, dense: 1.4 }));
  for (const r of [-1, 1]) for (let i = 0; i < 11; i++) list.push(...s.box([1.62 + i * 0.165, 1.65 + i * 0.165], [0.35, 1.45], r < 0 ? [-1.02, -0.72] : [0.72, 1.02], { mat: MAT.cabinet, dense: 0.5, seed: 90 }));
  return list;
}

/** The trailer we bring: the hose on its reel, the pump, and the spare batteries in their cases. */
function trailer(): Patch[] {
  const { at, way } = TRAILER;
  const s = stand(at, way, groundAt(...at));
  const d = { dense: 2.2 };
  const list = [
    ...s.box([-1.7, 1.7], [0.52, 0.57], [-0.86, 0.86], { mat: MAT.plate, cut: [6, 1, 3], ...d }),
    ...[-0.6, 0.54].flatMap((r) => s.box([-1.7, 1.7], [0.41, 0.52], [r, r + 0.06], { mat: MAT.steel, cut: [4, 1, 1], ...d })),
    // The sides, low enough to reach over.
    ...[-0.88, 0.85].flatMap((r) => s.box([-1.72, 1.72], [0.5, 0.88], [r, r + 0.03], { mat: MAT.board, cut: [5, 1, 1], ...d })),
    ...[-1.72, 1.69].flatMap((a) => s.box([a, a + 0.03], [0.5, 0.88], [-0.88, 0.88], { mat: MAT.board, cut: [1, 1, 3], ...d })),
    // The tow bar and its coupling, on the jockey wheel.
    ...[-0.55, 0.55].flatMap((r) => beam(s.place(1.7, 0.46, r), s.place(2.85, 0.46, r * 0.06), 0.06, 0.09, { mat: MAT.steel, ...d })),
    ...s.box([2.8, 3.1], [0.43, 0.55], [-0.06, 0.06], { mat: MAT.pump, ...d }),
    ...s.box([2.42, 2.48], [0.2, 0.86], [0.1, 0.16], { mat: MAT.steel, ...d }),
    ...round(s.place(2.45, 0.11, 0.13), s.across(0.07), 0.11, { mat: MAT.rubber, ...d }, MAT.rubber, 12),
  ];
  for (const r of [-1.02, 1.02]) {
    list.push(...round(s.place(-0.1, 0.34, r), s.across(0.2), 0.34, { mat: MAT.rubber, ...d }), ...round(s.place(-0.1, 0.34, r), s.across(0.22), 0.19, { mat: MAT.hub, ...d }, MAT.hub, 14));
    // The guard over the wheel.
    const bow = [[-0.56, 0.52], [-0.4, 0.78], [0.2, 0.78], [0.36, 0.52]];
    for (let i = 1; i < bow.length; i++) list.push(...beam(s.place(bow[i - 1][0], bow[i - 1][1], r), s.place(bow[i][0], bow[i][1], r), 0.26, 0.025, { mat: MAT.plate, ...d }));
  }
  // The reel on its stand, with what is left of the hose wound on it.
  const { along: a, up: y } = REEL;
  list.push(...round(s.place(a, y, 0), s.across(0.84), 0.31, { mat: MAT.hose, ...d }, MAT.hose, 20));
  for (const r of [-0.44, 0.44]) {
    list.push(...round(s.place(a, y, r), s.across(0.03), 0.43, { mat: MAT.board, ...d }, MAT.board, 20));
    for (const k of [-0.34, 0.34]) list.push(...beam(s.place(a + k, 0.57, r * 1.12), s.place(a, y, r * 1.12), 0.05, 0.05, { mat: MAT.steel, ...d }));
  }
  // The pump and its motor in a frame, and six battery cases.
  list.push(...s.box([-0.28, 0.24], [0.57, 0.95], [-0.62, -0.18], { mat: MAT.pump, ...d }), ...round(s.place(-0.02, 0.8, 0.12), s.across(0.5), 0.15, { mat: MAT.steel, ...d }, MAT.pump, 14));
  for (const [r, k] of [[-0.66, 0], [0.62, 0], [-0.66, 1], [0.62, 1]]) list.push(...s.box([k ? 0.3 : -0.36, k ? 0.34 : -0.32], [0.57, 1.24], [r, r + 0.04], { mat: MAT.steel, ...d }));
  for (const r of [-0.66, 0.62]) list.push(...s.box([-0.36, 0.34], [1.24, 1.28], [r, r + 0.04], { mat: MAT.steel, ...d }));
  for (const i of [0, 1]) for (const j of [0, 1, 2]) list.push(...s.box([0.56 + i * 0.54, 1.03 + i * 0.54], [0.57, 0.84], [-0.76 + j * 0.52, -0.31 + j * 0.52], { mat: MAT.battery, seed: i * 3 + j, ...d }), ...s.box([0.56 + i * 0.54, 1.03 + i * 0.54], [0.845, 0.9], [-0.76 + j * 0.52, -0.31 + j * 0.52], { mat: MAT.rim, seed: i * 3 + j, ...d }));
  return list;
}

/** Everything solid on the farm but the glass. */
export const buildParts = (): Patch[] => [...TABLES.flatMap((t, i) => table(t, i * 11)), ...power(), ...trailer()];

/** The glass, panel by panel: where it lies on its table, which row and table it is of, and its way out. */
export type Glass = { position: Float32Array; normal: Float32Array; pane: Float32Array; seen: Float32Array; index: Uint32Array };
export function buildGlass(seenAt: (x: number, z: number) => number): Glass {
  const [ni, nj] = [27, 2];
  const each = (ni + 1) * (nj + 1);
  const n = TABLES.length * each;
  const glass: Glass = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), pane: new Float32Array(n * 4), seen: new Float32Array(n), index: new Uint32Array(TABLES.length * ni * nj * 6) };
  let [k, w] = [0, 0];
  for (const t of TABLES) {
    const out = less(placeOn(t, 0, 0, 1), placeOn(t, 0, 0));
    for (let i = 0; i <= ni; i++) {
      for (let j = 0; j <= nj; j++, k++) {
        const [s, q] = [i * PANEL.wide, j * PANEL.long];
        const at = placeOn(t, s, q);
        glass.position.set(at, k * 3);
        glass.normal.set(out, k * 3);
        glass.pane.set([s, q, t.row, t.at], k * 4);
        glass.seen[k] = seenAt(at[0], at[2]);
        if (!i || !j) continue;
        glass.index.set([k - nj - 2, k - nj - 1, k, k - nj - 2, k, k - 1], w);
        w += 6;
      }
    }
  }
  return glass;
}
