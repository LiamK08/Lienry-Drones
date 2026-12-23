"use client";

import { useEffect, useReducer, useRef, type CSSProperties } from "react";
import { benefits } from "@/content/home";
import { CardStory, type StoryId } from "@/components/home/CardStories";
import { usePageVisible } from "@/components/home/useScenes";
import { Icon } from "@/components/blocks/Icon";
import { Band, Container } from "@/components/ui/Band";
import { IconButton } from "@/components/ui/IconButton";
import { Pager, pagerKeys, stepTrack, usePager } from "@/components/ui/Pager";
import { Picture } from "@/components/ui/Picture";
import { SectionHead } from "@/components/ui/SectionHead";
import { useHydrated, useMediaQuery, useOnScreen, usePrefersReducedMotion } from "@/lib/hooks";
import s from "./ExpandCards.module.css";

/** From here the five stand in one row and open in place; below it they are a swipe row (the module's width). */
const ROW = "(min-width: 75rem)";
/** How long the five stand together before the first opens. */
const TOGETHER_MS = 700;
/** How long after the pointer or focus leaves before the row carries on by itself. */
const HANDBACK_MS = 400;

const COUNT = benefits.cards.length;

type State = {
  /** The row's open card. */
  open: number | null;
  /** Its story has finished, so its screen stands still. */
  ended: boolean;
  /** The row has had its one turn. */
  over: boolean;
  /** A pointer or keyboard focus has the row. */
  held: boolean;
  paused: boolean;
  /** Swipe row: the card a pause held, and the cards whose stories have played. */
  pausedOn: number | null;
  done: number[];
};
type Action =
  | { do: "open"; card: number; hold: boolean }
  | { do: "release" }
  | { do: "end"; card: number; row: boolean }
  | { do: "pause"; card: number | null }
  | { do: "play"; again: boolean; cards: number[] };

const START: State = { open: null, ended: false, over: false, held: false, paused: false, pausedOn: null, done: [] };

/** After a card's story: the next card, or, after the last, the first one open and at rest. */
const next = (st: State): State =>
  st.open === null || st.over ? { ...st, ended: true } : st.open < COUNT - 1 ? { ...st, open: st.open + 1, ended: false } : { ...st, open: 0, ended: true, over: true };

function reduce(st: State, a: Action): State {
  switch (a.do) {
    case "open":
      // While paused another card opens finished, and the paused one stays held where it was.
      return a.card === st.open ? { ...st, held: a.hold } : { ...st, held: a.hold, open: a.card, ended: st.paused };
    case "release":
      return st.ended && !st.paused ? next({ ...st, held: false }) : { ...st, held: false };
    case "end":
      if (!a.row) return { ...st, done: [...st.done, a.card] };
      if (a.card !== st.open) return st;
      return st.held ? { ...st, ended: true } : next(st);
    case "pause":
      return { ...st, paused: true, pausedOn: a.card };
    case "play":
      // `again`: everything in view has played, so it runs once more: the row's turn, or the swipe row's `cards`.
      if (a.again) return { ...START, held: st.held, open: st.open === null ? null : 0, done: st.done.filter((i) => !a.cards.includes(i)) };
      return { ...st, paused: false, pausedOn: null, ended: false };
  }
}

/**
 * Five reasons as one strip of film. Each still is placed by its drone, so in all five cards the drone hangs on
 * one eye line (content's `shot`). From 1200 the five stand in a row on the wide rail and it plays itself once:
 * a card opens, its coded story runs (CardStories, nine seconds, a hairline showing the time), and the next
 * opens, until the first stands open and still. A card under the pointer or keyboard focus opens and stays, and
 * the row carries on from it 400ms after they leave. Opening moves no box (ExpandCards.module.css), so no
 * layout shifts.
 *
 * Below 1200 it is a swipe row: one card a view, two from 768, three from 1024, the render on top and the story
 * in the card's lower half. A card plays once when it comes into view, two or three in view one after another.
 *
 * One button pauses the screens and plays them again. They wait off screen and in a hidden tab. Under reduced
 * motion nothing plays: the first card stands open and every screen finished, as they do without JavaScript.
 */
