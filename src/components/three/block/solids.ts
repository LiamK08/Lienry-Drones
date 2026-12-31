import { Points, type Cloud } from "../survey/cloud";
import { clamp } from "../survey/ease";
import { scatterGarden } from "../survey/garden";
import { axis, Land } from "../survey/land";
import { buildLeaves, type Leafage } from "../survey/leaves";
import { facing } from "../survey/patches";
import { distanceTo, type P2, type P3 } from "../survey/shapes";
import { MAT, type Shape } from "./building";
import { FLIGHT, LAPS, foundAt } from "./course";
import { cells } from "./plan";
import { FOOT, G0, HEDGES, LAND, OUTLINE, PLANTERS, STOREY, SUN, TREES, beside, groundAt, insideBlock, toFrame, toWorld } from "./site";

/** The kinds of point the shader colours. */
const KIND = { ground: 0, roof: 1, brick: 2, glass: 3, tree: 4, render: 5, metal: 6, cells: 7, stone: 8 } as const;
const OF: Record<number, number> = {
  [MAT.brick]: KIND.brick, [MAT.render]: KIND.render, [MAT.frame]: KIND.metal, [MAT.tile]: KIND.stone, [MAT.roof]: KIND.roof, [MAT.paving]: KIND.stone, [MAT.unit]: KIND.render, [MAT.grille]: KIND.metal,
  [MAT.cells]: KIND.cells, [MAT.stone]: KIND.metal, [MAT.plant]: KIND.metal, [MAT.rail]: KIND.render, [MAT.pot]: KIND.stone, [MAT.steel]: KIND.metal, [MAT.bed]: KIND.stone, [MAT.cap]: KIND.metal, [MAT.bark]: KIND.tree,
  [MAT.rubber]: KIND.metal, [MAT.board]: KIND.metal, [MAT.hose]: KIND.render, [MAT.battery]: KIND.metal, [MAT.plate]: KIND.metal, [MAT.pump]: KIND.metal, [MAT.hub]: KIND.render,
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
  return { glass, rail, streak, cap: { position: new Float32Array(position), seen: new Float32Array(seen) }, leaves: buildLeaves(land, density, { trees: TREES, hedges: HEDGES, seenAt: (x, z, up) => (up ? foundAt(x, G0 + up, z) : FLIGHT.seenAt(x, z, 0)), clear: (x, z) => distanceTo(FOOT, x, z) >= 0.35 }) };
}
