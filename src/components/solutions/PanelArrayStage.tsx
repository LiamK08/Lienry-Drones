"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { usePageVisible, useMediaQuery, useOnScreen, usePrefersReducedMotion } from "@/lib/hooks";
import { Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Pager, pagerKeys, stepTrack, usePager } from "@/components/ui/Pager";
import type { Stat } from "@/content/stats";
import { createEngine, type Engine } from "./panelEngine";
import { hose, PHONE, WIDE } from "./panelField";
import s from "./PanelArray.module.css";

type Words = Record<"figures" | "noun" | "share" | "range" | "drawing" | "wash" | "dust" | "pause" | "play", string>;
type Figure = Pick<Stat, "id" | "value" | "label" | "source" | "sourceUrl">;

/** The array's first pass, on its own: the first share, the second, and back to the first, where it rests. */
const TOUR = [0, 1, 0];

/** A source as the row names it: who and when (the whole of it is the link's title). */
function shortSource(source: string) {
  const parts = source.split(", doi:")[0].split(", ");
  return parts.length > 4 ? `${parts[0]}, ${parts[parts.length - 1]}` : parts.join(", ");
}

/**
 * The array's working half. The three cited figures choose what the drawing shows: a share settles on that many
 * of the hundred panels, the revenue range lights the horizon and leaves the dust as it was. The button sends the
 * drone over the dulled panels and back to the ground beside the trailer, or lets the dust back. On arrival it steps through the two shares once (TOUR),
 * held while the pointer or focus is on the figures and by the pause control, which stills everything; a choice
 * ends it, and plays again if it was paused. On phones the figures are a swipe row, and the one in view is the one chosen. Under reduced motion
 * every change is made at once and the drone keeps still.
 */
