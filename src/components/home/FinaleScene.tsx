"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import s from "./Finale.module.css";

// The lance's tip and the pane it washes, in the render's own pixels (3168 wide): the water crosses to the glass,
// breaks on it and runs down.
const NOZZLE = [1556, 884] as const;
const PANE = [1470, 1536, 1262] as const;
const WIDE = 3168;
/** How long the water goes on after the page last moved, and how long it takes to ease off (ms). */
const LASTS = 3800;
const EASES = 1100;

/** `kind`: 0 crossing to the glass, 1 thrown back off it, 2 running down it. All in the render's own pixels. */
type Drop = { kind: 0 | 1 | 2; x: number; y: number; vx: number; vy: number; age: number; life: number; size: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** The water over the still: `draw` moves it on by `dt` seconds at a strength of 0 to 1. */
function water(canvas: HTMLCanvasElement, frame: HTMLElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let dpr = 1;
  /** Screen pixels to one of the render's, and where the render's corner is. */
  let u = 1;
  let ox = 0;
  let oy = 0;
  let drops: Drop[] = [];

  const size = () => {
    const w = canvas.clientWidth;
    dpr = Math.min(w > 900 ? 1.5 : 2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    u = frame.offsetWidth / WIDE;
    ox = frame.offsetLeft;
    oy = frame.offsetTop;
  };
  const add = (d: Drop) => {
    if (drops.length < 420) drops.push(d);
  };

  const draw = (dt: number, strength: number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let n = strength * dt * 230; n > 0; n--) {
      if (Math.random() > n) continue;
      add({ kind: 0, x: NOZZLE[0], y: NOZZLE[1] + rand(-4, 4), vx: rand(-760, -520), vy: rand(-150, 150), age: 0, life: rand(0.08, 0.17), size: rand(1.4, 2.6) });
    }
    const next: Drop[] = [];
    for (const d of drops) {
      d.age += dt;
      if (d.age >= d.life) {
        if (d.kind === 0) {
          // It lands: some of it flies off as mist, some runs down the pane.
          for (let i = 0; i < 2; i++) next.push({ kind: 1, x: d.x, y: d.y, vx: rand(-90, 130), vy: rand(-170, 40), age: 0, life: rand(0.3, 0.75), size: rand(1.2, 2.8) });
          if (Math.random() < 0.4) next.push({ kind: 2, x: rand(PANE[0], PANE[1]), y: d.y + rand(0, 30), vx: 0, vy: rand(70, 190), age: 0, life: rand(0.8, 1.9), size: rand(1.6, 2.8) });
        }
        continue;
      }
      if (d.kind === 1) d.vy += 420 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.kind === 2 && d.y > PANE[2]) continue;
      next.push(d);
    }
    drops = next;
    ctx.setTransform(dpr * u, 0, 0, dpr * u, ox * dpr, oy * dpr);
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgb(228 240 250)";
    // On a phone the picture is small: a drop keeps enough of its size to be seen.
    const k = Math.max(1, 0.62 / u);
    for (const d of drops) {
      const left = 1 - d.age / d.life;
      ctx.globalAlpha = [0.5, 0.42 * left, 0.34 * left][d.kind];
      ctx.lineWidth = d.size * k;
      const tail = d.kind === 2 ? 0.16 : 0.022;
      ctx.beginPath();
      ctx.moveTo(d.x - d.vx * tail, d.y - d.vy * tail);
      ctx.lineTo(d.x, d.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  const clear = () => {
    drops = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  return { size, draw, clear };
}

/**
 * The life in the finale's picture, all of it left out under reduced motion and none of it needed: the picture
 * settles once and the light comes up on the house as the scene arrives, then breathes while it is on screen
 * (Finale.module.css), and the drone's water washes the pane in front of it. The water lasts while the
 * page is still moving and a few seconds more, then eases off for good until the scene has left the screen, so
 * nothing moves beside someone filling in the card.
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

    const jet = water(c, frame);
    let raf = 0;
    let last = 0;
    let until = 0;
    let onScreen = false;
    let passed = false;
    const tick = (now: number) => {
      const strength = Math.min(1, Math.max(0, (until + EASES - now) / EASES));
      if (strength <= 0) return stop(true);
      jet?.draw(Math.min(0.04, (now - last) / 1000), strength);
      last = now;
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf || passed || !jet) return;
      jet.size();
      last = performance.now();
      until = last + LASTS;
      raf = requestAnimationFrame(tick);
    };
    const stop = (done: boolean) => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (done) passed = true;
      jet?.clear();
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
      if (raf) jet?.size();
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
      <canvas ref={canvas} aria-hidden="true" className={s.water} />
      <div aria-hidden="true" className={s.side} />
      <div aria-hidden="true" className={s.foot} />
    </div>
  );
}
