// The glass of /company's two towers, pane by pane: what each pane looks like dull, wet and clean, and the
// painter that keeps one canvas up to date by repainting only the panes that changed. No DOM and no React here:
// TowerWash.tsx measures the towers, runs the clock and moves the drones.

/** One pane and its gap, across and down. A floor is three rows of panes and the slab line under them. */
export const PITCH = 16;
export const FLOOR = 56;
const PANE = 11;
const SLAB = 3;
/** The gap on a pane's left and right inside its pitch (they add up to the 5px between panes). */
const LEFT = 3;

/** A block of a tower, in the canvas's pixels. `inner` is its edge nearer the words, `outer` the other one. */
export type Block = { side: 0 | 1; inner: number; outer: number; top: number };

/** Where a drone is at a moment of the wash: seconds, then its centre. */
export type Fix = readonly [t: number, x: number, y: number];

type RGB = readonly [number, number, number];

// The palette's own values (globals.css): night, ink-raised, ink-hover, the accent and its steps, tint, white.
const NIGHT: RGB = [17, 26, 34];
const SLATE: readonly [RGB, RGB] = [[25, 35, 45], [51, 65, 79]];
const DEBRIS: RGB = [208, 138, 58];
const GLASS: readonly (readonly [at: number, colour: RGB])[] = [
  [0, [20, 42, 62]],
  [0.12, [22, 69, 105]],
  [0.32, [31, 93, 140]],
  [0.48, [44, 113, 165]],
  [0.66, [74, 143, 192]],
  [0.85, [156, 202, 238]],
  [0.96, [234, 240, 246]],
  [1, [255, 255, 255]],
];

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const css = (c: RGB) => `rgb(${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])})`;
const bell = (v: number, w: number) => Math.exp((-v * v) / (2 * w * w));

/** A steady random number for a pair of integers, so the towers look the same on every visit. */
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

// Every colour the painter uses, as one table, so a pane's look is one number: the glass from deep to white,
// then the dull panes, slate by how much debris lies on them.
const TONES = 128;
const SLATES = 16;
const AMBERS = 10;
const COLOURS: string[] = [];
for (let i = 0; i < TONES; i++) {
  const t = i / (TONES - 1);
  const k = GLASS.findIndex(([at]) => t <= at);
  const [a, from] = GLASS[Math.max(0, k - 1)];
  const [b, to] = GLASS[k];
  COLOURS.push(css(mix(from, to, b > a ? (t - a) / (b - a) : 1)));
}
for (let i = 0; i < SLATES; i++) for (let j = 0; j < AMBERS; j++) COLOURS.push(css(mix(mix(SLATE[0], SLATE[1], i / (SLATES - 1)), DEBRIS, j / (AMBERS - 1))));
const toneOf = (t: number) => Math.round(clamp(t) * (TONES - 1));
const dullOf = (slate: number, amber: number) => TONES + Math.round(clamp(slate) * (SLATES - 1)) * AMBERS + Math.round(clamp(amber) * (AMBERS - 1));

/** The shapes a pane is drawn in: itself; a run of water that also covers the gap under it; the run's round head. */
const STILL = 0;
const RUN = 1;
const HEAD = 2;

/** Debris on the dull glass: the side it is on, its place across that tower and up it, and its reach, all as shares. */
const PATCHES: readonly (readonly [side: 0 | 1, across: number, up: number, w: number, h: number])[] = [
  [0, 0.44, 0.78, 46, 52],
  [0, 0.16, 0.45, 42, 62],
  [0, 0.72, 0.3, 40, 44],
  [1, 0.3, 0.42, 44, 54],
  [1, 0.7, 0.74, 48, 50],
  [1, 0.82, 0.2, 42, 56],
];

export type Light = {
  /** Where the glint has got to, along its slant; far off the towers when there is none. */
  glint: number;
  /** The visitor's light: where it is, and how strong (0 when the pointer is elsewhere). */
  x: number;
  y: number;
  on: number;
};

/** Everything after the wash: the time a finished picture is drawn at. */
export const DONE = 1e6;

/**
 * The towers' panes and their painter. `fixes` are the drones' own positions through the wash, one list a side:
 * a pane is washed as its drone passes, a little later the further it lies from the drone, and the water then
 * runs on down, so the bright front always trails the drone that makes it.
 */
