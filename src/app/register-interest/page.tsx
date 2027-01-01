import type { Metadata } from "next";
import { faqFor } from "@/content/faq";
import { registerPage } from "@/content/register";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqRows } from "@/components/blocks/FaqRows";
import { holdLines } from "@/components/blocks/holdLines";
import { EnquiryModes } from "@/components/forms/EnquiryModes";
import { EnquiryScene } from "@/components/forms/EnquiryScene";
import { EnquirerChoice, EnquiryTypeProvider, OpenFromAddress } from "@/components/forms/EnquiryTypeTabs";
import { ExpectCards } from "@/components/forms/ExpectCards";
import { SentDrawing } from "@/components/forms/ExpectDrawings";
import { Band, Container } from "@/components/ui/Band";
import { keepWhole } from "@/components/ui/keepWhole";
import { Headline } from "@/components/ui/SectionHead";
import { WithEmail } from "@/components/ui/WithEmail";
import s from "@/components/forms/EnquiryScene.module.css";

export const metadata: Metadata = pageMetadata(
  "/register-interest",
  "Tell us about your property. Home owners, landlords, apartment blocks and investors.",
);

/** Seconds, for the form's plain post (sendEnquiry), as the enquiry route has. The page itself is static. */
export const maxDuration = 30;

/**
 * /register-interest: the first screen is the title, the choice of who is asking, and one large picture that
 * answers it. From 1024 the picture runs from the screen's left edge to behind the form card, which stands
 * half on it (EnquiryScene, whose file holds the whole board's styles); the four choices stand on its top edge
 * and the answer's line on its foot. The form card opens on its switch between "Write to us" and "Book a demo"
 * (EnquiryModes; ?mode=call or #book opens the calendar). Below 1024 it reads down: the title, the choices, the
 * picture as a wide strip, the line, the form.
 *
 * Then what to expect, three cards under one run line (ExpectCards); the enquiry questions on a night band
 * (the heading in columns 1-4, its payoff in the night's pale glass blue, the rows in 6-12); and the accent
 * close, back up to the call or on to the fit check.
 */
export default function RegisterInterestPage() {
  const r = registerPage;
  // Measured at every phone width in the web fonts and the fallbacks a phone shows first (holdLines):
  // the lead holds the most lines it wraps to, so nothing below it moves.
  const leadHold = holdLines({ 355: 4, 520: 3, 768: 2 });
  return (
    <>
      <Band id="register" tone="plaster" pad="hero" labelledBy="register-heading" className="overflow-hidden">
        <Container>
          <EnquiryTypeProvider>
            <div className={s.board}>
              <div className={`min-w-0 ${s.intro}`}>
                <h1 id="register-heading" className="em-accent text-display">
                  {r.headline.slice(0, -r.emphasis.length)}
                  {/* Two lines at every width but a tablet's, in any font, so nothing under it moves. */}
                  <br className="md:max-lg:hidden" />
                  <em>{r.emphasis}</em>
                </h1>
                {/* keepWhole keeps "pre-launch" whole by markup (a nowrap span), so copied text stays as written. */}
                <p className={`mt-4 max-w-[36rem] text-pretty text-lead leading-[1.55] text-fg-muted ${leadHold.className}`} style={leadHold.style}>
                  {keepWhole(r.lead)}
                </p>
                <p className="mt-3 text-body text-fg-muted">
                  <WithEmail text={`${r.email} {email}`} />
                </p>
              </div>
              <div className={s.scene}>
                <EnquirerChoice />
                <EnquiryScene />
              </div>
              {/* #book: the close's way back up, which opens the card on the call. */}
              <div id="book" className={s.card}>
                <EnquiryModes sent={<SentDrawing />} />
              </div>
            </div>
            <OpenFromAddress />
          </EnquiryTypeProvider>
        </Container>
      </Band>
      <ExpectCards id="expect" headline={r.expect.headline} building={r.expect.building} system={r.expect.system} next={r.next} />
      <Band id="questions" tone="night" labelledBy="questions-heading">
        <Container>
          <div className="grid gap-10 lg:grid-12 lg:gap-y-0">
            <h2 id="questions-heading" className="em-accent text-h2 text-balance text-white lg:col-span-6 lg:text-display">
              <Headline text={r.faq.headline} emphasis={r.faq.emphasis} />
            </h2>
            {/* FaqRows draws its rows for light grounds; on the night its questions, chevrons and labels
              turn white and its hairlines the night's rule. */}
            <div className="lg:col-span-6 lg:col-start-7 [&_details]:border-white/15 [&_strong]:text-white [&_summary_span]:text-white [&_summary_svg]:text-white">
              <FaqRows id="questions" items={faqFor("enquiry", "/register-interest")} />
            </div>
          </div>
        </Container>
      </Band>
      <AccentPanel id="closing" headline={r.close.headline} action={r.close.action} secondary={r.close.secondary} />
    </>
  );
}
