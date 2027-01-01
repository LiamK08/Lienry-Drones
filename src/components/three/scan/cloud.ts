import { FACES, FLOORS, FLOOR_H, GLASS_H, H, LANTERN, ROOF_Y, SLAB_H, D, W, alongside, seeded } from "./world";

/**
 * The point cloud: what a scan of the demo building would return, drawn point by point from the same
 * dimensions as the software's model. It is made in equal passes, each an even sample of the whole, so a
 * slower device can stop early and still draw the whole scene, thinner, and the page never waits on
 * more than one pass at a time.
 */
export const CLOUD_PASSES = 12;

/** What a point lies on. */
const GLASS = 0;
const FRAME = 1;
const INNER = 2;
const GROUND = 3;
const CITY = 4;
const KIT = 5;

/** Neighbours, as plain blocks: centre x and z, width, depth, height. Nothing here is a real place. */
const NEAR = [
  [-46, -32, 20, 18, 26],
  [-42, 13, 16, 22, 17],
  [42, -36, 22, 16, 31],
  [48, 9, 16, 20, 14],
  [3, -48, 26, 14, 22],
  [-22, 48, 18, 12, 9],
  [36, 46, 20, 14, 11],
  [-74, -8, 18, 24, 34],
  [74, -14, 20, 18, 24],
] as const;

type Put = (x: number, y: number, z: number, kind: number, at: number) => void;

export type Cloud = { position: Float32Array; data: Float32Array; perPass: number };

