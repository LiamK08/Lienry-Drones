"use client";

import { useRef } from "react";
import { useReducedMotion } from "motion/react";
import { ExploreTile, type TileProps } from "@/components/home/ExploreTile";
import { Band, Container } from "@/components/ui/Band";
import { Pager, pagerKeys, stepTrack, usePager } from "@/components/ui/Pager";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import { useMediaQuery } from "@/lib/hooks";

export type OnwardCardsProps = {
  /** The band's id; its heading is `${id}-heading`. */
  id: string;
  headline: string;
  /** Four tiles: where else to go. */
  items: readonly TileProps[];
  tone?: "plaster" | "paper" | "tint" | "mist";
};

/**
 * Where to go next, near a page's foot: a heading, then four tall picture tiles (home's Explore tile). Side by side
 * from 1200, two by two from 768, and on a phone a row that swipes to the screen's edge with the site's pager
 * under it (arrow keys, Home and End move it while it holds focus).
 */
export function OnwardCards({ id, headline, items, tone = "plaster" }: OnwardCardsProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const track = useMediaQuery("(max-width: 47.99rem)");
  const reduce = useReducedMotion() ?? false;
  const { index, positions } = usePager(listRef, items.length, track);
  const go = (to: number) => stepTrack(listRef.current, to, reduce);
  return (
    <Band id={id} tone={tone} labelledBy={`${id}-heading`}>
      <Container>
        <SectionHead id={`${id}-heading`} layout="center" size="h2" headline={headline} />
        <div className="mt-(--head-gap)">
          <ul
            ref={listRef}
            id={`${id}-track`}
            tabIndex={track ? 0 : undefined}
            aria-label={track ? `${headline}. Use the left and right arrow keys to browse.` : undefined}
            onKeyDown={(e) => {
              if (track) pagerKeys(e, index, positions, go);
            }}
            className="no-scrollbar max-md:-my-2 max-md:-ml-2 max-md:-mr-(--bleed) max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-pl-2 max-md:gap-4 max-md:overflow-x-auto max-md:py-2 max-md:pl-2 max-md:pr-(--bleed) md:grid md:grid-cols-2 md:gap-6 min-[75rem]:grid-cols-4"
          >
            {items.map((t) => (
              <li key={t.id} className="h-[25rem] max-md:w-[82%] max-md:shrink-0 max-md:snap-start">
                <Reveal animate y={16} className="h-full">
                  <ExploreTile {...t} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
        <Pager trackId={`${id}-track`} index={index} positions={positions} count={items.length} go={go} noun="page" className="mt-6 md:hidden" />
      </Container>
    </Band>
  );
}
