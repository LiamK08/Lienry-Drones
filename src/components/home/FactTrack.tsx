"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePageVisible } from "@/components/home/useScenes";
import { Container } from "@/components/ui/Band";
import { IconButton } from "@/components/ui/IconButton";
import { Pager, pagerKeys, stepTrack, usePager } from "@/components/ui/Pager";
import type { RevealPhase } from "@/components/ui/Reveal";
import { useMediaQuery, useOnScreen, usePrefersReducedMotion } from "@/lib/hooks";
import s from "./FactRow.module.css";

// About 40px a second at rest, a quarter of that under the pointer.
const SPEED = 40;
const SLOW = 0.25;

const settle = (k: number) => 1 - (1 - k) ** 3;

/** Runs `step` with an eased 0 to 1 over `ms`, one frame at a time, and returns its cancel. */
function tween(ms: number, step: (k: number) => void) {
  const from = performance.now();
  let raf = requestAnimationFrame(function tick(now) {
    const k = Math.min(1, Math.max(0, (now - from) / ms));
    step(settle(k));
    if (k < 1) raf = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(raf);
}

/**
 * The posters' row. The server sends one list, a scroll-snap row that a finger or the keyboard can move at any
 * width; phones keep it, with the pager under it. From 768, with motion allowed, it drifts instead: the list
 * hangs between two hidden copies on a track that moves by exactly the list's own width, so the row runs off
 * both edges and its loop never shows. The drift eases to a quarter of its pace under the pointer, to a stop
 * while focus is inside, on the pause control or off screen; a card that takes keyboard focus glides to the
 * rail. A card's drawing lights once, the first time that card (or a copy of it) is well in view (data-arrive).
 */
export function FactTrack({ label, pause, play, note, cards }: { label: string; pause: string; play: string; note: string; cards: { id: string; poster: ReactNode }[] }) {
  const wide = useMediaQuery("(min-width: 48rem)");
  const reduce = usePrefersReducedMotion();
  const live = wide && !reduce;
  const visible = usePageVisible();
  const [viewRef, onScreen] = useOnScreen<HTMLDivElement>();
  const trackRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const drift = useRef<Animation | null>(null);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [phases, setPhases] = useState<Record<string, RevealPhase>>({});
  const { index, positions } = usePager(listRef, cards.length, !wide);
  const step = (to: number) => stepTrack(listRef.current, to, reduce);

  useEffect(() => {
    const track = trackRef.current;
    if (!live || !track) return;
    const anim = track.animate({ translate: ["0 0", "-100% 0"] }, { duration: (track.offsetWidth / SPEED) * 1000, iterations: Infinity });
    anim.pause();
    drift.current = anim;
    return () => anim.cancel();
  }, [live]);

  // The pace the row should have now; it eases there from the one it has.
  const rate = !onScreen || !visible || paused || focused ? 0 : hovered ? SLOW : 1;
  useEffect(() => {
    const anim = drift.current;
    if (!live || !anim) return;
    const from = anim.playState === "paused" ? 0 : anim.playbackRate;
    if (from === rate) return;
    if (from === 0) {
      anim.playbackRate = 0.01;
      anim.play();
    }
    return tween(400, (k) => {
      const now = from + (rate - from) * k;
      if (now > 0) anim.updatePlaybackRate(now);
      else anim.pause();
    });
  }, [live, rate]);

  // Each card arrives once, whichever of its copies does. A card out of view when the page hydrates waits unlit.
  useEffect(() => {
    const view = viewRef.current;
    if (!view || reduce) return;
    const seen = new Set<string>();
    const lit = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        const next: Record<string, RevealPhase> = {};
        for (const e of entries) {
          const id = (e.target as HTMLElement).dataset.card!;
          if (lit.has(id)) continue;
          const first = !seen.has(id);
          seen.add(id);
          if (e.isIntersecting && (first || e.intersectionRatio >= 0.35)) {
            lit.add(id);
            next[id] = first ? "shown" : "visible";
          } else if (first && e.boundingClientRect.bottom > 0) next[id] = "hidden";
        }
        if (Object.keys(next).length) setPhases((p) => ({ ...p, ...next }));
      },
      { threshold: [0, 0.35] },
    );
    view.querySelectorAll("[data-card]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [viewRef, reduce, live]);

  const items = cards.map(({ id, poster }) => (
    <li key={id} data-card={id} data-arrive={phases[id] ?? "shown"} className={s.item}>
      {poster}
    </li>
  ));

  return (
    <>
      <div
        ref={viewRef}
        data-live={live || undefined}
        className={s.view}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={(e) => {
          setFocused(true);
          const card = e.target.closest<HTMLElement>("[data-card]");
          const anim = drift.current;
          if (!live || !card || !anim || !e.target.matches(":focus-visible")) return;
          // The drift time at which this card stands at the rail, reached the short way round the loop.
          const loop = Number(anim.effect!.getTiming().duration);
          const from = Number(anim.currentTime ?? 0) % loop;
          let by = (card.offsetLeft / trackRef.current!.offsetWidth) * loop - from;
          if (by > loop / 2) by -= loop;
          if (by < -loop / 2) by += loop;
          anim.pause();
          tween(450, (k) => {
            anim.currentTime = (from + by * k + loop) % loop;
          });
        }}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setFocused(false)}
      >
        <div ref={trackRef} className={s.track}>
          <ul
            ref={listRef}
            id="facts-track"
            aria-label={label}
            tabIndex={live ? undefined : 0}
            onKeyDown={(e) => pagerKeys(e, index, positions, step)}
            className={`${s.list} no-scrollbar`}
          >
            {items}
          </ul>
          {live
            ? ["-100%", "100%"].map((left) => (
                <ul key={left} aria-hidden="true" inert className={`${s.list} ${s.copy}`} style={{ left }}>
                  {items}
                </ul>
              ))
            : null}
        </div>
      </div>
      <Container className="mt-8 flex flex-col-reverse gap-6 md:flex-row md:items-start md:justify-between">
        <p className="max-w-[44rem] text-small text-muted">{note}</p>
        <Pager trackId="facts-track" index={index} positions={positions} count={cards.length} go={step} noun="figure" className="md:hidden" />
        {live ? (
          <IconButton label={paused ? play : pause} onClick={() => setPaused((p) => !p)} className="shrink-0">
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="currentColor">
              <path d={paused ? "M5 3.5v9l7.5-4.5L5 3.5Z" : "M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z"} />
            </svg>
          </IconButton>
        ) : null}
      </Container>
    </>
  );
}
