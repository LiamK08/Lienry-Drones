"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { usePageVisible } from "@/components/home/useScenes";
import { IconButton } from "@/components/ui/IconButton";
import { useOnScreen, usePrefersReducedMotion } from "@/lib/hooks";
import styles from "./PartsHub.module.css";

export type HubPart = { id: string; tab: string; glyph: ReactNode; panel: ReactNode };

// Along the hose (PartsHub's paths are 600 long): one part to the next, and all the way round.
const STEP = 100;
const LOOP = 600;
// The first filling of the hose; then each part's rest (ms) and the droplet's run to the next one.
const FILL = 2600;
const REST = 3600;
const RUN = 2400;

const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
const settle = (k: number) => 1 - (1 - k) ** 3;

/**
 * The hub at work: the ring (hose, badge, six tiles as a tablist) and the chosen part's card. The first time
 * the ring comes into view, water fills the hose once, each tile catching the light as it passes. Then the
 * droplet rests behind the chosen tile, runs on to the next, and its landing is what turns the card, six
 * seconds a part. The bubbles and the light move only while the ring is on screen and not stopped. Pointer or focus on the tiles or the card holds it where it is; a visitor's own choice (a
 * press, the arrow keys, a link such as /platform#tether) sends the droplet there the short way and ends the
 * turns until Play is pressed. Under reduced motion the hose is full and nothing moves by itself.
 */
