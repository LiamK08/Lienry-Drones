// The canvas of /company's street: what each pane looks like dull, wet and clean, and a painter that repaints only
// the panes that changed. No DOM beyond the context it is given; TowerWash runs the clock and flies the drones.
import { FLOOR, type Street } from "./canyon";

/** Where a drone's water lands at a moment of the wash: seconds, then the place. */
export type Fix = readonly [t: number, x: number, y: number];

export type Light = {
  /** How far up the glass the glint has got; far off when there is none. */
  glint: number;
  /** The visitor's light: where it is, and how strong. */
  x: number;
  y: number;
  on: number;
};

/** The time a finished picture is drawn at. */
export const DONE = 1e6;

type RGB = readonly [number, number, number];

// The palette's own values (globals.css), and the steps between them.
const NIGHT: RGB = [17, 26, 34];
const DUST: readonly [RGB, RGB] = [[27, 38, 49], [58, 72, 86]];
const DEBRIS: RGB = [208, 138, 58];
const GLASS: readonly (readonly [at: number, colour: RGB])[] = [
  [0, [19, 44, 66]],
  [0.14, [22, 69, 105]],
  [0.34, [31, 93, 140]],
  [0.5, [44, 113, 165]],
  [0.66, [74, 143, 192]],
  [0.84, [156, 202, 238]],
  [0.95, [234, 240, 246]],
  [1, [255, 255, 255]],
];

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const css = (c: RGB) => `rgb(${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])})`;
const bell = (v: number, w: number) => Math.exp((-v * v) / (2 * w * w));

/** A steady random number for a pair of integers, so the street looks the same on every visit. */
function rnd(a: number, b = 0) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** The same, smoothed between whole numbers: soft patches instead of single panes. */
function patch(x: number, y: number, seed = 0) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = ease(x - i);
  const v = ease(y - j);
  const at = (a: number, b: number) => rnd(a + seed * 91, b - seed * 57);
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}

// Every colour as one table, so a pane's look is one number: the glass from deep to white, then the dull panes,
// by their dust and by how much debris lies on them.
const TONES = 128;
const DUSTS = 16;
const AMBERS = 10;
const COLOURS: string[] = [];
for (let i = 0; i < TONES; i++) {
  const t = i / (TONES - 1);
  const k = Math.max(1, GLASS.findIndex(([at]) => t <= at));
  const [a, from] = GLASS[k - 1];
  const [b, to] = GLASS[k];
  COLOURS.push(css(mix(from, to, (t - a) / (b - a))));
}
for (let i = 0; i < DUSTS; i++) for (let j = 0; j < AMBERS; j++) COLOURS.push(css(mix(mix(DUST[0], DUST[1], i / (DUSTS - 1)), DEBRIS, (0.9 * j) / (AMBERS - 1))));
const toneOf = (t: number) => Math.round(clamp(t) * (TONES - 1));
const dullOf = (dust: number, amber: number) => TONES + Math.round(clamp(dust) * (DUSTS - 1)) * AMBERS + Math.round(clamp(amber) * (AMBERS - 1));

/** The walls behind the panes: a side catches a little less of the sky than a front. */
const WALL = { side: "rgb(13 20 27)", front: "rgb(20 30 39)" } as const;
const GROUND = css(NIGHT);

/** A pane as itself, or as a run of water that covers the seam under it too. */
const STILL = 0;
const RUN = 1;

