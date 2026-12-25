import { seeded } from "./random";
import { distanceTo, triangulate, type P2 } from "./shapes";

/**
 * The map a story opens on: a drawn suburb, made up but for what runs on from the photo's own edges. It names
 * nothing and shows no real street.
 */
export type SuburbMap = {
  /** The shore from one side of the map to another, and the map's corners that close the water behind it. */
  coast: readonly P2[];
  sea: readonly P2[];
  roads: readonly { wide: number; at: P2[] }[];
  park: P2[];
  reserves: P2[][];
  /** A sports ground in the park: its middle and how far it reaches. */
  oval: readonly [x: number, z: number, wide: number, deep: number];
  seed: number;
  /** No house stands past this line. */
  west: number;
  /** In the country only this share of them stand. */
  few?: number;
};
const INK = { water: "#131d1f", shore: "#2a383c", land: "#232427", park: "#26302a", oval: "#2e3a31", road: "#3b3c41", main: "#4a4b51", house: "#323338", roof: "#3a3b41" };

function curve(points: readonly P2[], step = 9): P2[] {
  const list: P2[] = [];
  const n = points.length;
  for (let i = 0; i + 1 < n; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(n - 1, i + 2)]];
    const count = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let s = 0; s < count; s++) {
      const k = s / count;
      const f = (w: number, x: number, y: number, z: number) => 0.5 * (2 * x + (y - w) * k + (2 * w - 5 * x + 4 * y - z) * k * k + (3 * x - w - 3 * y + z) * k * k * k);
      list.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]);
    }
  }
  list.push(points[n - 1]);
  return list;
}

export type Drawn = { position: Float32Array; colour: Float32Array };

/** The whole drawing as one flat shape, painted in order. `edgeAt`: how far a place is outside the border, which stays clear. */
export function buildSuburb({ coast, sea, roads: ways, park, reserves, oval, seed, west, few }: SuburbMap, edgeAt: (x: number, z: number) => number): Drawn {
  const position: number[] = [];
  const colour: number[] = [];
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const put = (p: P2, c: number[]) => {
    position.push(p[0], 0, p[1]);
    colour.push(...c);
  };
  const shape = (ring: P2[], hex: string) => {
    const c = rgb(hex);
    for (const t of triangulate(ring)) for (const i of t) put(ring[i], c);
  };
  const ribbon = (line: P2[], wide: number, hex: string) => {
    const c = rgb(hex);
    const side = line.map((p, i): [P2, P2] => {
      const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [nx, nz] = [(-(b[1] - a[1]) / l) * wide * 0.5, ((b[0] - a[0]) / l) * wide * 0.5];
      return [[p[0] + nx, p[1] + nz], [p[0] - nx, p[1] - nz]];
    });
    for (let i = 0; i + 1 < side.length; i++) for (const p of [side[i][0], side[i][1], side[i + 1][1], side[i][0], side[i + 1][1], side[i + 1][0]]) put(p, c);
  };
  const box = (x: number, z: number, w: number, d: number, turn: number, hex: string) => {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const at = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]): P2 => [x + (a * c - b * s) / 2, z + (a * s + b * c) / 2]);
    const ink = rgb(hex);
    for (const i of [0, 1, 2, 0, 2, 3]) put(at[i], ink);
  };

  shape([[-1100, -700], [1100, -700], [1100, 720], [-1100, 720]], INK.land);
  const shore = curve(coast, 7);
  const water: P2[] = [...shore, ...sea];
  shape(water, INK.water);
  ribbon(shore, 5, INK.shore);
  shape(park, INK.park);
  for (const r of reserves) shape(r, INK.park);
  shape(Array.from({ length: 40 }, (_, i): P2 => [oval[0] + Math.cos((i / 40) * Math.PI * 2) * oval[2], oval[1] + Math.sin((i / 40) * Math.PI * 2) * oval[3]]), INK.oval);

  const roads = ways.map((r) => ({ ...r, line: curve(r.at) }));
  for (const r of roads) if (r.wide < 10) ribbon(r.line, r.wide, INK.road);
  for (const r of roads) if (r.wide > 10) ribbon(r.line, r.wide, INK.main);

  // The houses: two rows back from every road, each turned to face it.
  const rnd = seeded(seed);
  const built: { x: number; z: number; r: number }[] = [];
  const near = new Map<string, P2[]>();
  const key = (x: number, z: number) => `${Math.floor(x / 24)},${Math.floor(z / 24)}`;
  for (const r of roads) for (const p of r.line) near.set(key(...p), [...(near.get(key(...p)) ?? []), p]);
  const onRoad = (x: number, z: number, clear: number) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of near.get(key(x + i * 24, z + j * 24)) ?? []) if (Math.hypot(p[0] - x, p[1] - z) < clear) return true;
    return false;
  };
  const green = [park, ...reserves];
  for (const back of [18, 47]) {
    for (const r of roads) {
      let run = rnd() * 9;
      for (let i = 0; i + 1 < r.line.length; i++) {
        const [a, b] = [r.line[i], r.line[i + 1]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        run += l;
        if (run < 17 + rnd() * 5) continue;
        run = 0;
        if (few !== undefined && rnd() > few) continue;
        const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
        for (const side of [-1, 1]) {
          const set = back + r.wide / 2 - 4 + rnd() * 5;
          const [x, z] = [a[0] - Math.sin(turn) * set * side, a[1] + Math.cos(turn) * set * side];
          const [w, d] = [9 + rnd() * 6, 11 + rnd() * 9];
          const size = Math.hypot(w, d) / 2;
          if (x < west || onRoad(x, z, size + 5) || edgeAt(x, z) < 6 || distanceTo(water, x, z) < size + 6 || green.some((g) => distanceTo(g, x, z) < size)) continue;
          if (built.some((o) => Math.hypot(o.x - x, o.z - z) < (o.r + size) * 0.86)) continue;
          built.push({ x, z, r: size });
          const ink = rnd() < 0.3 ? INK.roof : INK.house;
          box(x, z, w, d, turn, ink);
          if (rnd() < 0.55) box(x + Math.cos(turn) * w * 0.42, z + Math.sin(turn) * w * 0.42, w * 0.6, d * 0.5, turn, ink);
        }
      }
    }
  }
  return { position: new Float32Array(position), colour: new Float32Array(colour) };
}
