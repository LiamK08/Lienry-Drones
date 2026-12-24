import { DRONE_AT, hoseAt, nozzleAt } from "@/components/drawings/kit";
import { at, COLS, DUST, hose, panels, patch, ROWS, type FieldSpec } from "./panelField";

// The moving half of the hundred panels (PanelArrayStage): dust that blows in and settles, the drone that washes it
// off, the light that follows the pointer and the glint that crosses clean glass. One loop, which runs only while
// something moves and `run` allows it. Lengths are the drawing's own units; the canvas is scaled to them.

type Speck = { x0: number; y0: number; x1: number; y1: number; from: number; ms: number; size: number; k: number; off: boolean };
type Drop = { x0: number; y0: number; x1: number; y1: number; t: number; ms: number; mist: boolean };
type Pane = { cover: number; alpha: number; from: number; to: number; start: number; ms: number; wiped: number };
type Pose = { x: number; y: number; s: number; vx: number; vy: number; tilt: number };

/** A hex token (#fff as the build may shorten it, or #ffffff) at an alpha, as every canvas reads it. */
const tint = (token: string, a: number) => {
  const hex = token.length === 4 ? token.replace(/[^#]/g, "$&$&") : token;
  return `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ")} / ${a})`;
};
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (t: number) => t * t * (3 - 2 * t);

const SETTLE = 1500;
const WIPE = 420;
const GLINT = 1700;

export type Engine = ReturnType<typeof createEngine>;

export function createEngine({ root, canvas, field: f, onWashed }: { root: HTMLElement; canvas: HTMLCanvasElement; field: FieldSpec; onWashed: () => void }) {
  const ctx = canvas.getContext("2d")!;
  const css = getComputedStyle(root);
  const token = (name: string) => css.getPropertyValue(name).trim();
  const sky = token("--color-sky");
  const white = token("--color-white");
  const amber = token("--color-debris-on-dark");
  const night = token("--color-night");
  const drone = root.querySelector<HTMLElement>("[data-drone]")!;
  const hoses = [...root.querySelectorAll<SVGPathElement>(`[data-hose="${f.w}"]`)];
  const groups = [...root.querySelectorAll<SVGGElement>(`[data-field="${f.w}"] [data-dust]`)];
  const small = f.w < 600;
  const all = new Path2D(panels(f));
  const quads = Array.from({ length: ROWS * COLS }, (_, i) => new Path2D(patch(f, Math.floor(i / COLS), i % COLS)));
  const mids = quads.map((_, i) => at(f, Math.floor(i / COLS), i % COLS, 0.5, 0.5));
  const glow = new Float32Array(ROWS * COLS);

  const dust: Pane[] = groups.map((g) => ({ cover: 1, alpha: Number(g.getAttribute("opacity")), from: 0, to: 0, start: 0, ms: 0, wiped: 0 }));
  let specks: Speck[] = [];
  let drops: Drop[] = [];
  let scale = 1;
  let clock = 0;
  let last = 0;
  let raf = 0;
  let running = false;
  let glint = -1;
  let pointer: { x: number; y: number } | null = null;
  let washing: { queue: number[]; k: number; t: number } | null = null;
  let away = false;
  const pose: Pose = { ...f.rest, vx: 0, vy: 0, tilt: 0 };
  // The hose's belly trails the drone by a beat.
  let sag = hoseAt({ x: f.rest.x, y: f.rest.y, scale: f.rest.s })[0];

  function paintDust(k: number) {
    const [r, c] = DUST[k];
    const p = dust[k];
    const d = patch(f, r, c, 0, 1 - p.wiped, p.cover);
    const g = groups[k];
    g.setAttribute("opacity", String(Math.round(p.alpha * 100) / 100));
    if (g.dataset.d !== d) {
      g.dataset.d = d;
      for (const path of g.children) path.setAttribute("d", d);
    }
  }

  /** Off the ground: its rotors turn and its hose is out. Down, the hose is wound in (PanelArray.module.css). */
  const up = () => root.toggleAttribute("data-up", !!washing || Math.hypot(pose.x - f.rest.x, pose.y - f.rest.y) > 3 * f.rest.s);

  function placeDrone() {
    // (The page's own css already stands it at its rest, at its size there: this moves it from that.)
    drone.style.transform = `translate3d(${(pose.x - f.rest.x) * scale}px, ${(pose.y - f.rest.y) * scale}px, 0) rotate(${pose.tilt}deg) scale(${pose.s / f.rest.s})`;
    const d = hose(f, pose, sag);
    for (const h of hoses) h.setAttribute("d", d);
  }

  /** Where the drone stands to wash across a panel at `u`, and where its water lands. */
  function overPane(k: number, u: number) {
    const [r, c] = DUST[k];
    const z = f.near / (f.near + r);
    const zFar = f.near / (f.near + ROWS - 1);
    const s = f.reach[1] + ((f.reach[0] - f.reach[1]) * (z - zFar)) / (1 - zFar);
    const [tx, ty] = at(f, r, c, u, 0.55);
    const nx = tx + 40 * s;
    const ny = ty - 62 * s;
    return { s, x: nx - DRONE_AT.nozzle[0] * s, y: ny - DRONE_AT.nozzle[1] * s };
  }

  function fly(dt: number) {
    let goal = { x: f.rest.x, y: f.rest.y, s: f.rest.s };
    let onPane = false;
    if (washing) {
      const w = washing;
      const k = w.queue[w.k];
      goal = overPane(k, 1 - clamp(w.t / WIPE));
      const near = Math.hypot(goal.x - pose.x, goal.y - pose.y) < 30 * pose.s + 6;
      onPane = near || w.t > 0;
      if (onPane) {
        w.t += dt;
        dust[k].wiped = clamp((w.t - 60) / WIPE);
        paintDust(k);
        const [r, c] = DUST[k];
        glow[r * COLS + c] = Math.max(glow[r * COLS + c], 0.75 * dust[k].wiped);
        spray(k, 1 - clamp(w.t / WIPE));
        if (w.t > WIPE + 60) {
          dust[k].alpha = 0;
          paintDust(k);
          w.k++;
          w.t = 0;
          if (w.k >= w.queue.length) {
            washing = null;
            glint = 0;
            onWashed();
          }
        }
      }
    }
    // A critically damped spring carries it: quick between panels, unhurried on the way home.
    const w = washing ? (onPane ? 15 : 10) : 3.2;
    const h = Math.min(dt, 34) / 1000;
    for (let i = 0; i < 2; i++) {
      const st = h / 2;
      pose.vx += (w * w * (goal.x - pose.x) - 2 * w * pose.vx) * st;
      pose.vy += (w * w * (goal.y - pose.y) - 2 * w * pose.vy) * st;
      pose.x += pose.vx * st;
      pose.y += pose.vy * st;
    }
    pose.s += (goal.s - pose.s) * (1 - Math.exp(-w * 0.75 * h));
    const lean = clamp(pose.vx / (f.w * 0.9), -1, 1) * 11;
    pose.tilt += (lean - pose.tilt) * (1 - Math.exp(-9 * h));
    sag += (hoseAt({ x: pose.x, y: pose.y, scale: pose.s })[0] - sag) * (1 - Math.exp(-4 * h));
    away = !!washing || Math.hypot(goal.x - pose.x, goal.y - pose.y) > 0.3 || Math.abs(pose.vx) + Math.abs(pose.vy) > 1 || Math.abs(sag - hoseAt({ x: pose.x, y: pose.y, scale: pose.s })[0]) > 0.4;
    if (!away) Object.assign(pose, { ...f.rest, vx: 0, vy: 0, tilt: 0 });
    up();
    placeDrone();
  }

  function spray(k: number, u: number) {
    const [r, c] = DUST[k];
    const [nx, ny] = nozzleAt({ x: pose.x, y: pose.y, scale: pose.s });
    for (let i = 0; i < (small ? 5 : 9); i++) {
      const [x1, y1] = at(f, r, c, clamp(u + (Math.random() - 0.5) * 0.16, -0.02, 1.02), Math.random() * 1.04);
      drops.push({ x0: nx, y0: ny, x1, y1, t: Math.random() * 40, ms: 150 + Math.random() * 90, mist: false });
      if (i % 3 === 0) drops.push({ x0: x1, y0: y1, x1: x1 - (12 + Math.random() * 46) * pose.s, y1: y1 - (4 + Math.random() * 32) * pose.s, t: 0, ms: 320 + Math.random() * 360, mist: true });
    }
  }

  function draw(dt: number) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const px = canvas.width / f.w;
    ctx.setTransform(px, 0, 0, px, 0, 0);
    let busy = false;

    // The panels near the pointer take the light, and one just washed holds it for a moment.
    ctx.fillStyle = sky;
    for (let i = 0; i < glow.length; i++) {
      const [x, y] = mids[i];
      const near = pointer ? Math.max(0, 1 - Math.hypot((x - pointer.x) * 0.8, (y - pointer.y) * 1.7) / 190) : 0;
      const want = near * near * 0.62;
      glow[i] += (want - glow[i]) * (1 - Math.exp(-dt / (want > glow[i] ? 90 : 420)));
      if (glow[i] < 0.004) continue;
      if (Math.abs(want - glow[i]) > 0.004) busy = true;
      ctx.globalAlpha = glow[i];
      ctx.fill(quads[i]);
    }

    // The glint: a slant of light that crosses the whole field, seen only in the glass.
    if (glint >= 0) {
      glint += dt / GLINT;
      const span = f.w * 0.2;
      const x = -span * 1.5 + (f.w + span * 3) * ease(clamp(glint));
      const y = f.horizon + f.drop / 2;
      const g = ctx.createLinearGradient(x - span, y - span * 0.3, x + span, y + span * 0.3);
      for (const [stop, a] of [[0, 0], [0.42, 0.35], [0.5, 0.95], [0.56, 0.4], [1, 0]]) g.addColorStop(stop, tint(stop === 0.5 ? white : sky, a));
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.fill(all);
      if (glint >= 1) glint = -1;
      else busy = true;
    }

    // The drone's shadow on the glass while it works.
    if (washing) {
      const [tx, ty] = [pose.x - 10 * pose.s, pose.y + 104 * pose.s];
      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(1, 0.16);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 130 * pose.s);
      g.addColorStop(0, tint(night, 0.62));
      g.addColorStop(1, tint(night, 0));
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.fillRect(-140 * pose.s, -140 * pose.s, 280 * pose.s, 280 * pose.s);
      ctx.restore();
    }

    // Water: straight streaks from the nozzle, and mist off the glass where they land.
    ctx.strokeStyle = sky;
    ctx.fillStyle = sky;
    ctx.lineCap = "round";
    drops = drops.filter((d) => (d.t += dt) < d.ms);
    for (const d of drops) {
      const t = d.t / d.ms;
      if (d.mist) {
        ctx.globalAlpha = 0.42 * (1 - t);
        ctx.beginPath();
        ctx.arc(d.x0 + (d.x1 - d.x0) * t, d.y0 + (d.y1 - d.y0) * t, (0.8 + 3.4 * t) * (0.4 + 0.6 * pose.s), 0, 7);
        ctx.fill();
      } else {
        const a = Math.max(0, t - 0.3);
        ctx.globalAlpha = 0.85 - 0.45 * t;
        ctx.lineWidth = 0.7 + 0.9 * pose.s;
        ctx.beginPath();
        ctx.moveTo(d.x0 + (d.x1 - d.x0) * a, d.y0 + (d.y1 - d.y0) * a);
        ctx.lineTo(d.x0 + (d.x1 - d.x0) * t, d.y0 + (d.y1 - d.y0) * t);
        ctx.stroke();
      }
    }

    // Dust in the air, on its way to its panel or blowing off one.
    ctx.fillStyle = amber;
    specks = specks.filter((p) => clock < p.from + p.ms);
    for (const p of specks) {
      const t = clamp((clock - p.from) / p.ms);
      if (!t) continue;
      const e = p.off ? t * t : 1 - (1 - t) * (1 - t);
      const x = p.x0 + (p.x1 - p.x0) * e + Math.sin(p.k + t * 7) * 7 * (1 - t);
      const y = p.y0 + (p.y1 - p.y0) * (p.off ? e : t * t);
      ctx.globalAlpha = p.off ? 0.8 * (1 - t) : 0.9 * Math.min(1, t * 4);
      ctx.fillRect(x, y, p.size, p.size);
    }
    return busy || drops.length > 0 || specks.length > 0;
  }

  function tick(now: number) {
    const dt = Math.min(48, now - last || 16);
    last = now;
    clock += dt;
    let busy = false;
    dust.forEach((p, k) => {
      if (!p.ms) return;
      const t = clamp((clock - p.start) / p.ms);
      if (clock >= p.start) {
        p.alpha = p.from + (p.to - p.from) * ease(t);
        paintDust(k);
      }
      if (t >= 1) p.ms = 0;
      else busy = true;
    });
    if (away) fly(dt);
    busy = draw(dt) || busy || away;
    raf = busy && running ? requestAnimationFrame(tick) : 0;
  }

  const wake = () => {
    if (raf || !running) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  function blow(k: number, off: boolean, delay: number) {
    const [r, c] = DUST[k];
    const z = f.near / (f.near + r);
    const count = small ? 16 : 44;
    for (let i = 0; i < count; i++) {
      const p = at(f, r, c, Math.random(), Math.random() * dust[k].cover);
      const far = [p[0] + (off ? 1 : -1) * (90 + Math.random() * 300) * (small ? 0.4 : 1), p[1] - (30 + Math.random() * 150) * (small ? 0.5 : 1) * (0.5 + z / 2)];
      const [a, b] = off ? [p, far] : [far, p];
      specks.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], from: clock + delay + Math.random() * 520, ms: 620 + Math.random() * 520, size: (1 + Math.random() * 1.5) * (small ? 0.75 : 1), k: Math.random() * 7, off });
    }
  }

  const engine = {
    /** Lets the loop run, or holds it where it is. */
    run(on: boolean) {
      running = on;
      if (on) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    /** Dust on exactly these panels, blown in from the left (or put there at once). */
    settle(cover: readonly number[], still = false) {
      if (washing) washing = null;
      cover.forEach((want, k) => {
        const p = dust[k];
        const now = p.alpha > 0.01 && p.wiped < 1 ? p.cover : 0;
        if (p.wiped > 0) Object.assign(p, { wiped: 0, alpha: 0 });
        if (still) {
          Object.assign(p, { cover: want || p.cover, alpha: want ? 1 : 0, ms: 0 });
          return paintDust(k);
        }
        // Dusted as asked already, or about to blow off from an earlier choice: it stays.
        if (want === now && p.alpha === 1) return void Object.assign(p, { ms: 0, to: 1 });
        if (want) {
          p.cover = want;
          if (now) p.alpha = Math.min(p.alpha, 0.55);
        }
        const delay = k * 70;
        Object.assign(p, { from: p.alpha, to: want ? 1 : 0, start: clock + delay + (want ? 420 : 0), ms: want ? SETTLE : 520 });
        if (want || now) blow(k, !want, delay);
      });
      if (!still) wake();
    },
    /** Every dulled panel, back row to front, so the drone comes towards the reader. */
    wash() {
      const queue = dust
        .map((p, k) => ({ k, on: p.alpha > 0.01 || p.to > 0 }))
        .filter((p) => p.on)
        .map((p) => p.k)
        .sort((a, b) => DUST[b][0] - DUST[a][0] || DUST[b][1] - DUST[a][1]);
      if (!queue.length) return;
      for (const k of queue) {
        Object.assign(dust[k], { alpha: 1, ms: 0 });
        paintDust(k);
      }
      specks = [];
      washing = { queue, k: 0, t: 0 };
      away = true;
      wake();
    },
    /** All of it gone at once, for a reader who asked for no motion. */
    clear() {
      dust.forEach((p, k) => {
        Object.assign(p, { alpha: 0, ms: 0, to: 0 });
        paintDust(k);
      });
    },
    point(at: { x: number; y: number } | null) {
      pointer = at && { x: at.x / scale, y: at.y / scale };
      wake();
    },
    size(width: number) {
      if (!width) return;
      scale = width / f.w;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(width * dpr * (f.h / f.w));
      placeDrone();
      draw(0);
    },
    destroy() {
      cancelAnimationFrame(raf);
      root.removeAttribute("data-up");
    },
  };
  return engine;
}
