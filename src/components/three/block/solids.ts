import { Points, type Cloud } from "../survey/cloud";
import { clamp } from "../survey/ease";
import { canopyOf, lumpOf, scatterGarden } from "../survey/garden";
import { axis, Land } from "../survey/land";
import { seeded } from "../survey/random";
import { distanceTo, type P2, type P3 } from "../survey/shapes";
import { MAT, facing, type Shape } from "./building";
import { FLIGHT, LAPS, foundAt } from "./course";
import { cells } from "./plan";
import { FOOT, G0, HEDGES, LAND, OUTLINE, PLANTERS, STOREY, SUN, TREES, beside, groundAt, insideBlock, toFrame, toWorld } from "./site";

/** The kinds of point the shader colours. */
const KIND = { ground: 0, roof: 1, brick: 2, glass: 3, tree: 4, render: 5, metal: 6, cells: 7, stone: 8 } as const;
const OF: Record<number, number> = {
  [MAT.brick]: KIND.brick, [MAT.render]: KIND.render, [MAT.frame]: KIND.metal, [MAT.tile]: KIND.stone, [MAT.roof]: KIND.roof, [MAT.paving]: KIND.stone, [MAT.unit]: KIND.render, [MAT.grille]: KIND.metal,
  [MAT.cells]: KIND.cells, [MAT.stone]: KIND.metal, [MAT.plant]: KIND.metal, [MAT.rail]: KIND.render, [MAT.pot]: KIND.stone, [MAT.dock]: KIND.render, [MAT.bed]: KIND.stone, [MAT.cap]: KIND.metal, [MAT.bark]: KIND.tree,
};
/** What a pane sends back: a real LiDAR's light goes mostly through it. */
const GLASS = 0.055;

export const landOf = (density: number) => {
  const fine = density < 1 ? 0.8 : 0.55;
  return Land.of(axis(LAND.x0, -34, 25, LAND.x1, fine), axis(LAND.z0, -28, 27, LAND.z1, fine), groundAt);
};
const [toU, toUp, toV] = (() => {
  const [u, v] = toFrame(SUN[0], SUN[2]);
  return [u, SUN[1], v];
})();

