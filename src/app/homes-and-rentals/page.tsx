import type { Metadata } from "next";
import { faqFor } from "@/content/faq";
import { homesPage } from "@/content/homes";
import { onwardFor, onwardHead } from "@/content/onward";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqCentered } from "@/components/blocks/FaqCentered";
import { OnwardCards } from "@/components/blocks/OnwardCards";
import { FeatureRows } from "@/components/blocks/FeatureRows";
import { SafetyBlock } from "@/components/blocks/SafetyBlock";
import { SplitHero } from "@/components/blocks/SplitHero";
import { WideStill } from "@/components/blocks/WideStill";
import { AppAnywhere } from "@/components/solutions/AppAnywhere";

export const metadata: Metadata = pageMetadata(
  "/homes-and-rentals",
  "A waterproof dock beside the house, a drone that knows each material, and an app that starts the clean wherever you are. For houses, apartments and rentals.",
);

/**
 * /homes-and-rentals: the solutions template. The split hero with its two paths and the page's own still,
 * the widest render edge to edge, the dock and the materials rows, the page's own section (AppAnywhere:
 * the app demo and the house that follows it, #app, then the two cited figures), safety on night, the
 * onward cards, the questions, then the closing panel with its lighter step to the fit check.
 */
export default function HomesPage() {
  const { hero, strip, rows, safety, close } = homesPage;
  return (
    <>
      <SplitHero phoneLines={{ 345: 4, 463: 3, 768: 2 }} lines={3} leadLines={{ phone: { 339: 6, 428: 5, 543: 4, 768: 3 }, wide: 3, lg: 5, xl: 4 }} headline={hero.headline} emphasis={hero.emphasis} lead={hero.lead} ticks={hero.ticks} primary={hero.primary} secondary={hero.secondary} image={hero.image} cards={hero.cards} place={hero.place} />
      <WideStill {...strip} />
      <FeatureRows id="features" variant="solutions" items={rows} />
      <AppAnywhere />
      <SafetyBlock {...safety} pad="attached" />
      <OnwardCards id="onward" tone="paper" headline={onwardHead.headline} intro={onwardHead.intro} items={onwardFor("homes")} />
      <FaqCentered items={faqFor("homes")} spacing="page" />
      <AccentPanel id="closing" headline={close.headline} action={close.action} secondary={close.secondary} band="close" />
    </>
  );
}
