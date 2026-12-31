import type { Metadata } from "next";
import { commercialPage } from "@/content/commercial";
import { faqFor } from "@/content/faq";
import { onwardFor, onwardHead } from "@/content/onward";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqCentered } from "@/components/blocks/FaqCentered";
import { OnwardCards } from "@/components/blocks/OnwardCards";
import { FeatureRows } from "@/components/blocks/FeatureRows";
import { SafetyBlock } from "@/components/blocks/SafetyBlock";
import { SoftwareBand } from "@/components/blocks/SoftwareBand";
import { SplitHero } from "@/components/blocks/SplitHero";
import { WideStill } from "@/components/blocks/WideStill";
import { HeightTower } from "@/components/solutions/HeightTower";

export const metadata: Metadata = pageMetadata(
  "/commercial",
  "Window cleaning for apartment blocks by drone. We park beside the building, wash one side at a time and take everything away. Nobody on a rope.",
);

/**
 * /commercial: the solutions template. The split hero with its two paths and the page's own still, the
 * widest render edge to edge, the trailer row, the page's own section (HeightTower: set your building's
 * height), the scan row, our software over the example apartment block (SoftwareBand), safety on night, the onward
 * cards, the questions, then the closing panel with its lighter step to the fit check. The cost calculator
 * has its own page; the cost answer and an onward card link to it.
 */
export default function CommercialPage() {
  const { hero, strip, rows, software, safety, close } = commercialPage;
  return (
    <>
      <SplitHero phoneLines={{ 324: 4, 447: 3, 768: 2 }} lines={3} headline={hero.headline} emphasis={hero.emphasis} lead={hero.lead} ticks={hero.ticks} primary={hero.primary} secondary={hero.secondary} image={hero.image} cards={hero.cards} place={hero.place} />
      <WideStill {...strip} />
      <FeatureRows id="features" variant="solutions" items={rows.slice(0, 1)} />
      <HeightTower />
      <FeatureRows id="more" variant="solutions" startSide="left" items={rows.slice(1)} />
      <SoftwareBand id="software" tone="plaster" scene="block" {...software} />
      <SafetyBlock {...safety} />
      <OnwardCards id="onward" tone="paper" headline={onwardHead.headline} items={onwardFor("commercial")} />
      <FaqCentered items={faqFor("commercial")} spacing="page" />
      <AccentPanel id="closing" headline={close.headline} emphasis={close.emphasis} action={close.action} secondary={close.secondary} band="close" />
    </>
  );
}
