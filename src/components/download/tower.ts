import { BAYS_E, BAYS_N, BAY_E, BAY_N, CELLS, D, FLOORS, FLOOR_H, H, LANTERN, SLAB_H, W } from "@/components/three/software/dims";

// The demo building (src/components/three/software/dims.ts) as an outline drawing seen from its north-east
// corner, a little from above: the north face on the left, the east face on the right. Everything here is worked
// out once, on the server, so the picture ships as a few SVG paths and no script.

const YAW = (36 * Math.PI) / 180;
const TILT = (21 * Math.PI) / 180;

/** The drawing's box, in its own units. */
export const TOWER = { width: 300, height: 430 } as const;
const SCALE = 8.85;
const CX = 188;
const BASE = 418;

const nx = Math.cos(YAW) * SCALE;
const ny = Math.sin(YAW) * Math.sin(TILT) * SCALE;
const ex = Math.sin(YAW) * SCALE;
const ey = Math.cos(YAW) * Math.sin(TILT) * SCALE;
const up = Math.cos(TILT) * SCALE;

const r = (n: number) => Math.round(n * 10) / 10;
type Pt = readonly [number, number];

/** A point of the building: `u` metres along the north face from the corner, `v` along the east face, `h` up. */
export const at = (u: number, v: number, h: number): Pt => [CX - u * nx + v * ex, BASE - h * up - u * ny - v * ey];

const poly = (pts: readonly Pt[]) => `M${pts.map(([x, y]) => `${r(x)} ${r(y)}`).join("L")}z`;
const line = (pts: readonly Pt[]) => `M${pts.map(([x, y]) => `${r(x)} ${r(y)}`).join("L")}`;

/** How far a storey, and the whole building, stands on the drawing. */
export const STOREY = r(FLOOR_H * up);
export const RISE = r(H * up);

const ROOF = H + 0.9;

/** The two faces, the roof behind its parapet, and the outline. */
export const NORTH = poly([at(W, 0, 0), at(0, 0, 0), at(0, 0, ROOF), at(W, 0, ROOF)]);
export const EAST = poly([at(0, 0, 0), at(0, D, 0), at(0, D, ROOF), at(0, 0, ROOF)]);
export const ROOF_TOP = poly([at(0, 0, ROOF), at(0, D, ROOF), at(W, D, ROOF), at(W, 0, ROOF)]);
const P = 0.9;
export const ROOF_WELL = poly([at(P, P, ROOF), at(P, D - P, ROOF), at(W - P, D - P, ROOF), at(W - P, P, ROOF)]);
export const OUTLINE = poly([at(0, 0, 0), at(0, D, 0), at(0, D, ROOF), at(W, D, ROOF), at(W, 0, ROOF), at(W, 0, 0)]);
export const RIDGE = line([at(W, 0, ROOF), at(0, 0, ROOF), at(0, D, ROOF)]);
export const CORNER = line([at(0, 0, 0), at(0, 0, ROOF)]);

/** Every floor's slab edge, as one path a face. */
const slabs = (face: "N" | "E") =>
  Array.from({ length: FLOORS }, (_, f) => {
    const lo = f * FLOOR_H;
    const hi = lo + SLAB_H;
    return face === "N" ? poly([at(W, 0, lo), at(0, 0, lo), at(0, 0, hi), at(W, 0, hi)]) : poly([at(0, 0, lo), at(0, D, lo), at(0, D, hi), at(0, 0, hi)]);
  }).join("");
export const SLABS = { N: slabs("N"), E: slabs("E") };
/** The parapet over the top floor. */
export const PARAPET = {
  N: poly([at(W, 0, H), at(0, 0, H), at(0, 0, ROOF), at(W, 0, ROOF)]),
  E: poly([at(0, 0, H), at(0, D, H), at(0, D, ROOF), at(0, 0, ROOF)]),
};

/** The mullions between the bays, as one path a face. */
export const MULLIONS = {
  N: Array.from({ length: BAYS_N - 1 }, (_, b) => line([at((b + 1) * BAY_N, 0, 0), at((b + 1) * BAY_N, 0, H)])).join(""),
  E: Array.from({ length: BAYS_E - 1 }, (_, b) => line([at(0, (b + 1) * BAY_E, 0), at(0, (b + 1) * BAY_E, H)])).join(""),
};