export function createPainter(ctx: CanvasRenderingContext2D, scale: number, street: Street, fixes: readonly [readonly Fix[], readonly Fix[]]) {
  const { w, h, eye, faces } = street;
  /** Per pane: the four corners of the pane, then of its cell (pane and seams), then its middle. */
  const quads: number[] = [];
  const base: string[] = [];
  const slab: number[] = [];
  const room: number[] = [];
  const tone: number[] = [];
  const dust: number[] = [];
  const amber: number[] = [];
  const at: number[] = [];
  const dry: number[] = [];
  const settle: number[] = [];
  const mirror: number[] = [];
  const lit: number[] = [];
  const rooms = new Map<number, number>();

  // Debris lies in a few soft patches, near the eye where it can be read: across and down the page.
  const marks = [
    [0.05, 0.3, 0.05, 0.085],
    [0.115, 0.62, 0.035, 0.07],
    [0.275, 0.6, 0.03, 0.05],
    [0.965, 0.52, 0.045, 0.08],
    [0.88, 0.24, 0.035, 0.07],
    [0.72, 0.66, 0.03, 0.05],
  ];

  faces.forEach((f, fi) => {
    const s = f.side > 0 ? 1 : 0;
    const wall = WALL[f.kind];
    const gap = 0.15;
    for (let k = 0; k < f.floors; k++) {
      for (let j = 0; j < 4; j++) {
        const isSlab = j === 3;
        const top = f.height - (k * FLOOR + j) * f.row;
        const tall = isSlab ? 0.5 : 1;
        const low = top - tall * f.row;
        if (low < -0.05 * f.row) continue;
        // Off the top of the page, for the nearest towers.
        if (Math.max(f.at(0, low)[1], f.at(f.length, low)[1]) < -2) continue;
        for (let c = 0; c < f.cols; c++) {
          const u0 = c * f.col;
          const u1 = u0 + f.col;
          const quad = (a: number, b: number, y0: number, y1: number) => [...f.at(a, y0), ...f.at(b, y0), ...f.at(b, y1), ...f.at(a, y1)];
          const v = isSlab ? 0.16 : 0.13;
          const inner = quad(u0 + gap * f.col, u1 - gap * f.col, top - v * f.row, low + v * f.row);
          const cell = quad(u0, u1, top, low);
          const x = (inner[0] + inner[2] + inner[4] + inner[6]) / 4;
          const y = (inner[1] + inner[3] + inner[5] + inner[7]) / 4;
          if (y < -20 || y > h + 20 || x < -20 || x > w + 20) continue;
          const id = fi * 1e5 + (k * 4 + j) * 100 + c;
          const own = rnd(id, 11);
          const wide = 2 + Math.floor(3 * rnd(fi * 31 + k, 7));
          const key = fi * 1e4 + k * 60 + Math.floor((c + (k % 3)) / wide);
          let r = rooms.get(key);
          if (r === undefined) {
            r = lit.length;
            rooms.set(key, r);
            lit.push(y < eye[1] - 30 && rnd(key, 5) > 0.955 ? 1 : 0);
          }

          // Clean: the glass gives back the light at the end of the street, most where it runs away from the
          // reader, and the sky lies across it in broad bands that follow each wall.
          const from = Math.hypot((x - eye[0]) / (w * 0.5), (y - eye[1]) / (h * 0.86));
          const band = (0.5 + 0.5 * Math.sin((x * 0.5 * -f.side + y * 0.9) / (h * 0.14) + fi * 1.7 + 1.5 * patch(x / 190, y / 230))) ** 2.4;
          let t = f.tower === 0 ? 0.1 + 0.6 * bell(from - 0.42, 0.32) + 0.44 * band : f.kind === "side" ? 0.2 + 0.44 * bell(from, 0.4) + 0.22 * band : 0.14 + 0.28 * bell(from, 0.5) + 0.46 * band;
          t += 0.1 * (rnd(key, 9) - 0.5) + 0.12 * (own - 0.5);
          if (isSlab) t = t * 0.8 + 0.02;

          let d = 0;
          for (const [mx, my, rx, ry] of marks) d = Math.max(d, Math.exp(-(((x / w - mx) / rx) ** 2 + ((y / h - my) / ry) ** 2)));
          d = clamp((d + 0.4 * (own - 0.5) - 0.34) / 0.6) * (isSlab ? 0.5 : 1);
          const grey = (0.06 + 0.56 * patch(x / 70, y / 80, 5) + 0.36 * (own - 0.5) + 0.2 * bell(from, 0.3)) * (isSlab ? 0.4 : 1);

          // When this side's water gets here: soon after its drone passes, later the further off, and it runs on
          // down each column by its own length, so the front has a ragged foot.
          let when = DONE;
          for (const [ft, fx, fy] of fixes[s]) {
            const below = y - fy;
            const soon = ft + Math.abs(x - fx) / (w * 0.26 + 120) + (below > 0 ? below / (h * 0.24) : -below / 1100);
            if (soon < when) when = soon;
          }
          const ragged = 0.32 * rnd(fi * 91 + c, 3) ** 1.5 + 0.12 * patch(c / 2.4, fi + 0.5, 4);
          when = Math.max(0.2, when - ragged + 0.05 * (own - 0.5));

          const add = (q: number[], c2: number[], ground: number) => {
            quads.push(...q, ...c2, x, y);
            base.push(ground ? GROUND : wall);
            slab.push(isSlab ? 1 : 0);
            room.push(r!);
            tone.push(clamp(t, 0.03, 0.97));
            dust.push(clamp(grey));
            amber.push(d);
            at.push(when);
            dry.push(0.7 + 0.8 * rnd(id, 23));
            settle.push(rnd(id, 31));
            mirror.push(ground);
          };
          add(inner, cell, 0);
          // The lowest floors again in the wet street, fading as they go down.
          const deep = low / (f.row * FLOOR * 3.2);
          if (deep < 1 && f.tower < 4) {
            const q = quad(u0 + gap * f.col, u1 - gap * f.col, -low - v * f.row, -top + v * f.row);
            const e = quad(u0, u1, -low, -top);
            if (Math.min(q[1], q[3]) < h) add(q, e, 0.42 * (1 - deep) ** 1.3);
          }
        }
      }
    }
  });

  const count = base.length;
  const Q = Float32Array.from(quads);
  const drawn = new Int32Array(count).fill(-1);
  const goal = Float32Array.from(lit);
  const glow = Float32Array.from(lit);

  // The walls themselves.
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const path = (pts: readonly (readonly [number, number])[]) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  };
  for (const f of faces) {
    path([f.at(0, 0), f.at(0, f.height), f.at(f.length, f.height), f.at(f.length, 0)]);
    ctx.closePath();
    ctx.fillStyle = WALL[f.kind];
    ctx.fill();
  }
  const fill = (o: number, foot: number) => {
    ctx.beginPath();
    ctx.moveTo(Q[o], Q[o + 1]);
    ctx.lineTo(Q[o + 2], Q[o + 3]);
    ctx.lineTo(Q[o + 4], Q[foot + 5]);
    ctx.lineTo(Q[o + 6], Q[foot + 7]);
    ctx.fill();
  };

  return {
    count,
    /** When the last pane has dried. */
    ends: Math.max(...at.map((t, i) => t + dry[i])),
    /** One office switches its light on, or off. */
    flick(n: number) {
      const burning = [...goal.keys()].filter((k) => goal[k]);
      if (burning.length > lit.length * 0.05 && burning.length) goal[burning[Math.floor(rnd(n, 47) * burning.length)]] = 0;
      else goal[Math.floor(rnd(n, 41) * lit.length)] = 1;
    },
    /** Paints the street `t` seconds into the wash, under the light given; returns how many panes it repainted. */
    paint(t: number, light: Light, dt: number) {
      for (let r = 0; r < glow.length; r++) {
        const to = goal[r];
        if (glow[r] !== to) glow[r] = to > glow[r] ? Math.min(to, glow[r] + dt * 2.4) : Math.max(to, glow[r] - dt * 1.6);
      }
      let n = 0;
      for (let i = 0; i < count; i++) {
        const o = i * 18;
        const x = Q[o + 16];
        const y = Q[o + 17];
        const age = t - at[i];
        let shine = 0;
        const along = x * 0.62 + y * 0.8 - light.glint;
        if (along > -200 && along < 130) shine = 0.46 * bell(along, 36) + 0.3 * bell(along + 108, 11);
        if (light.on > 0.004) {
          const dx = x - light.x;
          const dy = y - light.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 7e4) shine += light.on * 0.6 * bell(Math.sqrt(d2), 86);
        }
        const office = slab[i] ? 0 : glow[room[i]];
        let colour: number;
        let shape = STILL;
        if (age < 0) {
          colour = office > 0.5 && amber[i] < 0.25 ? toneOf(0.86) : dullOf(dust[i] + shine * 0.8, amber[i]);
        } else {
          let light1 = tone[i];
          if (office > 0) light1 += (0.86 + 0.1 * settle[i] - light1) * office;
          const k = age / dry[i];
          if (k < 1) {
            // Wet: white as the water arrives, paling through the glass's own steps as it runs off.
            light1 += (1 - light1) * (k < 0.3 ? 1 : 1 - ease((k - 0.3) / 0.7));
            if (k < 0.62) shape = RUN;
          }
          colour = toneOf(light1 + (1 - light1) * shine);
        }
        const look = colour * 2 + shape;
        if (drawn[i] === look) continue;
        drawn[i] = look;
        n++;
        ctx.fillStyle = base[i];
        fill(o + 8, o + 8);
        ctx.fillStyle = COLOURS[colour];
        if (mirror[i]) ctx.globalAlpha = mirror[i];
        fill(o, shape === RUN ? o + 8 : o);
        if (mirror[i]) ctx.globalAlpha = 1;
      }
      return n;
    },
  };
}

export type Painter = ReturnType<typeof createPainter>;
