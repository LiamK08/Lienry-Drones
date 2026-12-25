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
import { SoftwareBand } from "@/components/blocks/SoftwareBand";
import { SplitHero } from "@/components/blocks/SplitHero";
import { WideStill } from "@/components/blocks/WideStill";
import { RequestStory } from "@/components/solutions/RequestStory";

export const metadata: Metadata = pageMetadata(
  "/homes-and-rentals",
  "We come to your house with the drone, the hose and the pump, fly the clean, pack up and send you the photos and video. For houses, townhouses and rentals.",
);

/**
 * /homes-and-rentals: the solutions template. The split hero with its two paths and the page's own still,
 * the widest render edge to edge, our software over the example house (SoftwareBand), the trailer and the materials
 * rows, the page's own section (RequestStory: a clean request and the house that follows it, #request, then the two
 * cited figures), safety on night, the onward cards, the questions, then the closing panel with its lighter step to
 * the fit check.
 */
export default function HomesPage() {
  const { hero, strip, software, rows, safety, close } = homesPage;
  return (
    <>
      <SplitHero phoneLines={{ 420: 3, 768: 2 }} lines={3} headline={hero.headline} emphasis={hero.emphasis} lead={hero.lead} ticks={hero.ticks} primary={hero.primary} secondary={hero.secondary} image={hero.image} cards={hero.cards} place={hero.place} />
      <WideStill {...strip} />
      <SoftwareBand id="software" tone="plaster" {...software} />
      <FeatureRows id="features" variant="solutions" items={rows} />
      <RequestStory />
      <SafetyBlock {...safety} pad="attached" />
      <OnwardCards id="onward" tone="paper" headline={onwardHead.headline} items={onwardFor("homes")} />
      <FaqCentered items={faqFor("homes")} spacing="page" />
      <AccentPanel id="closing" headline={close.headline} action={close.action} secondary={close.secondary} band="close" from="trailer" />
    </>
  );
}