export function createGlass(ctx: CanvasRenderingContext2D, scale: number, width: number, height: number, blocks: readonly Block[], fixes: readonly [readonly Fix[], readonly Fix[]], hole: { x: number; y: number; w: number; h: number } | null) {
  const xs: number[] = [];
  const ys: number[] = [];
  const slab: number[] = [];
  const room: number[] = [];
  const tone: number[] = [];
  const slate: number[] = [];
  const amber: number[] = [];
  const at: number[] = [];
  const dry: number[] = [];
  const settle: number[] = [];
  const slant: number[] = [];
  const roomIds = new Map<number, number>();
  /** How lit each room is, 0 to 1, and where it is heading. */
  const lit: number[] = [];
  const reach = [0, 1].map((s) => {
    const own = blocks.filter((b) => b.side === s);
    return { near: Math.min(...own.map((b) => Math.abs(b.inner - width / 2))), far: width / 2, top: Math.min(...own.map((b) => b.top)) };
  });

  blocks.forEach((b, bi) => {
    const dir = b.side ? 1 : -1;
    const cols = Math.ceil(Math.abs(b.outer - b.inner) / PITCH);
    const floors = Math.round((height - b.top) / FLOOR);
    for (let c = 0; c < cols; c++) {
      const cell = b.side ? b.inner + c * PITCH : b.inner - (c + 1) * PITCH;
      const x = cell + LEFT;
      // A pane cut to a sliver by the edge of the screen is left out.
      if (x + PANE < 6 || x > width - 6) continue;
      const out = Math.abs(cell + PITCH / 2 - width / 2);
      const column = Math.round(out / PITCH);
      // Each column's water runs on by its own length, so the front has a ragged foot.
      const run = 46 * rnd(column + b.side * 77, 3) ** 1.6 + 20 * patch(column / 2.4, b.side * 9 + 0.5, 4);
      for (let f = 0; f < floors; f++) {
        for (let j = 0; j < 4; j++) {
          const y = b.top + f * FLOOR + j * PITCH;
          if (hole && x + PANE > hole.x && x < hole.x + hole.w && y + PANE > hole.y && y < hole.y + hole.h) continue;
          const isSlab = j === 3;
          const id = column * 1000 + Math.round(y) + b.side * 5e6;
          const pane = rnd(id, 11);
          const floor = Math.round((height - y) / FLOOR);
          const roomKey = b.side * 1e6 + bi * 1e4 + Math.floor(c / 3) * 100 + floor;
          let r = roomIds.get(roomKey);
          if (r === undefined) {
            r = lit.length;
            roomIds.set(roomKey, r);
            // A few offices are lit, none in the bottom floor.
            lit.push(floor > 0 && rnd(roomKey, 5) > 0.95 ? 1 : 0);
          }
          const cx = x + PANE / 2;
          const cy = y + (isSlab ? SLAB : PANE) / 2;

          // Clean: the sky's light lies across both towers in broad slanting bands, with a soft unevenness
          // from bay to bay and pane to pane, as old glass in a frame has.
          const g = cx * 0.6 + cy * 0.8;
          const wave = g / 118 + 1.1 * patch(cx / 210 + 3, cy / 260);
          const sky = (0.5 + 0.5 * Math.sin(wave * 2.1)) ** 2.2;
          let t = 0.14 + 0.6 * sky + 0.14 * patch(cx / 44, cy / 56, 2) + 0.08 * rnd(roomKey, 9) + 0.13 * (pane - 0.5);
          if (isSlab) t = t * 0.86 + 0.04;

          // Dull: slate under dust, with debris in a few patches.
          let d = 0;
          for (const [side, across, up, w, h] of PATCHES) {
            if (side !== b.side) continue;
            const span = reach[side];
            const px = span.near + (span.far - span.near) * across;
            const py = height - (height - span.top) * up;
            d = Math.max(d, Math.exp(-1.1 * (((out - px) / w) ** 2 + ((cy - py) / h) ** 2)));
          }
          d = clamp((d + 0.4 * (pane - 0.5) - 0.34) / 0.62) * (isSlab ? 0.6 : 1);
          const s = (0.08 + 0.6 * patch(cx / 60, cy / 70, 5) + 0.34 * (pane - 0.5)) * (isSlab ? 0.35 : 1);

          // When the drone's water gets here.
          let when = DONE;
          for (const [ft, fx, fy] of fixes[b.side]) {
            const below = cy - (fy + 14);
            const w = ft + Math.abs(cx - fx) / 430 + (below > 0 ? below / 150 : -below / 900);
            if (w < when) when = w;
          }

          xs.push(x);
          ys.push(y);
          slab.push(isSlab ? 1 : 0);
          room.push(r);
          tone.push(clamp(t, 0.04, 0.97));
          slate.push(clamp(s));
          amber.push(d);
          at.push(Math.max(0.2, when - run / 190 + 0.07 * (pane - 0.5)));
          dry.push(0.75 + 0.75 * rnd(id, 23));
          settle.push(rnd(id, 31));
          slant.push(g);
        }
      }
    }
  });

  const count = xs.length;
  const drawn = new Int32Array(count).fill(-1);
  const goal = Float32Array.from(lit);
  const glow = Float32Array.from(lit);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  return {
    count,
    rooms: lit.length,
    /** When the last pane has dried. */
    ends: Math.max(...at.map((t, i) => t + dry[i])),
    /** One office switches its light on or off. */
    flick(n: number) {
      const r = Math.floor(rnd(n, 41) * lit.length);
      const on = goal.reduce((sum, v) => sum + v, 0);
      goal[r] = goal[r] ? 0 : on < lit.length * 0.07 ? 1 : 0;
      // Few lit rooms are found by chance, so now and then one of them goes dark on purpose.
      if (on > lit.length * 0.05 && rnd(n, 43) > 0.5) {
        const burning = [...goal.keys()].filter((k) => goal[k]);
        goal[burning[Math.floor(rnd(n, 47) * burning.length)]] = 0;
      }
    },
    /**
     * Paints the towers `t` seconds into the wash (below 0 the dust is still settling, from clean at -1), under
     * the light given. Returns how many panes it repainted.
     */
    paint(t: number, light: Light, dt: number) {
      for (let r = 0; r < glow.length; r++) {
        const to = goal[r];
        if (glow[r] !== to) glow[r] = to > glow[r] ? Math.min(to, glow[r] + dt * 2.4) : Math.max(to, glow[r] - dt * 1.6);
      }
      let n = 0;
      for (let i = 0; i < count; i++) {
        const age = t < 0 ? (settle[i] * 0.9 - 1 > t ? 9 : -1) : t - at[i];
        // What falls on the pane: the glint and its thin companion, and the visitor's light.
        let shine = 0;
        const along = slant[i] - light.glint;
        if (along > -190 && along < 120) shine = 0.5 * bell(along, 34) + 0.34 * bell(along + 104, 11);
        if (light.on > 0.004) {
          const dx = xs[i] + 5.5 - light.x;
          const dy = ys[i] + 5.5 - light.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 6e4) shine += light.on * 0.62 * bell(Math.sqrt(d2), 82);
        }
        let colour: number;
        let shape = STILL;
        if (age < 0) {
          const office = glow[room[i]];
          colour = office > 0.5 && !slab[i] && amber[i] < 0.25 ? toneOf(0.9) : dullOf(slate[i] + shine * 0.9, amber[i]);
        } else {
          let lightness = tone[i];
          const office = glow[room[i]];
          if (office > 0 && !slab[i]) lightness += (0.93 + 0.05 * settle[i] - lightness) * office;
          const k = age / dry[i];
          if (k < 1) {
            // Wet: white as the water arrives, paling through the glass's own steps as it runs off.
            const w = k < 0.3 ? 1 : 1 - ease((k - 0.3) / 0.7);
            lightness = lightness + (1 - lightness) * w;
            shape = age < 0.055 ? HEAD : k < 0.62 ? RUN : STILL;
          }
          colour = toneOf(lightness + (1 - lightness) * shine);
        }
        const look = colour * 4 + shape;
        if (drawn[i] === look) continue;
        drawn[i] = look;
        n++;
        const x = xs[i];
        const y = ys[i];
        const cell = slab[i] ? FLOOR - 3 * PITCH : PITCH;
        ctx.clearRect(x - 1, y, PANE + 2, cell);
        ctx.fillStyle = COLOURS[colour];
        ctx.beginPath();
        if (shape === RUN) ctx.rect(x, y, PANE, cell);
        else if (shape === HEAD) ctx.roundRect(x, y, PANE, slab[i] ? cell : 13, [0, 0, slab[i] ? 0 : 5.5, slab[i] ? 0 : 5.5]);
        else ctx.roundRect(x, y, PANE, slab[i] ? SLAB : PANE, slab[i] ? 1 : 2);
        ctx.fill();
      }
      return n;
    },
  };
}

export type Glass = ReturnType<typeof createGlass>;
export const NIGHT_RGB = css(NIGHT);
