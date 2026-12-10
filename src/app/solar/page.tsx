import type { Metadata } from "next";
import { faqFor } from "@/content/faq";
import { solarPage } from "@/content/solar";
import { solarStats } from "@/content/stats";
import { onwardFor, onwardHead } from "@/content/onward";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqCentered } from "@/components/blocks/FaqCentered";
import { OnwardCards } from "@/components/blocks/OnwardCards";
import { FeatureRows } from "@/components/blocks/FeatureRows";
import { FiguresBlock } from "@/components/blocks/SafetyBlock";
import { SplitHero } from "@/components/blocks/SplitHero";
import { WordStrip } from "@/components/blocks/WordStrip";
import { SoftwareWindow } from "@/components/software/SoftwareWindow";
import { CITED_NOTE, pickStats } from "@/components/sections/StatBand";

export const metadata: Metadata = pageMetadata(
  "/solar",
  "Dust and grime cost solar owners real energy. Lienry treats a panel as its own material, sets the pressure to match, and cleans on the interval you choose.",
);

/**
 * /solar: the solutions template. The split hero with its two paths (from 1024 the page's own still
 * beside it, under the cycling Demo data card), the strip, the feature rows as chapters (the panels on
 * tint, the software window's solar model on white, the rows on tint), the three cited soiling figures
 * on the night panel (with the cited note), the onward cards, the questions, then the closing panel
 * with its lighter step to the fit check.
 */
export default function SolarPage() {
  const { hero, strip, stats, rows, close } = solarPage;
  const items = rows.map((r) => (r.id === "software" ? { ...r, media: <SoftwareWindow model="solar" />, wideMedia: true } : r));
  return (
    <>
      <SplitHero phoneLines={{ 355: 4, 470: 3, 768: 2 }} lines={3} leadLines={{ phone: { 362: 5, 450: 4, 768: 3 }, wide: 3, lg: 4, xl: 3 }} headline={hero.headline} emphasis={hero.emphasis} lead={hero.lead} ticks={hero.ticks} primary={hero.primary} secondary={hero.secondary} image={hero.image} cards={hero.cards} place={hero.place} />
      <WordStrip label={strip.label} items={strip.items} />
      <FeatureRows id="features" variant="solutions" items={items} />
      <FiguresBlock id="soiling" headline={stats.headline} aside={stats.intro} items={pickStats(solarStats, ["unsw-soiling", "iea-soiling", "joule-soiling"])} note={CITED_NOTE} />
      <OnwardCards id="onward" tone="paper" headline={onwardHead.headline} intro={onwardHead.intro} items={onwardFor("solar")} />
      <FaqCentered items={faqFor("solar")} spacing="page" />
      <AccentPanel id="closing" headline={close.headline} action={close.action} secondary={close.secondary} band="close" />
    </>
  );
}