/** One pane of glass, inside its mullions and slabs. North bays run left to right, up to the corner. */
const pane = (face: "N" | "E", floor: number, bay: number, inset = 0) => {
  const lo = floor * FLOOR_H + SLAB_H + inset;
  const hi = (floor + 1) * FLOOR_H - inset;
  if (face === "N") {
    const u = W - bay * BAY_N - inset;
    return poly([at(u, 0, lo), at(u - BAY_N + inset * 2, 0, lo), at(u - BAY_N + inset * 2, 0, hi), at(u, 0, hi)]);
  }
  const v = bay * BAY_E + inset;
  return poly([at(0, v, lo), at(0, v + BAY_E - inset * 2, lo), at(0, v + BAY_E - inset * 2, hi), at(0, v, hi)]);
};

/** A steady scatter: the same picture on every render, on the server and in the browser. */
const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Panes that catch more or less of the sky, so the glass is not one flat sheet. */
const scattered = (share: number, seed: number) =>
  CELLS.map((c, i) => (c.face !== "R" && noise(i + seed) < share ? pane(c.face, c.floor, c.bay) : "")).join("");
export const BRIGHT_PANES = scattered(0.13, 7);
export const DARK_PANES = scattered(0.12, 401);

/** The panes the last scan shaded: built-up debris, in two depths (the facade map's own readings). */
const debris = (from: number, to: number) =>
  CELLS.map((c) => (c.face !== "R" && c.debris > from && c.debris <= to ? pane(c.face, c.floor, c.bay, 0.12) : "")).join("");
export const DEBRIS = { light: debris(0.16, 0.5), deep: debris(0.5, 1) };

/** The roof glazing: a low lantern of four by two panes, set back on the roof. */
const L = { u0: W / 2 - LANTERN.x - LANTERN.w / 2, u1: W / 2 - LANTERN.x + LANTERN.w / 2, v0: D / 2 - LANTERN.z - LANTERN.d / 2, v1: D / 2 - LANTERN.z + LANTERN.d / 2 };
const LH = H + LANTERN.h + 0.6;
export const LANTERN_TOP = poly([at(L.u0, L.v0, LH), at(L.u0, L.v1, LH), at(L.u1, L.v1, LH), at(L.u1, L.v0, LH)]);
export const LANTERN_N = poly([at(L.u1, L.v0, H), at(L.u0, L.v0, H), at(L.u0, L.v0, LH), at(L.u1, L.v0, LH)]);
export const LANTERN_E = poly([at(L.u0, L.v0, H), at(L.u0, L.v1, H), at(L.u0, L.v1, LH), at(L.u0, L.v0, LH)]);
export const LANTERN_BARS = [1, 2, 3]
  .map((c) => {
    const u = L.u0 + (c * LANTERN.w) / 4;
    return line([at(u, L.v0, LH), at(u, L.v1, LH)]);
  })
  .concat(line([at(L.u0, (L.v0 + L.v1) / 2, LH), at(L.u1, (L.v0 + L.v1) / 2, LH)]))
  .join("");

/** The scan as points: a loose reading of every pane on both faces, and a few that strayed into the air. */
const dot = ([x, y]: Pt) => `M${r(x)} ${r(y)}h0`;
const wander = (n: number, by: number) => (noise(n) - 0.5) * by;
function facePoints(from: number, step: number) {
  const out: string[] = [];
  CELLS.forEach((c, i) => {
    if (c.face === "R") return;
    for (let k = from; k < 3; k += step) {
      const h = c.floor * FLOOR_H + 0.3 + noise(i * 3 + k) * (FLOOR_H - 0.4);
      const along = c.face === "N" ? W - (c.bay + noise(i * 5 + k * 11)) * BAY_N : (c.bay + noise(i * 5 + k * 11)) * BAY_E;
      out.push(dot(c.face === "N" ? at(along, wander(i + k, 0.5), h) : at(wander(i + k, 0.5), along, h)));
    }
  });
  return out.join("");
}
export const POINTS = { fine: facePoints(0, 2), bright: facePoints(1, 3) };
/** Points along every edge, where a scan is densest. */
export const EDGE_POINTS = [
  ...Array.from({ length: 74 }, (_, i) => dot(at(0, 0, (i / 73) * ROOF))),
  ...Array.from({ length: 60 }, (_, i) => dot(at(W, 0, (i / 59) * ROOF))),
  ...Array.from({ length: 60 }, (_, i) => dot(at(0, D, (i / 59) * ROOF))),
  ...Array.from({ length: 44 }, (_, i) => dot(at((i / 43) * W, 0, ROOF))),
  ...Array.from({ length: 34 }, (_, i) => dot(at(0, (i / 33) * D, ROOF))),
  ...Array.from({ length: 44 }, (_, i) => dot(at((i / 43) * W, D, ROOF))),
  ...Array.from({ length: 34 }, (_, i) => dot(at(W, (i / 33) * D, ROOF))),
].join("");
export const STRAY_POINTS = Array.from({ length: 90 }, (_, i) => {
  const left = noise(i + 900) < 0.5;
  const out = 0.8 + noise(i + 700) ** 2 * 5;
  const h = noise(i + 500) * (H + 4);
  return dot(left ? at(noise(i + 300) * (W + 4), -out, h) : at(-out, noise(i + 300) * (D + 4), h));
}).join("");

