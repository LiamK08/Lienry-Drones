import { clamp, glide, smooth } from "./ease";
import { FROM } from "./story";

/** The height that lies still while the land takes its shape. */
export const FLAT = 26.5;
/** The camera's angle from top to bottom, in degrees. */
export const FOV = 26;

type Shot = { x: number; z: number; y: number; dist: number; pol: number; az: number; /** How far the middle stands from the view's own, in halves of it. */ sx: number; sy: number };
type Shots = Record<"far" | "map" | "model" | "clean" | "report", Shot>;
const flat = { y: FLAT, pol: 0.0012, az: 0, sx: 0, sy: 0 };
/** From the whole suburb to the house, over it, close in for the clean and back out for the pack. */
const WIDE: Shots = {
  far: { ...flat, x: -170, z: 26, dist: 1560 },
  map: { ...flat, x: 6.4, z: 1.2, dist: 242 },
  model: { x: 8.4, z: -9.2, y: 26, dist: 117, pol: 1.02, az: 0.96, sx: 0, sy: 0 },
  clean: { x: -0.6, z: 1.6, y: 30.4, dist: 84, pol: 0.7, az: 0.98, sx: 0, sy: 0 },
  report: { x: 3, z: -3, y: 27, dist: 158, pol: 0.74, az: 1.22, sx: -0.58, sy: 0 },
};
const TALL: Shots = {
  far: { ...flat, x: -86, z: 40, dist: 1420 },
  map: { ...flat, x: 7.4, z: 4.4, dist: 262 },
  model: { x: 2.4, z: -3.4, y: 26, dist: 152, pol: 0.95, az: 0.94, sx: 0, sy: 0 },
  clean: { x: -0.6, z: 1.6, y: 30.4, dist: 104, pol: 0.7, az: 0.98, sx: 0, sy: 0 },
  report: { x: 3, z: -3, y: 27, dist: 200, pol: 0.74, az: 1.22, sx: 0, sy: 0.62 },
};

/** The one camera move of the scan, in its own seconds. */
const MOVE: [number, number] = [1.35, 7.6];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const blend = (a: Shot, b: Shot, k: number): Shot => ({
  x: mix(a.x, b.x, k), z: mix(a.z, b.z, k), y: mix(a.y, b.y, k), pol: mix(a.pol, b.pol, k), az: mix(a.az, b.az, k), sx: mix(a.sx, b.sx, k), sy: mix(a.sy, b.sy, k),
  dist: Math.exp(mix(Math.log(a.dist), Math.log(b.dist), k)),
});

export type View = Shot & { /** How much of the move from map to 3D is made. */ tilt: number };

/** A view that is nearly square or taller has shots of its own. */
export const isTall = (aspect: number) => aspect < 1.1;

/** Where the camera is at a moment of the story, on a view of this shape. */
export function viewAt(t: number, aspect: number): View {
  const of = isTall(aspect) ? TALL : WIDE;
  // The map always holds the whole border, however narrow it is.
  const shots = { ...of, map: { ...of.map, dist: of.map.dist * Math.max(1, (isTall(aspect) ? 0.96 : 1.02) / aspect) } };
  if (t < FROM.outline) {
    const k = glide(t, 1.05, 3);
    const dist = Math.exp(mix(Math.log(shots.far.dist), Math.log(shots.map.dist), k)) * (1 - 0.012 * smooth(t, 0, 1.3));
    // The house keeps its place on the screen while the map comes up to meet it.
    const off = clamp((dist - shots.map.dist) / (shots.far.dist - shots.map.dist));
    return { ...shots.map, x: mix(shots.map.x, shots.far.x, off), z: mix(shots.map.z, shots.far.z, off), dist, tilt: 0 };
  }
  const s = t - FROM.scan;
  const k = glide(s, ...MOVE);
  const map = { ...shots.map, dist: shots.map.dist * (1 - 0.03 * smooth(t, 3.2, 8.6)) };
  // After it has arrived the view drifts on round the house, picking up as the move runs out.
  const scan = blend(map, shots.model, k);
  scan.az += 0.028 * Math.max(0, s - 6.2) * smooth(s, 6.2, 9);
  scan.dist *= 1 - 0.07 * smooth(s, 6.6, 12.6);
  scan.y -= 3.2 * smooth(s, 7.6, 11.4);
  if (t < FROM.clean - 0.6) return { ...scan, tilt: k };
  const c = t - FROM.clean;
  const clean = { ...shots.clean, az: shots.clean.az + 0.03 * Math.max(0, c) };
  const near = blend(scan, clean, glide(c, -0.6, 2.3));
  const r = t - FROM.report;
  return { ...blend(near, { ...shots.report, az: shots.report.az + 0.018 * Math.max(0, r) }, glide(r, -0.35, 2.1)), tilt: 1 };
}

/** CSS pixels in a metre in the middle of the view. */
export const pixelsIn = (view: View, height: number) => height / (2 * Math.tan((FOV * Math.PI) / 360)) / view.dist;
