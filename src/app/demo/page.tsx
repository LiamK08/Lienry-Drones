import type { Metadata } from "next";
import { demoPage } from "@/content/demo";
import { faqFor } from "@/content/faq";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqRows } from "@/components/blocks/FaqRows";
import { DemoMinutes } from "@/components/demo/DemoMinutes";
import { DemoStreet } from "@/components/demo/DemoStreet";
import { BookingCard } from "@/components/forms/BookingCard";
import { Band, Container } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";
import s from "@/components/demo/Demo.module.css";

export const metadata: Metadata = pageMetadata("/demo", "Book a free 20 minute demo by video or phone. See how we would clean your home or apartment block by drone.");

/**
 * /demo: the page behind the header's one button. The first screen is the offer and the calendar side by side: the
 * title, one line, three ticks and a drawing of the business as it runs today on the left, and "Pick a time" on the right
 * (BookingCard, on our own calendar). Below 1024 the calendar comes straight after the ticks. Then what the twenty
 * minutes cover, the questions, and the way back up to the calendar.
 */
export default function DemoPage() {
  const d = demoPage;
  return (
    <>
      <Band id="demo" tone="plaster" pad="hero" labelledBy="demo-heading" className="ground-wash overflow-clip">
        <Container>
          <div className={s.board}>
            <div className="min-w-0">
              <h1 id="demo-heading" className="em-accent text-display text-balance">
                <Headline text={d.headline} emphasis={d.emphasis} />
              </h1>
              <p className="mt-5 max-w-[38rem] text-pretty text-lead leading-[1.55] text-fg-muted">{d.lead}</p>
              <ul className="mt-6 flex flex-col gap-2.5">
                {d.ticks.map((t) => (
                  <li key={t} className="flex items-start gap-3 text-body leading-[1.5] text-ink">
                    <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m4.5 10.5 3.6 3.6 7.4-8" />
                    </svg>
                    {t}
                  </li>
                ))}
              </ul>
              <figure className={`${s.figure} mt-10 hidden border border-line lg:block`}>
                <DemoStreet label={d.scene} />
                <figcaption className={`${s.caption} text-small text-fg-muted`}>{d.caption}</figcaption>
              </figure>
            </div>
            <div id="pick" className={`${s.card} min-w-0 scroll-mt-[calc(var(--nav-h)+1.5rem)] rounded-panel border border-line bg-white text-ink shadow-screen`}>
              <h2 className="text-h3">{d.pick.title}</h2>
              <p className="mt-2 text-small text-muted">{d.pick.note}</p>
              <div className="mt-5">
                <BookingCard showNext />
              </div>
            </div>
            <figure className={`${s.figure} border border-line lg:hidden`}>
              <DemoStreet label={d.scene} />
              <figcaption className={`${s.caption} text-small text-fg-muted`}>{d.caption}</figcaption>
            </figure>
          </div>
        </Container>
      </Band>
      <DemoMinutes />
      <Band id="questions" tone="night" labelledBy="questions-heading">
        <Container>
          <div className="grid gap-10 lg:grid-12 lg:gap-y-0">
            <h2 id="questions-heading" className="em-accent text-h2 text-balance text-white lg:col-span-6 lg:text-display">
              <Headline text={d.faq.headline} emphasis={d.faq.emphasis} />
            </h2>
            <div className="lg:col-span-6 lg:col-start-7 [&_details]:border-white/15 [&_strong]:text-white [&_summary_span]:text-white [&_summary_svg]:text-white">
              <FaqRows id="questions" items={faqFor("demo", "/demo")} />
            </div>
          </div>
        </Container>
      </Band>
      <AccentPanel id="closing" headline={d.close.headline} action={d.close.action} secondary={d.close.secondary} />
    </>
  );
}