export function PartsHubStage({ id, label, pause, play, hose, badge, parts }: { id: string; label: string; pause: string; play: string; hose: ReactNode; badge: ReactNode; parts: readonly HubPart[] }) {
  const count = parts.length;
  const reduce = usePrefersReducedMotion();
  const visible = usePageVisible();
  const [ringRef, onScreen] = useOnScreen<HTMLDivElement>("0px", 0.5);
  const [active, setActive] = useState(0);
  const [stopped, setStopped] = useState(false);
  /** The droplet is on its way to a part the visitor chose. */
  const [sent, setSent] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  /** The droplet's place on the hose, how long the first filling and the present part have run, and any run to a chosen part. */
  const water = useRef({ at: 0, dry: false, filled: 0, spent: 0, run: 0 });

  const place = useCallback(
    (at: number, full: number, dir: 1 | -1 = 1) => {
      const ring = ringRef.current;
      water.current.at = at;
      ring?.style.setProperty("--p", at.toFixed(2));
      ring?.style.setProperty("--full", full.toFixed(2));
      ring?.style.setProperty("--dir", String(dir));
    },
    [ringRef],
  );

  const choose = useCallback(
    (i: number) => {
      const w = water.current;
      setActive(i);
      setStopped(true);
      cancelAnimationFrame(w.run);
      w.dry = false;
      w.spent = 0;
      const to = i * STEP;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return place(to, LOOP);
      setSent(true);
      const from = w.at;
      let by = (((to - from) % LOOP) + LOOP) % LOOP;
      if (by > LOOP / 2) by -= LOOP;
      const ms = 420 + Math.abs(by) * 1.6;
      const start = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, Math.max(0, (now - start) / ms));
        place(from + by * settle(k), LOOP, by < 0 ? -1 : 1);
        if (k < 1) w.run = requestAnimationFrame(tick);
        else setSent(false);
      };
      tick(start);
    },
    [place],
  );

  // The hose waits empty only where the visitor has yet to reach it, so it never empties in front of them.
  useEffect(() => {
    const ring = ringRef.current;
    if (reduce || !ring || ring.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    const w = water.current;
    w.dry = true;
    place(0, 0);
    return () => {
      if (w.dry) place(0, LOOP);
      w.dry = false;
    };
  }, [place, reduce, ringRef]);

  const live = onScreen && visible && !reduce;
  const hold = stopped || hovered || focused;

  useEffect(() => {
    if (!live) return;
    const w = water.current;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - last));
      last = now;
      if (w.dry) {
        const passed = Math.floor(w.at / STEP);
        w.filled += dt;
        const at = LOOP * ease(Math.min(1, w.filled / FILL));
        place(at, at);
        const reached = Math.floor(at / STEP);
        if (reached > passed) tabs.current[reached % count]?.setAttribute("data-wet", "");
        if (at >= LOOP) {
          w.dry = false;
          w.spent = 0;
          place(0, LOOP);
        }
      } else if (hold) {
        return;
      } else {
        w.spent += dt;
        const k = Math.min(1, (w.spent - REST) / RUN);
        if (k > 0) place((active + ease(k)) * STEP, LOOP);
        if (k === 1) {
          const next = (active + 1) % count;
          w.spent = 0;
          place(next * STEP, LOOP);
          setActive(next);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, count, hold, live, place]);

  useEffect(() => {
    const w = water.current;
    return () => cancelAnimationFrame(w.run);
  }, []);

  useEffect(() => {
    const sync = () => {
      const i = parts.findIndex((p) => `#${p.id}` === window.location.hash);
      if (i < 0) return;
      choose(i);
      document.getElementById(`${id}-heading`)?.scrollIntoView({ block: "start" });
    };
    sync();
    window.addEventListener("hashchange", sync);
    // A link to a part from this same page (the menus, the footer) moves by pushState, which fires no
    // hashchange: once the router has pushed the address (a frame or several) and made its own scroll on
    // the next, sync to it as a load would.
    let frame = 0;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const to = new URL(a.href, window.location.href);
      if (to.origin !== window.location.origin || to.pathname !== window.location.pathname || !parts.some((p) => `#${p.id}` === to.hash)) return;
      cancelAnimationFrame(frame);
      let frames = 0;
      const wait = () => {
        frame = requestAnimationFrame(window.location.hash === to.hash || ++frames > 60 ? () => (frame = requestAnimationFrame(sync)) : wait);
      };
      wait();
    };
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("click", onClick, true);
      cancelAnimationFrame(frame);
    };
  }, [choose, id, parts]);

  // Only a mouse hovers: a finger's press leaves no pointer behind to end the hold.
  const holds = {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHovered(true),
    onPointerLeave: () => setHovered(false),
    onFocus: () => setFocused(true),
    onBlur: (e: React.FocusEvent) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false),
  };

  return (
    <div className={styles.stage}>
      <div ref={ringRef} className={styles.ring} data-live={live && (!stopped || sent) ? "" : undefined}>
        <span aria-hidden="true" className={styles.glow}>
          <span className={styles.haze} />
          <span className={styles.lens} />
        </span>
        {hose}
        <span aria-hidden="true" className={styles.hub}>
          {badge}
        </span>
        <div role="tablist" aria-label={label} className={styles.tiles} {...holds}>
          {parts.map((p, i) => (
            <button
              key={p.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${p.id}`}
              aria-selected={i === active}
              aria-controls={p.id}
              tabIndex={i === active ? 0 : -1}
              className={styles.tile}
              style={{ "--i": i } as CSSProperties}
              onAnimationEnd={(e) => e.currentTarget.removeAttribute("data-wet")}
              onClick={() => choose(i)}
              onKeyDown={(e) => {
                const last = count - 1;
                const next = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % count : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i + last) % count : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
                if (next < 0) return;
                e.preventDefault();
                choose(next);
                tabs.current[next]?.focus({ preventScroll: true });
              }}
            >
              {p.glyph}
              <span className="text-small leading-none font-medium xl:text-body xl:leading-none">{p.tab}</span>
            </button>
          ))}
        </div>
        <IconButton label={stopped ? play : pause} onClick={() => setStopped((s) => !s)} className={styles.toggle}>
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="currentColor">
            <path d={stopped ? "M5 3.5v9l7.5-4.5L5 3.5Z" : "M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z"} />
          </svg>
        </IconButton>
      </div>
      {/* Every panel shares one grid cell, so the card keeps the tallest panel's height and choosing a part never
          moves the page (check 3). The others are invisible: out of the tab order and the accessibility tree. */}
      <div className={`on-light ${styles.card}`} {...holds}>
        {parts.map((p, i) => (
          <div key={p.id} id={p.id} role="tabpanel" aria-labelledby={`${id}-tab-${p.id}`} data-on={i === active ? "" : undefined} className={styles.panel}>
            {p.panel}
          </div>
        ))}
      </div>
    </div>
  );
}