/** Every point of the scan, floor by floor. */
export function buildCloud(land: Land, shape: Shape, density: number): Cloud {
  let tree = false;
  const points = new Points(land, (x, y, z) => (tree ? FLIGHT.seenAt(x, z, 0) + 0.03 * Math.max(0, y - G0) : foundAt(x, y, z)));
  const { rnd } = points;
  const gap = 0.119 / Math.sqrt(density);
  const under = beside(0.05);
  for (const p of shape.patches) {
    if (!p.dense) continue;
    const n = facing(p);
    const [le, lf] = [Math.hypot(...p.e), Math.hypot(...p.f)];
    const many = (le * lf * p.dense) / (gap * gap);
    const count = Math.floor(many) + (rnd() < many % 1 ? 1 : 0);
    const light = 0.6 + 0.42 * Math.max(0, n[0] * toU + n[1] * toUp + n[2] * toV) + (n[1] < -0.5 ? -0.16 : 0);
    const [a0, b0] = [rnd(), rnd()];
    // Spread evenly without rows, so a wall never looks like it has a pattern.
    const thin = Math.min(le, lf) < gap * 4;
    for (let i = 0; i < count; i++) {
      // On a strip they are strung out along it by chance, or they would stand like the teeth of a comb.
      const s = thin ? rnd() : clamp(((a0 + i * 0.7548776662) % 1) + ((rnd() - 0.5) * gap * 1.5) / le);
      const t = thin ? rnd() : clamp(((b0 + i * 0.569840291) % 1) + ((rnd() - 0.5) * gap * 1.5) / lf);
      const [u, y, v] = [0, 1, 2].map((k) => p.o[k] + p.e[k] * s + p.f[k] * t + n[k] * (0.02 + rnd() * 0.02));
      const [x, z] = toWorld(u, v);
      // It is a little darker up under each slab.
      const low = 1 - 0.2 * Math.max(0, 1 - (STOREY - 0.3 - ((((y - G0) % STOREY) + STOREY) % STOREY)) / 0.7) * (p.mat === MAT.brick || p.mat === MAT.render ? 1 : 0);
      points.put(x, y, z, OF[p.mat], light * (n[1] > 0.5 ? 1 : low));
    }
  }
  for (const pane of shape.panes) {
    const count = Math.round((pane.wide * pane.high * GLASS * 2.2) / (gap * gap));
    for (let i = 0; i < count; i++) {
      if (rnd() > 0.45) continue;
      const s = rnd() * pane.wide;
      const [x, z] = toWorld(pane.o[0] + pane.way[0] * s, pane.o[2] + pane.way[1] * s);
      points.put(x, pane.o[1] + rnd() * pane.high, z, KIND.glass, 0.9 + rnd() * 0.3);
    }
  }
  for (const { a, b } of shape.rails) {
    const long = Math.hypot(b[0] - a[0], b[2] - a[2]);
    for (let i = 0, n = Math.round((long * 0.95 * 0.1) / (gap * gap)); i < n; i++) {
      const s = rnd();
      const [x, z] = toWorld(a[0] + (b[0] - a[0]) * s, a[2] + (b[2] - a[2]) * s);
      points.put(x, a[1] + 0.12 + rnd() * 0.9, z, KIND.glass, 1.1);
    }
  }
  tree = true;
  scatterGarden(points, land, density, KIND.tree, { trees: TREES.slice(0, -PLANTERS.length), hedges: HEDGES, sun: SUN, clear: (x, z) => insideBlock(x, z, 0.4) && distanceTo(FOOT, x, z) > 0.5 });
  tree = false;
  for (const p of TREES.slice(-PLANTERS.length)) {
    const foot = G0 + (p.up ?? 0);
    for (let i = 0; i < 90 * density; i++) {
      const [turn, up] = [rnd() * 6.283, rnd() * 2 - 0.7];
      const flat = Math.sqrt(Math.max(0, 1 - Math.min(1, up * up)));
      points.put(p.x + Math.cos(turn) * flat * p.r, foot + p.h * 0.5 + up * p.h * 0.4, p.z + Math.sin(turn) * flat * p.r, KIND.tree, 0.9);
    }
  }
  // The ground, inside the border only.
  const g = 0.29 / Math.sqrt(density);
  for (let x = -33; x < 24; x += g) {
    for (let z = -26; z < 25; z += g) {
      const px = x + (rnd() - 0.5) * g * 0.8;
      const pz = z + (rnd() - 0.5) * g * 0.8;
      if (!insideBlock(px, pz, 0) || distanceTo(under, px, pz) < 1.1) continue;
      points.put(px, land.at(px, pz) + 0.05, pz, KIND.ground, 1);
    }
  }
  return points.done();
}

/** Numbers for the faces the shader draws that are not part of the building's one mesh. */
export type Faces = {
  glass: Sheet;
  rail: Sheet;
  streak: Sheet;
  cap: { position: Float32Array; seen: Float32Array };
  leaves: Leafage;
};
/** Sprays of leaves on every canopy and hedge: the middle of each, its corners from there, the way out of the canopy, and its place in the picture of a spray with a chance of its own. */
export type Leafage = { position: Float32Array; corner: Float32Array; out: Float32Array; spray: Float32Array; seen: Float32Array; index: Uint32Array };
type Sheet = { position: Float32Array; normal: Int8Array; pane: Float32Array; look: Uint8Array; seen: Float32Array; index: Uint32Array };

