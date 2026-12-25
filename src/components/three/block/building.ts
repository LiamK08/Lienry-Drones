import { seeded } from "../survey/random";
import type { P2, P3 } from "../survey/shapes";
import { BALCONIES, GROUND, WALLS, cells, type Opening, type Side, type Wall } from "./plan";
import { DOCK, PANELS, UNITS } from "./roof";
import { FLOORS, G0, OUTLINE, PARAPET, PLANTERS, ROOF, STOREY, TREES, groundAt, toFrame } from "./site";

/**
 * The building itself, face by face: every wall, reveal, frame, slab, soffit and rail at its true size, and what stands
 * on the roof. It is one list of flat patches in the building's own frame (u, y, v), which the mesh, the points of the
 * scan and what the pointer finds are all made from.
 */
export const MAT = { brick: 0, render: 1, frame: 2, tile: 3, roof: 4, paving: 5, unit: 6, grille: 7, cells: 8, stone: 9, plant: 10, rail: 11, pot: 12, dock: 13, bed: 14, cap: 15, bark: 16 } as const;

/** A flat patch: from a corner along two ways, cut into `n` pieces each. It faces `up` × `along`. */
export type Patch = { o: P3; e: P3; f: P3; n: [number, number]; mat: number; side: number; floor: number; seed: number; /** How many points the scan leaves on it, 1 for a wall. */ dense: number };
/** One window's glass: its foot at one end, the way along it, its size and what is behind it. */
export type Pane = { o: P3; way: P2; wide: number; high: number; side: Side; floor: number; seed: number; kind: number; panes: number };
/** One side of a balcony's rail. */
export type Rail = { a: P3; b: P3; side: Side; floor: number };
/** Where water has run down: from its top edge, along and down. */
export type Streak = { o: P3; way: P2; wide: number; long: number; side: Side; floor: number; seed: number; heavy: number };
export type Shape = { patches: Patch[]; panes: Pane[]; rails: Rail[]; streaks: Streak[] };

/** The pieces a wall is cut into, so the light can change along it. */
const STEP = 0.56;
const BAND = 0.3;
const BACK = 0.13;
const LAP = 0.0025;
const OUT: Record<Side, P2> = { 0: [0, -1], 1: [1, 0], 2: [0, 1], 3: [-1, 0] };
const KINDS = { window: 0, door: 1, stair: 2, lobby: 3 } as const;

