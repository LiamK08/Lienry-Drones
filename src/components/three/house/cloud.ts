import { seenAt } from "./flight";
import { HEDGE, HOUSES, PHOTO, SUN, TREES, groundAt, insideBlock, triangles, wallsOf, windowsOf, type House, type P2, type P3 } from "./site";

/** The kinds of point the shader colours. */
const KIND = { ground: 0, roof: 1, wall: 2, glass: 3, tree: 4, edge: 5 } as const;

export function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The lines of the land's mesh along one side: close together over the property, wide apart round it. */
class Axis {
  readonly at: number[] = [];
  constructor(readonly from: number, readonly a: number, readonly b: number, to: number, readonly fine: number, readonly wide = 4) {
    const span = (x0: number, x1: number, step: number) => {
      const n = Math.max(1, Math.round((x1 - x0) / step));
      for (let i = 0; i < n; i++) this.at.push(x0 + ((x1 - x0) * i) / n);
    };
    span(from, a, wide);
    span(a, b, fine);
    span(b, to, wide);
    this.at.push(to);
  }
  /** The line before a place, and how far it is on to the next. */
  find(x: number): [number, number] {
    let [i, j] = [0, this.at.length - 1];
    while (j - i > 1) {
      const m = (i + j) >> 1;
      if (this.at[m] <= x) i = m;
      else j = m;
    }
    return [i, Math.min(1, Math.max(0, (x - this.at[i]) / (this.at[j] - this.at[i])))];
  }
}

/** The ground as the land's own mesh has it, so nothing on it floats or sinks. */
export class Land {
  readonly xs: number[];
  readonly zs: number[];
  readonly y: Float32Array;
  private readonly x: Axis;
  private readonly z: Axis;
  constructor(fine: number) {
    this.x = new Axis(PHOTO.x0, -46, 61, PHOTO.x1, fine);
    this.z = new Axis(PHOTO.z0, -53, 55, PHOTO.z1, fine);
    this.xs = this.x.at;
    this.zs = this.z.at;
    this.y = new Float32Array(this.xs.length * this.zs.length);
    this.zs.forEach((z, j) => this.xs.forEach((x, i) => (this.y[j * this.xs.length + i] = groundAt(x, z))));
  }
  at(x: number, z: number): number {
    const [i, a] = this.x.find(x);
    const [j, b] = this.z.find(z);
    const n = this.xs.length;
    const k = j * n + i;
    return (this.y[k] * (1 - a) + this.y[k + 1] * a) * (1 - b) + (this.y[k + n] * (1 - a) + this.y[k + n + 1] * a) * b;
  }
  /** Metres up for each metre along. */
  steep(x: number, z: number): number {
    return Math.hypot(this.at(x + 0.5, z) - this.at(x - 0.5, z), this.at(x, z + 0.5) - this.at(x, z - 0.5));
  }
}

export type Cloud = { position: Float32Array; info: Float32Array; count: number; /** When each point is seen, in order. */ order: Float32Array };

