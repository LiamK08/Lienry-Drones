"use client";

import { useEffect, useRef } from "react";

// The bento's living textures: water thrown from the drone's nozzle, water running round the supply's rings and
// a low sun going over a solar field. Drawn on a canvas in the text colour of the element, with the light in
// white, behind everything else in the panel. Decorative: a panel says all it has to say without its texture.

export type Motif = "spray" | "stream" | "field";

type Light = { x: number; y: number; on: number };
type Draw = (t: number, light: Light) => void;
type Stage = {
  g: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** 1, or 0.5 on a phone: how many of its drops, lines and panels a texture draws. */
  share: number;
  color: string;
  /** Where the panel's own parts stand (each marked `data-part`), in the canvas's pixels. */
  part: (name: string) => { x: number; y: number; w: number; h: number };
};

const LIT = "#ffffff";
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (a: number, b: number, x: number) => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
/** A repeatable run of numbers from 0 to 1, so a texture is the same on every visit. */
const numbers = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** An rgb() colour at an alpha. */
const fade = (color: string, a: number) => color.replace("rgb(", "rgba(").replace(")", `, ${a})`);
/** The pointer's light at a point: a soft 62px round. */
const lightAt = (l: Light, x: number, y: number) => l.on * Math.exp(-((x - l.x) ** 2 + (y - l.y) ** 2) / (2 * 62 * 62));

/**
 * Water from the nozzle: thrown ahead, slowed by the air and falling. What lands on the screen's top edge
 * bounces off it, runs along it and comes off both corners.
 */
