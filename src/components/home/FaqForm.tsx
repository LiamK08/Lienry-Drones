import { faq } from "@/content/home";
import { faqFor, faqIntro } from "@/content/faq";
import { FaqRows } from "@/components/blocks/FaqRows";
import { FaqDrone, FaqTrailer } from "@/components/home/FaqDrone";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";
import { Reveal } from "@/components/ui/Reveal";

// The drone at the size it rides on the trailer, which stands at twice the kit's size.
const DRONE = 0.6;

/**
 * The questions, alone and calm on paper: from 1024 the heading holds columns 1 to 4 and stays in view while the
 * rows scroll past in 6 to 12. Under it flies the drone on its hose, over our trailer at the column's foot: as
 * the questions go by, the trailer comes up to meet it, and it is aboard where the finale begins. No script: the drone
 * is part of the heading's sticky block, and the column ends where it lands.
 */
export function FaqForm() {
  return (
    <Band id="faq" tone="paper" labelledBy="faq-heading">
      <Container className="lg:grid-12">
        <div className="relative lg:col-span-4 lg:overflow-clip lg:pb-[146px]">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+2.5rem)]">
            <Reveal animate y={10}>
              <h2 id="faq-heading" className="em-accent text-h2">
                <Headline text={faq.headline} emphasis={faq.emphasis} />
              </h2>
            </Reveal>
            <p className="mt-5 max-w-[22rem] text-body text-fg-muted">{faqIntro}</p>
            <Button variant="tertiary" href={faq.link.href} className="mt-3">
              {faq.link.label}
            </Button>
            <div aria-hidden="true" className="relative mt-14 hidden h-[72px] w-[336px] lg:block">
              {/* The hose: off the belly in one bend, then straight down to the trailer's reel. */}
              <svg viewBox="0 0 336 118" className="absolute left-0 top-0 h-[118px] w-[336px] overflow-visible" fill="none" stroke="var(--color-accent)" strokeWidth="1.5">
                <path d="M153 47C153 84 23 62 23 118" />
              </svg>
              <span className="absolute left-[22.25px] top-[117px] h-[200vh] w-[1.5px] bg-accent" />
              <div className="absolute left-[24px] top-0 h-[72px] w-[304px]">
                <FaqDrone scale={DRONE} />
              </div>
            </div>
          </div>
          <FaqTrailer />
        </div>
        <div className="mt-8 lg:col-span-7 lg:col-start-6 lg:mt-0">
          <FaqRows id="faq" items={faqFor("platform")} />
        </div>
      </Container>
    </Band>
  );
}
