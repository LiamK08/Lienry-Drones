import type { Patch } from "./patches";
import type { P2, P3 } from "./shapes";

/**
 * The trailer we come with, as flat patches at its true size, and the few shapes it is made from. The scenes share it:
 * each says where it stands, which way it is drawn and what number each of its materials has in the scene's own shader.
 */
export type TrailerPart = "rim" | "steel" | "rubber" | "board" | "hose" | "battery" | "plate" | "pump" | "hub";
/** The reel on the trailer, where the hose starts: how far along it, and how high its axle is. */
export const REEL = { along: -0.95, up: 1.12 } as const;

const plus = (a: P3, b: P3, k = 1): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const times = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k];
export const less = (a: P3, b: P3): P3 => plus(a, b, -1);
const long = (a: P3) => Math.hypot(...a);

type Make = { mat: number; dense?: number; /** How finely its faces are cut along e, f and g. */ cut?: P3; /** The faces that are left out, by the side they are on. */ skip?: string; seed?: number };
/** A box from a corner along three ways, which turn as x, y and z do. Its sides: e, f and g, and E, F and G across from them. */
export function box(o: P3, e: P3, f: P3, g: P3, { mat, dense = 1, cut = [1, 1, 1], skip = "", seed = 0 }: Make): Patch[] {
  const patch = (name: string, at: P3, a: P3, b: P3, n: [number, number]): Patch[] => (skip.includes(name) ? [] : [{ o: at, e: a, f: b, n, mat, side: 0, floor: 0, seed, dense }]);
  return [
    ...patch("g", o, f, e, [cut[1], cut[0]]), ...patch("G", plus(o, g), e, f, [cut[0], cut[1]]),
    ...patch("f", o, e, g, [cut[0], cut[2]]), ...patch("F", plus(o, f), g, e, [cut[2], cut[0]]),
    ...patch("e", o, g, f, [cut[2], cut[1]]), ...patch("E", plus(o, e), f, g, [cut[1], cut[2]]),
  ];
}
/** A beam between two places, of one width and height, as upright as it can stand. */
export function beam(a: P3, b: P3, wide: number, high: number, make: Make): Patch[] {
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

/** Boxes on a frame of its own: along it, up, and to its right. */
export function stand(at: P2, way: P2, foot: number) {
  const right: P2 = [-way[1], way[0]];
  const place = (a: number, y: number, r: number): P3 => [at[0] + way[0] * a + right[0] * r, foot + y, at[1] + way[1] * a + right[1] * r];
  return {
    place,
    box: ([a0, a1]: P2, [y0, y1]: P2, [r0, r1]: P2, make: Make) => box(place(a0, y0, r0), [way[0] * (a1 - a0), 0, way[1] * (a1 - a0)], [0, y1 - y0, 0], [right[0] * (r1 - r0), 0, right[1] * (r1 - r0)], make),
    across: (r: number): P3 => [right[0] * r, 0, right[1] * r],
  };
}

/** The trailer we bring: the hose on its reel, the pump, and the spare batteries in their cases. */
export function buildTrailer({ at, way, foot }: { at: P2; way: P2; foot: number }, MAT: Record<TrailerPart, number>): Patch[] {
  const s = stand(at, way, foot);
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
