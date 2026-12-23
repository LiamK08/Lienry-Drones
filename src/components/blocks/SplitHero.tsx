import type { CSSProperties } from "react";
import type { Action, ImageRef } from "@/lib/types";
import { Band } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { Headline } from "@/components/ui/SectionHead";
import { HeroDemoCard } from "@/components/blocks/HeroDemoCard";
import { HeroStory, type HeroStoryCard } from "@/components/blocks/HeroStory";
import { holdLines, type HoldBands } from "@/components/blocks/holdLines";
import { coverSizes, getImage } from "@/lib/media";
import s from "./SplitHero.module.css";

/** The lead with the lines it holds: on phones by width band (holdLines), from 768, from 1024 and from 1280. */
export type HeroLead = { text: string; lines: { phone: HoldBands; md: number; lg: number; xl: number } };
/** The hero's still, brought in on the drone: `position` picks the part and `zoom` how close, from 768; a phone
 *  gets the still's own crop (scripts/media/manifest.json `variants`). */
export type HeroImage = ImageRef & { zoom?: number; zoomSm?: number };
/** Where the card stands on the still from 1024: a CSS inset, another from 1280, and the side of it the
 *  pause button takes. */
export type HeroCardPlace = { inset: string; wide: string; button: "start" | "end" };

// Where the frame stands at its usual sizes, for the pixels it asks for: 4:5, 7:5, and 800 by 772 at 1440.
const FRAMES = { sm: 4 / 5, md: 7 / 5, lg: 1.04 };
const buttons = { start: "lg:right-[calc(100%+0.75rem)] lg:bottom-10", end: "lg:left-[calc(100%+0.75rem)] lg:right-auto lg:bottom-0" } as const;

/**
 * A solution page's first screen: the promise, and one big render with one story playing on it.
 *
 * - From 1024 the text stands in the left half of the wide rail, centred on the still's height: the h1 at the
 *   section-title step (its italic payoff on a line of its own), the lead, the design facts and the two pills. The
 *   still runs from the middle of the window to its right edge, straight under the bar.
 * - Below 1024 the text is centred and short, and the still follows it at the window's full width, so a phone's
 *   first screen has the drone in it. The card stands on the still's foot.
 *
 * The still is the page's largest paint at every width: one image, loaded first, never faded in. The card
 * (HeroStory) plays one demo story of about ten seconds, held by HeroDemoCard.
 */
export function SplitHero({
  headline,
  emphasis,
  lead,
  ticks,
  primary,
  secondary,
  image,
  cards: card,
  place,
  phoneLines,
  lines,
}: {
  headline: string;
  emphasis?: string;
  lead: HeroLead;
  /** Four design facts already stated on the page, shown from 1024. */
  ticks: readonly string[];
  primary: Action;
  /** The lighter second path beside the ask (the fit check): the white pill with the accent badge. */
  secondary?: Action;
  /** The page's own hero still (a manifest id), not shown anywhere else on the page. */
  image: HeroImage;
  cards: HeroStoryCard;
  place: HeroCardPlace;
  /** The h1's held lines on phones, by width band (holdLines). */
  phoneLines?: HoldBands;
  /** The h1's held lines from 1024. */
  lines?: number;
}) {
  const hold = holdLines(phoneLines);
  const leadHold = holdLines(lead.lines.phone);
  const { zoom = 1 } = image;
  const still = getImage(image.id);
  // Below 768 a still brings its own crop (`phone` in the media manifest), cut to this frame, so it stands as it is.
  const crop = still?.variants?.phone;
  const zoomSm = crop ? 1 : (image.zoomSm ?? zoom);
  const own = still?.width && still?.height ? still.width / still.height : 1;
  const over = (frame: number, z: number) => 1 / (Math.max(1, own / frame) * z);
  const at = image.position ?? "50% 50%";
  const vars = {
    "--at": at,
    "--at-md": image.positionMd ?? at,
    "--at-sm": crop ? "50% 50%" : (image.positionSm ?? at),
    "--zoom": zoom,
    "--zoom-sm": zoomSm,
    "--card-at": place.inset,
    "--card-at-wide": place.wide,
  } as CSSProperties;
  return (
    <Band id="hero" as="header" tone="plaster" pad="none" labelledBy="hero-heading" className={`isolate overflow-hidden pt-[calc(var(--nav-h)+2rem)] pb-14 md:pb-20 lg:pb-[4.5rem] lg:pt-(--nav-h) ${s.hero}`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
        <div className="absolute -left-40 -top-24 size-[34rem] rounded-pill bg-accent-on-dark/30 blur-3xl" />
      </div>
      <div data-rail="wide" className="mx-auto w-full max-w-wide">
        <div className={`mx-auto flex max-w-[43.75rem] flex-col items-center text-center lg:mx-0 lg:max-w-none lg:items-start lg:justify-center lg:text-left ${s.text}`}>
          <h1
            id="hero-heading"
            className={`em-accent text-h1 lg:text-h2 ${hold.className} ${lines ? "lg:min-h-[calc(var(--lines-lg)*1lh)]" : ""}`}
            style={{ ...hold.style, ...(lines ? { "--lines-lg": lines } : null) } as CSSProperties}
          >
            <Headline text={headline} emphasis={emphasis} />
          </h1>
          <p
            className={`mt-4 max-w-[38rem] text-lead leading-[1.55] text-fg-muted md:min-h-[calc(var(--lead-md)*1lh)] lg:mt-6 lg:max-w-[29rem] lg:min-h-[calc(var(--lead-lg)*1lh)] xl:min-h-[calc(var(--lead-xl)*1lh)] ${leadHold.className}`}
            style={{ ...leadHold.style, "--lead-md": lead.lines.md, "--lead-lg": lead.lines.lg, "--lead-xl": lead.lines.xl } as CSSProperties}
          >
            {lead.text}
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
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:mt-9 lg:justify-start">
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
      </div>
      <div data-bleed="" className={s.still} style={vars}>
        <div className="relative">
          <div className={s.frame}>
            <Picture
              id={image.id}
              alt={image.alt}
              fit="fill"
              rounded="none"
              priority
              variant="phone"
              sizes={coverSizes("(min-width: 1024px) calc(50vw + 80px), (min-width: 768px) 100vw, 100vw", { sm: crop ? 1 : over(FRAMES.sm, zoomSm), md: over(FRAMES.md, zoom), lg: over(FRAMES.lg, zoom) }, 1)}
              className="absolute inset-0"
              imgClassName={s.picture}
            />
          </div>
          <HeroDemoCard className={s.card} buttonClassName={`bottom-[calc(100%+0.75rem)] right-0 ${buttons[place.button]}`}>
            <HeroStory card={card} />
          </HeroDemoCard>
        </div>
        <p className={`text-small text-fg-muted ${s.note}`}>The card is an illustrative interface with demo data.</p>
      </div>
    </Band>
  );
}
