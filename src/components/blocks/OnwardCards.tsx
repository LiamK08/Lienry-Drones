"use client";

import { motion, useReducedMotion } from "motion/react";
import { Band, Container } from "@/components/ui/Band";
import { LinkCard } from "@/components/ui/LinkCard";
import { Pager, pagerKeys, stepTrack, usePager } from "@/components/ui/Pager";
import { RevealItem, RevealListPhase, revealLabel, revealListVariants, useRevealPhase } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import { useMediaQuery } from "@/lib/hooks";

export type OnwardCard = {
  /** Where the card leads: a page of Lienry's own. */
  href: string;
  /** The card's title, in the serif (it names the link). */
  title: string;
  /** The pill face at the card's foot, e.g. "See the commercial system". */
  action: string;
  /** A still the target page already uses (a manifest id); decorative, so no alt text. */
  picture?: { id: string; position?: string };
  /** A small topic line above the title ("Solutions", "Software"). */
  topic?: string;
  /** The foot's muted right-hand slot. */
  meta?: string;
};

export type OnwardCardsProps = {
  /** The band's id; its heading is `${id}-heading`. */
  id: string;
  /** The centred head, 7 words at most. */
  headline: string;
  /** The trailing phrase of `headline`, in the accent italic (the band's one italic, if any). */
  emphasis?: string;
  /** One muted line under the head. */
  intro?: string;
  /** Two to four cards. More than four are cut to four. */
  items: readonly OnwardCard[];
  /** The band's ground. Default "plaster". The cards turn white on tint, mist and paper, tint elsewhere. */
  tone?: "plaster" | "paper" | "tint" | "mist" | "night";
  /** The pager's word for one card ("Show page 2 of 4"). Default "page". */
  noun?: string;
};

// From 1024 the cards stand side by side on the rail, one column each, 24px apart; four cards stand two by two
// up to 1248, where a quarter of the rail could not hold a pill such as "See commercial buildings".
const GRID = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-2 min-[78rem]:grid-cols-4" } as const;
// Each card's picture width: its column of the 75rem rail from 1024, its share of the track below.
const SIZES = {
  1: "(min-width: 1248px) 1200px, 100vw",
  2: "(min-width: 1248px) 588px, (min-width: 1024px) 50vw, (min-width: 768px) 46vw, 82vw",
  3: "(min-width: 1248px) 384px, (min-width: 1024px) 33vw, (min-width: 768px) 46vw, 82vw",
  4: "(min-width: 1248px) 282px, (min-width: 1024px) 50vw, (min-width: 768px) 46vw, 82vw",
} as const;
const TRACK = "(max-width: 63.99rem)";

/**
 * Onward cards: where to go next, as the reference ends its module pages. A centred head (the inner
 * section step, an optional intro), then up to four linked cards (LinkCard: one link each, rising 3px
 * with the picture growing to 1.04 on hover and focus) on the rail.
 *
 * - From 1024: a grid, one column per card (four cards two by two up to 1248), 24px gutters; the cards
 *   share a height. A row of four sets each card's topic above its pill, so the topics of a row stand level.
 * - Below 1024: a sideways scroll-snap track (cards 82% wide on phones, 46% from 768), with the site's
 *   pager under it (previous, a dot per position, next). The track runs on to the screen's right edge
 *   (--bleed, as SnapTrack's does) and keeps 8px of focus room on its left. The focused list moves with
 *   the arrow keys, Home and End; moves are instant under reduced motion.
 *
 * The cards rise in once as the list scrolls into view (16px, 450ms, 40ms apart: RevealList's entrance);
 * a list on screen at hydration, without JavaScript or under reduced motion stands shown.
 *
 * Use it near a page's foot, after its last chapter, to lead on to the pages beside it, e.g.:
 *   <OnwardCards id="onward" headline="Where Lienry fits" items={[{ href: "/commercial", title: "...",
 *     action: "See the commercial system", picture: { id: "c1-commercial-hero" } }, ...]} />
 */
export function OnwardCards({ id, headline, emphasis, intro, items, tone = "plaster", noun = "page" }: OnwardCardsProps) {
  const cards = items.slice(0, 4);
  const n = Math.max(1, cards.length) as 1 | 2 | 3 | 4;
  const track = useMediaQuery(TRACK);
  const reduce = useReducedMotion() ?? false;
  const [listRef, phase] = useRevealPhase<HTMLUListElement>(true);
  const { index, positions } = usePager(listRef, cards.length, track);
  const go = (to: number) => stepTrack(listRef.current, to, reduce);
  const ground = tone === "plaster" || tone === "night" ? "tint" : "white";
  const trackId = `${id}-track`;
  return (
    <Band id={id} tone={tone} labelledBy={`${id}-heading`}>
      <Container>
        <SectionHead id={`${id}-heading`} layout="center" size="h2s" headline={headline} emphasis={emphasis} intro={intro} />
        <div className="mt-(--head-gap)">
          <motion.ul
            ref={listRef}
            id={trackId}
            tabIndex={track ? 0 : undefined}
            aria-label={track ? `${headline}. Use the left and right arrow keys to browse.` : undefined}
            onKeyDown={(e) => {
              if (track) pagerKeys(e, index, positions, go);
            }}
            className={`no-scrollbar max-lg:-my-2 max-lg:-ml-2 max-lg:-mr-(--bleed) max-lg:flex max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-pl-2 max-lg:gap-4 max-lg:overflow-x-auto max-lg:py-2 max-lg:pl-2 max-lg:pr-(--bleed) md:max-lg:gap-6 max-lg:[&>li]:shrink-0 max-lg:[&>li]:snap-start max-md:[&>li]:w-[82%] md:max-lg:[&>li]:w-[46%] lg:grid lg:gap-6 ${GRID[n]}`}
            initial={false}
            animate={revealLabel(phase)}
            variants={revealListVariants(reduce ? 0 : 0.04)}
          >
            <RevealListPhase.Provider value={phase}>
              {cards.map((c) => (
                <RevealItem key={c.href} className="flex">
                  <LinkCard href={c.href} title={c.title} action={c.action} topic={c.topic} meta={c.meta} stackFoot={n === 4} ground={ground} picture={c.picture ? { ...c.picture, sizes: SIZES[n] } : undefined} />
                </RevealItem>
              ))}
            </RevealListPhase.Provider>
          </motion.ul>
        </div>
        {cards.length > 1 ? <Pager trackId={trackId} index={index} positions={positions} count={cards.length} go={go} noun={noun} className="mt-6 lg:hidden" /> : null}
      </Container>
    </Band>
  );
}
