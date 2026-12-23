"use client";

import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { explore, type ExploreCard, type ExploreStill } from "@/content/home";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Pager, stepTrack, usePager } from "@/components/ui/Pager";
import { Picture } from "@/components/ui/Picture";
import { Reveal } from "@/components/ui/Reveal";
import { CostMini, FitMini, PaneWash } from "@/components/home/ExploreMinis";
import { useIndicator } from "@/components/home/useIndicator";
import { useMediaQuery } from "@/lib/hooks";
import { getImage } from "@/lib/media";
import s from "./Explore.module.css";

type FilterId = (typeof explore.filters)[number]["id"];

// The chosen filter lives in the address (?explore=tools), so a view can be shared, reloaded and gone
// back to. Read as an external store: the server and the first paint show "All", and a pushState from
// a filter button or the browser's Back tells the subscribers.
const CHANGE = "explore-filter";
const subscribe = (cb: () => void) => {
  window.addEventListener("popstate", cb);
  window.addEventListener(CHANGE, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(CHANGE, cb);
  };
};
const read = (): FilterId => {
  const id = new URLSearchParams(window.location.search).get("explore");
  return explore.filters.find((f) => f.id === id)?.id ?? "all";
};
const choose = (id: FilterId) => {
  const url = new URL(window.location.href);
  if (id === "all") url.searchParams.delete("explore");
  else url.searchParams.set("explore", id);
  window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
  window.dispatchEvent(new Event(CHANGE));
};

type View = "all" | "quad" | "pair";
const SLOTS = ["lead", "side-1", "side-2", "foot-1", "foot-2", "side-3"];

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" />
    </svg>
  );
}

/** A frame's width and height at 1200 and on a phone, for the pixels a still asks for. */
type Frame = [desk: [number, number], phone: [number, number]];
const FRAMES = { lead: [[894, 560], [350, 380]], small: [[384, 290], [300, 290]], half: [[588, 420], [300, 290]], wide: [[800, 496], [350, 380]], round: [[208, 208], [168, 168]], roundWide: [[560, 560], [280, 280]] } satisfies Record<string, Frame>;

/** A still set in its frame by its subject (Explore.module.css, .crop), so one pair of numbers serves every size. */
function Still({ image, frame, overlay }: { image: ExploreStill; frame: Frame; overlay?: ReactNode }) {
  const asset = getImage(image.id);
  const ratio = asset?.width && asset.height ? asset.width / asset.height : 1.5;
  const px = ([w, h]: [number, number]) => `${Math.round(Math.max(w, h * ratio) * image.zoom)}px`;
  return (
    <span className={s.crop} style={{ "--ratio": ratio.toFixed(4), "--zoom": image.zoom, "--fx": image.focus[0], "--fy": image.focus[1] } as CSSProperties}>
      <Picture id={image.id} alt="" fit="fill" rounded="none" zoom overlay={overlay} sizes={`(min-width: 1024px) ${px(frame[0])}, ${px(frame[1])}`} className="absolute inset-0" />
    </span>
  );
}

// A title's step, by where its card stands.
const small = "text-[length:var(--text-card)] leading-[1.16] tracking-[-0.02em]";
const titles = { all: small, quad: `${small} lg:text-h3`, pair: "text-h1 lg:text-h2" };

function Card({ card, view, lead }: { card: ExploreCard; view: View; lead: boolean }) {
  const note = card.kind === "Notes";
  const tool = card.kind === "Tools";
  const size = view === "pair" ? titles.pair : lead ? (view === "quad" ? "text-h1 lg:text-h3" : "text-h1") : note ? "text-[2.125rem] leading-[1.08] tracking-[-0.03em]" : titles[view];
  const frame = note ? (view === "pair" ? FRAMES.roundWide : FRAMES.round) : view === "pair" ? FRAMES.wide : view === "quad" ? (lead ? ([FRAMES.half[0], FRAMES.lead[1]] as Frame) : FRAMES.half) : lead ? FRAMES.lead : FRAMES.small;
  return (
    <Link href={card.href} data-kind={note ? "note" : tool ? "tool" : "render"} className={`group group/card link-card ${s.card}`}>
      <span className={s.face}>
        <span className={s.art}>
          {card.image ? <Still image={card.image} frame={frame} overlay={card.id === "company" ? <PaneWash /> : undefined} /> : card.id === "calculator" ? <CostMini /> : <FitMini />}
        </span>
        <span className={s.copy}>
          <span className={`block text-balance font-display ${size}`}>{card.title}</span>
          <span className={`${s.foot} text-small`}>
            <span className={s.go}>
              <span aria-hidden="true" className={s.disc}>
                <Arrow />
                <Arrow />
              </span>
              {card.action ?? explore.actions[card.kind]}
            </span>
            <span className={s.tag}>{card.tag}</span>
          </span>
        </span>
      </span>
    </Link>
  );
}