export function buildShape(): Shape {
  const patches: Patch[] = [];
  const panes: Pane[] = [];
  const rails: Rail[] = [];
  const streaks: Streak[] = [];
  const rnd = seeded(23);

  let [side, floor, seed] = [0, 0, 0];
  const patch = (o: P3, e: P3, f: P3, mat: number, { step = STEP, dense = 1 }: { step?: number; dense?: number } = {}) => {
    const n = (v: P3): number => Math.max(1, Math.ceil(Math.hypot(...v) / step - 0.02));
    patches.push({ o, e, f, n: [n(e), n(f)], mat, side, floor, seed, dense });
  };
  /** A box: `of` leaves faces out (bottom, top, and the four sides). */
  const box = ([u0, u1]: P2, [y0, y1]: P2, [v0, v1]: P2, mat: number, { step = STEP, dense = 1, top = mat, bottom = false }: { step?: number; dense?: number; top?: number; bottom?: boolean } = {}) => {
    const [du, dy, dv] = [u1 - u0, y1 - y0, v1 - v0];
    const at = { step, dense };
    patch([u0, y1, v0], [0, 0, dv], [du, 0, 0], top, at);
    if (bottom) patch([u0, y0, v0], [du, 0, 0], [0, 0, dv], mat, at);
    patch([u0, y0, v0], [0, dy, 0], [du, 0, 0], mat, at);
    patch([u1, y0, v0], [0, dy, 0], [0, 0, dv], mat, at);
    patch([u1, y0, v1], [0, dy, 0], [-du, 0, 0], mat, at);
    patch([u0, y0, v1], [0, dy, 0], [0, 0, -dv], mat, at);
  };

  /* ---- the walls, floor by floor ---- */

  const wall = ({ a, b, side: s, in: inside, open }: Wall, k: number) => {
    side = s;
    const [du, dv] = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nu, nv] = OUT[s];
    const base = G0 + k * STOREY;
    // Each wall runs from behind one band to behind the next.
    const tidy = (n: number) => Math.round(n * 1000) / 1000;
    const foot = tidy(base - (k ? 0.03 : 0.5));
    const head = tidy(base + STOREY - BAND + 0.02);
    const mat = inside ? MAT.render : k ? MAT.brick : MAT.stone;
    const at = (along: number, y: number, back = 0): P3 => [a[0] + du * along - nu * back, y, a[1] + dv * along - nv * back];
    const way = (l: number): P3 => [du * l, 0, dv * l];
    const inner = (back: number): P3 => [-nu * back, 0, -nv * back];
    const cuts = open.map((o) => {
      const [p, q] = du ? [(o.from - a[0]) * du, (o.to - a[0]) * du] : [(o.from - a[1]) * dv, (o.to - a[1]) * dv];
      return { ...o, p: Math.min(p, q), q: Math.max(p, q) };
    });
    const lines = (list: number[]) => [...new Set(list.map(tidy))].sort((m, n) => m - n);
    const ss = lines([0, long, ...cuts.flatMap((o) => [o.p, o.q])]);
    const ys = lines([foot, head, ...cuts.flatMap((o) => [base + o.sill, base + o.head])]).filter((y) => y >= foot && y <= head);
    for (let i = 1; i < ss.length; i++) {
      for (let j = 1; j < ys.length; j++) {
        const [s0, s1, y0, y1] = [ss[i - 1], ss[i], ys[j - 1], ys[j]];
        const [ms, my] = [(s0 + s1) / 2, (y0 + y1) / 2];
        if (cuts.some((o) => ms > o.p && ms < o.q && my > base + o.sill && my < base + o.head)) continue;
        patch(at(s0, y0), [0, y1 - y0, 0], way(s1 - s0), mat);
      }
    }
    for (const o of cuts) opening(o, k, { at, way, inner, base, mat });
  };

  type Frame = { at: (along: number, y: number, back?: number) => P3; way: (l: number) => P3; inner: (back: number) => P3; base: number; mat: number };
  const opening = (o: Opening & { p: number; q: number }, k: number, { at, way, inner, base, mat }: Frame) => {
    const [y0, y1] = [base + o.sill, base + o.head];
    const [wide, high] = [o.q - o.p, y1 - y0];
    const s = side as Side;
    const thin = { step: 1.2, dense: 0.6 };
    // The reveals, and a sill of metal that stands a little out of the wall.
    patch(at(o.p, y0), [0, high, 0], inner(BACK), mat, thin);
    patch(at(o.q, y0, BACK), [0, high, 0], inner(-BACK), mat, thin);
    patch(at(o.p, y1, BACK), inner(-BACK), way(wide), mat, thin);
    if (o.kind === "window") {
      patch(at(o.p - 0.04, y0 - 0.05, -0.045), [0, 0.05, 0], way(wide + 0.08), MAT.cap, thin);
      patch(at(o.p - 0.04, y0, -0.045), inner(BACK + 0.045), way(wide + 0.08), MAT.cap, thin);
      patch(at(o.p - 0.04, y0 - 0.05), inner(-0.045), way(wide + 0.08), MAT.cap, thin);
    } else patch(at(o.p, y0), inner(BACK), way(wide), MAT.cap, thin);
    // The frame round it and between its panes, a hand's width deep.
    const f = o.kind === "door" || o.kind === "lobby" ? 0.065 : 0.05;
    const deep = 0.05;
    const bar = (s0: number, s1: number, b0: number, b1: number, hang = false) => {
      patch(at(s0, b0, BACK - deep), [0, b1 - b0, 0], way(s1 - s0), MAT.frame, { step: 3, dense: 0.8 });
      if (hang) return;
      patch(at(s0, b0, BACK), [0, b1 - b0, 0], inner(-deep), MAT.frame, { step: 3, dense: 0 });
      patch(at(s1, b0, BACK - deep), [0, b1 - b0, 0], inner(deep), MAT.frame, { step: 3, dense: 0 });
    };
    bar(o.p, o.p + f, y0, y1);
    bar(o.q - f, o.q, y0, y1);
    bar(o.p + f, o.q - f, y0, y0 + f, true);
    patch(at(o.p + f, y0 + f, BACK - deep), inner(deep), way(wide - 2 * f), MAT.frame, { step: 3, dense: 0 });
    bar(o.p + f, o.q - f, y1 - f, y1, true);
    for (let i = 1; i < o.panes; i++) bar(o.p + (wide * i) / o.panes - f * 0.42, o.p + (wide * i) / o.panes + f * 0.42, y0 + f, y1 - f);
    const seeds = Math.floor(rnd() * 255);
    panes.push({ o: at(o.p + f, y0 + f, BACK - 0.012), way: [way(1)[0], way(1)[2]], wide: wide - 2 * f, high: high - 2 * f, side: s, floor: k, seed: seeds, kind: KINDS[o.kind], panes: o.panes });
    // Water leaves a sill at its two ends.
    if (o.kind === "window") {
      for (const end of [o.p - 0.1, o.q - 0.16]) {
        const long = Math.min(o.sill - 0.08 + (k ? 0 : 0.2), 0.55 + rnd() * 0.75);
        streaks.push({ o: at(end, y0 - 0.05, -0.006), way: [way(1)[0], way(1)[2]], wide: 0.26, long, side: s, floor: k, seed: Math.floor(rnd() * 255), heavy: 0.35 + rnd() * 0.65 });
      }
    }
  };

  /** The outline with every side a little way out. */
  const ringOut = (by: number): { a: P2; b: P2; side: Side }[] => OUTLINE.map((a, i) => {
    const n = OUTLINE.length;
    const b = OUTLINE[(i + 1) % n];
    const sideOf = (p: P2, q: P2): Side => (q[0] > p[0] ? 0 : q[1] > p[1] ? 1 : q[0] < p[0] ? 2 : 3);
    const [was, now, next] = [sideOf(OUTLINE[(i + n - 1) % n], a), sideOf(a, b), sideOf(b, OUTLINE[(i + 2) % n])];
    const move = (p: P2, one: Side, two: Side): P2 => [p[0] + (OUT[one][0] + OUT[two][0]) * by, p[1] + (OUT[one][1] + OUT[two][1]) * by];
    return { a: move(a, was, now), b: move(b, now, next), side: now };
  });
  /** A band round the whole building from one height to another, standing out by a little, with its top and its foot. */
  const band = (y0: number, y1: number, by: number, mat: number, { step = STEP, back = by }: { step?: number; back?: number } = {}) => {
    const [out, inn] = [ringOut(by), ringOut(by - back)];
    out.forEach(({ a, b, side: s }, i) => {
      side = s;
      const [p, q] = [inn[i].a, inn[i].b];
      const [mu, mv] = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
      // Top and foot, a strip each: at a corner those along u carry it, and those along v stop short of it.
      const [on, off] = [a, b].map((at, k) => {
        const [one, two] = [at[0] * mu + at[1] * mv, [p, q][k][0] * mu + [p, q][k][1] * mv];
        return k === (mu ? 0 : 1) ? Math.min(one, two) : Math.max(one, two);
      });
      const from: P2 = mu ? [on * mu, a[1]] : [a[0], on * mv];
      patch([a[0], y0, a[1]], [0, y1 - y0, 0], [b[0] - a[0], 0, b[1] - a[1]], mat, { step });
      if (!back) return;
      const long = off - on;
      patch([from[0], y1, from[1]], [-OUT[s][0] * back, 0, -OUT[s][1] * back], [mu * long, 0, mv * long], mat, { step: 1.2, dense: 0.6 });
      patch([from[0] - OUT[s][0] * back, y0, from[1] - OUT[s][1] * back], [OUT[s][0] * back, 0, OUT[s][1] * back], [mu * long, 0, mv * long], mat, { step: 1.2, dense: 0 });
    });
  };

  for (let k = 0; k < FLOORS; k++) {
    floor = k;
    for (const one of k ? WALLS : GROUND) {
      seed = Math.floor(rnd() * 255);
      wall(one, k);
    }
    seed = 0;
    const base = G0 + k * STOREY;
    // The slab over this floor shows as a band of render all the way round.
    band(base + STOREY - BAND, base + STOREY, 0.045, MAT.render, { back: 0.05 });
    BALCONIES.forEach(({ u, v, open }) => {
      side = 4;
      // On the ground it lies a little over the lawn.
      const y = base + (k ? 0.003 : 0.05);
      patch([u[0], y, v[0]], [0, 0, v[1] - v[0]], [u[1] - u[0], 0, 0], MAT.tile, { step: 0.5 });
      patch([u[0], base + STOREY - BAND + 0.01, v[0]], [u[1] - u[0], 0, 0], [0, 0, v[1] - v[0]], MAT.render, { step: 0.5, dense: 0.35 });
      if (!k) return;
      for (const [a, b, s] of open) {
        side = s;
        rails.push({ a: [a[0], base, a[1]], b: [b[0], base, b[1]], side: s, floor: k });
        const [nu, nv] = OUT[s];
        const [lo, hi]: [P2, P2] = [[Math.min(a[0], b[0]), Math.min(a[1], b[1])], [Math.max(a[0], b[0]), Math.max(a[1], b[1])]];
        // The top rail and the channel the glass stands in, just inside the slab's edge.
        const strip = (y0: number, y1: number, i0: number, i1: number) => {
          const of = (n: number, l: number, h: number): P2 => (n > 0 ? [h - i1, h - i0] : n < 0 ? [l + i0, l + i1] : [l + (n ? 0 : 0.03), h - 0.03]);
          box(of(nu, lo[0], hi[0]), [y0, y1], of(nv, lo[1], hi[1]), MAT.rail, { step: 1.4, dense: 2.4, bottom: true });
        };
        strip(base + 1.04, base + 1.085, 0.03, 0.09);
        strip(base - 0.01, base + 0.1, 0.035, 0.085);
        // A slab's edge drips.
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let i = 0, n = Math.round(long / 1.1); i < n; i++) {
          const wide = 0.12 + rnd() * rnd() * 1.1;
          const s0 = rnd() * (long - wide);
          const way: P2 = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
          streaks.push({ o: [a[0] + way[0] * s0 + nu * 0.051, base - 0.03, a[1] + way[1] * s0 + nv * 0.051], way, wide, long: BAND - 0.03, side: s, floor: k, seed: Math.floor(rnd() * 255), heavy: 0.12 + rnd() * 0.45 });
        }
      }
    });
  }
  // Below the bands the water carries on down the brick.
  for (let k = 1; k < FLOORS; k++) {
    for (const { a, b, side: s, in: inside, open } of WALLS) {
      if (inside) continue;
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const way: P2 = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
      for (let i = 0, n = Math.round(long * 0.55); i < n; i++) {
        const s0 = rnd() * (long - 0.5);
        const u = a[0] + way[0] * s0;
        const v = a[1] + way[1] * s0;
        const wide = 0.2 + rnd() * 0.45;
        const along = way[0] ? [Math.min(u, u + way[0] * wide), Math.max(u, u + way[0] * wide)] : [Math.min(v, v + way[1] * wide), Math.max(v, v + way[1] * wide)];
        const over = open.some((o) => along[1] > o.from - 0.05 && along[0] < o.to + 0.05);
        streaks.push({ o: [u + OUT[s][0] * 0.006, G0 + (k + 1) * STOREY - BAND, v + OUT[s][1] * 0.006], way, wide, long: over ? 0.16 : 0.5 + rnd() * rnd() * 2, side: s, floor: k, seed: Math.floor(rnd() * 255), heavy: (k === FLOORS - 1 ? 0.55 : 0.2) + rnd() * 0.4 });
      }
    }
  }

  /* ---- the ground round it ---- */

  floor = 0;
  side = 4;
  seed = 0;
  // A path of pavers all the way round, and a bed along the walls toward the street.
  for (const { a, b, side: s } of ringOut(0)) {
    const [nu, nv] = OUT[s];
    const [lo, hi]: [P2, P2] = [[Math.min(a[0], b[0]), Math.min(a[1], b[1])], [Math.max(a[0], b[0]), Math.max(a[1], b[1])]];
    const wide = 1.15;
    const u: P2 = nu > 0 ? [hi[0], hi[0] + wide] : nu < 0 ? [lo[0] - wide, lo[0]] : [lo[0], hi[0]];
    const v: P2 = nv > 0 ? [hi[1], hi[1] + wide] : nv < 0 ? [lo[1] - wide, lo[1]] : [lo[1], hi[1]];
    patch([u[0], G0 + 0.045, v[0]], [0, 0, v[1] - v[0]], [u[1] - u[0], 0, 0], MAT.paving, { step: 0.4 });
  }
  // The way in: a thin roof on one post, two steps and the path to the drive.
  box([5.5, 7.75], [G0 + 2.68, G0 + 2.86], [1.95, 5.5], MAT.frame, { step: 0.5, bottom: true });
  box([7.5, 7.62], [G0, G0 + 2.68], [5.2, 5.32], MAT.frame, { step: 0.7 });
  box([5.45, 7.4], [G0 + 0.03, G0 + 0.1], [2.05, 5.3], MAT.paving, { step: 0.4 });
  box([8.1, 10.7], [G0 - 0.1, G0 + 0.42], [2.25, 2.85], MAT.pot, { step: 0.5, top: MAT.bed });
  for (const { u, v, floor: k, r } of PLANTERS) {
    floor = k;
    const y = G0 + k * STOREY + 0.02;
    box([u - r * 0.72, u + r * 0.72], [y, y + 0.44], [v - r * 0.72, v + r * 0.72], MAT.pot, { step: 0.5, top: MAT.bed });
  }

  // The trunks, up into the leaves.
  floor = 0;
  for (const tree of TREES) {
    if (tree.full) continue;
    const [u, v] = toFrame(tree.x, tree.z);
    const thick = 0.05 + tree.h * 0.0125;
    const [y, up] = [groundAt(tree.x, tree.z) - 0.2, tree.h * 0.5];
    const ring = Array.from({ length: 7 }, (_, i): P2 => [u - Math.cos((i * Math.PI * 2) / 7) * thick, v + Math.sin((i * Math.PI * 2) / 7) * thick]);
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % 7];
      patch([a[0], y, a[1]], [0, up, 0], [b[0] - a[0], 0, b[1] - a[1]], MAT.bark, { step: 1.5, dense: 1 });
    });
  }

  /* ---- the roof ---- */

  floor = FLOORS;
  const T = 0.24;
  const top = ROOF + PARAPET;
  // The parapet: brick outside, render inside, and a metal cap over both.
  ringOut(0).forEach(({ a, b, side: s }) => {
    side = s;
    patch([a[0], ROOF, a[1]], [0, PARAPET - 0.05, 0], [b[0] - a[0], 0, b[1] - a[1]], MAT.brick);
  });
  ringOut(-T).forEach(({ a, b, side: s }) => {
    side = ((s + 2) % 4) as Side;
    patch([b[0], ROOF, b[1]], [0, PARAPET - 0.05, 0], [a[0] - b[0], 0, a[1] - b[1]], MAT.render, { dense: 0.7 });
  });
  band(top - 0.07, top, 0.035, MAT.cap, { step: 1.2, back: T + 0.07 });
  ringOut(-T - 0.035).forEach(({ a, b }) => patch([b[0], top - 0.07, b[1]], [0, 0.07, 0], [a[0] - b[0], 0, a[1] - b[1]], MAT.cap, { step: 1.4, dense: 0 }));
  side = 4;
  const inside = (u: number, v: number) => {
    let is = false;
    for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) if (OUTLINE[i][1] > v !== OUTLINE[j][1] > v && u < ((OUTLINE[j][0] - OUTLINE[i][0]) * (v - OUTLINE[i][1])) / (OUTLINE[j][1] - OUTLINE[i][1]) + OUTLINE[i][0]) is = !is;
    return is;
  };
  for (const { u, v } of cells(inside)) patch([u[0], ROOF + 0.06, v[0]], [0, 0, v[1] - v[0]], [u[1] - u[0], 0, 0], MAT.roof, { step: 0.5 });

  // The lift room.
  const LIFT = { u: [-2.7, 4.7] as P2, v: [-2, 3.2] as P2, high: 2.85 };
  box(LIFT.u, [ROOF, ROOF + LIFT.high], LIFT.v, MAT.plant, { step: 0.5, top: MAT.roof });
  box([LIFT.u[0] - 0.05, LIFT.u[1] + 0.05], [ROOF + LIFT.high, ROOF + LIFT.high + 0.12], [LIFT.v[0] - 0.05, LIFT.v[1] + 0.05], MAT.cap, { step: 0.8, top: MAT.plant });
  box([4.7, 4.74], [ROOF + 0.12, ROOF + 2.2], [-0.4, 0.55], MAT.frame, { step: 1.4 });
  box([1.2, 2.9], [ROOF + 1.5, ROOF + 2.3], [3.2, 3.24], MAT.grille, { step: 1.4 });
  // The air conditioning: two rows of units on rails, each with its fan on top.
  for (let i = 0; i < UNITS.count; i++) {
    for (const v of UNITS.v) {
      const u = UNITS.u + i * UNITS.step;
      seed = Math.floor(rnd() * 255);
      box([u, u + UNITS.wide], [ROOF + 0.2, ROOF + 1.32], [v, v + UNITS.deep], MAT.unit, { step: 0.6, top: MAT.grille, dense: 1.3 });
    }
  }
  seed = 0;
  for (const v of [-5.25, -4.75, -3.05, -2.55]) box([-12.6, -6.55], [ROOF + 0.07, ROOF + 0.2], [v, v + 0.09], MAT.rail, { step: 2.4 });
  box([-6.3, -6.05], [ROOF + 0.07, ROOF + 0.32], [-5.6, -1.4], MAT.unit, { step: 1.2 });
  box([-6.3, -2.7], [ROOF + 0.07, ROOF + 0.32], [-1.65, -1.4], MAT.unit, { step: 1.2 });
  // The solar panels: four rows, each tipped toward the morning.
  for (let r = 0; r < PANELS.rows; r++) {
    const u0 = PANELS.u + r * PANELS.step[0];
    for (let i = 0; i < PANELS.each; i++) {
      const v0 = PANELS.v + i * PANELS.step[1];
      const { long: run, up } = PANELS;
      seed = Math.floor(rnd() * 255);
      patch([u0, ROOF + 0.24 + up, v0], [0, 0, PANELS.wide], [run, -up, 0], MAT.cells, { step: 1.8, dense: 0.8 });
      patch([u0, ROOF + 0.2 + up, v0 + PANELS.wide], [0, 0, -PANELS.wide], [run, -up, 0], MAT.rail, { step: 1.8, dense: 0 });
      patch([u0, ROOF + 0.2 + up, v0 + PANELS.wide], [0, 0.04, 0], [0, 0, -PANELS.wide], MAT.rail, { step: 1.8, dense: 0 });
      patch([u0 + run, ROOF + 0.2, v0], [0, 0.04, 0], [0, 0, PANELS.wide], MAT.rail, { step: 1.8, dense: 0 });
    }
    seed = 0;
    for (const v of [-5.7, 0.2]) {
      box([u0 + 0.1, u0 + 0.16], [ROOF + 0.07, ROOF + 0.5], [v, v + 0.06], MAT.rail, { step: 2, dense: 0 });
      box([u0 + 1.5, u0 + 1.56], [ROOF + 0.07, ROOF + 0.24], [v, v + 0.06], MAT.rail, { step: 2, dense: 0 });
    }
  }
  // Vents and a hatch.
  for (const [u, v] of [[-3.4, -5.6], [4.9, 6.2], [-0.8, 12.8], [-10.8, 0.9]] as P2[]) box([u, u + 0.24], [ROOF, ROOF + 0.5], [v, v + 0.24], MAT.unit, { step: 1 });
  box([3.2, 4.4], [ROOF, ROOF + 0.34], [11.8, 12.8], MAT.unit, { step: 0.8 });
  // The dock: a low deck the drone stands on, its cabinet with the hose's reel, and the pipe that feeds it.
  box([...DOCK.u], [ROOF + 0.14, ROOF + 0.32], [...DOCK.v], MAT.dock, { step: 0.5, dense: 1.4 });
  box([-2.5, -1.1], [ROOF + 0.1, ROOF + 1.25], [9.5, 11.5], MAT.unit, { step: 0.5, dense: 1.4 });
  box([-2.0, -1.88], [ROOF + 0.07, ROOF + 0.15], [3.2, 9.5], MAT.rail, { step: 1.6 });
  return { patches, panes, rails, streaks };
}

