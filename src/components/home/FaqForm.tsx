import { faq } from "@/content/home";
import { faqFor, faqIntro } from "@/content/faq";
import { FaqRows } from "@/components/blocks/FaqRows";
import { Dock, Drawing, H1, H1_AT } from "@/components/drawings/kit";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";
import { Reveal } from "@/components/ui/Reveal";

// The dock at the column's foot, twice the kit's size, and the drone at the size it parks in it.
const DOCK = { viewBox: "-76 -114 152 116", className: "absolute bottom-0 left-0 hidden h-[232px] w-[304px] lg:block" } as const;
const DRONE = 0.6;

/**
 * The questions, alone and calm on paper: from 1024 the heading holds columns 1 to 4 and stays in view while the
 * rows scroll past in 6 to 12. Under it hangs the drone on its hose, over the open dock at the column's foot: as
 * the questions go by, the dock comes up to meet it, and it is home where the finale begins. No script: the drone
 * is part of the heading's sticky block, and the column ends where it lands.
 */
export function FaqForm() {
  return (
    <Band id="faq" tone="paper" labelledBy="faq-heading">
      <Container className="lg:grid-12">
        <div className="relative lg:col-span-4 lg:overflow-clip lg:pb-[42px]">
          <Drawing {...DOCK}>
            <Dock open />
          </Drawing>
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
            <div aria-hidden="true" className="relative mt-14 hidden h-[72px] w-[304px] lg:block">
              <span className="absolute top-[46px] h-[200vh] w-[1.5px] bg-accent" style={{ left: 152 + H1_AT.hose[0] * DRONE }} />
              <Drawing rest viewBox="-152 -35 304 72" className="absolute inset-0 size-full">
                <H1 scale={DRONE} lance={false} />
              </Drawing>
            </div>
          </div>
          {/* The dock's front again, over the hose and the drone's feet. */}
          <Drawing {...DOCK} style={{ clipPath: "inset(79% 0 0)" }}>
            <Dock open />
          </Drawing>
          {/* The hose runs on under it: the ground covers its end. */}
          <span aria-hidden="true" className="absolute bottom-0 left-0 hidden h-[2px] w-[304px] bg-paper lg:block" />
        </div>
        <div className="mt-8 lg:col-span-7 lg:col-start-6 lg:mt-0">
          <FaqRows id="faq" items={faqFor("platform")} />
        </div>
      </Container>
    </Band>
  );
}
