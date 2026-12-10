import type { Metadata } from "next";
import { faqFor } from "@/content/faq";
import { homesPage, landlordStory } from "@/content/homes";
import { australiaStats } from "@/content/stats";
import { onwardFor, onwardHead } from "@/content/onward";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqCentered } from "@/components/blocks/FaqCentered";
import { OnwardCards } from "@/components/blocks/OnwardCards";
import { FeatureRows, type FeatureRowItem } from "@/components/blocks/FeatureRows";
import { FiguresPanel } from "@/components/blocks/FiguresPanel";
import { SafetyBlock } from "@/components/blocks/SafetyBlock";
import { SplitHero } from "@/components/blocks/SplitHero";
import { WordStrip } from "@/components/blocks/WordStrip";
import { LandlordAppFrame } from "@/components/home/LandlordStory";
import { CITED_NOTE, pickStats } from "@/components/sections/StatBand";

export const metadata: Metadata = pageMetadata(
  "/homes-and-rentals",
  "A waterproof dock beside the house, a drone that knows each material, and an app that starts the clean wherever you are. For houses, apartments and rentals.",
);

/**
 * /homes-and-rentals: the solutions template. The split hero with its two paths (from 1024 the page's
 * own still beside it, under the cycling Demo data card), the strip, four feature rows
 * as chapters (the dock on tint, the materials on white, the app as an interactive demo on a wider media
 * column on tint, and two cited figures with the cited note on white), safety as the night panel (its
 * band continuing the white of the figures above it), the onward cards, the questions, then the closing
 * panel with its lighter step to the fit check.
 */
export default function HomesPage() {
  const { hero, strip, rows, stats, safety, close } = homesPage;
  const items: FeatureRowItem[] = [
    ...rows,
    {
      id: "app",
      title: landlordStory.headline,
      emphasis: landlordStory.emphasis,
      paragraphs: [landlordStory.intro],
      checks: landlordStory.steps,
      media: <LandlordAppFrame />,
      wideMedia: true,
    },
    {
      id: "australia",
      title: stats.headline,
      paragraphs: [stats.intro],
      note: CITED_NOTE,
      link: stats.action,
      linkStyle: "primary",
      media: <FiguresPanel items={pickStats(australiaStats, ["abs-renting", "cer-rooftop"])} />,
    },
  ];
  return (
    <>
      <SplitHero phoneLines={{ 345: 4, 463: 3, 768: 2 }} lines={3} leadLines={{ phone: { 339: 6, 428: 5, 543: 4, 768: 3 }, wide: 3, lg: 5, xl: 4 }} headline={hero.headline} emphasis={hero.emphasis} lead={hero.lead} ticks={hero.ticks} primary={hero.primary} secondary={hero.secondary} image={hero.image} cards={hero.cards} place={hero.place} />
      <WordStrip label={strip.label} items={strip.items} />
      <FeatureRows id="features" variant="solutions" items={items} />
      <SafetyBlock {...safety} pad="attached" />
      <OnwardCards id="onward" tone="paper" headline={onwardHead.headline} intro={onwardHead.intro} items={onwardFor("homes")} />
      <FaqCentered items={faqFor("homes")} spacing="page" />
      <AccentPanel id="closing" headline={close.headline} action={close.action} secondary={close.secondary} band="close" />
    </>
  );
}