function sheet(list: { o: P3; way: P2; wide: number; high: number; n: P2; look?: [number, number, number, number]; pane?: (s: number, t: number) => [number, number, number, number]; /** From the top down. */ hang?: boolean }[]): Sheet {
  const n = list.length * 4;
  const out: Sheet = { position: new Float32Array(n * 3), normal: new Int8Array(n * 4), pane: new Float32Array(n * 4), look: new Uint8Array(n * 4), seen: new Float32Array(n), index: new Uint32Array(list.length * 6) };
  list.forEach((q, i) => {
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([s, t], c) => {
      const k = i * 4 + c;
      const [x, z] = toWorld(q.o[0] + q.way[0] * q.wide * s, q.o[2] + q.way[1] * q.wide * s);
      const y = q.o[1] + (q.hang ? -1 : 1) * q.high * t;
      out.position.set([x, y, z], k * 3);
      out.normal.set([q.n[0] * 127, 0, q.n[1] * 127, 0], k * 4);
      out.pane.set(q.pane ? q.pane(s, t) : [q.wide * s, q.high * t, q.wide, q.high], k * 4);
      if (q.look) out.look.set(q.look, k * 4);
      out.seen[k] = foundAt(x, y, z);
    });
    const k = i * 4;
    out.index.set([k, k + 1, k + 2, k, k + 2, k + 3], i * 6);
  });
  return out;
}
const OUT: P2[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

function buildLeaves(land: Land, density: number): Leafage {
  const rnd = seeded(61);
  const sprays: { at: P3; out: P3; size: number; seen: number; low: number }[] = [];
  const many = density < 1 ? 0.6 : 1;
  for (const tree of TREES) {
    const { high, mid } = canopyOf(tree);
    const base = land.at(tree.x, tree.z) + (tree.up ?? 0);
    const lump = lumpOf(tree);
    const size = tree.up ? 0.24 : tree.full ? 0.5 : 0.72 + tree.r * 0.08;
    const seen = tree.up ? foundAt(tree.x, G0 + tree.up, tree.z) : FLIGHT.seenAt(tree.x, tree.z, 0);
    const n = Math.round(((12.6 * tree.r * ((tree.r + high) / 2)) / (size * size)) * 3.4 * many);
    for (let i = 0; i < n; i++) {
      const up = 1 - ((i + rnd()) / n) * (tree.full ? 1.9 : 1.78);
      const turn = i * 2.39996 + rnd() * 0.4;
      const flat = Math.sqrt(Math.max(0, 1 - up * up));
      const k = lump(turn, up) * (0.93 + rnd() * 0.13);
      const [dx, dz] = [Math.cos(turn) * flat, Math.sin(turn) * flat];
      const out: P3 = [dx / tree.r, up / high, dz / tree.r];
      const l = Math.hypot(...out);
      const at: P3 = [tree.x + dx * tree.r * k, base + mid + high * up * k, tree.z + dz * tree.r * k];
      if (!tree.up && distanceTo(FOOT, at[0], at[2]) < 0.35) continue;
      sprays.push({ at, out: [out[0] / l, out[1] / l, out[2] / l], size: size * (0.75 + rnd() * 0.5), seen, low: (1 - up) / 2 });
    }
  }
  for (const h of HEDGES) {
    const [hx, hz] = [h.to[0] - h.from[0], h.to[1] - h.from[1]];
    const long = Math.hypot(hx, hz);
    const round = h.wide + 2 * h.h;
    for (let i = 0, n = Math.round(long * round * 15 * many); i < n; i++) {
      const s = rnd() * round;
      const side = s < h.h ? -1 : s > h.h + h.wide ? 1 : ((s - h.h) / h.wide) * 2 - 1;
      const y = s < h.h ? s : s > h.h + h.wide ? round - s : h.h;
      const t = rnd();
      const x = h.from[0] + hx * t - (hz / long) * side * h.wide * 0.5;
      const z = h.from[1] + hz * t + (hx / long) * side * h.wide * 0.5;
      const top = y / h.h;
      const out: P3 = [-(hz / long) * side, 0.25 + top * top * 1.2, (hx / long) * side];
      const l = Math.hypot(...out);
      sprays.push({ at: [x, land.at(x, z) + y, z], out: [out[0] / l, out[1] / l, out[2] / l], size: 0.34 + rnd() * 0.16, seen: FLIGHT.seenAt(x, z, 0), low: 1 - top });
    }
  }
  const n = sprays.length;
  const leaves: Leafage = { position: new Float32Array(n * 12), corner: new Float32Array(n * 12), out: new Float32Array(n * 12), spray: new Float32Array(n * 16), seen: new Float32Array(n * 4), index: new Uint32Array(n * 6) };
  sprays.forEach(({ at, out, size, seen, low }, i) => {
    // Each lies nearly along the canopy, turned and tipped by its own chance.
    const m: P3 = [out[0] + (rnd() - 0.5) * 1.7, out[1] + (rnd() - 0.5) * 1.7, out[2] + (rnd() - 0.5) * 1.7];
    const turn = rnd() * 6.283;
    const a: P3 = [Math.cos(turn), rnd() - 0.5, Math.sin(turn)];
    const d = (a[0] * m[0] + a[1] * m[1] + a[2] * m[2]) / (m[0] ** 2 + m[1] ** 2 + m[2] ** 2);
    const e: P3 = [a[0] - m[0] * d, a[1] - m[1] * d, a[2] - m[2] * d];
    const f: P3 = [m[1] * e[2] - m[2] * e[1], m[2] * e[0] - m[0] * e[2], m[0] * e[1] - m[1] * e[0]];
    const [le, lf] = [Math.hypot(...e), Math.hypot(...f)];
    const chance = rnd();
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([s, t], c) => {
      const k = i * 4 + c;
      leaves.position.set(at, k * 3);
      leaves.corner.set([0, 1, 2].map((q) => ((e[q] / le) * s + (f[q] / lf) * t) * size * 0.5), k * 3);
      leaves.out.set(out, k * 3);
      leaves.spray.set([(s + 1) / 2, (t + 1) / 2, chance, low], k * 4);
      leaves.seen[k] = seen;
    });
    leaves.index.set([0, 1, 2, 0, 2, 3].map((q) => q + i * 4), i * 6);
  });
  return leaves;
}