function spray({ g, w, h, share, color, part }: Stage): Draw {
  const { x: nx, y: ny } = part("nozzle");
  const screen = part("screen");
  const top = screen.y;
  const [l, r] = [screen.x, screen.x + screen.w];
  const n = numbers(7);
  const bell = () => (n() + n() + n()) / 1.5 - 1;
  const DRAG = 2.4;
  const FALL = 128;
  const reach = Math.max(120, nx - 8);
  type Drop = { vx: number; vy: number; w: number; a: number; from: number; hit: number; at: number; up: number; out: number; life: number; cycle: number };
  const where = (d: Drop, t: number): [number, number] => {
    const e = (1 - Math.exp(-DRAG * t)) / DRAG;
    return [nx + d.vx * e, ny + (d.vy - FALL) * e + FALL * t];
  };
  // Four hundred and twenty drops, and a finer mist between them.
  const drops = Array.from({ length: Math.round(620 * share) }, (_, i) => {
    const mist = i % 3 === 0;
    const a = ((17 + bell() * (mist ? 50 : 34)) * Math.PI) / 180;
    const v = reach * DRAG * (mist ? 0.25 + 0.8 * n() : 0.5 + 0.7 * n() ** 0.7);
    const d: Drop = { vx: -Math.cos(a) * v, vy: Math.sin(a) * v, w: mist ? 0 : n() > 0.8 ? 2 : n() > 0.4 ? 1 : 0, a: mist ? 0.32 : 0.5 + 0.5 * n(), from: n(), hit: 0, at: 0, up: 40 + n() * 85, out: (n() - 0.5) * 100, life: 3, cycle: 0 };
    for (let t = 0; t < 3; t += 0.01) {
      const [x, y] = where(d, t);
      if (y >= top && x > l && x < r) {
        Object.assign(d, { hit: t, at: x, life: t + d.up / 210 });
        break;
      }
      if (y > h + 6 || x < -20) {
        d.life = t;
        break;
      }
    }
    d.cycle = d.life + 0.05 + n() * 0.2;
    return d;
  });
  const runs = Array.from({ length: Math.round(120 * share) }, () => ({ left: n() < 0.7, off: n() ** 1.8 * 26, from: n() * 3, pace: 0.7 + n() * 0.6, w: n() > 0.72 ? 1 : 0 }));
  // Strokes are drawn a batch at a time, by weight and strength.
  const STEPS = 6;
  const WEIGHTS = [1, 1.6, 2.2];
  const batches: number[][] = Array.from({ length: STEPS * WEIGHTS.length }, () => []);
  const put = (x: number, y: number, dx: number, dy: number, a: number, weight: number) => {
    if (a > 0.03) batches[weight * STEPS + Math.min(STEPS - 1, Math.floor(clamp(a) * STEPS))].push(x, y, x + dx, y + dy);
  };
  // The jet's body: soft wedges one over another, strongest at the nozzle and along the jet's own line.
  const body = g.createRadialGradient(nx, ny, 0, nx, ny, reach);
  for (const [at, a] of [[0, 1], [0.12, 0.5], [0.45, 0.2], [1, 0]]) body.addColorStop(at, fade(color, a));

  return (t, light) => {
    for (const b of batches) b.length = 0;
    const lit: number[] = [];
    g.clearRect(0, 0, w, h);
    g.fillStyle = body;
    g.globalAlpha = 0.085 + 0.01 * Math.sin(t * 2.3);
    for (let i = 1; i <= 9; i++) {
      const half = (i * 3.9 * Math.PI) / 180;
      g.beginPath();
      g.moveTo(nx, ny);
      g.arc(nx, ny, reach, Math.PI - 0.3 - half, Math.PI - 0.3 + half);
      g.fill();
    }
    for (const d of drops) {
      const age = (t + d.from * d.cycle) % d.cycle;
      if (age > d.life) continue;
      if (d.hit && age > d.hit) {
        const u = age - d.hit;
        put(d.at + d.out * u, top - 1 - (d.up * u - 210 * u * u), 0.1, 0.1, d.a * (1 - u / (d.life - d.hit)) + 0.2, d.w ? 1 : 0);
        continue;
      }
      const e = Math.exp(-DRAG * age);
      const [x, y] = where(d, age);
      const q = -0.011 - 0.004 * d.w;
      const dx = d.vx * e * q;
      const dy = ((d.vy - FALL) * e + FALL) * q;
      put(x, y, dx, dy, d.a * ramp(0, 0.03, age) * (1 - 0.7 * ramp(top, h, y)), d.w);
      const near = light.on > 0.01 ? lightAt(light, x, y) : 0;
      if (near > 0.12) lit.push(x, y, x + dx, y + dy, near);
    }
    for (const d of runs) {
      const age = (t * d.pace + d.from) % 1.5;
      const y = top + 6 + 26 * age + 190 * age * age;
      const off = 2 + d.off * (0.2 + 0.6 * age);
      put(d.left ? l - off : r + off, y, 0, -Math.min(15, (26 + 380 * age) * 0.035), 0.8 * ramp(0, 0.12, age) * (1 - ramp(top + 40, h - 20, y)), d.w);
    }
    g.lineCap = "round";
    g.strokeStyle = color;
    batches.forEach((b, i) => {
      if (!b.length) return;
      g.globalAlpha = ((i % STEPS) + 1) / STEPS;
      g.lineWidth = WEIGHTS[Math.floor(i / STEPS)];
      g.beginPath();
      for (let k = 0; k < b.length; k += 4) {
        g.moveTo(b[k], b[k + 1]);
        g.lineTo(b[k + 2], b[k + 3]);
      }
      g.stroke();
    });
    g.strokeStyle = LIT;
    g.lineWidth = 2.2;
    for (let k = 0; k < lit.length; k += 5) {
      g.globalAlpha = clamp(lit[k + 4]);
      g.beginPath();
      g.moveTo(lit[k], lit[k + 1]);
      g.lineTo(lit[k + 2], lit[k + 3]);
      g.stroke();
    }
    g.globalAlpha = 1;
  };
}

/** Running water: lines that part round the supply's outer ring as a stream does round a stone, and round the
 *  pointer as it would round a finger. */
