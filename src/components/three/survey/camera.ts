import { clamp, glide, smooth } from "./ease";
import { FROM } from "./steps";

/** The camera's angle from top to bottom, in degrees. */
export const FOV = 26;

export type Shot = { x: number; z: number; y: number; dist: number; pol: number; az: number; /** How far the middle stands from the view's own, in halves of it. */ sx: number; sy: number };
export type Shots = Record<"far" | "map" | "model" | "clean" | "report", Shot>;
export type View = Shot & { /** How much of the move from map to 3D is made. */ tilt: number };

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const blend = (a: Shot, b: Shot, k: number): Shot => ({
  x: mix(a.x, b.x, k), z: mix(a.z, b.z, k), y: mix(a.y, b.y, k), pol: mix(a.pol, b.pol, k), az: mix(a.az, b.az, k), sx: mix(a.sx, b.sx, k), sy: mix(a.sy, b.sy, k),
  dist: Math.exp(mix(Math.log(a.dist), Math.log(b.dist), k)),
});

/** A view that is nearly square or taller has shots of its own. */
export const isTall = (aspect: number) => aspect < 1.1;

/** What a scene gives its camera: its shots on a wide and on a tall view, and its own move through the scan. */
export type Camera = {
  wide: Shots;
  tall: Shots;
  /** The scan, in its own seconds, from the map as the step finds it. */
  scan: (map: Shot, shots: Shots, s: number) => View;
};

/** Where the camera is at a moment of the story, on a view of this shape. */
export function viewOf({ wide, tall, scan }: Camera, t: number, aspect: number): View {
  const of = isTall(aspect) ? tall : wide;
  // The map always holds the whole border, however narrow it is.
  const shots = { ...of, map: { ...of.map, dist: of.map.dist * Math.max(1, (isTall(aspect) ? 0.96 : 1.02) / aspect) } };
  if (t < FROM.outline) {
    const k = glide(t, 1.05, 3);
    const dist = Math.exp(mix(Math.log(shots.far.dist), Math.log(shots.map.dist), k)) * (1 - 0.012 * smooth(t, 0, 1.3));
    // The building keeps its place on the screen while the map comes up to meet it.
    const off = clamp((dist - shots.map.dist) / (shots.far.dist - shots.map.dist));
    return { ...shots.map, x: mix(shots.map.x, shots.far.x, off), z: mix(shots.map.z, shots.far.z, off), dist, tilt: 0 };
  }
  const map = { ...shots.map, dist: shots.map.dist * (1 - 0.03 * smooth(t, 3.2, 8.6)) };
  const found = scan(map, shots, t - FROM.scan);
  if (t < FROM.clean - 0.6) return found;
  const c = t - FROM.clean;
  const clean = { ...shots.clean, az: shots.clean.az + 0.03 * Math.max(0, c) };
  const near = blend(found, clean, glide(c, -0.6, 2.3));
  const r = t - FROM.report;
  return { ...blend(near, { ...shots.report, az: shots.report.az + 0.018 * Math.max(0, r) }, glide(r, -0.35, 2.1)), tilt: 1 };
}

/** CSS pixels in a metre in the middle of the view. */
export const pixelsIn = (view: View, height: number) => height / (2 * Math.tan((FOV * Math.PI) / 360)) / view.dist;
