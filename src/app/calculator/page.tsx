import type { Metadata } from "next";
import { faqFor, faqIntro, homeFaqLink } from "@/content/faq";
import { calculatorPage } from "@/content/tools";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqCentered } from "@/components/blocks/FaqCentered";
import { ToolHero } from "@/components/blocks/ToolHero";
import { CostCalculator } from "@/components/sections/CostCalculator";
import { HowItAddsUp } from "@/components/sections/cost/HowItAddsUp";

export const metadata: Metadata = pageMetadata("/calculator", "Add up what outsourced exterior cleaning costs you over five and ten years, from your own figures. Not a Lienry quote.");

/**
 * /calculator: the tool hero, with the calculator as one console across the whole rail (the figures beside ten
 * years of towers), so the spend and the chart stand in the first screen. Then how it adds up (the chart lit three
 * ways and the sum in four steps), the questions, and the closing panel, on to the fit check.
 */
export default function CalculatorPage() {
  const { hero, head, sum, faq, close } = calculatorPage;
  return (
    <>
      <ToolHero wide headline={hero.headline} emphasis={hero.emphasis} lead={hero.lead} phoneLines={{ 371: 3, 768: 2 }} leadLines={{ 543: 2, 768: 1 }}>
        <CostCalculator heading={head.headline} headingId="cost-heading" noteId="cost-note" />
      </ToolHero>
      <HowItAddsUp copy={sum} />
      <FaqCentered tone="paper" headline={faq.headline} items={faqFor("calculator", "/calculator")} intro={faqIntro} link={homeFaqLink} />
      <AccentPanel id="close" headline={close.headline} action={close.action} secondary={close.secondary} />
    </>
  );
}