export function buildFaces(shape: Shape, land: Land, density: number): Faces {
  const glass = sheet(shape.panes.map((p) => ({ o: p.o, way: p.way, wide: p.wide, high: p.high, n: OUT[p.side], look: [p.seed, p.kind, p.floor, p.panes] as [number, number, number, number] })));
  const rail = sheet(shape.rails.map((r) => {
    const long = Math.hypot(r.b[0] - r.a[0], r.b[2] - r.a[2]);
    const n = OUT[r.side];
    return { o: [r.a[0] - n[0] * 0.06, r.a[1] + 0.09, r.a[2] - n[1] * 0.06] as P3, way: [(r.b[0] - r.a[0]) / long, (r.b[2] - r.a[2]) / long] as P2, wide: long, high: 0.955, n };
  }));
  const streak = sheet(shape.streaks.map((s) => ({ o: s.o, way: s.way, wide: s.wide, high: s.long, n: OUT[s.side], hang: true, pane: (a, b) => [a, b, s.seed / 255, s.heavy] as [number, number, number, number] })));
  // A dark floor closes what is built so far, two floors at a time; the first of them lies on the ground, over the photo's own roof.
  const position: number[] = [];
  const seen: number[] = [];
  const inside = (u: number, v: number) => distanceTo(OUTLINE, u, v) < 0;
  const lines = (a: number, b: number) => Array.from({ length: Math.round((b - a) / 0.9) + 1 }, (_, i) => a + ((b - a) * i) / Math.round((b - a) / 0.9));
  const tiles = cells(inside, { u: lines(-14, 16.15), v: lines(-8.1, 14.6) });
  for (let lap = -1; lap < LAPS; lap++) {
    const y = lap < 0 ? G0 + 0.06 : G0 + (lap + 1) * 2 * STOREY - (lap === LAPS - 1 ? 0.05 : 0.2);
    for (const { u, v } of tiles) {
      for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) {
        const [x, z] = toWorld(u[a], v[b]);
        position.push(x, y, z);
        seen.push(lap < 0 ? Math.max(1.35, FLIGHT.seenAt(x, z, 0) - 0.5) : FLIGHT.seenAt(x, z, lap) + 0.3);
      }
    }
  }
  return { glass, rail, streak, cap: { position: new Float32Array(position), seen: new Float32Array(seen) }, leaves: buildLeaves(land, density) };
}