function Spread({ cards, view, fade }: { cards: ExploreCard[]; view: View; fade: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const swipes = useMediaQuery("(max-width: 63.99rem)");
  const reduce = useReducedMotion() ?? false;
  const { index, positions } = usePager(trackRef, cards.length - 1, swipes);
  const cell = (c: ExploreCard, i: number) => (
    <div key={c.id} role="listitem" data-slot={view === "all" ? SLOTS[i] : undefined} data-lead={i === 0 ? "" : undefined} className={s.cell}>
      <Reveal animate y={16} className="h-full">
        <Card card={c} view={view} lead={i === 0} />
      </Reveal>
    </div>
  );
  return (
    <div role="list" data-view={view} className={`mt-8 lg:mt-10 ${s.spread} ${fade}`}>
      {cell(cards[0], 0)}
      <div ref={trackRef} id="explore-track" className={`no-scrollbar ${s.track}`}>
        {cards.slice(1).map((c, i) => cell(c, i + 1))}
      </div>
      {view === "pair" ? null : <Pager trackId="explore-track" index={index} positions={positions} count={cards.length - 1} go={(to) => stepTrack(trackRef.current, to, reduce)} noun="card" className={`lg:hidden ${s.pager}`} />}
    </div>
  );
}

export function Explore() {
  const filter = useSyncExternalStore(subscribe, read, () => "all" as FilterId);
  // Set by a filter press, so the cards fade in on a change but never on the page's first paint.
  const [changed, setChanged] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);
  const active = explore.filters.findIndex((f) => f.id === filter);
  useIndicator(rowRef, active);
  const kind = explore.filters.find((f) => f.id === filter)?.label;
  const all = filter === "all";
  const cards: ExploreCard[] = all
    ? explore.all.map((id) => explore.cards.find((c) => c.id === id)).filter((c): c is ExploreCard => !!c)
    : explore.cards.filter((c) => c.kind === kind);
  const fade = changed ? "transition-opacity duration-300 ease-instrument starting:opacity-0 motion-reduce:transition-none" : "";
  return (
    <Band id="explore" tone="night" labelledBy="explore-heading" className="isolate overflow-x-clip">
      <span aria-hidden="true" className={s.glow} />
      <Container>
        <div data-section-head="" className="flex flex-col items-start gap-5 md:flex-row md:items-baseline md:justify-between md:gap-8">
          <h2 id="explore-heading" className="text-display">
            {explore.headline}
          </h2>
          <Button href={explore.link.href} variant="secondary" arrow>
            {explore.link.label}
          </Button>
        </div>
        {/* A phone scrolls the row sideways from the page's edge, the far edge fading over the page margin
            so a pill cut there reads as more to come; from 768 it is centred under the head. The 4px above
            and below the pills (taken back from the margins) hold their focus ring, which the scroller clips. */}
        <div className="no-scrollbar -mx-(--page-margin) mt-7 -mb-1 scroll-px-(--page-margin) overflow-x-auto px-(--page-margin) py-1 [mask-image:linear-gradient(to_right,black_calc(100%-var(--page-margin)),transparent)] md:mx-0 md:overflow-visible md:px-0 md:[mask-image:none]">
          <div ref={rowRef} role="group" aria-label="Filter" className="group/ind relative isolate flex w-max gap-2">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 h-(--ih) w-(--iw) translate-x-(--ix) translate-y-(--iy) rounded-pill bg-white opacity-0 group-data-[indicator-ready]/ind:opacity-100 group-data-[indicator-ready]/ind:transition-[translate,width] group-data-[indicator-ready]/ind:duration-[250ms] group-data-[indicator-ready]/ind:ease-instrument motion-reduce:transition-none! forced-colors:bg-[Highlight]"
            />
            {explore.filters.map((f) => {
              const on = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  data-indicator-item=""
                  aria-pressed={on}
                  onClick={(e) => {
                    setChanged(true);
                    choose(f.id);
                    // On a phone's scrolling row, bring the chosen pill wholly into view, clear of the fade.
                    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                    e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduce ? "auto" : "smooth" });
                  }}
                  className={`relative flex h-9 shrink-0 items-center rounded-pill border px-4 text-small font-medium transition-[border-color,color,background-color] duration-200 motion-reduce:transition-none focus-visible:outline-accent-on-dark forced-colors:focus-visible:outline-[Highlight] ${
                    on
                      ? // In forced colours the chosen label is HighlightText on the Highlight indicator (or its own
                        // Highlight fill until that has measured), kept from the browser's Canvas backplate.
                        "border-transparent bg-white text-ink group-data-[indicator-ready]/ind:bg-transparent forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
                      : "border-transparent text-white/75 before:absolute before:inset-0 before:-z-10 before:rounded-pill before:bg-ink-raised before:transition-[background-color] before:duration-200 before:content-[''] hover:text-white hover:before:bg-ink-hover motion-reduce:before:transition-none"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>
        <Spread key={filter} cards={cards} view={all ? "all" : cards.length === 2 ? "pair" : "quad"} fade={fade} />
      </Container>
    </Band>
  );
}