export function ExpandCards() {
  const [st, dispatch] = useReducer(reduce, START);
  const row = useMediaQuery(ROW);
  const still = usePrefersReducedMotion();
  const visible = usePageVisible();
  const hydrated = useHydrated();
  const [viewRef, onScreen] = useOnScreen<HTMLDivElement>("0px", 0.4);
  const trackRef = useRef<HTMLUListElement>(null);
  const leaving = useRef(0);
  const { index, positions } = usePager(trackRef, COUNT, !row);
  const step = (to: number) => stepTrack(trackRef.current, to, still);
  const here = onScreen && visible;

  // The five stand together for a moment, then the first opens.
  const waiting = row && !still && st.open === null && !st.paused;
  useEffect(() => {
    if (!waiting || !here) return;
    const id = setTimeout(() => dispatch({ do: "open", card: 0, hold: false }), TOGETHER_MS);
    return () => clearTimeout(id);
  }, [waiting, here]);

  // The slides switch on only after a frame at row width, so crossing 1200 does not play them.
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !row) return;
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => {
        el.dataset.settled = "";
      });
    });
    return () => {
      cancelAnimationFrame(id);
      delete el.dataset.settled;
    };
  }, [row]);
  useEffect(() => () => clearTimeout(leaving.current), []);

  const take = (card: number) => {
    clearTimeout(leaving.current);
    dispatch({ do: "open", card, hold: true });
  };
  // Hands the row back, unless keyboard focus still has a card.
  const leave = () => {
    clearTimeout(leaving.current);
    leaving.current = window.setTimeout(() => {
      const track = trackRef.current;
      const focused = track ? [...track.children].findIndex((li) => li.matches(":focus-visible")) : -1;
      if (focused >= 0) take(focused);
      else if (!track?.matches(":hover")) dispatch({ do: "release" });
    }, HANDBACK_MS);
  };

  const open = row ? (st.open ?? (still ? 0 : null)) : null;
  const inView = COUNT - positions + 1;
  const seen = Array.from({ length: inView }, (_, k) => index + k);
  const queued = seen.find((i) => !st.done.includes(i)) ?? null;
  const playing = still || !hydrated ? null : row ? (st.ended ? null : st.open) : queued === null || (st.paused && queued !== st.pausedOn) ? null : queued;
  const rested = row ? st.over && st.ended : queued === null;
  const showsPlay = st.paused || rested;

  return (
    <Band id="why" tone="plaster" labelledBy="benefits-heading">
      <Container>
        <SectionHead id="benefits-heading" layout="center" headline={benefits.headline} intro={benefits.intro} />
      </Container>
      <div ref={viewRef} data-rail="wide" className="mx-auto mt-(--head-gap) w-full max-w-wide">
        <ul
          ref={trackRef}
          id="why-track"
          // A Tab stop while it scrolls, so the arrow keys move it; in the row the cards are the stops.
          tabIndex={hydrated && row ? undefined : 0}
          aria-label={benefits.headline}
          data-any={open !== null ? "" : undefined}
          onKeyDown={(e) => {
            if (!row) pagerKeys(e, index, positions, step);
          }}
          onPointerLeave={(e) => row && e.pointerType === "mouse" && leave()}
          className={`${s.track} no-scrollbar`}
        >
          {benefits.cards.map((c, i) => {
            const live = playing === i;
            const { x, y, z, light } = c.shot;
            return (
              <li
                key={c.icon}
                tabIndex={!hydrated || row ? 0 : undefined}
                aria-labelledby={`why-${c.icon}`}
                aria-describedby={`why-${c.icon}-line`}
                style={{ "--i": i, "--x": x, "--y": y, "--z": z, "--light": light } as CSSProperties}
                data-open={open === i ? "" : undefined}
                data-live={live ? "" : undefined}
                data-run={live && here && !st.paused ? "" : undefined}
                // On the swipe row a card not yet played shows its story's start.
                data-fresh={hydrated && !row && !still && !live && !st.paused && !st.done.includes(i) ? "" : undefined}
                onPointerEnter={(e) => row && e.pointerType === "mouse" && take(i)}
                onClick={(e) => row && (e.nativeEvent as PointerEvent).pointerType !== "mouse" && dispatch({ do: "open", card: i, hold: false })}
                onFocus={(e) => row && e.currentTarget.matches(":focus-visible") && take(i)}
                onBlur={() => row && leave()}
                className={s.item}
              >
                <div className={s.card}>
                  <Picture
                    id={c.image.id}
                    alt={c.image.alt}
                    position="50% var(--py)"
                    fit="fill"
                    rounded="none"
                    sizes="(min-width: 1440px) 1060px, (min-width: 1200px) 76vw, (min-width: 1024px) 57vw, (min-width: 768px) 86vw, 170vw"
                    className={s.pic}
                  />
                  <span aria-hidden="true" className={s.veil} />
                  <span className={s.icon}>
                    <Icon name={c.icon} className="size-5" />
                  </span>
                  <div className={s.copy}>
                    <div className={s.head}>
                      <div className={s.screen}>
                        <CardStory id={c.icon as StoryId} />
                      </div>
                      <h3 id={`why-${c.icon}`} className={s.title}>
                        <span className={s.first}>
                          {`${c.first} `}
                          <span className={s.second}>
                            <span>{c.title.slice(c.first.length + 1)}</span>
                          </span>
                        </span>
                      </h3>
                    </div>
                    <p id={`why-${c.icon}-line`} className={`${s.line} max-w-none text-small text-white/85`}>
                      {c.body}
                    </p>
                  </div>
                  <span aria-hidden="true" className={s.time}>
                    <span onAnimationEnd={() => dispatch({ do: "end", card: i, row })} />
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex flex-col-reverse items-center gap-5 min-[75rem]:mt-5 min-[75rem]:min-h-11 min-[75rem]:flex-row min-[75rem]:justify-between">
          <p className="max-w-none text-center text-small text-muted">{benefits.note}</p>
          <div className="flex items-center gap-3">
            <Pager trackId="why-track" index={index} positions={positions} count={COUNT} go={step} noun="reason" className="min-[75rem]:hidden" />
            {hydrated && !still ? (
              <IconButton label={showsPlay ? benefits.play : benefits.pause} onClick={() => dispatch(showsPlay ? { do: "play", again: rested, cards: seen } : { do: "pause", card: playing })}>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="currentColor">
                  <path d={showsPlay ? "M5 3.5v9l7.5-4.5L5 3.5Z" : "M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z"} />
                </svg>
              </IconButton>
            ) : null}
          </div>
        </div>
      </div>
    </Band>
  );
}