export type Mesh3 = { position: Float32Array; normal: Int8Array; look: Uint8Array; seen: Float32Array; /** Where each corner's daylight is measured: a little off its face, toward the middle of it. */ probe: Float32Array; index: Uint32Array };
/** A patch's own way out. */
export function facing({ e, f }: Pick<Patch, "e" | "f">): P3 {
  const n: P3 = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  const l = Math.hypot(...n);
  return [n[0] / l, n[1] / l, n[2] / l];
}

/** The patches as one mesh. `world`: from the building's frame; `seenAt`: when the scan finds a place on a floor. */
export function meshOfShape({ patches }: Shape, world: (u: number, v: number) => P2, seenAt: (x: number, y: number, z: number) => number): Mesh3 {
  const count = patches.reduce((s, p) => s + (p.n[0] + 1) * (p.n[1] + 1), 0);
  const faces = patches.reduce((s, p) => s + p.n[0] * p.n[1], 0);
  const [position, normal, look, seen, probe, index] = [new Float32Array(count * 3), new Int8Array(count * 4), new Uint8Array(count * 4), new Float32Array(count), new Float32Array(count * 3), new Uint32Array(faces * 6)];
  let k = 0;
  let w = 0;
  for (const p of patches) {
    const [ni, nj] = p.n;
    const n = facing(p);
    // Each patch laps its neighbours by a hair, so no light shows through where their pieces do not line up.
    const [li, lj] = [LAP / Math.hypot(...p.e), LAP / Math.hypot(...p.f)];
    for (let i = 0; i <= ni; i++) {
      for (let j = 0; j <= nj; j++) {
        const [si, sj] = [i / ni + (i === ni ? li : i ? 0 : -li), j / nj + (j === nj ? lj : j ? 0 : -lj)];
        const at = [0, 1, 2].map((a) => p.o[a] + p.e[a] * si + p.f[a] * sj);
        // Off the face, and in from its edges.
        const [pi, pj] = [Math.min(Math.max(i / ni, 0.07 / Math.hypot(...p.e)), 1 - 0.07 / Math.hypot(...p.e)), Math.min(Math.max(j / nj, 0.07 / Math.hypot(...p.f)), 1 - 0.07 / Math.hypot(...p.f))].map((s) => (s > 0 && s < 1 ? s : 0.5));
        const off = [0, 1, 2].map((a) => p.o[a] + p.e[a] * pi + p.f[a] * pj + n[a] * 0.06);
        const [x, z] = world(at[0], at[2]);
        const [bx, bz] = world(off[0], off[2]);
        position.set([x, at[1], z], k * 3);
        probe.set([bx, off[1], bz], k * 3);
        normal.set([n[0] * 127, n[1] * 127, n[2] * 127, 0], k * 4);
        look.set([p.mat, p.side, p.floor, p.seed], k * 4);
        // A face belongs to its own floor, to the last centimetre.
        const low = G0 + p.floor * STOREY + 0.01;
        seen[k] = seenAt(x, Math.max(low, p.floor < FLOORS ? Math.min(at[1], low + STOREY - 0.02) : at[1]), z);
        if (i && j) {
          index.set([k - nj - 2, k, k - nj - 1, k - nj - 2, k - 1, k], w);
          w += 6;
        }
        k++;
      }
    }
  }
  return { position, normal, look, seen, probe, index };
}
