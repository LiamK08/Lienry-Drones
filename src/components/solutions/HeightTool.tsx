"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { LIMIT, MAX, MIN, START, STILL, UNIT, VIEW, holdPose, passesOf, sceneAt, storeysOf, washPose, yAt, type Pose } from "./heightScene";
import s from "./HeightTower.module.css";

export type HeightCopy = {
  label: string;
  unit: string;
  picks: readonly { label: string; metres: number }[];
  covered: string;
  past: { line: string; ask: string };
  limit: string;
  pause: { on: string; off: string };
};

// Seconds: one pass across the glass, the finished building held, the climb home, the days before the next clean.
const PASS = 1.3;
const HOLD = 1.5;
const CLIMB = 2.6;
const DULL = 1.4;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const storeysText = (m: number) => `about ${storeysOf(m)}\u00a0storeys`;

type Mode = "wash" | "hold" | "climb" | "dull" | "stop";

/**
 * The height tool: the visitor sets a height with the slider, a quick pick or the handle on the ruler, and the
 * tower in the picture (`children`, drawn on the server) follows. One frame loop writes the moving parts'
 * attributes straight to the drawing; it runs only on screen in a visible tab, and stops while paused. Under
 * reduced motion the picture stands finished and only answers the controls.
 */
export function HeightTool({ copy, head, foot, children }: { copy: HeightCopy; head: ReactNode; foot: ReactNode; children: ReactNode }) {
  const reduce = usePrefersReducedMotion();
  const [metres, setMetres] = useState(START);
  const [shown, setShown] = useState(START);
  // After a quick pick the slider travels with the tower; under the thumb or the keys it leads.
  const [gliding, setGliding] = useState(false);
  const [paused, setPaused] = useState(false);
  const [said, setSaid] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLDivElement>(null);
  const want = useRef({ m: START, quick: false, paused: false });
  const kick = useRef<() => void>(() => {});

  const set = useCallback((m: number, quick = false) => {
    const next = Math.round(clamp(m, MIN, MAX));
    want.current.m = next;
    want.current.quick = quick;
    setMetres(next);
    setGliding(quick);
    if (!quick) setSaid("");
    kick.current();
  }, []);

  useEffect(() => {
    want.current.paused = paused;
    kick.current();
  }, [paused]);

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const drawing = root.querySelector<SVGSVGElement>("[data-drawing]")!;
    const parts = [...root.querySelectorAll<SVGElement>("[data-p]")].map((el) => ({ el, name: el.dataset.p as keyof ReturnType<typeof sceneAt>, last: {} as Record<string, string | number> }));
    const now = { ...STILL };
    let mode: Mode = "wash";
    let clock = 0;
    let drift: Pose = { x: 0, y: 0, face: 0, lean: 0 };
    let raf = 0;
    let before = 0;
    let onScreen = false;
    let height = 0;

    const target = (): Pose => {
      if (mode === "stop") return holdPose(now.m, reduce ? 0 : now.time);
      if (mode === "climb" || mode === "dull") {
        const from = washPose(now.m, passesOf(now.m) - 0.001);
        const t = mode === "dull" ? 1 : ease(clamp(clock / CLIMB));
        const home = washPose(now.m, 0);
        return { x: from.x + (home.x - from.x) * t, y: from.y + (home.y - from.y) * t, face: from.face + (home.face - from.face) * ease(clamp(clock * 2)), lean: 0 };
      }
      return washPose(now.m, Math.min(now.pass, passesOf(now.m) - 0.001));
    };
    // A change of mode never jumps the drone: what separates the two places is let go over the next half second.
    const go = (next: Mode) => {
      const at = { ...now.pose };
      mode = next;
      clock = 0;
      const to = target();
      drift = { x: at.x - to.x, y: at.y - to.y, face: at.face - to.face, lean: at.lean - to.lean };
    };

    const paint = () => {
      const scene = sceneAt(now);
      for (const part of parts) {
        const attrs = scene[part.name] as Record<string, string | number>;
        for (const k in attrs) {
          if (part.last[k] === attrs[k]) continue;
          part.last[k] = attrs[k];
          part.el.setAttribute(k === "strokeDashoffset" ? "stroke-dashoffset" : k, String(attrs[k]));
        }
      }
      const up = ((yAt(now.m) - yAt(START)) / VIEW.h) * height;
      if (knob.current) knob.current.style.transform = `translateY(${up.toFixed(1)}px)`;
      root.style.setProperty("--rise", ((now.m - START) / (MAX - MIN)).toFixed(3));
      range.current?.style.setProperty("--at", String((now.m - MIN) / (MAX - MIN)));
      setShown(Math.round(now.m));
    };

    const frame = (t: number) => {
      raf = 0;
      const dt = before ? Math.min(0.05, (t - before) / 1000) : 1 / 60;
      before = t;
      const w = want.current;
      const run = !w.paused && !reduce;
      const gap = w.m - now.m;
      now.m = reduce || Math.abs(gap) < 0.02 ? w.m : now.m + gap * (1 - Math.exp(-dt * (w.quick ? 5.5 : 24)));

      const over = now.m >= LIMIT - 0.01;
      if (over && mode !== "stop") go("stop");
      if (!over && mode === "stop") {
        now.pass = Math.min(now.pass, passesOf(now.m) - 1);
        go("wash");
      }
      if (reduce) {
        now.pass = passesOf(now.m);
        now.pose = target();
        now.water = 0;
        now.clean = over ? 0 : 1;
        now.over = over ? 1 : 0;
      } else {
        if (run) {
          clock += dt;
          now.time += dt;
          const total = passesOf(now.m);
          if (mode === "wash") {
            now.pass = Math.min(total, now.pass + dt / PASS);
            if (now.pass >= total) go("hold");
          } else if (mode === "hold" && clock > HOLD) go("climb");
          else if (mode === "climb" && clock > CLIMB) go("dull");
          else if (mode === "dull" && clock > DULL) {
            now.pass = 0;
            go("wash");
          }
        }
        now.glint = mode === "hold" ? 0 : mode === "climb" ? ease(clamp(clock / CLIMB)) : 0;
        const fade = 1 - Math.exp(-dt * 7);
        // The picture settles into a change (past the limit, back under it) even while the wash is held.
        now.over += ((over ? 1 : 0) - now.over) * fade;
        const clean = mode === "stop" ? 0 : mode === "dull" ? 1 - ease(clamp(clock / DULL)) : 1;
        now.clean = mode === "dull" ? clean : now.clean + (clean - now.clean) * (mode === "wash" && now.pass < 0.2 ? 1 : fade);
        now.water += ((mode === "wash" ? 1 : 0) - now.water) * fade;
        const keep = Math.exp(-dt * 6);
        drift = { x: drift.x * keep, y: drift.y * keep, face: drift.face * keep, lean: drift.lean * keep };
        const to = target();
        now.pose = { x: to.x + drift.x, y: to.y + drift.y, face: clamp(to.face + drift.face, -1, 1), lean: to.lean + drift.lean };
      }
      root.toggleAttribute("data-over", over);
      paint();
      const settling = now.m !== w.m || (!reduce && (Math.abs(now.over - (over ? 1 : 0)) > 0.01 || Math.abs(drift.y) + Math.abs(drift.x) > 0.4));
      if (onScreen && !document.hidden && (run || settling)) raf = requestAnimationFrame(frame);
      else before = 0;
    };

    const wake = () => {
      drawing.toggleAttribute("data-rest", want.current.paused || reduce || !onScreen || document.hidden);
      if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    };
    kick.current = wake;
    const io = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      wake();
    });
    io.observe(root);
    const ro = new ResizeObserver(() => {
      height = drawing.getBoundingClientRect().height;
      paint();
    });
    ro.observe(drawing);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", wake);
      kick.current = () => {};
    };
  }, [reduce]);

  // The handle on the ruler: the roof follows the pointer up and down.
  const grab = useRef<{ y: number; m: number; scale: number } | null>(null);
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const box = stage.current?.querySelector("[data-drawing]")?.getBoundingClientRect();
    if (!box) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { y: e.clientY, m: want.current.m, scale: (UNIT * box.height) / VIEW.h };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    if (g) set(g.m + (g.y - e.clientY) / g.scale);
  };
  const drop = () => {
    grab.current = null;
  };

  const over = metres >= LIMIT;
  const at = (m: number) => `${(yAt(m) / VIEW.h) * 100}%`;

  return (
    <div className={s.tool}>
      <div className={s.head}>{head}</div>
      <div ref={stage} className={s.stage}>
        {children}
        <div className={s.box}>
          <div aria-hidden="true" className={s.numbers}>
            {[10, 20, 30, 40, 50, 60, 80, 90].map((m) => (
              <span key={m} data-m={m} style={{ top: at(m) }}>
                {m}
              </span>
            ))}
          </div>
          <p className={s.limitNote} style={{ top: at(LIMIT) }}>
            {copy.limit}
          </p>
          <div ref={knob} aria-hidden="true" data-height-handle="" className={s.knob} style={{ top: at(START) }} onPointerDown={down} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="m4.5 6 3.5-3.5L11.5 6M4.5 10l3.5 3.5 3.5-3.5" />
            </svg>
          </div>
        </div>
        {reduce ? null : (
          <div className={s.pause}>
            <IconButton label={paused ? copy.pause.off : copy.pause.on} filled onClick={() => setPaused((v) => !v)}>
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="currentColor">
                <path d={paused ? "M5 3.5v9l7.5-4.5L5 3.5Z" : "M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z"} />
              </svg>
            </IconButton>
          </div>
        )}
      </div>

      <div className={s.panel}>
        <div className={s.readout}>
          <p className={s.height}>
            <span className={`font-display text-numeral ${s.figure}`}>{shown}</span>
            <span className="font-display text-h3">{copy.unit}</span>
          </p>
          <div className={s.lines}>
            <p data-on={!over || undefined} aria-hidden={over}>
              <span className="text-lead text-white">{storeysText(shown).replace("about", "About")}</span>
              {passesOf(shown)} {copy.covered}
            </p>
            <p data-on={over || undefined} aria-hidden={!over}>
              <span className={`text-lead ${s.pastLine}`}>{copy.past.line}</span>
              {copy.past.ask}
            </p>
          </div>
        </div>
        <div className={s.controls}>
          <div ref={range} className={s.range} style={{ "--at": (START - MIN) / (MAX - MIN), "--limit": (LIMIT - MIN) / (MAX - MIN) } as CSSProperties}>
            <span aria-hidden="true" className={s.track} />
            <input
              type="range"
              min={MIN}
              max={MAX}
              step={1}
              value={gliding ? shown : metres}
              onChange={(e) => set(Number(e.target.value))}
              aria-label={copy.label}
              aria-valuetext={`${metres} metres, ${storeysText(metres)}${over ? `. ${copy.past.line}` : ""}`}
            />
          </div>
          <div className={s.picks}>
            {copy.picks.map((p) => (
              <button
                key={p.label}
                type="button"
                aria-pressed={metres === p.metres}
                onClick={() => {
                  set(p.metres, true);
                  setSaid(`${p.metres} metres, ${storeysText(p.metres)}.${p.metres >= LIMIT ? ` ${copy.past.line}` : ""}`);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p role="status" className="sr-only">
            {said}
          </p>
        </div>
        {foot}
      </div>
    </div>
  );
}