export function PanelArrayStage({ words, stats, covers, range, note, scenes, drone }: { words: Words; stats: Figure[]; covers: (number[] | null)[]; range: { low: number; high: number }; note: string; scenes: ReactNode; drone: ReactNode }) {
  const phone = useMediaQuery("(max-width: 47.99rem)");
  const reduce = usePrefersReducedMotion();
  const visible = usePageVisible();
  const [root, onScreen] = useOnScreen<HTMLDivElement>("0px", 0.25);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const engine = useRef<Engine | null>(null);
  const [chosen, setChosen] = useState(0);
  const [tour, setTour] = useState<number | null>(null);
  const [state, setState] = useState<"dusty" | "washing" | "clean">("dusty");
  const [held, setHeld] = useState(false);
  const [over, setOver] = useState(false);
  const [paused, setPaused] = useState(false);
  // The share whose dust is on the panels: the last one chosen that is a share.
  const share = useRef(0);
  const toured = useRef(false);
  // What a new engine (another width's drawing, a change of motion setting) picks up where the last one stopped.
  const now = useRef({ covers, state });
  useEffect(() => {
    now.current = { covers, state };
  }, [covers, state]);
  const { index, positions } = usePager(list, stats.length, phone);
  const live = onScreen && visible && !paused;

  useEffect(() => {
    const el = root.current;
    const surface = canvas.current;
    if (!el || !surface) return;
    const made = createEngine({ root: el, canvas: surface, field: phone ? PHONE : WIDE, onWashed: () => setState("clean") });
    engine.current = made;
    const ro = new ResizeObserver(([entry]) => made.size(entry.contentRect.width));
    ro.observe(surface);
    const { covers, state } = now.current;
    // (A flight does not carry over: its dust is put back and the button is ready again.)
    const rest = state === "washing" ? requestAnimationFrame(() => setState("dusty")) : 0;
    // Off screen when the page hydrates: the panels wait clean, and the first dust blows in as the band arrives.
    if (state === "clean") made.clear();
    else if (toured.current || reduce || el.getBoundingClientRect().top < window.innerHeight) made.settle(covers[share.current]!, true);
    else made.clear();
    return () => {
      cancelAnimationFrame(rest);
      ro.disconnect();
      made.destroy();
      engine.current = null;
    };
  }, [root, phone, reduce]);

  useEffect(() => {
    engine.current?.run(live);
  }, [live, phone, reduce]);

  function show(to: number) {
    setChosen(to);
    const cover = covers[to];
    if (!cover) return;
    share.current = to;
    engine.current?.settle(cover, reduce);
    setState("dusty");
  }

  // The first pass begins the first time a quarter of the drawing shows.
  useEffect(() => {
    if (!onScreen || toured.current) return;
    toured.current = true;
    if (reduce) return;
    engine.current?.settle(now.current.covers[0]!);
    const id = requestAnimationFrame(() => setTour(0));
    return () => cancelAnimationFrame(id);
  }, [onScreen, reduce]);

  function step() {
    if (tour === null) return;
    const next = tour + 1;
    setTour(next < TOUR.length - 1 ? next : null);
    if (phone) stepTrack(list.current, TOUR[next], false);
    show(TOUR[next]);
  }

  function choose(to: number) {
    setTour(null);
    setPaused(false);
    if (phone) stepTrack(list.current, to, reduce);
    if (to !== chosen || state !== "dusty") show(to);
  }

  // On phones the figure swiped into view is the choice (the first pass moves the row itself), whether by hand,
  // by the pager or by the row's own keys.
  const swiped = useRef(false);
  function turn(to: number) {
    swiped.current = true;
    setTour(null);
    stepTrack(list.current, to, reduce);
  }
  const [seen, setSeen] = useState(index);
  useEffect(() => {
    if (seen === index) return;
    const id = requestAnimationFrame(() => {
      setSeen(index);
      if (phone && swiped.current && index !== chosen) show(index);
    });
    return () => cancelAnimationFrame(id);
  });

  function press() {
    setTour(null);
    setPaused(false);
    if (state === "washing") return;
    // Where the button stands a screen below the drawing (a phone on its side), the drawing comes back first.
    if (!onScreen) root.current?.scrollIntoView({ block: "center", behavior: reduce ? "instant" : "smooth" });
    if (state === "clean") {
      engine.current?.settle(covers[share.current]!, reduce);
      setState("dusty");
    } else if (reduce) {
      engine.current?.clear();
      setState("clean");
    } else {
      setState("washing");
      engine.current?.wash();
    }
  }

  const point = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduce) return;
    const box = canvas.current!.getBoundingClientRect();
    engine.current?.point({ x: e.clientX - box.left, y: e.clientY - box.top });
  };

  return (
    <div className={s.stage} data-choice={covers[chosen] ? "share" : "range"} data-state={state} data-live={live || undefined}>
      <div ref={root} className={s.scene} aria-hidden="true" onPointerMove={point} onPointerLeave={() => engine.current?.point(null)}>
        <div className={s.frame}>
          <div className={s.field}>
            {scenes}
            <canvas ref={canvas} className={s.canvas} />
          </div>
          <div className={s.scale} style={{ "--low": range.low / range.high } as React.CSSProperties}>
            <span className={s.lit} />
            {[0, range.low, range.high].map((v) => (
              <span key={v} className={s.tick} style={{ "--at": v / range.high } as React.CSSProperties}>
                €{v}
                {v ? "bn" : ""}
              </span>
            ))}
          </div>
          {[WIDE, PHONE].map((f) => (
            <svg key={f.w} viewBox={`0 0 ${f.w} ${f.h}`} className={`${s.hose} ${f === WIDE ? s.wide : s.phone}`} fill="none">
              <path data-hose={f.w} d={hose(f, f.rest)} />
              <path data-hose={f.w} d={hose(f, f.rest)} className={s.water} />
            </svg>
          ))}
          <div data-drone="" className={s.drone}>
            {drone}
          </div>
        </div>
      </div>

      <Container className={s.panel}>
        <ul
          ref={list}
          id="soiling-figures"
          aria-label={words.figures}
          tabIndex={phone ? 0 : undefined}
          onKeyDown={(e) => pagerKeys(e, index, positions, turn)}
          className={`${s.figures} no-scrollbar`}
          onPointerEnter={(e) => e.pointerType === "mouse" && setOver(true)}
          onPointerLeave={() => setOver(false)}
          onPointerDown={(e) => {
            swiped.current = true;
            if (e.pointerType !== "mouse") setTour(null);
          }}
          onWheel={() => (swiped.current = true)}
          onFocus={() => setHeld(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setHeld(false)}
        >
          {stats.map((stat, i) => (
            <li key={stat.id} className={s.figure} data-on={i === chosen || undefined}>
              <span aria-hidden="true" className={s.rule}>
                {tour !== null && i === chosen ? <span key={tour} className={s.progress} style={{ animationPlayState: live && !held && !over ? "running" : "paused" }} onAnimationEnd={step} /> : null}
              </span>
              <button type="button" aria-pressed={i === chosen} className={s.pick} onClick={() => choose(i)}>
                <span className={`numeral ${s.numeral}`}>{stat.value}</span>
                <span className={s.label}>{stat.label}</span>
              </button>
              <a href={stat.sourceUrl} target="_blank" rel="noopener noreferrer" title={stat.source} className={`link ${s.source}`}>
                {shortSource(stat.source)}
                <span className="sr-only">, opens in a new tab</span>
              </a>
            </li>
          ))}
        </ul>
        <Pager
          trackId="soiling-figures"
          index={index}
          positions={positions}
          count={stats.length}
          go={turn}
          noun={words.noun}
          className="md:hidden"
        />
        <div className={s.buttons}>
          <Button variant="secondary" className={s.wash} aria-disabled={state === "washing" || undefined} onClick={press}>
            {state === "clean" ? words.dust : words.wash}
          </Button>
          {reduce ? null : (
            <IconButton label={paused ? words.play : words.pause} onClick={() => setPaused((p) => !p)}>
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="currentColor">
                <path d={paused ? "M5 3.5v9l7.5-4.5L5 3.5Z" : "M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z"} />
              </svg>
            </IconButton>
          )}
        </div>
        <div className={s.words}>
          <p className={s.key} aria-live="polite">
            {covers[chosen] ? words.share : words.range}
          </p>
          <p className={s.drawing}>{words.drawing}</p>
        </div>
        <p className={s.note}>{note}</p>
      </Container>
    </div>
  );
}
