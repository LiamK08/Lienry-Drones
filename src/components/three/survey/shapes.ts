export type P2 = readonly [number, number];
export type P3 = readonly [number, number, number];

const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/** A flat ring as triangles, by its corners' places in the list: one corner cut off at a time. */
export function triangulate(ring: readonly P2[]): [number, number, number][] {
  const left = ring.map((_, i) => i);
  const way = Math.sign(ring.reduce((s, p, i) => s + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1], 0)) || 1;
  const list: [number, number, number][] = [];
  let tries = 0;
  for (let i = 0; left.length > 3 && tries < left.length; ) {
    const n = left.length;
    const [p, q, r] = [left[(i + n - 1) % n], left[i % n], left[(i + 1) % n]];
    const [a, b, c] = [ring[p], ring[q], ring[r]];
    const sharp = cross(a, b, c) * way > 0;
    const clear = sharp && !left.some((k) => k !== p && k !== q && k !== r && cross(a, b, ring[k]) * way >= 0 && cross(b, c, ring[k]) * way >= 0 && cross(c, a, ring[k]) * way >= 0);
    if (!clear) {
      i = (i + 1) % n;
      tries++;
      continue;
    }
    list.push([p, q, r]);
    left.splice(i % n, 1);
    i %= left.length;
    tries = 0;
  }
  if (left.length === 3) list.push([left[0], left[1], left[2]]);
  return list;
}
/** The corners of a flat face as triangles. */
export const triangles = (face: readonly P3[]) => triangulate(face.map((p): P2 => [p[0], p[2]]));

/** A ring with every side moved out by a distance. */
export function grown(ring: readonly P2[], by: number): P2[] {
  const n = ring.length;
  const turn = Math.sign(ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * z, 0));
  const out = ring.map(([x, z], i) => {
    const [nx, nz] = ring[(i + 1) % n];
    const l = Math.hypot(nx - x, nz - z);
    return [((nz - z) / l) * turn, (-(nx - x) / l) * turn] as const;
  });
  return ring.map(([x, z], i): P2 => {
    const [a, b] = [out[(i + n - 1) % n], out[i]];
    const k = by / Math.max(0.45, 1 + a[0] * b[0] + a[1] * b[1]);
    return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k];
  });
}

/** How far a place is outside a ring (negative: inside it). */
export function distanceTo(ring: readonly P2[], x: number, z: number): number {
  let inside = false;
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[j];
    const [bx, bz] = ring[i];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
    const dx = bx - ax;
    const dz = bz - az;
    const k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(ax + dx * k - x, az + dz * k - z));
  }
  return inside ? -best : best;
}

export const areaOf = (ring: readonly P2[]) => Math.abs(ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0) / 2);
export const middleOf = (ring: readonly P2[]): P2 => [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
