import type { CSSProperties, ReactNode } from "react";
import { Band, Container } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";
import { SoftwareScenes } from "@/components/software/SoftwareScenes";
import { holdLines, type HoldBands } from "@/components/blocks/holdLines";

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
  /** The calls to action under the lead. */
  actions: ReactNode;
};

/**
 * A product page's first screen (/platform, /download): a centred column of the h1 with its accent italic, the lead
 * (608px at most) and the actions; and under it, on the wide rail, our software at work over an example house or
 * an example apartment block (SoftwareScenes, whose switch stands over the window), on a plain wash of light.
 *
 * The window's still is the page's largest picture (`priority`), so nothing fades it in. The h1 and the lead hold the
 * larger of their fallback-font and web-font line counts (holdLines), so the web fonts arriving never move the window.
 */
export function ProductHero({ headingId = "hero-heading", headline, emphasis, lead, phoneLines, leadLines, actions }: ProductHeroProps) {
  const hold = holdLines(phoneLines);
  const phoneLead = holdLines(leadLines?.phone);
  const leadHold = leadLines
    ? {
        className: `${phoneLead.className} md:min-h-[calc(var(--lead-wide)*1lh)]`,
        style: { ...phoneLead.style, "--lead-wide": leadLines.wide } as CSSProperties,
      }
    : { className: "", style: undefined };
  return (
    <Band id="hero" as="header" tone="plaster" pad="hero" labelledBy={headingId} className="ground-wash overflow-hidden">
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
      </Container>
      <div data-rail="wide" className="mx-auto mt-9 w-full max-w-wide md:mt-11">
        <SoftwareScenes priority />
      </div>
    </Band>
  );
}