/** Every point of the scan. density: 1 on a computer; less on a phone. */
export function buildCloud(land: Land, density: number): Cloud {
  const rnd = seeded(11);
  const position: number[] = [];
  const info: number[] = [];
  const gap = 1 / Math.sqrt(density);
  const put = (x: number, y: number, z: number, kind: number, light: number) => {
    const lap = rnd() < 0.62 ? 0 : 1;
    const ground = land.at(x, z);
    position.push(x, ground, z);
    info.push(y - ground, seenAt(x, z, lap), light, kind + rnd() * 0.98);
  };
  const roofs: { x: [number, number]; z: [number, number]; ring: House["outline"] }[] = HOUSES.map((h) => ({ ring: h.outline, x: [Math.min(...h.outline.map((p) => p[0])), Math.max(...h.outline.map((p) => p[0]))], z: [Math.min(...h.outline.map((p) => p[1])), Math.max(...h.outline.map((p) => p[1]))] }));
  const underRoof = (x: number, z: number) => roofs.some((r) => x > r.x[0] && x < r.x[1] && z > r.z[0] && z < r.z[1] && within(r.ring, x, z));

  for (const house of HOUSES) {
    // The roof, in rows along its eaves, and a finer line along every edge of a face.
    const g = 0.128 * gap;
    for (const face of house.faces) {
      for (const [a, b, c] of triangles(face)) {
        const [p, q, r] = [face[a], face[b], face[c]];
        const det = (q[2] - r[2]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[2] - r[2]);
        if (Math.abs(det) < 1e-6) continue;
        // Rows turned an eighth of a turn, as the walls stand.
        const uv = [p, q, r].map((v) => [(v[0] + v[2]) * Math.SQRT1_2, (v[2] - v[0]) * Math.SQRT1_2]);
        const [u0, u1] = [Math.min(...uv.map((v) => v[0])), Math.max(...uv.map((v) => v[0]))];
        const [v0, v1] = [Math.min(...uv.map((v) => v[1])), Math.max(...uv.map((v) => v[1]))];
        for (let u = Math.ceil(u0 / g) * g; u <= u1; u += g) {
          for (let v = Math.ceil(v0 / g) * g; v <= v1; v += g) {
            const uu = u + (rnd() - 0.5) * g * 1.3;
            const vv = v + (rnd() - 0.5) * g * 1.3;
            const x = (uu - vv) * Math.SQRT1_2;
            const z = (uu + vv) * Math.SQRT1_2;
            const l1 = ((q[2] - r[2]) * (x - r[0]) + (r[0] - q[0]) * (z - r[2])) / det;
            const l2 = ((r[2] - p[2]) * (x - r[0]) + (p[0] - r[0]) * (z - r[2])) / det;
            const l3 = 1 - l1 - l2;
            if (l1 < 0 || l2 < 0 || l3 < 0) continue;
            put(x, house.eaves + p[1] * l1 + q[1] * l2 + r[1] * l3 + (rnd() - 0.5) * 0.03, z, KIND.roof, 1);
          }
        }
      }
      face.forEach((p, i) => {
        const q = face[(i + 1) % face.length];
        const eave = p[1] < 0.05 && q[1] < 0.05;
        const n = Math.ceil(Math.hypot(q[0] - p[0], q[2] - p[2]) / (eave ? 0.07 * gap : 0.1 * gap));
        for (let k = 0; k < n; k++) {
          const t = (k + rnd()) / n;
          put(p[0] + (q[0] - p[0]) * t, house.eaves + p[1] + (q[1] - p[1]) * t + (eave ? -rnd() * 0.16 : 0.03), p[2] + (q[2] - p[2]) * t, eave ? KIND.edge : KIND.roof, eave ? 0.92 : 1.14);
        }
      });
    }
    // The walls, thinner where there is glass, and in the shade of the eaves at the top.
    const s = 0.135 * gap;
    for (const wall of wallsOf(house)) {
      const light = wallLight(wall.n);
      const windows = windowsOf(wall, house.storeys);
      const at = (a: number, out: number): P2 => [wall.a[0] + ((wall.b[0] - wall.a[0]) * a) / wall.length + wall.n[0] * out, wall.a[1] + ((wall.b[1] - wall.a[1]) * a) / wall.length + wall.n[1] * out];
      const low = Math.min(land.at(...at(0, 0.3)), land.at(...at(wall.length, 0.3)));
      const high = wall.top - 0.06 - low;
      // Spread evenly without rows, so a wall never looks like bricks.
      for (let i = 0, n = Math.round((wall.length * high) / (s * s)); i < n; i++) {
        const a = Math.min(wall.length, Math.max(0, ((i * 0.7548776662) % 1) * wall.length + (rnd() - 0.5) * s * 1.3));
        const h = low + ((i * 0.569840291) % 1) * high + (rnd() - 0.5) * s * 1.3;
        if (h < land.at(...at(a, 0.3))) continue;
        const glass = windows.find((w) => a > w.from && a < w.to && h > w.low && h < w.high);
        const frame = glass && (a - glass.from < 0.1 || glass.to - a < 0.1 || h - glass.low < 0.1 || glass.high - h < 0.1);
        if (glass && !frame && rnd() > 0.34) continue;
        const shade = 0.62 + 0.38 * Math.min(1, (wall.top - h) / 0.9);
        const [x, z] = at(a, (rnd() - 0.5) * 0.03);
        put(x, h, z, frame ? KIND.edge : glass ? KIND.glass : KIND.wall, light * shade);
      }
    }
  }

  // The trees: the outside of each canopy, uneven as leaves are.
  for (const tree of TREES) {
    const base = land.at(tree.x, tree.z);
    const high = Math.min(tree.h * 0.5, tree.r * (tree.squash ?? 0.92));
    const mid = tree.h - high;
    const n = Math.round((tree.r * (tree.r + high) * 3.3 * density) / 0.044);
    const turns = [rnd() * 6, rnd() * 6, rnd() * 6];
    for (let i = 0; i < n; i++) {
      const up = 1 - ((i + rnd()) / n) * 1.42;
      const turn = i * 2.39996 + rnd() * 0.3;
      const flat = Math.sqrt(Math.max(0, 1 - up * up));
      const lump = 1 + 0.09 * Math.sin(turn * 3 + turns[0]) * flat + 0.07 * Math.sin(turn * 5 + up * 6 + turns[1]) + 0.05 * Math.sin(up * 11 + turns[2]) - rnd() * 0.1;
      const x = tree.x + Math.cos(turn) * flat * tree.r * lump;
      const z = tree.z + Math.sin(turn) * flat * tree.r * lump;
      if (!insideBlock(x, z, 0.8) || underRoof(x, z)) continue;
      const sun = Math.max(0, Math.cos(turn) * flat * SUN[0] + up * SUN[1] + Math.sin(turn) * flat * SUN[2]);
      put(x, base + Math.max(0.2, mid + high * up * lump), z, KIND.tree, 0.62 + 0.42 * sun);
    }
  }
  const [hx, hz] = [HEDGE.to[0] - HEDGE.from[0], HEDGE.to[1] - HEDGE.from[1]];
  const long = Math.hypot(hx, hz);
  for (let i = 0, n = Math.round((long * (HEDGE.wide + 2 * HEDGE.h) * density) / 0.036); i < n; i++) {
    const t = rnd();
    const round = rnd() * (HEDGE.wide + 2 * HEDGE.h);
    const side = round < HEDGE.h ? -1 : round > HEDGE.h + HEDGE.wide ? 1 : ((round - HEDGE.h) / HEDGE.wide) * 2 - 1;
    const y = round < HEDGE.h ? round : round > HEDGE.h + HEDGE.wide ? HEDGE.wide + 2 * HEDGE.h - round : HEDGE.h - rnd() * 0.16;
    const x = HEDGE.from[0] + hx * t - (hz / long) * side * HEDGE.wide * 0.5;
    const z = HEDGE.from[1] + hz * t + (hx / long) * side * HEDGE.wide * 0.5;
    if (insideBlock(x, z, 0.6)) put(x, land.at(x, z) + y, z, KIND.tree, 0.66 + (0.36 * y) / HEDGE.h);
  }

  // The ground, inside the border only.
  const g = 0.3 * gap;
  for (let x = -46; x < 60; x += g) {
    for (let z = -52; z < 55; z += g) {
      const px = x + (rnd() - 0.5) * g * 0.8;
      const pz = z + (rnd() - 0.5) * g * 0.8;
      if (!insideBlock(px, pz) || underRoof(px, pz)) continue;
      const steep = land.steep(px, pz) > 1.1;
      put(px, land.at(px, pz) + 0.05, pz, steep ? KIND.wall : KIND.ground, steep ? 0.5 : 1);
    }
  }

  const count = position.length / 3;
  const order = new Float32Array(count);
  for (let i = 0; i < count; i++) order[i] = info[i * 4 + 1] + (info[i * 4 + 3] % 1) * 0.3;
  order.sort();
  return { position: new Float32Array(position), info: new Float32Array(info), count, order };
}

