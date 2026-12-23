import type { Metadata } from "next";
import { notFoundPage } from "@/content/notFound";
import { brand } from "@/lib/site";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";
import { holdLines } from "@/components/blocks/holdLines";
import { WashedWall } from "@/components/notFound/WashedWall";

export const metadata: Metadata = {
  title: `Page not found | ${brand.name}`,
  robots: { index: false, follow: true },
};

/** Any address with no page: a wall of glass with the number washed into it, the message and the way home. */
// The headline and the lead hold their phone line counts (holdLines), so the font arriving moves nothing.
const headHold = holdLines({ 768: 2 });
const leadHold = holdLines({ 465: 2, 768: 1 });

export default function NotFound() {
  const p = notFoundPage;
  return (
    <Band id="hero" as="header" tone="plaster" pad="none" labelledBy="hero-heading" className="px-0! pt-(--nav-h)">
      <WashedWall />
      <Container>
        <div className="flex flex-col items-center pt-12 pb-20 text-center md:pt-14 md:pb-24">
          <h1 id="hero-heading" className={`em-accent text-h1 text-balance max-md:max-w-[15rem] ${headHold.className}`} style={headHold.style}>
            <Headline text={p.headline} emphasis={p.emphasis} />
          </h1>
          <p className={`mt-4 text-lead text-fg-muted ${leadHold.className}`} style={leadHold.style}>
            <span className="sr-only">Error 404. </span>
            {p.lead}
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <Button href={p.primary.href} arrow>
              {p.primary.label}
            </Button>
            <Button href={p.secondary.href} variant="secondary">
              {p.secondary.label}
            </Button>
          </div>
        </div>
      </Container>
    </Band>
  );
}
