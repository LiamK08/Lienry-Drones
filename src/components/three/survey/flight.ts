import { clamp, smooth } from "./ease";
import type { P2, P3 } from "./shapes";

/**
 * A scan flight in seconds: up from where the drone stands, its laps inside the border at one height after another,
 * and home. The points a lap finds, the photo it has covered, the panel's numbers and the drone all read this one clock.
 */
export type Course = {
  /** One lap, its bearing growing from the middle: from the south by the west and the north to the east. */
  track: readonly P2[];
  /** What the laps go round. */
  middle: P2;
  /** The height of each lap over `base`. */
  heights: readonly number[];
  base: number;
  /** The least height over `base` at a place on the way, where something stands under it. */
  clear?: (x: number, z: number) => number;
  /** Where the drone stands: x, its height over `base`, z. */
  home: P3;
  up: [number, number];
  /** When it goes sideways from there to the first lap; left out where the lap starts over it. */
  out?: [number, number];
  fly: [number, number];
  down: [number, number];
  /** When the panel turns to what was found. */
  done: number;
  /** What the panel says while the drone goes home. */
  coming: string;
  points: number;
  battery: [number, number];
};
export type ScanReading = { title: string; share: number; height: number; battery: number; /** Metres flown on its laps. */ flown: number; points: number; done: boolean };
export type Flight = ReturnType<typeof makeFlight>;

const STEPS = 720;
/** For each bearing round the middle, how much of a lap is flown when the drone passes it. */
const BEARINGS = 720;