function within(ring: House["outline"], x: number, z: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i];
    const [bx, bz] = ring[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
  }
  return inside;
}

/** A wall's light: the sun on its face over the light of the sky. */
const wallLight = (n: readonly [number, number]) => 0.5 + 0.6 * Math.max(0, (n[0] * SUN[0] + n[1] * SUN[2]) * 1.15);

/** The solid bodies the points lie on: roofs, walls and their glass, and a smaller canopy inside each tree. Cut
 *  fine, so each part rises as the scan reaches it. */
export function buildBodies(land: Land): { position: Float32Array; stand: Float32Array } {
  const position: number[] = [];
  const stand: number[] = [];
  const put = (p: P3, light: number, kind: number, seen: number) => {
    const g = land.at(p[0], p[2]);
    position.push(p[0], g, p[2]);
    stand.push(p[1] - g, seen, light, kind);
  };
  const mid = (a: P3, b: P3): P3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const far = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const cut = (a: P3, b: P3, c: P3, light: (y: number) => number, kind: number): void => {
    const [ab, bc, ca] = [far(a, b), far(b, c), far(c, a)];
    const long = Math.max(ab, bc, ca);
    if (long < 1.7) {
      // Where the lap ends beside its start, a piece waits for the later of the two.
      const seen = [a, b, c].map((p) => seenAt(p[0], p[2], 0));
      const last = Math.max(...seen);
      const across = last - Math.min(...seen) > 0.8;
      return [a, b, c].forEach((p, i) => put(p, light(p[1]), kind, across ? last : seen[i]));
    }
    if (long === ab) { const m = mid(a, b); cut(a, m, c, light, kind); cut(m, b, c, light, kind); }
    else if (long === bc) { const m = mid(b, c); cut(a, b, m, light, kind); cut(a, m, c, light, kind); }
    else { const m = mid(c, a); cut(a, b, m, light, kind); cut(m, b, c, light, kind); }
  };
  for (const house of HOUSES) {
    for (const face of house.faces) for (const [i, j, k] of triangles(face)) cut(...([i, j, k].map((n): P3 => [face[n][0], house.eaves + face[n][1] - 0.05, face[n][2]]) as [P3, P3, P3]), () => 1, KIND.roof);
    for (const wall of wallsOf(house)) {
      const low = Math.min(land.at(...wall.a), land.at(...wall.b)) - 0.6;
      const light = wallLight(wall.n);
      const shade = (y: number) => light * (0.66 + 0.34 * Math.min(1, (wall.top - y) / 0.9));
      const at = (s: number, y: number, out = 0): P3 => [wall.a[0] + ((wall.b[0] - wall.a[0]) * s) / wall.length + wall.n[0] * out, y, wall.a[1] + ((wall.b[1] - wall.a[1]) * s) / wall.length + wall.n[1] * out];
      const quad = (s0: number, s1: number, y0: number, y1: number, kind: number, out: number) => {
        cut(at(s0, y1, out), at(s1, y1, out), at(s1, y0, out), shade, kind);
        cut(at(s0, y1, out), at(s1, y0, out), at(s0, y0, out), shade, kind);
      };
      quad(0, wall.length, low, wall.top, KIND.wall, -0.06);
      for (const w of windowsOf(wall, house.storeys)) quad(w.from, w.to, w.low, w.high, KIND.glass, -0.03);
    }
  }
  for (const tree of TREES) {
    const base = land.at(tree.x, tree.z);
    const high = Math.min(tree.h * 0.5, tree.r * (tree.squash ?? 0.92));
    const seen = 0.1 + Math.max(...Array.from({ length: 10 }, (_, i) => seenAt(tree.x + Math.cos(i * 0.628) * tree.r, tree.z + Math.sin(i * 0.628) * tree.r, 0)));
    const at = (i: number, j: number) => {
      const up = Math.cos((i / 7) * Math.PI * 0.72);
      const flat = Math.sin((i / 7) * Math.PI * 0.72);
      const turn = (j / 12) * Math.PI * 2;
      const sun = Math.max(0, Math.cos(turn) * flat * SUN[0] + up * SUN[1] + Math.sin(turn) * flat * SUN[2]);
      put([tree.x + Math.cos(turn) * flat * tree.r * 0.84, base + tree.h - high + high * up * 0.86, tree.z + Math.sin(turn) * flat * tree.r * 0.84], 0.5 + 0.34 * sun, KIND.tree, seen);
    };
    for (let i = 0; i < 7; i++) for (let j = 0; j < 12; j++) { at(i, j); at(i, j + 1); at(i + 1, j + 1); at(i, j); at(i + 1, j + 1); at(i + 1, j); }
  }
  return { position: new Float32Array(position), stand: new Float32Array(stand) };
}
