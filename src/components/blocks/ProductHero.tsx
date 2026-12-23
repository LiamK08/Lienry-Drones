import type { CSSProperties, ReactNode } from "react";
import { Band, Container } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";
import { SoftwareWindow } from "@/components/software/SoftwareWindow";
import { holdLines, type HoldBands } from "@/components/blocks/holdLines";
import styles from "./ProductHero.module.css";

export type ProductHeroProps = {
  /** The h1's id, which labels the band. Default "hero-heading". */
  headingId?: string;
  headline: string;
  /** The trailing phrase of `headline`, set in the accent italic. */
  emphasis?: string;
  lead: string;
  /** Lines the h1 holds on phones, by width band (holdLines). */
  phoneLines?: HoldBands;
  /** Lines the lead holds on phones, by width band (`phone`, holdLines), and from 768 (`wide`): Inter and
   *  its fallbacks wrap it differently, so the larger count in each range. */
  leadLines?: { phone: HoldBands; wide: number };
  /** The calls to action under the lead (the pills, or Lienry Desktop's download set). */
  actions: ReactNode;
  /** The window's one Demo data event per view (SoftwareWindow `liveEvent`): /platform. Default off. */
  liveEvent?: boolean;
};

/** The light behind the window: two glows of pale glass blue, a white one at its head, and the thrown panes. */
function HeroLight() {
  return (
    <div aria-hidden="true" className={styles.light}>
      <span className={styles.glow} />
      <span className={styles.panes} />
    </div>
  );
}

/**
 * A product page's first screen (/platform, /download): the product itself, standing in light. The band is
 * the light wash (white to sky at a slant); a centred column of the h1 with its accent italic, the lead
 * (608px at most) and the actions; and under it, on the full rail, the working software window in a frame
 * of glass (SoftwareWindow `frame="glass"`), opened part way through a clean. Behind the glass falls the
 * light a clean facade throws: rows of soft panes on a slant (HeroLight), which the frame blurs.
 *
 * The window's poster is the page's LCP image (`priority`), so the window only ever rises into place, never
 * fades. The h1 and the lead hold the larger of their fallback-font and web-font line counts (holdLines), so
 * the web fonts arriving never move the window.
 */
export function ProductHero({ headingId = "hero-heading", headline, emphasis, lead, phoneLines, leadLines, actions, liveEvent = false }: ProductHeroProps) {
  const hold = holdLines(phoneLines);
  const phoneLead = holdLines(leadLines?.phone);
  const leadHold = leadLines
    ? {
        className: `${phoneLead.className} md:min-h-[calc(var(--lead-wide)*1lh)]`,
        style: { ...phoneLead.style, "--lead-wide": leadLines.wide } as CSSProperties,
      }
    : { className: "", style: undefined };
  return (
    <Band id="hero" as="header" tone="plaster" pad="hero" labelledBy={headingId} className="ground-wash isolate overflow-hidden">
      <Container>
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <h1 id={headingId} className={`em-accent text-h1 text-balance ${hold.className}`} style={hold.style}>
            <Headline text={headline} emphasis={emphasis} />
          </h1>
          <p className={`mt-5 max-w-[38rem] text-balance text-lead leading-[1.55] text-fg-muted ${leadHold.className}`} style={leadHold.style}>
            {lead}
          </p>
          <div className="mt-8 flex w-full flex-col items-center">{actions}</div>
        </div>
        <div className="relative mt-10 md:mt-14">
          <HeroLight />
          <div className={styles.window}>
            <SoftwareWindow priority midway frame="glass" liveEvent={liveEvent} />
          </div>
        </div>
      </Container>
    </Band>
  );
}
