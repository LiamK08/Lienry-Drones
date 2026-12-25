/** The lines of the land's mesh along one side: close together over the property, wide apart round it. */
export function axis(from: number, a: number, b: number, to: number, fine: number, wide = 4): number[] {
  const list: number[] = [];
  const span = (x0: number, x1: number, step: number) => {
    const n = Math.max(1, Math.round((x1 - x0) / step));
    for (let i = 0; i < n; i++) list.push(x0 + ((x1 - x0) * i) / n);
  };
  span(from, a, wide);
  span(a, b, fine);
  span(b, to, wide);
  list.push(to);
  return list;
}
/** The line before a place, and how far it is on to the next. */
function find(lines: number[], x: number): [number, number] {
  let [i, j] = [0, lines.length - 1];
  while (j - i > 1) {
    const m = (i + j) >> 1;
    if (lines[m] <= x) i = m;
    else j = m;
  }
  return [i, Math.min(1, Math.max(0, (x - lines[i]) / (lines[j] - lines[i])))];
}

/** The ground as the land's own mesh has it, so nothing on it floats or sinks. */
export class Land {
  constructor(readonly xs: number[], readonly zs: number[], readonly y: Float32Array) {}
  static of(xs: number[], zs: number[], groundAt: (x: number, z: number) => number): Land {
    const y = new Float32Array(xs.length * zs.length);
    zs.forEach((z, j) => xs.forEach((x, i) => (y[j * xs.length + i] = groundAt(x, z))));
    return new Land(xs, zs, y);
  }
  at(x: number, z: number): number {
    const [i, a] = find(this.xs, x);
    const [j, b] = find(this.zs, z);
    const n = this.xs.length;
    const k = j * n + i;
    return (this.y[k] * (1 - a) + this.y[k + 1] * a) * (1 - b) + (this.y[k + n] * (1 - a) + this.y[k + n + 1] * a) * b;
  }
  /** Metres up for each metre along. */
  steep(x: number, z: number): number {
    return Math.hypot(this.at(x + 0.5, z) - this.at(x - 0.5, z), this.at(x, z + 0.5) - this.at(x, z - 0.5));
  }
}

/** A smooth line through four even heights, between the middle two. */
export const cubic = (a: number, b: number, c: number, d: number, k: number) => b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));

/** The land between measured heights that stand in even rows, from north to south. */
export function heights(rows: readonly (readonly number[])[], x0: number, z0: number, step: number) {
  const [w, h] = [rows[0].length - 1, rows.length - 1];
  const within = (v: number, b: number) => Math.min(b, Math.max(0, v));
  return (x: number, z: number) => {
    const u = within((x - x0) / step, w - 0.001);
    const v = within((z - z0) / step, h - 0.001);
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const row = (n: number) => {
      const r = rows[within(n, h)];
      return cubic(r[within(i - 1, w)], r[i], r[i + 1], r[within(i + 2, w)], u - i);
    };
    return cubic(row(j - 1), row(j), row(j + 1), row(j + 2), v - j);
  };
}

export type LandMesh = { position: Float32Array; seen: Float32Array; edge: Float32Array; index: Uint32Array };

/** The land's own mesh, with when each place is seen and how far outside the border it lies. */
export function meshOf(land: Land, seenAt: (x: number, z: number) => number, edgeAt: (x: number, z: number, y: number) => number): LandMesh {
  const [cols, rows] = [land.xs.length, land.zs.length];
  const n = cols * rows;
  const position = new Float32Array(n * 3);
  const seen = new Float32Array(n);
  const edge = new Float32Array(n);
  const index = new Uint32Array((cols - 1) * (rows - 1) * 6);
  let w = 0;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const x = land.xs[i];
      const z = land.zs[j];
      position.set([x, land.y[k], z], k * 3);
      seen[k] = seenAt(x, z);
      edge[k] = edgeAt(x, z, land.y[k]);
      if (!i || !j) continue;
      // Each square is halved along its more level diagonal, so a step in the ground keeps a clean edge.
      const [a, b, c, d] = [k - cols - 1, k - cols, k - 1, k];
      const level = Math.abs(land.y[a] - land.y[d]) < Math.abs(land.y[b] - land.y[c]);
      index.set(level ? [a, c, d, a, d, b] : [a, c, b, b, c, d], w++ * 6);
    }
  }
  return { position, seen, edge, index };
}
