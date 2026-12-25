import { Points, type Cloud } from "../survey/cloud";
import { clamp } from "../survey/ease";
import { axis, Land } from "../survey/land";
import { facing, type Patch } from "../survey/patches";
import { seenAt } from "./course";
import { MAT } from "./parts";
import { LAND, PANEL, SUN, TABLE, TABLES, groundAt, insideBlock, offRows, painted, placeOn } from "./site";

/** The kinds of point the shader colours. */
const KIND = { ground: 0, shaded: 1, rim: 2, glass: 3, steel: 4, cabinet: 5, dark: 6, slab: 7 } as const;
const OF: Record<number, number> = {
  [MAT.rim]: KIND.rim, [MAT.back]: KIND.steel, [MAT.steel]: KIND.steel, [MAT.cabinet]: KIND.cabinet, [MAT.louvre]: KIND.dark, [MAT.slab]: KIND.slab, [MAT.rubber]: KIND.dark,
  [MAT.board]: KIND.dark, [MAT.hose]: KIND.glass, [MAT.battery]: KIND.dark, [MAT.plate]: KIND.steel, [MAT.pump]: KIND.dark, [MAT.hub]: KIND.steel,
};
/** What a panel's glass sends back: a real LiDAR's light goes mostly through it, and glances off. */
const GLASS = 0.1;

export const landOf = (density: number) => {
  const fine = density < 1 ? 1 : 0.7;
  return Land.of(axis(LAND.x0, -35, 32, LAND.x1, fine), axis(LAND.z0, -42, 42, LAND.z1, fine), groundAt);
};

/** Every point of the scan: the frames of the panels in full, their glass thin, the posts under them, and the grass. */
export function buildCloud(land: Land, parts: readonly Patch[], density: number): Cloud {
  const points = new Points(land, (x, _, z, rnd) => seenAt(x, z, rnd));
  const { rnd } = points;
  const gap = 0.119 / Math.sqrt(density);
  for (const p of parts) {
    if (!p.dense) continue;
    const n = facing(p);
    const [le, lf] = [Math.hypot(...p.e), Math.hypot(...p.f)];
    const many = (le * lf * p.dense) / (gap * gap);
    const count = Math.floor(many) + (rnd() < many % 1 ? 1 : 0);
    const light = 0.62 + 0.42 * Math.max(0, n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]);
    for (let i = 0; i < count; i++) {
      const [s, t] = [rnd(), rnd()];
      const [x, y, z] = [0, 1, 2].map((k) => p.o[k] + p.e[k] * s + p.f[k] * t + n[k] * 0.02);
      points.put(x, y, z, OF[p.mat], light);
    }
  }
  const step = 0.082 / Math.sqrt(density);
  for (const t of TABLES) {
    const put = (s: number, q: number, kind: number, light: number) => {
      const [x, y, z] = placeOn(t, clamp(s, 0, TABLE.long), clamp(q, 0, TABLE.up), 0.02 + rnd() * 0.015);
      points.put(x, y, z, kind, light);
    };
    // The frame of every panel: one line for two that stand side by side.
    for (let i = 0; i <= 27; i++) for (let k = 0, n = Math.round(TABLE.up / step); k < n; k++) put(i * PANEL.wide + (rnd() - 0.5) * 0.05, ((k + rnd()) / n) * TABLE.up, KIND.rim, 0.94 + rnd() * 0.12);
    for (const q of [0, PANEL.long, TABLE.up]) for (let k = 0, n = Math.round(TABLE.long / step); k < n; k++) put(((k + rnd()) / n) * TABLE.long, q + (rnd() - 0.5) * 0.05, KIND.rim, 0.94 + rnd() * 0.12);
    for (let i = 0, n = Math.round((TABLE.long * TABLE.up * GLASS) / (gap * gap)); i < n; i++) put(rnd() * TABLE.long, rnd() * TABLE.up, KIND.glass, 0.85 + rnd() * 0.4);
  }
  // The ground, inside the border only: the drone sees less of it under the tables.
  const g = 0.235 / Math.sqrt(density);
  for (let x = -34; x < 31; x += g) {
    for (let z = -41; z < 41; z += g) {
      const px = x + (rnd() - 0.5) * g * 0.9;
      const pz = z + (rnd() - 0.5) * g * 0.9;
      if (!insideBlock(px, pz, 0) || (offRows(px, pz) < 0.05 && rnd() < 0.62)) continue;
      points.put(px, land.at(px, pz) + 0.05 + rnd() * rnd() * 0.12, pz, painted(px, pz) ? KIND.shaded : KIND.ground, 0.9 + rnd() * 0.2);
    }
  }
  return points.done();
}
