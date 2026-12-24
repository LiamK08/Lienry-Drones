import { PAD, type P2, type P3 } from "./site";

/**
 * The scan flight in seconds: up from the round court, two laps inside the border at two heights, and back
 * down. The points a lap finds, the photo it has covered, the panel's numbers and the drone all read this one clock.
 */
export const SCAN_S = 11;
export const LAPS = 2;
const UP: [number, number] = [0.1, 1.15];
const FLY: [number, number] = [0.95, 7.95];
const DOWN: [number, number] = [7.8, 9.7];
/** Over the court, lap by lap. */
const HEIGHTS = [12, 17];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Slow away, steady through the middle, and a long soft arrival. */
export const glide = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a)) ** 1.12;
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** The lap, two metres and more inside the border all the way round. */
const LAP: P2[] = [[3.2, 20.8], [-6.5, 23.2], [-15.5, 18.6], [-18.6, 8.8], [-15.4, -2], [-9.2, -10.2], [-2.4, -19.4], [3.4, -27.4], [12, -27.6], [20.6, -21.6], [26, -11.6], [27.2, 0.4], [22.4, 11.2], [13, 18.2]];
/** What the laps go round. */
export const MIDDLE: P2 = [3.2, -3];

const STEPS = 720;
/** The lap as even steps along its length. */
const TRACK: P2[] = (() => {
  const n = LAP.length;
  const fine: P2[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [LAP[(i + n - 1) % n], LAP[i], LAP[(i + 1) % n], LAP[(i + 2) % n]];
    for (let s = 0; s < 60; s++) {
      const k = s / 60;
      const f = (w: number, x: number, y: number, z: number) => 0.5 * (2 * x + (y - w) * k + (2 * w - 5 * x + 4 * y - z) * k * k + (3 * x - w - 3 * y + z) * k * k * k);
      fine.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]);
    }
  }
  fine.push(fine[0]);
  const run = [0];
  for (let i = 1; i < fine.length; i++) run.push(run[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const even: P2[] = [];
  let j = 1;
  for (let i = 0; i <= STEPS; i++) {
    const at = (run[run.length - 1] * i) / STEPS;
    while (j < run.length - 1 && run[j] < at) j++;
    const k = (at - run[j - 1]) / (run[j] - run[j - 1] || 1);
    even.push([fine[j - 1][0] + (fine[j][0] - fine[j - 1][0]) * k, fine[j - 1][1] + (fine[j][1] - fine[j - 1][1]) * k]);
  }
  return even;
})();

/** How many laps are flown at a moment: a soft start and end round a steady pace. */
export function lapsAt(t: number): number {
  const [a, b] = FLY;
  const ramp = 0.9;
  const v = LAPS / (b - a - ramp);
  const x = clamp(t - a, 0, b - a);
  const end = b - a;
  if (x < ramp) return (v * x * x) / (2 * ramp);
  if (x > end - ramp) return LAPS - (v * (end - x) ** 2) / (2 * ramp);
  return v * (x - ramp / 2);
}

/** When the drone has flown this many laps. */
export function whenFlown(laps: number): number {
  let [a, b] = FLY;
  for (let i = 0; i < 22; i++) {
    const m = (a + b) / 2;
    if (lapsAt(m) < laps) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

function track(laps: number): P2 {
  const s = (((laps % 1) + 1) % 1) * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(s));
  const k = s - i;
  const [a, b] = [TRACK[i], TRACK[i + 1]];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}

/** The height of the flight over the court, after this many laps. */
export const heightAt = (laps: number) => HEIGHTS[0] + (HEIGHTS[1] - HEIGHTS[0]) * smooth(laps, 0.86, 1.12);

/** Where the drone is, x, its height over the court and z, and the way it looks (radians, 0 is north). */
export function droneAt(t: number): { at: P3; heading: number } {
  const laps = lapsAt(t);
  const [x, z] = track(laps);
  const up = smooth(t, ...UP);
  const down = smooth(t, ...DOWN);
  const h = heightAt(laps) * up * (1 - down);
  const [nx, nz] = track(laps + 0.012);
  const home = smooth(t, FLY[1], DOWN[1] - 0.4);
  return { at: [x + (PAD[0] - x) * home, h, z + (PAD[2] - z) * home], heading: Math.atan2(nx - x, -(nz - z)) };
}

/** The way flown, as points with the moment each was passed. */
export function trackPoints(): { x: number; h: number; z: number; t: number }[] {
  const list = [];
  for (let i = 0; i <= 300; i++) {
    const laps = (i / 300) * LAPS;
    const [x, z] = track(laps);
    list.push({ x, h: heightAt(laps), z, t: whenFlown(laps) });
  }
  return list;
}

/** For each bearing round the middle, how much of a lap is flown when the drone passes it. */
const BEARINGS = 720;
const PASSED: Float32Array = (() => {
  const list = new Float32Array(BEARINGS);
  const bearing = (p: P2) => Math.atan2(p[0] - MIDDLE[0], -(p[1] - MIDDLE[1]));
  const first = bearing(TRACK[0]);
  let last = 0;
  let from = 0;
  for (let i = 1; i <= STEPS; i++) {
    // The lap goes round to the west first, so the bearing grows.
    let b = bearing(TRACK[i]) - first;
    while (b < last - Math.PI) b += Math.PI * 2;
    b = i === STEPS ? Math.PI * 2 : Math.max(last, Math.min(b, Math.PI * 2));
    const to = Math.min(BEARINGS - 1, Math.floor((b / (Math.PI * 2)) * BEARINGS));
    for (; from <= to; from++) list[from] = i / STEPS;
    last = b;
  }
  for (; from < BEARINGS; from++) list[from] = 1;
  return list;
})();
const FIRST = Math.atan2(TRACK[0][0] - MIDDLE[0], -(TRACK[0][1] - MIDDLE[1]));

/** When the drone's LiDAR passes over a place, on its first or second lap. */
const WHEN: Float32Array[] = [0, 1].map((lap) => PASSED.map((part) => whenFlown(lap + part)));
export function seenAt(x: number, z: number, lap: 0 | 1): number {
  const dx = x - MIDDLE[0];
  const dz = z - MIDDLE[1];
  let turn = (Math.atan2(dx, -dz) - FIRST) / (Math.PI * 2);
  turn -= Math.floor(turn);
  const u = turn * BEARINGS;
  const i = Math.min(BEARINGS - 1, Math.floor(u));
  const list = WHEN[lap];
  const next = i + 1 < BEARINGS ? list[i + 1] : list[i];
  return list[i] + (next - list[i]) * (u - i) + Math.hypot(dx, dz) * 0.004;
}

/** The whole flight as the panel gives it when it is over: its length at an easy pace, in minutes and seconds. */
export const FLIGHT_TIME = "4 min 10 s";

export type ScanReading = { title: string; share: number; height: number; battery: number; done: boolean };

/** What the panel says at a moment. */
export function scanReading(t: number): ScanReading {
  const laps = lapsAt(t);
  const title = t < 0.95 ? "Taking off" : laps < LAPS - 0.0005 ? `Scanning lap ${Math.min(LAPS, Math.floor(laps) + 1)} of ${LAPS}` : t < 9.75 ? "Coming home to the pad" : "Scan complete";
  return { title, share: laps / LAPS, height: droneAt(t).at[1], battery: Math.round(96 - 9 * clamp(t / DOWN[1])), done: t >= 9.75 };
}
