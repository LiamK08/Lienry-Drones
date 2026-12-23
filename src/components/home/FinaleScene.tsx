"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import s from "./Finale.module.css";

// The dock in the render's own pixels (1920 wide): the middle of its lit bay, and the roof edges the rain breaks on.
const BAY = [736, 670] as const;
const ROOF = [
  [450, 527, 735, 450],
  [735, 450, 1165, 438],
  [735, 450, 1035, 541],
  [1035, 541, 1465, 521],
] as const;
/** Sideways over down: a light wind from the right. */
const LEAN = 0.075;
/** How long the shower goes on after the page last moved, and how long it takes to ease off (ms). */
const LASTS = 3800;
const EASES = 1100;

type Drop = { x: number; y: number; z: number; on: boolean };
type Splash = { x: number; y: number; age: number; life: number; vx: number; vy: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** One streak, faded at both ends: every drop is this, stretched. */
function streak() {
  const c = document.createElement("canvas");
  c.width = 3;
  c.height = 64;
  const g = c.getContext("2d");
  if (!g) return null;
  const fade = g.createLinearGradient(0, 0, 0, 64);
  fade.addColorStop(0, "rgb(205 225 245 / 0)");
  fade.addColorStop(0.72, "rgb(205 225 245 / 1)");
  fade.addColorStop(1, "rgb(205 225 245 / 0.15)");
  g.fillStyle = fade;
  g.fillRect(1, 0, 1, 64);
  return c;
}

/** The shower: streaks at the speed and length rain has at the dock's scale, brightest in front of its light, and
 *  the drops breaking on the roof's edges. `draw` moves it on by `dt` seconds at a strength of 0 to 1. */
function shower(canvas: HTMLCanvasElement, frame: HTMLElement) {
  const ctx = canvas.getContext("2d");
  const sprite = streak();
  if (!ctx || !sprite) return null;
  let w = 0;
  let h = 0;
  let dpr = 1;
  /** Screen pixels to one of the render's, and where the render's corner is. */
  let u = 1;
  let ox = 0;
  let oy = 0;
  let drops: Drop[] = [];
  let splashes: Splash[] = [];

  const fall = (d: Drop, top: boolean) => {
    d.x = rand(0, w * (1 + LEAN) + h * LEAN);
    d.y = top ? rand(-140, 0) : rand(-60, h);
    d.z = Math.random() ** 1.4;
  };
  const size = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = Math.min(w > 900 ? 1.5 : 2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    u = frame.offsetWidth / 1920;
    ox = frame.offsetLeft;
    oy = frame.offsetTop;
    drops = Array.from({ length: Math.round((w * h) / (w > 900 ? 4600 : 3800)) }, () => {
      const d = { x: 0, y: 0, z: 0, on: true };
      fall(d, false);
      return d;
    });
    splashes = [];
  };

  const draw = (dt: number, strength: number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Drops are shorter and slower in a smaller picture, but never as slow as the picture is small: at that
    // speed they would read as snow.
    const k = 0.45 + 0.55 * Math.min(1, u);
    const bx = ox + BAY[0] * u;
    const by = oy + BAY[1] * u;
    for (const d of drops) {
      if (!d.on) {
        if (Math.random() > strength * dt * 4) continue;
        d.on = true;
        fall(d, true);
      }
      const length = (18 + 60 * d.z * d.z) * k;
      const speed = (1250 + 1500 * d.z) * k;
      d.y += speed * dt;
      if (d.y - length > h) {
        d.on = Math.random() < strength;
        fall(d, true);
        if (!d.on) continue;
      }
      const x = d.x - LEAN * d.y;
      const ax = (x - bx) / (440 * u);
      const ay = (d.y - by) / (340 * u);
      const light = 0.3 + Math.exp(-(ax * ax + ay * ay));
      // The nearest few are out of focus: wide and faint.
      const near = d.z > 0.93;
      const width = near ? 3.2 : 0.8 + 0.7 * d.z;
      ctx.globalAlpha = (near ? 0.07 : 0.1 + 0.2 * d.z) * light * (0.5 + 0.5 * strength);
      ctx.setTransform(dpr, 0, -LEAN * dpr, dpr, d.x * dpr, 0);
      ctx.drawImage(sprite, -width * 1.5, d.y - length, width * 3, length);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "rgb(214 230 246)";
    for (let n = strength * dt * 150; n > 0; n--) {
      if (Math.random() > n) continue;
      const [x1, y1, x2, y2] = ROOF[Math.floor(Math.random() * ROOF.length)];
      const at = Math.random();
      splashes.push({ x: ox + (x1 + (x2 - x1) * at) * u, y: oy + (y1 + (y2 - y1) * at) * u, age: 0, life: rand(0.09, 0.2), vx: rand(-34, 26), vy: rand(-62, -18) });
    }
    splashes = splashes.filter((p) => (p.age += dt) < p.life);
    for (const p of splashes) {
      ctx.globalAlpha = 0.5 * (1 - p.age / p.life);
      const r = 0.55 + 0.45 * u;
      ctx.beginPath();
      ctx.arc(p.x + p.vx * p.age, p.y + p.vy * p.age + 260 * p.age * p.age, r * 0.8, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  const clear = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  return { size, draw, clear };
}

/**
 * The life in the finale's picture, all of it left out under reduced motion and none of it needed: the picture
 * settles once and the dock's light comes up as the scene arrives, the light then breathes while it is on screen
 * (Finale.module.css), and a shower passes over the dock with the drone dry inside. The shower lasts while the
 * page is still moving and a few seconds more, then eases off for good until the scene has left the screen, so
 * nothing falls beside someone filling in the card.
 */
export function FinaleScene({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    const el = root.current;
    const c = canvas.current;
    const frame = el?.querySelector<HTMLElement>("[data-frame]");
    if (!el || !c || !frame || reduce) return;

    // Arriving: only a scene still below the fold waits for it.
    if (el.getBoundingClientRect().top > window.innerHeight * 0.65) el.dataset.away = "";
    const arrival = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          delete el.dataset.away;
          arrival.disconnect();
        }
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    arrival.observe(el);

    const rain = shower(c, frame);
    let raf = 0;
    let last = 0;
    let until = 0;
    let onScreen = false;
    let passed = false;
    const tick = (now: number) => {
      const strength = Math.min(1, Math.max(0, (until + EASES - now) / EASES));
      if (strength <= 0) return stop(true);
      rain?.draw(Math.min(0.04, (now - last) / 1000), strength);
      last = now;
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf || passed || !rain) return;
      rain.size();
      last = performance.now();
      until = last + LASTS;
      raf = requestAnimationFrame(tick);
    };
    const stop = (done: boolean) => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (done) passed = true;
      rain?.clear();
    };
    const sync = () => {
      const live = onScreen && document.visibilityState === "visible";
      el.toggleAttribute("data-live", live);
      if (live) start();
      else stop(false);
      if (!onScreen) passed = false;
    };
    const onScroll = () => {
      if (raf) until = performance.now() + LASTS;
    };
    const seen = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      sync();
    });
    seen.observe(el);
    const resized = new ResizeObserver(() => {
      if (raf) rain?.size();
    });
    resized.observe(c);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    return () => {
      stop(false);
      delete el.dataset.away;
      el.removeAttribute("data-live");
      arrival.disconnect();
      seen.disconnect();
      resized.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [reduce]);

  return (
    <div ref={root} className={s.scene}>
      {children}
      <canvas ref={canvas} aria-hidden="true" className={s.rain} />
      <div aria-hidden="true" className={s.side} />
      <div aria-hidden="true" className={s.foot} />
    </div>
  );
}