/** The scan's level: the two edges of a level frame round the building that pass in front of it, at height 0
 *  (it is moved up the building by a transform), and the sheet of light between them and the glass. */
const M = 2.6;
export const RING = line([at(W + M, D * 0.42, 0), at(W + M, -M, 0), at(-M, -M, 0), at(-M, D + M, 0), at(W * 0.3, D + M, 0)]);
export const RING_FRONT = line([at(W + M, -M, 0), at(-M, -M, 0), at(-M, D + M, 0)]);
export const SHEET = poly([at(W + M, -M, 0), at(-M, -M, 0), at(-M, D + M, 0), at(0, D + M, 0), at(0, D, 0), at(0, 0, 0), at(W, 0, 0), at(W + M, 0, 0)]);
export const WET_LINE = line([at(W, 0, 0), at(0, 0, 0), at(0, D, 0)]);

/** The shape the scan's level cuts across the drawing, in percent of its box, from `up` to `down` units either side
 *  of the line where it meets the glass: a mask that is moved down the building shows the model above it. */
export function levelMask(above: number, below: number) {
  const [lx, ly] = at(W + 8, 0, 0);
  const [cx, cy] = at(0, 0, 0);
  const [rx, ry] = at(0, D + 10, 0);
  const px = (x: number) => `${r((x / TOWER.width) * 100)}%`;
  const py = (y: number) => `${r((y / TOWER.height) * 100)}%`;
  return `polygon(${px(lx)} ${py(ly - above)}, ${px(cx)} ${py(cy - above)}, ${px(rx)} ${py(ry - above)}, ${px(rx)} ${py(ry + below)}, ${px(cx)} ${py(cy + below)}, ${px(lx)} ${py(ly + below)})`;
}

/** The ground the building stands on: a plan grid, four metres a square, and the building's own footprint. */
export const GROUND = [
  ...Array.from({ length: 15 }, (_, i) => line([at(-14 + i * 4, -14, 0), at(-14 + i * 4, 30, 0)])),
  ...Array.from({ length: 12 }, (_, i) => line([at(-14, -14 + i * 4, 0), at(42, -14 + i * 4, 0)])),
].join("");
export const FOOTPRINT = poly([at(0, 0, 0), at(0, D, 0), at(W, D, 0), at(W, 0, 0)]);
/** The shadow it throws, away from the light on the left. */
export const SHADOW = poly([at(0, 0, 0), at(-9, 7, 0), at(-9, D + 7, 0), at(0, D, 0)]);

/** The panes of one zone, to light it on its own: the roof's are the lantern's. */
export const ZONE_PANES = {
  north: CELLS.map((c) => (c.zone === "north" && c.face === "N" ? pane("N", c.floor, c.bay) : "")).join(""),
  east: CELLS.map((c) => (c.face === "E" ? pane("E", c.floor, c.bay) : "")).join(""),
  shopfront: CELLS.map((c) => (c.zone === "shopfront" && c.face === "N" ? pane("N", c.floor, c.bay) : "")).join(""),
  roof: LANTERN_TOP + LANTERN_N + LANTERN_E,
};

/** Where each zone's number stands on the drawing, in percent of its box. */
const pin = ([x, y]: Pt) => [r((x / TOWER.width) * 100), r((y / TOWER.height) * 100)] as const;
export const ZONE_PINS = {
  north: pin(at(W * 0.5, 0, H * 0.58)),
  east: pin(at(0, D * 0.46, H * 0.72)),
  roof: pin(at((L.u0 + L.u1) / 2, (L.v0 + L.v1) / 2, LH + 0.6)),
  shopfront: pin(at(W * 0.5, 0, FLOOR_H * 0.58)),
};

