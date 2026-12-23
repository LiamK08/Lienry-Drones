"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePageVisible } from "@/components/home/useScenes";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { createStreet, edges, type Street, type Words } from "./canyon";
import { createFlight, type Flight } from "./flight";
import { createPainter, DONE, type Light, type Painter } from "./streetPainter";
import s from "./PaneTowers.module.css";

type Scene = { street: Street; painter: Painter; flights: readonly [Flight, Flight] };

const FAR = -1e5;
/** The glint: how often it comes, and how long it takes to cross (seconds). */
const GLINT_EVERY = 9;
const GLINT_TAKES = 3.6;

/**
 * The wash of /company's street: a canvas over the drawing the server sent, the two docks and drones over the
 * canvas, and a pause button. It arrives dull, is washed once when the band is well on screen, and then rests
 * under a slow glint and a few office lights. Under reduced motion it paints the finished street once.
 */
export function TowerWash({ children, drones }: { children: ReactNode; drones: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const visible = usePageVisible();
  const reduce = usePrefersReducedMotion();
  const still = useRef({ paused, visible });
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    still.current = { paused, visible };
    wake.current();
  }, [paused, visible]);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const svg = over.current?.querySelector("svg");
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !svg || !ctx) return;
    const text = [...el.querySelectorAll<HTMLElement>("[data-words]")];
    const part = (name: string) => [...svg.querySelectorAll<SVGElement>(`[data-part="${name}"]`)];
    const [bodies, jets, hoses, docks, lines] = ["drone", "jet", "hose", "dock", "edge"].map(part);

    let scene: Scene | null = null;
    // Finished unless the band is still to come: then it waits, dull, for the reader.
    let clock = reduce ? DONE : -1;
    let known = reduce;
    let on = false;
    let raf = 0;
    let last = 0;
    let flicks = 0;
    const light: Light = { glint: FAR, x: 0, y: 0, on: 0 };
    let reach = 0;

    const fly = (t: number) => {
      if (!scene) return;
      const { street, flights } = scene;
      flights.forEach((f, i) => {
        const side = i ? 1 : -1;
        const at = f.pose(t);
        // Holding, it rides the air a little.
        const held = t > f.lands && t < DONE ? Math.min(1, (t - f.lands) / 1.5) : 0;
        const x = at.x + held * 2.2 * Math.sin(t * 0.9 + i * 2);
        const y = at.y + held * 3.4 * Math.sin(t * 1.35 + i);
        const place = `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${at.lean.toFixed(2)}) scale(${at.scale.toFixed(3)})`;
        bodies[i]?.setAttribute("transform", place);
        jets[i]?.setAttribute("transform", place);
        const water = f.water(t);
        jets[i]?.setAttribute("opacity", water.toFixed(2));
        jets[i]?.setAttribute("display", water ? "inline" : "none");
        const [dx, dy] = street.docks[i];
        const from = dy - 24 * street.dock;
        const hx = x - side * 38 * at.scale;
        const hy = y + 21 * at.scale;
        const span = Math.hypot(hx - dx, hy - from);
        const n = (v: number) => v.toFixed(1);
        // Above its dock the hose rises to it in one easy curve; below, it leaves on the street's side, dips under
        // the drone and comes up to its belly.
        const turns =
          hy < from
            ? `${n(dx)} ${n(from - span * 0.55)} ${n(hx)} ${n(hy + span * 0.4)}`
            : `${n(dx - side * span * 0.5)} ${n(from - span * 0.12)} ${n(hx - side * span * 0.3)} ${n(hy + Math.min(90, span * 0.42))}`;
        const d = `M${n(dx)} ${n(from)}C${turns} ${n(hx)} ${n(hy)}`;
        for (const h of hoses.slice(i * 2, i * 2 + 2)) h.setAttribute("d", d);
      });
    };

    const draw = (dt: number) => {
      if (!scene) return;
      const { painter, street } = scene;
      const rest = clock - painter.ends;
      const phase = clock < DONE && rest > 1.2 ? (rest - 1.2) % GLINT_EVERY : GLINT_EVERY;
      const run = street.w * 0.62 + street.h * 0.8 + 420;
      light.glint = phase < GLINT_TAKES ? -160 + (run * phase) / GLINT_TAKES : FAR;
      if (clock < DONE && rest > 3 && Math.floor(rest / 2.8) > flicks) painter.flick((flicks = Math.floor(rest / 2.8)));
      light.on += (reach - light.on) * Math.min(1, dt * 7);
      painter.paint(clock, light, dt);
      fly(Math.max(0, clock));
      if (clock > 0.6) el.dataset.clean = "";
    };

    const frame = (now: number) => {
      raf = 0;
      // A frame can be stamped a moment before it was asked for.
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (clock >= 0 && clock < DONE) clock += dt;
      draw(dt);
      go();
    };
    const go = () => {
      const { paused: held, visible: seen } = still.current;
      if (!raf && !reduce && known && on && seen && !held && clock >= 0) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    wake.current = go;

    const build = () => {
      const box = el.getBoundingClientRect();
      const w = Math.round(box.width);
      const h = Math.round(box.height);
      if (!w || !h || !text.length) return;
      const rows = text.flatMap((t) => {
        const range = document.createRange();
        range.selectNodeContents(t);
        return [...range.getClientRects()];
      });
      const words: Words = {
        half: Math.max(...rows.map((r) => Math.max(box.left + w / 2 - r.left, r.right - box.left - w / 2))),
        foot: Math.max(...rows.map((r) => r.bottom)) - box.top,
      };
      const scale = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * scale);
      cv.height = Math.round(h * scale);
      const street = createStreet(w, h, words);
      const flights = [createFlight(street, words, 0), createFlight(street, words, 1)] as const;
      const painter = createPainter(ctx, scale, street, [flights[0].fixes, flights[1].fixes]);
      scene = { street, painter, flights };
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      docks.forEach((d, i) => d.setAttribute("transform", `translate(${street.docks[i][0].toFixed(1)} ${street.docks[i][1].toFixed(1)}) scale(${street.dock.toFixed(3)})`));
      lines.forEach((l, i) => l.setAttribute("d", edges(street, i + 1)));
      draw(0);
      el.dataset.live = "";
    };

    const size = new ResizeObserver(build);
    size.observe(el);
    for (const t of text) size.observe(t);
    const io = new IntersectionObserver(
      ([e]) => {
        on = e.isIntersecting;
        if (!known) {
          known = true;
          if (e.boundingClientRect.top < window.innerHeight) clock = scene ? scene.painter.ends : 9;
          draw(0);
        } else if (clock < 0 && (e.intersectionRatio > 0.45 || (on && e.boundingClientRect.top < window.innerHeight * 0.4))) clock = 0;
        go();
      },
      { threshold: [0, 0.2, 0.46, 0.7] },
    );
    io.observe(el);

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      light.x = e.clientX - box.left;
      light.y = e.clientY - box.top;
      reach = 1;
    };
    const leave = () => (reach = 0);
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      wake.current = () => {};
    };
  }, [reduce]);

  return (
    <div ref={root} data-hold={paused || !visible ? "" : undefined} className={s.stage}>
      <canvas ref={canvas} aria-hidden="true" className={`${s.canvas} absolute inset-0 size-full`} />
      <div ref={over} aria-hidden="true" className={`${s.over} absolute inset-0`}>
        {drones}
      </div>
      {children}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play the towers" : "Pause the towers"}
        className={`${s.pause} absolute bottom-5 right-5 z-10 flex size-11 items-center justify-center rounded-pill bg-night text-white ring-1 ring-white/30 transition-colors duration-200 ease-instrument hover:bg-ink-hover focus-visible:bg-ink-hover md:bottom-6 md:right-8`}
      >
        <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M5 3.5v9l7.5-4.5z" /> : <path d="M4.5 3.5h2.25v9H4.5zM9.25 3.5h2.25v9H9.25z" />}
        </svg>
      </button>
    </div>
  );
}