/** The lap as even steps along its length. */
function even(lap: readonly P2[]): P2[] {
  const n = lap.length;
  const fine: P2[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [lap[(i + n - 1) % n], lap[i], lap[(i + 1) % n], lap[(i + 2) % n]];
    for (let s = 0; s < 60; s++) {
      const k = s / 60;
      const f = (w: number, x: number, y: number, z: number) => 0.5 * (2 * x + (y - w) * k + (2 * w - 5 * x + 4 * y - z) * k * k + (3 * x - w - 3 * y + z) * k * k * k);
      fine.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]);
    }
  }
  fine.push(fine[0]);
  const run = [0];
  for (let i = 1; i < fine.length; i++) run.push(run[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const list: P2[] = [];
  let j = 1;
  for (let i = 0; i <= STEPS; i++) {
    const at = (run[run.length - 1] * i) / STEPS;
    while (j < run.length - 1 && run[j] < at) j++;
    const k = (at - run[j - 1]) / (run[j] - run[j - 1] || 1);
    list.push([fine[j - 1][0] + (fine[j][0] - fine[j - 1][0]) * k, fine[j - 1][1] + (fine[j][1] - fine[j - 1][1]) * k]);
  }
  return list;
}

/** A line of heights with no step steeper than a drone climbs beside a building, and no corner in it. */
function even3(list: number[], way: readonly P2[]): number[] {
  const pace = Math.hypot(way[1][0] - way[0][0], way[1][1] - way[0][1]);
  const reach = Math.ceil(9 / pace);
  const at = (i: number) => list[((i % STEPS) + STEPS) % STEPS];
  const climbed = list.map((_, i) => {
    let h = -Infinity;
    for (let j = -reach; j <= reach; j++) h = Math.max(h, at(i + j) - Math.max(0, Math.abs(j) * pace - 2.4) * 1.1);
    return h;
  });
  const soft = Math.ceil(3 / pace);
  return climbed.map((_, i) => {
    let sum = 0;
    for (let j = -soft; j <= soft; j++) sum += climbed[(((i + j) % STEPS) + STEPS) % STEPS];
    return sum / (2 * soft + 1);
  });
}

export function makeFlight(course: Course) {
  const { middle, heights, fly, up, down, out, home, done } = course;
  const laps = heights.length;
  const way = even(course.track);
  const long = STEPS * Math.hypot(way[1][0] - way[0][0], way[1][1] - way[0][1]);

  /** How many laps are flown at a moment: a soft start and end round a steady pace. */
  const lapsAt = (t: number): number => {
    const [a, b] = fly;
    const ramp = 0.9;
    const v = laps / (b - a - ramp);
    const x = clamp(t - a, 0, b - a);
    const end = b - a;
    if (x < ramp) return (v * x * x) / (2 * ramp);
    if (x > end - ramp) return laps - (v * (end - x) ** 2) / (2 * ramp);
    return v * (x - ramp / 2);
  };
  /** When the drone has flown this many laps. */
  const whenFlown = (n: number): number => {
    let [a, b] = fly;
    for (let i = 0; i < 22; i++) {
      const m = (a + b) / 2;
      if (lapsAt(m) < n) a = m;
      else b = m;
    }
    return (a + b) / 2;
  };
  const on = (n: number): P2 => {
    const s = (((n % 1) + 1) % 1) * STEPS;
    const i = Math.min(STEPS - 1, Math.floor(s));
    const k = s - i;
    const [a, b] = [way[i], way[i + 1]];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  /** The height of the flight after this many laps: it climbs as one lap runs into the next. */
  const level = (n: number) => heights.reduce((h, to, i) => (i ? h + (to - heights[i - 1]) * smooth(n, i - 0.14, i + 0.12) : to), 0);
  /** What it has to clear at each step, climbing in good time and coming down as gently. */
  const least = course.clear && even3(way.map(([x, z]) => course.clear!(x, z)), way);
  const heightAt = (n: number) => {
    const h = level(n);
    if (!least) return h;
    const s = (((n % 1) + 1) % 1) * STEPS;
    const i = Math.min(STEPS - 1, Math.floor(s));
    const c = least[i] + (least[i + 1] - least[i]) * (s - i);
    const near = Math.max(0, 1 - Math.abs(h - c) / 2.4);
    return Math.max(h, c) + near * near * 0.6;
  };

  const bearing = (p: P2) => Math.atan2(p[0] - middle[0], -(p[1] - middle[1]));
  /** The bearing the laps start on. */
  const first = bearing(way[0]);
  const passed = new Float32Array(BEARINGS);
  let last = 0;
  let from = 0;
  for (let i = 1; i <= STEPS; i++) {
    let b = bearing(way[i]) - first;
    while (b < last - Math.PI) b += Math.PI * 2;
    b = i === STEPS ? Math.PI * 2 : Math.max(last, Math.min(b, Math.PI * 2));
    const to = Math.min(BEARINGS - 1, Math.floor((b / (Math.PI * 2)) * BEARINGS));
    for (; from <= to; from++) passed[from] = i / STEPS;
    last = b;
  }
  for (; from < BEARINGS; from++) passed[from] = 1;
  const when = heights.map((_, lap) => passed.map((part) => whenFlown(lap + part)));

  /** Where the drone is, x, its height over the base and z, and the way it looks (radians, 0 is north). */
  const droneAt = (t: number): { at: P3; heading: number } => {
    const n = lapsAt(t);
    const [x, z] = on(n);
    const risen = smooth(t, ...up);
    const landed = smooth(t, ...down);
    const h = home[1] + (heightAt(n) - home[1]) * risen * (1 - landed);
    const [nx, nz] = on(n + 0.012);
    const back = Math.max(smooth(t, fly[1], down[1] - 0.4), out ? 1 - smooth(t, ...out) : 0);
    return { at: [x + (home[0] - x) * back, h, z + (home[2] - z) * back], heading: Math.atan2(nx - x, -(nz - z)) };
  };

  return {
    ...course, laps, first, lapsAt, whenFlown, heightAt, droneAt,
    /** The way flown, as points with the moment each was passed. */
    way(): { x: number; h: number; z: number; t: number }[] {
      const count = 150 * laps;
      return Array.from({ length: count + 1 }, (_, i) => {
        const n = (i / count) * laps;
        const [x, z] = on(n);
        return { x, h: heightAt(n), z, t: whenFlown(n) };
      });
    },
    /** When the drone's LiDAR passes over a place on one of its laps. */
    seenAt(x: number, z: number, lap: number): number {
      const dx = x - middle[0];
      const dz = z - middle[1];
      let turn = (Math.atan2(dx, -dz) - first) / (Math.PI * 2);
      turn -= Math.floor(turn);
      const u = turn * BEARINGS;
      const i = Math.min(BEARINGS - 1, Math.floor(u));
      const list = when[lap];
      const next = i + 1 < BEARINGS ? list[i + 1] : list[i];
      return list[i] + (next - list[i]) * (u - i) + Math.hypot(dx, dz) * 0.004;
    },
    /** What the panel says at a moment. */
    read(t: number): ScanReading {
      const n = lapsAt(t);
      const title = t < fly[0] ? "Taking off" : n < laps - 0.0005 ? `Scanning lap ${Math.min(laps, Math.floor(n) + 1)} of ${laps}` : t < done ? course.coming : "Scan complete";
      const [full, used] = course.battery;
      return { title, share: n / laps, height: droneAt(t).at[1], battery: Math.round(full - used * clamp(t / down[1])), flown: long * n, points: Math.round(course.points * clamp(n / laps) ** 0.92), done: t >= done };
    },
  };
}
