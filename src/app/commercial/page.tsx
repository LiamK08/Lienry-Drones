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
import { SplitHero } from "@/components/blocks/SplitHero";
import { WideStill } from "@/components/blocks/WideStill";
import { HeightTower } from "@/components/solutions/HeightTower";
import { SoftwareWindow } from "@/components/software/SoftwareWindow";

export const metadata: Metadata = pageMetadata(
  "/commercial",
  "A weatherproof roof dock, a tether fed from above, and desktop software that runs the whole building. Window cleaning that lives on the roof.",
);

/**
 * /commercial: the solutions template. The split hero with its two paths and the page's own still, the
 * widest render edge to edge, the dock row, the page's own section (HeightTower: set your building's
 * height), the scan and the software rows (their copy links into /platform), safety on night, the onward
 * cards, the questions, then the closing panel with its lighter step to the fit check. The cost calculator
 * has its own page; the cost answer and an onward card link to it.
 */
export default function CommercialPage() {
  const { hero, strip, rows, safety, close } = commercialPage;
  const items = rows.map((r) => (r.id === "software" ? { ...r, media: <SoftwareWindow />, wideMedia: true } : r));
  return (
    <>
      <SplitHero phoneLines={{ 324: 4, 447: 3, 768: 2 }} lines={3} leadLines={{ phone: { 337: 6, 384: 5, 531: 4, 768: 3 }, wide: 3, lg: 4, xl: 4 }} headline={hero.headline} emphasis={hero.emphasis} lead={hero.lead} ticks={hero.ticks} primary={hero.primary} secondary={hero.secondary} image={hero.image} cards={hero.cards} place={hero.place} />
      <WideStill {...strip} />
      <FeatureRows id="features" variant="solutions" items={items.slice(0, 1)} />
      <HeightTower />
      <FeatureRows id="more" variant="solutions" startSide="left" items={items.slice(1)} />
      <SafetyBlock {...safety} />
      <OnwardCards id="onward" tone="paper" headline={onwardHead.headline} intro={onwardHead.intro} items={onwardFor("commercial")} />
      <FaqCentered items={faqFor("commercial")} spacing="page" />
      <AccentPanel id="closing" headline={close.headline} emphasis={close.emphasis} action={close.action} secondary={close.secondary} band="close" />
    </>
  );
}
