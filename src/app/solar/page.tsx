import type { Metadata } from "next";
import { faqFor } from "@/content/faq";
import { solarPage } from "@/content/solar";
import { onwardFor, onwardHead } from "@/content/onward";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqCentered } from "@/components/blocks/FaqCentered";
import { OnwardCards } from "@/components/blocks/OnwardCards";
import { FeatureRows } from "@/components/blocks/FeatureRows";
import { SoftwareBand } from "@/components/blocks/SoftwareBand";
import { SplitHero } from "@/components/blocks/SplitHero";
import { WideStill } from "@/components/blocks/WideStill";
import { PanelArray } from "@/components/solutions/PanelArray";

export const metadata: Metadata = pageMetadata(
  "/solar",
  "Dust and grime cost solar owners real energy. We bring the drone, set the pressure for solar glass, and wash your panels once or on regular visits.",
);

/**
 * /solar: the solutions template. The split hero with its two paths and the page's own still, the widest
 * render edge to edge, the panels row, the page's own section (PanelArray, #soiling: the cited figures on
 * a hundred panels), our software over the example house (SoftwareBand), the visits row, the onward cards, the questions, then
 * the closing panel with its lighter step to the fit check.
 */
export default function SolarPage() {
  const { hero, strip, rows, software, close } = solarPage;
  return (
    <>
      <SplitHero phoneLines={{ 330: 4, 470: 3, 768: 2 }} lines={3} headline={hero.headline} emphasis={hero.emphasis} lead={hero.lead} ticks={hero.ticks} primary={hero.primary} secondary={hero.secondary} image={hero.image} cards={hero.cards} place={hero.place} />
      <WideStill {...strip} />
      <FeatureRows id="features" variant="solutions" items={rows.slice(0, 1)} />
      <PanelArray />
      <SoftwareBand id="software" tone="plaster" {...software} />
      <FeatureRows id="more" variant="solutions" startSide="left" items={rows.slice(1)} />
      <OnwardCards id="onward" tone="paper" headline={onwardHead.headline} items={onwardFor("solar")} />
      <FaqCentered items={faqFor("solar")} spacing="page" />
      <AccentPanel id="closing" headline={close.headline} action={close.action} secondary={close.secondary} band="close" from="trailer" />
    </>
  );
}
