import type { Metadata } from "next";
import { faqFor, faqIntro, homeFaqLink } from "@/content/faq";
import { fitCheckPage } from "@/content/tools";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqCentered } from "@/components/blocks/FaqCentered";
import { FitCheck } from "@/components/blocks/FitCheck";
import { ToolHero } from "@/components/blocks/ToolHero";
import { QuestionRows } from "@/components/blocks/fitguide/QuestionRows";
import { ResultSplit } from "@/components/blocks/fitguide/ResultSplit";
import { ZoneCards } from "@/components/blocks/fitguide/ZoneCards";

export const metadata: Metadata = pageMetadata("/fit-check", "Seven questions from the Lienry design brief, scored as you go: see whether your building suits a resident cleaning drone.");

/**
 * /fit-check: the tool is the first screen. The tool hero (the centred h1 and its lead on the pale
 * accent tint), then the check as one console across the rail with no title of its own (the h1 is the
 * page's one title): one statement at a time beside the visitor's building, which draws itself as they
 * answer. Under it, three sections in place of the old why-cards (r2, 9 December 2026): what the result
 * gives you (five rows beside two tilted example sheets) on white, what each question checks (seven rows)
 * on mist, and what each result means (a card per zone) on white, each with a way back up to the check.
 * Then the questions about the check on paper, and the closing panel, on to a conversation or the
 * calculator.
 */
export default function FitCheckPage() {
  const { hero, back, gives, checks, means, faq, close } = fitCheckPage;
  return (
    <>
      <ToolHero wide headline={hero.headline} emphasis={hero.emphasis} lead={hero.lead} phoneLines={{ 398: 3, 768: 2 }} leadLines={{ 347: 4, 486: 3, 768: 2 }}>
        {/* The anchor the "Start the check" links return to: the card lands 16px under the bar (the root's
            scroll padding is the bar's height). */}
        <div id={back.to} className="scroll-mt-4">
          <FitCheck id="page-fit" />
        </div>
      </ToolHero>
      <ResultSplit id="result" gives={gives} back={back} />
      <QuestionRows id="questions" checks={checks} back={back} />
      <ZoneCards id="results" means={means} back={back} />
      <FaqCentered tone="paper" headline={faq.headline} items={faqFor("fitCheck", "/fit-check")} intro={faqIntro} link={homeFaqLink} />
      <AccentPanel id="close" headline={close.headline} action={close.action} secondary={close.secondary} />
    </>
  );
}
