"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { factRow } from "@/content/home";
import { australiaStats, solarStats } from "@/content/stats";
import { Band, Container } from "@/components/ui/Band";
import { IconButton } from "@/components/ui/IconButton";
import { Picture } from "@/components/ui/Picture";
import { CITED_NOTE } from "@/components/sections/StatBand";
import { useOnScreen } from "@/lib/hooks";
import { usePageVisible } from "@/components/home/useScenes";
import s from "./FactRow.module.css";

const stats = [...solarStats, ...australiaStats];
type Card = (typeof factRow.cards)[number];

// About 40px a second at rest, eased to about 0.35 of that under the pointer.
const SPEED = 40;
const SLOW = 0.35;

/** A card's marker at its foot: what kind of statement it is. */
function Marker({ text, dark }: { text: string; dark: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 text-caption leading-tight ${dark ? "text-white/75" : "text-muted"}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-pill ${dark ? "bg-glass-on-dark" : "bg-accent"}`} />
      {text}
    </span>
  );
}

/** The card's link to the page that explains it. Its ::after covers the card; a source link sits above. */
function CardLink({ link, dark, copy }: { link: Card["link"]; dark: boolean; copy: boolean }) {
  return (
    <Link
      href={link.href}
      tabIndex={copy ? -1 : undefined}
      className={`group/fact mt-3 inline-flex items-center gap-1.5 text-small font-medium after:absolute after:inset-0 after:rounded-panel after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-3 focus-visible:after:outline-solid focus-visible:after:outline-focus ${dark ? "text-white" : "text-ink"}`}
    >
      {link.label}
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 transition-transform duration-300 ease-settle motion-safe:group-hover/fact:translate-x-0.5 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8h10M9 4l4 4-4 4" />
      </svg>
    </Link>
  );
}

const cardBox = `${s.card} relative flex h-[23rem] w-[18.5rem] shrink-0 flex-col overflow-hidden rounded-panel p-6 md:h-[24.5rem] md:w-[21rem] md:p-7`;
// The design fact's line: PT Serif at the card-title step (text-h3, 32px, 30 on phones), kept out of the
// heading tree.
const factCls = "font-display text-h3";

function FactCard({ card, copy }: { card: Card; copy: boolean }) {
  if (card.look === "figure") {
    const st = stats.find((x) => x.id === card.stat)!;
    return (
      <li className={`${cardBox} bg-mist text-ink`}>
        <p className="numeral text-[3.75rem] md:text-[4.25rem]">{st.value}</p>
        <p className="mt-3 text-body leading-[1.45] text-ink">{st.label}</p>
        <div className="mt-auto flex flex-col items-start">
          <Marker text={factRow.industry} dark={false} />
          {/* The source, named and linked, above the card's own link. */}
          <a href={st.sourceUrl} target="_blank" rel="noopener noreferrer" title={st.source} tabIndex={copy ? -1 : undefined} className="link relative z-10 mt-2 text-caption leading-[1.4]">
            {st.source.split(", doi:")[0]}
            <span className="sr-only">, opens in a new tab</span>
          </a>
          <CardLink link={card.link} dark={false} copy={copy} />
        </div>
      </li>
    );
  }
  if (card.look === "picture") {
    return (
      <li className={`${cardBox} on-dark isolate bg-night text-white`}>
        {/* A render of the H1 the home page shows nowhere else, under a night scrim. No caption. The
            picture and the scrim sit under the copy in the card's own stack, so the copy needs no
            positioning and the card link's ::after (and its focus ring) covers the whole card. */}
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Picture id={card.image.id} alt="" position={card.image.position} fit="fill" frameAspect={0.86} sizes="(min-width: 768px) 336px, 296px" rounded="none" />
        </div>
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(17_26_34/0.92)_0%,rgb(17_26_34/0.72)_45%,rgb(17_26_34/0.2)_100%)]" />
        <div className="mt-auto flex flex-col items-start">
          <p className={`${factCls} text-white`}>{card.text}</p>
          <span className="mt-5">
            <Marker text={factRow.intent} dark />
          </span>
          <CardLink link={card.link} dark copy={copy} />
        </div>
      </li>
    );
  }
  return (
    <li className={`${cardBox} on-dark bg-night text-white`}>
      <p className={`${factCls} text-white`}>{card.text}</p>
      <div className="mt-auto flex flex-col items-start">
        <Marker text={factRow.intent} dark />
        <CardLink link={card.link} dark copy={copy} />
      </div>
    </li>
  );
}

/**
 * The slow row between the steps and the settings, continuing the steps' band: the reference's moving
 * row, with honest stand-ins for its quotes (factRow in home.ts). Full bleed, faded at both edges, about
 * 40px a second, easing to about a third under the pointer and stopping while focus is inside; a pause
 * control under it beside the cited note. It plays only on screen in a visible tab. The list is in the
 * DOM once for assistive technology (the moving copy is aria-hidden and inert); under reduced motion the
 * copy goes and the cards stand still as a wrapping list on the rail.
 */
export function FactRow() {
  const [viewRef, onScreen] = useOnScreen<HTMLDivElement>("0px");
  const pageVisible = usePageVisible();
  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLUListElement>(null);
  const [dur, setDur] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const rate = useRef({ now: 1, raf: 0 });

  // The loop's length from the first copy's width, so the pace holds at every width.
  useEffect(() => {
    const el = setRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setDur(Math.round(el.offsetWidth / SPEED)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The drift as it runs now: keyboard focus inside the row takes it out of play (FactRow.module.css), and
  // it comes back as a new animation at rate 1, so it is looked up afresh each time.
  const drift = () => trackRef.current?.getAnimations()[0];
  // Eases the drift's rate to `to` over about 400ms (the pointer arriving or leaving). The rate is kept
  // (rate.now) even while focus holds the drift out of play, so it is right when the drift returns.
  const ease = (to: number) => {
    cancelAnimationFrame(rate.current.raf);
    const from = rate.current.now;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 400);
      rate.current.now = from + (to - from) * (1 - (1 - k) ** 3);
      drift()?.updatePlaybackRate(rate.current.now);
      if (k < 1) rate.current.raf = requestAnimationFrame(step);
    };
    rate.current.raf = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(rate.current.raf), []);

  const running = onScreen && pageVisible && !paused && dur !== null;
  const row = (copy: boolean) => (
    <ul ref={copy ? undefined : setRef} aria-hidden={copy || undefined} inert={copy || undefined} className={`${s.set} ${copy ? s.copy : ""} flex shrink-0 gap-4 pr-4 md:gap-6 md:pr-6`}>
      {factRow.cards.map((c) => (
        <FactCard key={c.id} card={c} copy={copy} />
      ))}
    </ul>
  );

  return (
    <Band id="facts" tone="plaster" pad="attached" ariaLabel={factRow.label}>
      <div
        ref={viewRef}
        className={`${s.viewport} -mx-(--page-margin) overflow-hidden py-2`}
        onPointerEnter={(e) => e.pointerType !== "touch" && ease(SLOW)}
        onPointerLeave={(e) => e.pointerType !== "touch" && ease(1)}
        onFocus={(e) => {
          // Keyboard focus takes the drift out of play (FactRow.module.css), so the track stands at its
          // start; the focused card is then brought wholly into view, clear of the faded edges (the
          // viewport's scroll padding). A focus scroll alone leaves a card that is half in view.
          if (e.target.matches(":focus-visible")) e.target.closest("li")?.scrollIntoView({ block: "nearest", inline: "nearest" });
        }}
        onBlur={(e) => {
          // Focus that left the row: a focus scroll inside it is undone, so the loop stays whole, and the
          // drift that returns (at rate 1) takes the pointer's rate on the next frame.
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            e.currentTarget.scrollLeft = 0;
            requestAnimationFrame(() => drift()?.updatePlaybackRate(rate.current.now));
          }
        }}
      >
        <div ref={trackRef} data-running={running || undefined} className={`${s.track} flex w-max`} style={{ "--dur": `${dur ?? 60}s` } as CSSProperties}>
          {row(false)}
          {row(true)}
        </div>
      </div>
      <Container className="mt-6 flex items-start justify-between gap-6">
        <p className="max-w-[44rem] text-caption leading-[1.5] text-muted">{CITED_NOTE}</p>
        <IconButton label={paused ? factRow.play : factRow.pause} onClick={() => setPaused((p) => !p)} className={`${s.pause} shrink-0 motion-reduce:hidden`}>
          {paused ? (
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="currentColor">
              <path d="M5 3.5v9l7.5-4.5L5 3.5Z" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="currentColor">
              <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" />
            </svg>
          )}
        </IconButton>
      </Container>
    </Band>
  );
}
