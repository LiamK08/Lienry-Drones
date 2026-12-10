import type { Metadata } from "next";
import { Suspense } from "react";
import { faqFor } from "@/content/faq";
import { registerPage } from "@/content/register";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqRows } from "@/components/blocks/FaqRows";
import { holdLines } from "@/components/blocks/holdLines";
import { EnquiryModes } from "@/components/forms/EnquiryModes";
import { EnquiryTypeProvider, EnquiryTypeTabs } from "@/components/forms/EnquiryTypeTabs";
import { ExpectCards } from "@/components/forms/ExpectCards";
import { Band, Container } from "@/components/ui/Band";
import { keepWhole } from "@/components/ui/keepWhole";
import { Headline } from "@/components/ui/SectionHead";

export const metadata: Metadata = pageMetadata(
  "/register-interest",
  "Tell us about your property. Homeowners, landlords, commercial pilot buildings and investors.",
);

/** A 16px tick in a 24px box. */
function Tick() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-6 shrink-0 p-1 text-accent" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 8.5 3 3 7-7" />
    </svg>
  );
}

/**
 * /register-interest: the form band on the page's rail. From 1024 the left six columns hold the h1 with
 * its accent italic, the lead and three ticks, then the enquirer card (tabs of the four enquirer types,
 * each with Lienry's own line and a link, tied to the form's "I am a" radios), at its own height; the
 * form card takes columns 8-12 beside them, opening on its switch between "Write to us" and "Book a call"
 * (EnquiryModes; ?mode=call or #book opens the call). Below 1024 the form card follows the ticks, and the
 * enquirer card comes after it. One soft sky glow sits behind the middle of the band.
 *
 * Then what to expect, three cards on paper (ExpectCards, ending on what happens next); the enquiry
 * questions on a night band (the heading in columns 1-4, its payoff in the night's pale glass blue, the
 * rows in 6-12); and the accent close, back up to the call or on to the fit check.
 */
export default function RegisterInterestPage() {
  const r = registerPage;
  // Measured at every phone width in the web fonts and the fallbacks a phone shows first (holdLines):
  // the h1, the lead and the ticks each hold the most lines any of them wraps to, so the card below never moves.
  const hold = holdLines({ 400: 2, 768: 1 });
  const leadHold = holdLines({ 355: 4, 520: 3, 768: 2 });
  const ticksHold = holdLines({ 367: 8, 389: 7, 440: 6, 630: 5, 768: 4 });
  return (
    <>
      <Band id="register" tone="plaster" pad="hero" labelledBy="register-heading" className="overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[18rem] size-[28rem] -translate-x-1/2 rounded-pill bg-accent-on-dark/20 blur-3xl" />
        <Container className="relative">
          <EnquiryTypeProvider>
            {/* grid-cols-1 (a minmax(0, 1fr) track) keeps the phone column to the page: the tab row inside the
              enquirer card is one line that scrolls, and would otherwise widen an auto track to its own width. */}
            <div className="grid grid-cols-1 gap-10 lg:grid-12 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-y-10">
              <div className="min-w-0 lg:col-span-6">
                <h1 id="register-heading" className={`em-accent text-h1 ${hold.className}`} style={hold.style}>
                  <Headline text={r.headline} emphasis={r.emphasis} />
                </h1>
                {/* keepWhole keeps "pre-launch" whole by markup (a nowrap span), so copied text stays as written. */}
                <p className={`mt-4 max-w-[36rem] text-pretty text-lead leading-[1.55] text-fg-muted ${leadHold.className}`} style={leadHold.style}>
                  {keepWhole(r.lead)}
                </p>
                <ul className={`mt-8 space-y-3 ${ticksHold.className}`} style={ticksHold.style}>
                  {r.checks.map((c) => (
                    <li key={c} className="flex items-start gap-2 text-body leading-[1.5] text-fg">
                      <Tick />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              {/* #book: the close's way back up, which opens the card on the call. */}
              <div id="book" className="min-w-0 scroll-mt-20 rounded-card border border-line bg-white p-5 md:p-8 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
                <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
                  <EnquiryModes />
                </Suspense>
              </div>
              <div className="min-w-0 rounded-card border border-line bg-white p-5 md:p-8 lg:col-span-6 lg:row-start-2">
                <EnquiryTypeTabs />
              </div>
            </div>
          </EnquiryTypeProvider>
        </Container>
      </Band>
      <ExpectCards id="expect" headline={r.expect.headline} building={r.expect.building} system={r.expect.system} next={r.next} />
      <Band id="questions" tone="night" labelledBy="questions-heading">
        <Container>
          <div className="grid gap-10 lg:grid-12 lg:gap-y-0">
            <h2 id="questions-heading" className="em-accent text-h2s text-balance text-white lg:col-span-4">
              <Headline text={r.faq.headline} emphasis={r.faq.emphasis} />
            </h2>
            {/* FaqRows draws its rows for light grounds; on the night its questions, chevrons and labels
              turn white and its hairlines the night's rule. */}
            <div className="lg:col-span-7 lg:col-start-6 [&_details]:border-white/15 [&_strong]:text-white [&_summary_span]:text-white [&_summary_svg]:text-white">
              <FaqRows id="questions" items={faqFor("enquiry", "/register-interest")} />
            </div>
          </div>
        </Container>
      </Band>
      <AccentPanel id="closing" headline={r.close.headline} action={r.close.action} secondary={r.close.secondary} />
    </>
  );
}