/* The close-up of one wall (WashPicture). It is the same building in the same projection, cropped to a few
   storeys of its north face, twelve bays wide, so the wall repeats from storey to storey and the picture can drop
   by one storey for ever without a seam. Storey `WORK` is the one being washed. */
const WORK = 4;
const REACH = 12 * BAY_N;
export const WALL = { x: -4, y: 235, width: 200, height: 156.5 } as const;
export const WALL_BOX = `${WALL.x} ${WALL.y} ${WALL.width} ${WALL.height}`;
const wallFloors = Array.from({ length: 11 }, (_, i) => i);
const bays = (n: number) => Array.from({ length: n }, (_, i) => i);
const wallPane = (f: number, b: number) => {
  const lo = f * FLOOR_H + SLAB_H;
  const hi = (f + 1) * FLOOR_H;
  return poly([at((b + 1) * BAY_N, 0, lo), at(b * BAY_N, 0, lo), at(b * BAY_N, 0, hi), at((b + 1) * BAY_N, 0, hi)]);
};
const tall = wallFloors.length * FLOOR_H;
export const WALL_FACE = poly([at(REACH, 0, 0), at(0, 0, 0), at(0, 0, tall), at(REACH, 0, tall)]);
export const WALL_SIDE = poly([at(0, 0, 0), at(0, 6, 0), at(0, 6, tall), at(0, 0, tall)]);
export const WALL_SLABS = wallFloors.map((f) => poly([at(REACH, 0, f * FLOOR_H), at(0, 0, f * FLOOR_H), at(0, 0, f * FLOOR_H + SLAB_H), at(REACH, 0, f * FLOOR_H + SLAB_H)])).join("");
export const WALL_SIDE_SLABS = wallFloors.map((f) => poly([at(0, 0, f * FLOOR_H), at(0, 6, f * FLOOR_H), at(0, 6, f * FLOOR_H + SLAB_H), at(0, 0, f * FLOOR_H + SLAB_H)])).join("");
export const WALL_MULLIONS = [...bays(13).map((b) => line([at(b * BAY_N, 0, 0), at(b * BAY_N, 0, tall)])), ...bays(4).map((b) => line([at(0, b * BAY_E, 0), at(0, b * BAY_E, tall)]))].join("");
/** The storeys already washed, and the one the drone is on. */
export const WALL_DONE = wallFloors.filter((f) => f > WORK).flatMap((f) => bays(12).map((b) => wallPane(f, b))).join("");
export const WALL_WORK = bays(12).map((b) => wallPane(WORK, b)).join("");
/** The same bays on every storey hold a little more of the sky, so the repeat stays exact. */
export const WALL_BRIGHT = wallFloors.filter((f) => f > WORK).flatMap((f) => [1, 4, 5, 9].map((b) => wallPane(f, b))).join("");
export const WALL_WORK_BRIGHT = [1, 4, 5, 9].map((b) => wallPane(WORK, b)).join("");

const wx = (x: number) => `${r(((x - WALL.x) / WALL.width) * 1000) / 10}%`;
const wy = (y: number) => `${r(((y - WALL.y) / WALL.height) * 1000) / 10}%`;
const corners = [at(REACH, 0, WORK * FLOOR_H), at(0, 0, WORK * FLOOR_H), at(0, 0, (WORK + 1) * FLOOR_H), at(REACH, 0, (WORK + 1) * FLOOR_H)];
/** The working storey as a mask, and how far it (and the drone) slides along the wall and the wall drops. */
export const WALL_MASK = `polygon(${corners.map(([x, y]) => `${wx(x)} ${wy(y)}`).join(", ")})`;
export const WALL_RUN = { x: `${r(((REACH * nx) / WALL.width) * 1000) / 10}%`, y: `${r(((REACH * ny) / WALL.height) * 1000) / 10}%`, storey: `${r((STOREY / WALL.height) * 10000) / 100}%` };
/** The middle of the working storey at the corner, where the water lands at the end of a pass. */
export const WALL_HIT = at(0, 0, (WORK + 0.52) * FLOOR_H);
