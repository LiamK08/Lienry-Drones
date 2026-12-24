import { seeded } from "./random";
import { distanceTo, edgeAt, type P2 } from "./site";
import { triangulate } from "./shapes";

/**
 * The map the story opens on: a drawn harbour suburb, made up but for the road and the shore that run on from
 * the photo's own edges. It names nothing and shows no real street.
 */
const INK = { water: "#131d1f", shore: "#2a383c", land: "#232427", park: "#26302a", oval: "#2e3a31", road: "#3b3c41", main: "#4a4b51", house: "#323338", roof: "#3a3b41" };

const COAST: P2[] = [
  [-470, -700], [-380, -560], [-300, -500], [-236, -430], [-226, -360], [-262, -300], [-250, -246], [-190, -214], [-150, -160], [-104, -132], [-60, -112], [-24, -84], [2.5, -64], [15, -51.5], [36, -39], [45, -27.7], [58.7, -16.5], [70, 1], [73.7, 22], [81, 39.7], [83.7, 63.5],
  [92, 96], [104, 132], [96, 172], [66, 204], [48, 246], [58, 292], [100, 324], [158, 342], [206, 386], [214, 452], [180, 520], [196, 600], [260, 720],
];
const WATER: P2[] = [...COAST, [1100, 720], [1100, -700]];

type Road = { wide: number; at: P2[] };
const ROADS: Road[] = [
  { wide: 13, at: [[-372, -700], [-352, -520], [-322, -360], [-296, -230], [-268, -110], [-262, 10], [-240, 130], [-196, 250], [-176, 380], [-190, 520], [-170, 700]] },
  { wide: 13, at: [[-1100, -120], [-900, -96], [-720, -60], [-560, -52], [-400, -20], [-262, 10]] },
  { wide: 8, at: [[-262, 10], [-190, 12], [-130, 22], [-80, 30], [-56, 33], [-40, 45], [-25, 62.5], [-6, 92], [14, 130], [30, 176], [12, 222], [-40, 252], [-110, 254], [-196, 250]] },
  { wide: 8, at: [[-268, -110], [-200, -96], [-140, -72], [-100, -50], [-78, -34]] },
  { wide: 8, at: [[-252, 70], [-180, 88], [-110, 104], [-50, 122], [14, 130]] },
  { wide: 8, at: [[-226, 176], [-150, 178], [-90, 186], [-30, 196], [12, 222]] },
  { wide: 8, at: [[-196, 250], [-120, 318], [-40, 344], [40, 366], [110, 402], [128, 470], [104, 560], [120, 700]] },
  { wide: 8, at: [[-178, 400], [-90, 420], [0, 436], [128, 470]] },
  { wide: 8, at: [[-120, 318], [-104, 416], [-96, 540], [-80, 700]] },
  { wide: 8, at: [[-322, -360], [-430, -330], [-560, -316], [-720, -330], [-920, -300], [-1100, -310]] },
  { wide: 8, at: [[-300, -250], [-420, -224], [-560, -206], [-730, -216], [-940, -196], [-1100, -210]] },
  { wide: 8, at: [[-352, -520], [-470, -470], [-600, -452], [-760, -460], [-1100, -430]] },
  { wide: 8, at: [[-250, 90], [-360, 104], [-500, 92], [-640, 84], [-800, 60], [-1100, 40]] },
  { wide: 8, at: [[-212, 210], [-330, 222], [-480, 208], [-650, 196], [-820, 172], [-1100, 160]] },
  { wide: 8, at: [[-180, 330], [-300, 340], [-460, 326], [-640, 312], [-840, 290], [-1100, 276]] },
  { wide: 8, at: [[-188, 470], [-320, 470], [-480, 446], [-680, 430], [-1100, 400]] },
  { wide: 8, at: [[-470, -470], [-430, -330], [-420, -224], [-412, -120], [-400, -20], [-376, 104], [-352, 222], [-338, 340], [-330, 470], [-336, 700]] },
  { wide: 8, at: [[-600, -452], [-560, -316], [-560, -206], [-566, -120], [-560, -52], [-536, 90], [-510, 206], [-490, 324], [-480, 446], [-500, 700]] },
  { wide: 13, at: [[-760, -700], [-760, -460], [-724, -330], [-730, -216], [-726, -130], [-720, -60], [-700, 74], [-680, 192], [-664, 310], [-680, 430], [-690, 700]] },
  { wide: 8, at: [[-920, -300], [-934, -196], [-900, -96], [-880, 52], [-870, 166], [-850, 290], [-860, 420]] },
];

const PARK: P2[] = [[-494, 226], [-366, 236], [-352, 326], [-476, 312]];
const RESERVES: P2[][] = [
  [[-226, -360], [-262, -300], [-250, -246], [-204, -222], [-218, -200], [-272, -222], [-296, -290], [-290, -372], [-262, -420], [-236, -430]],
  [[104, 132], [96, 172], [66, 204], [48, 246], [26, 236], [46, 190], [52, 150], [84, 122]],
];

function curve(points: P2[], step = 9): P2[] {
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

/** The whole drawing as one flat shape, painted in order. */
export function buildSuburb(): Drawn {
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
  const shore = curve(COAST, 7);
  const water: P2[] = [...shore, WATER[WATER.length - 2], WATER[WATER.length - 1]];
  shape(water, INK.water);
  ribbon(shore, 5, INK.shore);
  shape(PARK, INK.park);
  for (const r of RESERVES) shape(r, INK.park);
  shape(Array.from({ length: 40 }, (_, i): P2 => [-422 + Math.cos((i / 40) * Math.PI * 2) * 47, 275 + Math.sin((i / 40) * Math.PI * 2) * 33]), INK.oval);

  const roads = ROADS.map((r) => ({ ...r, line: curve(r.at) }));
  for (const r of roads) if (r.wide < 10) ribbon(r.line, r.wide, INK.road);
  for (const r of roads) if (r.wide > 10) ribbon(r.line, r.wide, INK.main);

  // The houses: two rows back from every road, each turned to face it.
  const rnd = seeded(5);
  const built: { x: number; z: number; r: number }[] = [];
  const near = new Map<string, P2[]>();
  const key = (x: number, z: number) => `${Math.floor(x / 24)},${Math.floor(z / 24)}`;
  for (const r of roads) for (const p of r.line) near.set(key(...p), [...(near.get(key(...p)) ?? []), p]);
  const onRoad = (x: number, z: number, clear: number) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of near.get(key(x + i * 24, z + j * 24)) ?? []) if (Math.hypot(p[0] - x, p[1] - z) < clear) return true;
    return false;
  };
  const green = [PARK, ...RESERVES];
  for (const back of [18, 47]) {
    for (const r of roads) {
      let run = rnd() * 9;
      for (let i = 0; i + 1 < r.line.length; i++) {
        const [a, b] = [r.line[i], r.line[i + 1]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        run += l;
        if (run < 17 + rnd() * 5) continue;
        run = 0;
        const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
        for (const side of [-1, 1]) {
          const set = back + r.wide / 2 - 4 + rnd() * 5;
          const [x, z] = [a[0] - Math.sin(turn) * set * side, a[1] + Math.cos(turn) * set * side];
          const [w, d] = [9 + rnd() * 6, 11 + rnd() * 9];
          const size = Math.hypot(w, d) / 2;
          if (x < -1000 || onRoad(x, z, size + 5) || edgeAt(x, z) < 6 || distanceTo(water, x, z) < size + 6 || green.some((g) => distanceTo(g, x, z) < size)) continue;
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
