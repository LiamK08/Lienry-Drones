import type { CSSProperties } from "react";
import type { Action, ImageRef } from "@/lib/types";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { Headline } from "@/components/ui/SectionHead";
import { HeroDemoCard, type HeroCard } from "@/components/blocks/HeroDemoCard";
import { holdLines, type NarrowHold } from "@/components/blocks/holdLines";

/** Where the card sits on the still: the side (start is toward the text) and the height. */
export type HeroCardPlace = { side: "start" | "end"; y: "top" | "middle" | "bottom" };

// From 1280 a start-side card hangs 48px off the frame into the gap toward the text; below, it sits
// 20px inside. The button takes the bottom corner the card leaves free.
const sides = { start: "left-5 xl:-left-12", end: "right-5" } as const;
const heights = { top: "top-10", middle: "top-1/2 -translate-y-1/2", bottom: "bottom-10" } as const;
const buttons = { start: "bottom-4 right-4", end: "bottom-4 left-4" } as const;

/**
 * A solution page's first screen, split from 1024 as the reference's industry pages are.
 *
 * - From 1024: on the 12-column rail, the text in columns 1 to 5, left-aligned: the h1 at the page-title
 *   step with its italic payoff, the lead, three or four ticks (design facts the page states further
 *   down, on FeatureRows' square chips) and the two pills. In columns 7 to 12 the page's own still in a
 *   tall 7:8 frame (the image corners), loaded first as the page's LCP image and never faded in, and
 *   over it the cycling Demo data card (HeroDemoCard) with its pause button. The text column is centred
 *   on the frame's height.
 * - Below 1024: today's centred hero, unchanged (CenterHero's layout: the h1 at 700px at most, the lead
 *   at 608px, the pills stacked and centred below 640), with no ticks and no picture, so the phone
 *   layout, the h1's held lines and the phone LCP (the h1) stay as they were. The still is not drawn
 *   there; its smallest file may still be fetched.
 *
 * Two soft accent glows sit behind it, fading out before the band ends. 64 under the bar and 96 above
 * the strip at every width. `leadLines` holds the lead's line count as CenterHero's does (phones, from
 * 768), and from 1024 and 1280 on the narrower measure, and `lines` the h1's from 1024: each the larger
 * of its counts in the web font and its fallback, so the fonts arriving never move the ticks or pills.
 */
export function SplitHero({
  headline,
  emphasis,
  lead,
  ticks,
  primary,
  secondary,
  image,
  cards,
  place,
  mobileLines,
  narrowLines,
  lines,
  leadLines,
}: {
  headline: string;
  emphasis?: string;
  lead: string;
  /** Three or four design facts already stated on the page, shown from 1024. */
  ticks: readonly string[];
  primary: Action;
  /** The lighter second path beside the ask (the fit check): the white pill with the accent badge. */
  secondary?: Action;
  /** The page's own hero still (a manifest id), not shown anywhere else on the page. */
  image: ImageRef;
  cards: readonly [HeroCard, HeroCard, HeroCard];
  place: HeroCardPlace;
  /** The h1's held lines on phones (holdLines). */
  mobileLines?: number;
  /** The h1's held lines on the narrowest phones (holdLines' narrow hold). */
  narrowLines?: NarrowHold;
  /** The h1's held lines from 1024. */
  lines?: number;
  /** The lead's held lines: below 768, from 768, from 1024 and from 1280. */
  leadLines?: { phone: number; wide: number; lg: number; xl: number };
}) {
  const hold = holdLines(mobileLines, narrowLines);
  const h1Style = { ...hold.style, ...(lines ? { "--lines-lg": lines } : null) } as CSSProperties;
  const leadHold = leadLines
    ? {
        className: "max-md:min-h-[calc(var(--lead-phone)*1lh)] md:min-h-[calc(var(--lead-wide)*1lh)] lg:min-h-[calc(var(--lead-lg)*1lh)] xl:min-h-[calc(var(--lead-xl)*1lh)]",
        style: { "--lead-phone": leadLines.phone, "--lead-wide": leadLines.wide, "--lead-lg": leadLines.lg, "--lead-xl": leadLines.xl } as CSSProperties,
      }
    : { className: "", style: undefined };
  return (
    <Band id="hero" as="header" tone="plaster" pad="none" labelledBy="hero-heading" className="isolate overflow-hidden pt-[calc(var(--nav-h)+4rem)] pb-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
        <div className="absolute -left-24 -top-16 size-[26rem] rounded-pill bg-accent-on-dark/25 blur-3xl" />
        <div className="absolute -right-24 top-0 size-[24rem] rounded-pill bg-accent/10 blur-3xl" />
      </div>
      <Container>
        <div className="lg:grid-12 lg:items-center">
          <div className="mx-auto flex max-w-[43.75rem] flex-col items-center text-center lg:col-span-5 lg:mx-0 lg:max-w-none lg:items-start lg:text-left">
            <h1 id="hero-heading" className={`em-accent text-h1 ${hold.className} ${lines ? "lg:min-h-[calc(var(--lines-lg)*1lh)]" : ""}`} style={h1Style}>
              <Headline text={headline} emphasis={emphasis} />
            </h1>
            <p className={`mt-6 max-w-[38rem] text-lead leading-[1.55] text-fg-muted ${leadHold.className}`} style={leadHold.style}>
              {lead}
            </p>
            <ul className="mt-7 hidden space-y-2.5 lg:block">
              {ticks.map((t) => (
                <li key={t} className="flex gap-3 text-body leading-[1.5] text-fg">
                  <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-hard bg-tint text-accent">
                    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m4.25 8.25 2.5 2.5 5-5.5" />
                    </svg>
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
              <Button href={primary.href} arrow>
                {primary.label}
              </Button>
              {secondary ? (
                <Button href={secondary.href} variant="secondary" arrow>
                  {secondary.label}
                </Button>
              ) : null}
            </div>
          </div>
          <div className="hidden lg:col-span-6 lg:col-start-7 lg:block">
            <div className="relative">
              <Picture
                id={image.id}
                alt={image.alt}
                position={image.position}
                aspect="7/8"
                rounded="image"
                priority
                drawFrom="lg"
                sizes="(min-width: 1248px) 588px, (min-width: 1024px) calc(50vw - 36px), 1px"
              />
              <HeroDemoCard cards={cards} className={`${sides[place.side]} ${heights[place.y]}`} buttonClassName={buttons[place.side]} />
            </div>
            {/* The cycling cards carry Demo data; the hero says the interface is illustrative. */}
            <p className="mt-3 text-caption text-fg-muted">The cards are illustrative interfaces with demo data.</p>
          </div>
        </div>
      </Container>
    </Band>
  );
}