/** Each layer's size and how it places one point. */
function layers(rnd: () => number, put: Put): [count: number, make: () => void][] {
  // When the falling scan reaches a point: from the parapet down, a little earlier on the side the drone passes first.
  const sweep = (x: number, y: number, z: number) => {
    const turn = (Math.atan2(x, z) / Math.PI + 1) / 2;
    return Math.min(0.985, Math.max(0, (1 - y / (H + 3)) * 0.86 + turn * 0.05 + rnd() * 0.02));
  };
  const on = (x: number, y: number, z: number, kind: number) => put(x, y, z, kind, sweep(x, y, z));
  const out: [number, () => void][] = [];
  for (const f of Object.values(FACES)) {
    const bay = f.length / f.bays;
    const at = (u: number, proud: number, y: number, kind: number) => on(f.origin[0] + f.along[0] * u + f.normal[0] * proud, y, f.origin[2] + f.along[2] * u + f.normal[2] * proud, kind);
    // The slab edges and the mullions, the strongest returns.
    out.push([f.length * FLOORS * 26, () => at(rnd() * f.length, 0.02 + rnd() * 0.04, Math.floor(rnd() * FLOORS) * FLOOR_H + rnd() * SLAB_H, FRAME)]);
    out.push([f.bays * H * 9, () => at(Math.floor(rnd() * (f.bays + 1)) * bay + (rnd() - 0.5) * 0.1, 0.05, rnd() * H, FRAME)]);
    // The glass, in scan lines a little behind the frame.
    out.push([
      f.length * H * 22,
      () => {
        const row = Math.floor(rnd() * FLOORS * 9);
        at(rnd() * f.length, -0.18 - rnd() * 0.12, Math.floor(row / 9) * FLOOR_H + SLAB_H + (((row % 9) + 0.5) / 9) * GLASS_H + (rnd() - 0.5) * 0.05, GLASS);
      },
    ]);
    // What the glass lets through: the ceilings just inside it.
    out.push([f.length * H * 3, () => at(rnd() * f.length, -1 - rnd() * 3.5, (Math.floor(rnd() * FLOORS) + 1) * FLOOR_H - 0.5 - rnd() * 0.1, INNER)]);
    // The parapet.
    out.push([f.length * 62, () => at(rnd() * f.length, -rnd() * 0.35, ROOF_Y + Math.pow(rnd(), 0.6) * 1.1, FRAME)]);
  }
  // The roof deck, and its glazing's edges.
  out.push([5200, () => on((rnd() - 0.5) * (W - 0.8), ROOF_Y + rnd() * 0.05, (rnd() - 0.5) * (D - 0.8), INNER)]);
  out.push([
    3000,
    () => {
      const e = Math.floor(rnd() * 6);
      const x = LANTERN.x + (rnd() - 0.5) * LANTERN.w;
      const z = LANTERN.z + (rnd() - 0.5) * LANTERN.d;
      if (e < 2) on(x, ROOF_Y + LANTERN.h, LANTERN.z + (e ? 0.5 : -0.5) * LANTERN.d, FRAME);
      else if (e < 4) on(LANTERN.x + (e === 2 ? 0.5 : -0.5) * LANTERN.w, ROOF_Y + LANTERN.h, z, FRAME);
      else on(e === 4 ? x : LANTERN.x + (rnd() < 0.5 ? 0.5 : -0.5) * LANTERN.w, ROOF_Y + rnd() * LANTERN.h, e === 4 ? LANTERN.z + 0.5 * LANTERN.d : z, FRAME);
    },
  ]);
  // Our trailer at the kerb: its tray, the reel over the tail, the pump and the battery cases, two wheels and the tow bar.
  const boxes = [[-2.4, 2.4, 0.75, 1.25, 1.3], [-0.2, 1, 1.25, 2.1, 0.7], [1.25, 2.1, 1.25, 1.8, 1.05]] as const;
  out.push([
    3400,
    () => {
      const part = rnd();
      if (part < 0.6) {
        const [a0, a1, y0, y1, half] = boxes[part < 0.36 ? 0 : part < 0.5 ? 1 : 2];
        const face = Math.floor(rnd() * 5);
        const [a, y, r] = [rnd(), rnd(), rnd() * 2 - 1];
        return on(...alongside(face === 3 ? a0 : face === 4 ? a1 : a0 + (a1 - a0) * a, face === 0 ? y1 : y0 + (y1 - y0) * y, face === 1 ? half : face === 2 ? -half : r * half), KIT);
      }
      const turn = rnd() * Math.PI * 2;
      const side = rnd() < 0.5 ? -1 : 1;
      if (part < 0.8) return on(...alongside(-1.5 + Math.cos(turn) * 0.72, 1.95 + Math.sin(turn) * 0.72, side * 0.75 * (rnd() < 0.6 ? 1 : rnd())), KIT);
      if (part < 0.94) return on(...alongside(Math.cos(turn) * 0.5, 0.52 + Math.sin(turn) * 0.5, side * (1.36 + rnd() * 0.2)), KIT);
      const out3 = rnd();
      on(...alongside(2.4 + out3 * 1.7, 0.72, side * 0.7 * (1 - out3)), KIT);
    },
  ]);
  // The street: the rings a turning scanner leaves on flat ground.
  out.push([
    62000,
    () => {
      const ring = Math.floor(Math.pow(rnd(), 0.72) * 62);
      const r = 15 + ring * 1.18 + ring * ring * 0.012;
      const a = rnd() * Math.PI * 2;
      const x = Math.cos(a) * r + (rnd() - 0.5) * 0.12;
      const z = Math.sin(a) * r + (rnd() - 0.5) * 0.12;
      if (Math.abs(x) < W / 2 + 0.6 && Math.abs(z) < D / 2 + 0.6) put(0, -40, 0, GROUND, 2);
      else put(x, (rnd() - 0.5) * 0.06, z, GROUND, 0.84 + (ring / 62) * 0.13 + rnd() * 0.01);
    },
  ]);
  for (const [cx, cz, w, d, h] of NEAR) {
    out.push([
      (w + d) * h * 6.4,
      () => {
        const side = Math.floor(rnd() * 5);
        const k = rnd() - 0.5;
        const x = side === 4 ? k * w : side < 2 ? k * w : (side === 2 ? -0.5 : 0.5) * w;
        const z = side === 4 ? (rnd() - 0.5) * d : side < 2 ? (side ? -0.5 : 0.5) * d : k * d;
        put(cx + x, side === 4 ? h : Math.floor((rnd() * h) / 1.1) * 1.1 + rnd() * 0.1, cz + z, CITY, 0.8 + rnd() * 0.18);
      },
    ]);
  }
  // Street trees.
  const trees = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + 0.2;
    const r = 25 + ((i * 37) % 50) / 10;
    return [Math.cos(a) * r, Math.sin(a) * r, 1.7 + ((i * 53) % 13) / 10] as const;
  });
  out.push([
    7400,
    () => {
      const [cx, cz, s] = trees[Math.floor(rnd() * trees.length)];
      if (rnd() < 0.09) return put(cx, rnd() * 3.4, cz, CITY, 0.92);
      const u = rnd() * 2 - 1;
      const th = rnd() * Math.PI * 2;
      const q = Math.sqrt(1 - u * u);
      const r = s * (0.8 + rnd() * 0.25);
      put(cx + q * Math.cos(th) * r, 3.4 + s * 0.5 + u * r * 0.9, cz + q * Math.sin(th) * r, CITY, 0.84 + rnd() * 0.1);
    },
  ]);
  return out;
}

/** An empty cloud and the function that fills it one pass at a time; `fill` returns how many points are ready. */
export function createCloud(passes = CLOUD_PASSES): { cloud: Cloud; fill: () => number } {
  const rnd = seeded(7);
  let at = 0;
  let position = new Float32Array(0);
  let data = new Float32Array(0);
  const put: Put = (x, y, z, kind, t) => {
    position[at * 3] = x;
    position[at * 3 + 1] = y;
    position[at * 3 + 2] = z;
    data[at * 4] = kind;
    data[at * 4 + 1] = t;
    data[at * 4 + 2] = rnd();
    data[at * 4 + 3] = 0;
    at++;
  };
  const list = layers(rnd, put).map(([n, make]) => [Math.max(1, Math.round(n / CLOUD_PASSES)), make] as const);
  const perPass = list.reduce((sum, [n]) => sum + n, 0);
  position = new Float32Array(perPass * passes * 3);
  data = new Float32Array(perPass * passes * 4);
  const fill = () => {
    if (at < perPass * passes) for (const [n, make] of list) for (let i = 0; i < n; i++) make();
    return at;
  };
  return { cloud: { position, data, perPass }, fill };
}