function stream({ g, w, h, share, color, part }: Stage): Draw {
  const ring = part("rings");
  const [cx, cy, r] = [ring.x + ring.w / 2, ring.y + ring.h / 2, (ring.w / 2) * 1.07];
  const title = part("title");
  const from = title.y + title.h + 6;
  const n = Math.round(40 * share + 6);
  const dashes = [[26, 22], [40, 34], [14, 18], [8, 26]];
  const lines = Array.from({ length: n }, (_, i) => {
    const q = from + 3 + (i * (h + 70 - from)) / n - cy;
    const pts: number[] = [];
    for (let x = -12; x <= w + 12; x += 12) {
      // Where this line's own height puts it at x, once the ring has pushed it aside.
      let y = Math.sign(q || 1) * Math.max(Math.abs(q), r * 0.9);
      for (let j = 0; j < 14; j++) y = q + (y * r * r) / ((x - cx) ** 2 + y * y);
      pts.push(x, cy + y);
    }
    const white = i % 3 === 1;
    return { pts, white, dash: dashes[(i * 3) % 4], off: i * 13.7, pace: 26 + ((i * 7) % 11) * 2.6, width: white ? 2 : 1.1 + ((i * 5) % 7) / 9, a: white ? 0.75 : 0.26 + 0.4 * (((i * 11) % 7) / 6) };
  });
  const shore = g.createLinearGradient(0, from - 14, 0, from + 86);
  shore.addColorStop(0, "rgba(0, 0, 0, 0)");
  shore.addColorStop(1, "rgb(0, 0, 0)");

  return (t, light) => {
    g.clearRect(0, 0, w, h);
    g.lineCap = "round";
    lines.forEach((line, i) => {
      g.strokeStyle = line.white ? LIT : color;
      g.setLineDash(line.dash);
      g.lineDashOffset = line.off - t * line.pace;
      g.lineWidth = line.width;
      g.globalAlpha = line.a;
      g.beginPath();
      for (let k = 0; k < line.pts.length; k += 2) {
        const x = line.pts[k];
        let y = line.pts[k + 1] + Math.sin(x / 47 + i * 0.16 - t * 0.5) * 2.4 + Math.sin(x / 110 - t * 0.32 + i * 0.05) * 4;
        if (light.on > 0.01) y += (y - light.y) * 0.62 * light.on * Math.exp(-((x - light.x) ** 2 + (y - light.y) ** 2) / 3200);
        if (k) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
    });
    g.setLineDash([]);
    g.globalAlpha = 1;
    // The stream comes up out of the ground under the title.
    g.globalCompositeOperation = "destination-in";
    g.fillStyle = shore;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
  };
}

/** A solar field out to the horizon, with a low sun going over it and its light running down the glass. */
function field({ g, w, h, share, color, part }: Stage): Draw {
  const title = part("title");
  const foot = title.y + title.h;
  const sky = foot + clamp((part("screen").y - foot) * 0.32, 26, 64);
  const K = (h - sky) * 1.02;
  const [pitch, unit] = share < 1 ? [0.5, 0.17] : [0.4, 0.125];
  const cells: { q: number[]; x: number; y: number; n: number }[] = [];
  for (let z = 1; z < 15; z += pitch) {
    // A row's near edge and its far one, then its panels, drawn in twos and fours where they are too fine to tell.
    const back = z + pitch * 0.66;
    const [y0, y1] = [sky + K / z, sky + (0.95 * K) / back];
    const px = (K * unit) / z;
    const group = px < 7 ? 4 : px < 12 ? 2 : 1;
    const wide = unit * group;
    const gap = 0.009 + 0.003 * group;
    const span = Math.ceil(((w / 2 + 30) * back) / (K * wide));
    for (let c = -span; c < span; c++) {
      const [a, b] = [c * wide + gap, (c + 1) * wide - gap];
      const q = [w / 2 + (a * K) / back, y1, w / 2 + (b * K) / back, y1, w / 2 + (b * K) / z, y0, w / 2 + (a * K) / z, y0];
      if (Math.max(q[2], q[4]) < -2 || Math.min(q[0], q[6]) > w + 2) continue;
      cells.push({ q, x: (q[0] + q[4]) / 2, y: (y0 + y1) / 2, n: (((c * 7 + Math.round(z * 13)) % 5) + 5) % 5 });
    }
  }
  const far = K / 15 + 1;
  const STEPS = 16;
  const batches: number[][][] = Array.from({ length: STEPS }, () => []);

  return (t, light) => {
    for (const b of batches) b.length = 0;
    const sun = w * (0.5 + 0.4 * Math.sin(t * 0.2 - 0.5));
    for (const c of cells) {
      const near = (c.y - sky) / (h - sky);
      const spread = 9 + 95 * near;
      const off = c.x - sun - (w / 2 - sun) * near * 0.3;
      let a = 0.07 + 0.1 * near + 0.16 * Math.exp(-near * 9) + (0.95 - 0.45 * near) * Math.exp(-((off / spread) ** 2)) * (0.62 + 0.095 * c.n) + 0.12 * Math.exp(-((off / (spread * 2.6)) ** 2));
      if (light.on > 0.01) a += 0.55 * lightAt(light, c.x, c.y);
      batches[Math.min(STEPS - 1, Math.floor(clamp(a) * STEPS))].push(c.q);
    }
    g.clearRect(0, 0, w, h);
    // The sun on the horizon, its halo (flattened, and clear of the title) and the last rows, a line of light.
    const halo = g.createRadialGradient(sun, 0, 0, sun, 0, w * 0.42);
    for (const [at, a] of [[0, 0.8], [0.07, 0.5], [0.25, 0.22], [0.6, 0.06], [1, 0]]) halo.addColorStop(at, fade(color, a));
    g.save();
    g.beginPath();
    g.rect(0, 0, w, sky);
    g.clip();
    g.translate(0, sky);
    g.scale(1, 0.3);
    g.fillStyle = halo;
    g.fillRect(0, -w, w, w);
    g.restore();
    const line = g.createLinearGradient(sun - w * 0.4, 0, sun + w * 0.4, 0);
    for (const [at, a] of [[0, 0.16], [0.42, 0.3], [0.5, 0.95], [0.58, 0.3], [1, 0.16]]) line.addColorStop(at, fade(color, a));
    g.fillStyle = line;
    g.fillRect(0, sky, w, far);
    g.fillStyle = LIT;
    g.globalAlpha = 0.95;
    g.beginPath();
    g.arc(sun, sky, 8, Math.PI, 0);
    g.fill();
    batches.forEach((b, i) => {
      if (!b.length) return;
      g.fillStyle = i > 12 ? LIT : color;
      g.globalAlpha = (i + 0.6) / STEPS;
      g.beginPath();
      for (const q of b) {
        g.moveTo(q[0], q[1]);
        g.lineTo(q[2], q[3]);
        g.lineTo(q[4], q[5]);
        g.lineTo(q[6], q[7]);
        g.closePath();
      }
      g.fill();
    });
    g.globalAlpha = 1;
  };
}

const motifs: Record<Motif, (stage: Stage) => Draw> = { spray, stream, field };
/** Where each texture's clock starts: a moment that is a good picture by itself, the still under reduced motion. */
const STILL: Record<Motif, number> = { spray: 9, stream: 9, field: 6 };

// One animation frame loop for every texture on the page, running only while one of them is on screen.
const playing = new Set<(now: number) => void>();
let frame = 0;
const beat = (now: number) => {
  playing.forEach((draw) => draw(now));
  frame = playing.size ? requestAnimationFrame(beat) : 0;
};
function play(draw: (now: number) => void) {
  playing.add(draw);
  if (!frame) frame = requestAnimationFrame(beat);
  return () => {
    playing.delete(draw);
  };
}

/**
 * One panel's texture, filling its parent. It plays while `live` (the panel is on screen), at half its density
 * and 30 frames a second below 768, and lights up under a mouse. Under reduced motion it is one still picture.
 */
export function PanelTexture({ motif, live, className = "" }: { motif: Motif; live: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const tick = useRef<((now: number) => void) | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const panel = canvas?.parentElement;
    const g = canvas?.getContext("2d");
    if (!canvas || !panel || !g) return;
    const phone = window.matchMedia("(max-width: 767.98px)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    const light: Light = { x: 0, y: 0, on: 0 };
    let over = false;
    let t = STILL[motif];
    let last = 0;
    let draw: Draw | null = null;

    // Offsets, not client rects: a part still rising into place is measured where it will stand.
    const part: Stage["part"] = (name) => {
      const el = panel.querySelector<HTMLElement>(`[data-part="${name}"]`);
      const box = { x: 0, y: 0, w: el?.offsetWidth ?? 0, h: el?.offsetHeight ?? 0 };
      for (let e: HTMLElement | null = el; e && e !== panel; e = e.offsetParent as HTMLElement | null) {
        box.x += e.offsetLeft;
        box.y += e.offsetTop;
      }
      return box;
    };
    const build = () => {
      const [w, h] = [canvas.clientWidth, canvas.clientHeight];
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw = motifs[motif]({ g, w, h, share: phone.matches ? 0.5 : 1, color: getComputedStyle(canvas).color, part });
      draw(t, light);
      canvas.dataset.drawn = "";
    };
    tick.current = (now) => {
      if (!draw || still.matches || (phone.matches && now - last < 30)) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      light.on += ((over ? 1 : 0) - light.on) * (1 - Math.exp(-dt / (over ? 0.05 : 0.2)));
      draw(t, light);
    };
    const onMove = (e: PointerEvent) => {
      if (!mouse.matches) return;
      const box = canvas.getBoundingClientRect();
      light.x = e.clientX - box.left;
      light.y = e.clientY - box.top;
      over = true;
    };
    const onLeave = () => {
      over = false;
    };

    const ro = new ResizeObserver(build);
    ro.observe(canvas);
    panel.querySelectorAll("[data-part]").forEach((el) => ro.observe(el));
    panel.addEventListener("pointermove", onMove);
    panel.addEventListener("pointerleave", onLeave);
    return () => {
      ro.disconnect();
      panel.removeEventListener("pointermove", onMove);
      panel.removeEventListener("pointerleave", onLeave);
      tick.current = null;
    };
  }, [motif]);

  useEffect(() => (live ? play((now) => tick.current?.(now)) : undefined), [live]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full ${className}`} />;
}
