import type { Metadata } from "next";
import { faqFor } from "@/content/faq";
import { platformPage } from "@/content/platform";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqCentered } from "@/components/blocks/FaqCentered";
import { OutcomeChapters } from "@/components/blocks/OutcomeChapters";
import { PanelPair } from "@/components/blocks/PanelPair";
import { PartsHub } from "@/components/blocks/PartsHub";
import { ProductHero } from "@/components/blocks/ProductHero";
import { SystemsBand } from "@/components/blocks/SystemsBand";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = pageMetadata(
  "/platform",
  "Six parts that work as one: the trailer, hose, drone, scan, software and visits. How we clean homes and apartment blocks by drone.",
);

/**
 * /platform: the product first (the centred head and its two pills over our software at work),
 * the six parts on one hose on night (PartsHub: each panel is the anchor the menus and the footer link to), three outcome
 * chapters on white (it maps the building, cleans each surface as its own material, keeps the record),
 * the two places we clean on night (#systems), what we need on the day beside how it keeps people off ropes,
 * the questions on paper, and the closing panel with its two steps. The chapters' pills and the systems'
 * lead on to /download, /solar, /commercial and /homes-and-rentals, so the page needs no onward card row.
 */
export default function PlatformPage() {
  const { hero, parts, chapters, systems, pair, close } = platformPage;
  return (
    <>
      {/* Measured at every phone width (320 to 767) in the web fonts and the fallbacks a phone shows first
          (iOS's size-adjusted Times and Arial, Android's Noto Serif and Roboto): each hold is the most lines
          any of them wraps to in its band (holdLines). */}
      <ProductHero
        phoneLines={{ 360: 3, 732: 2, 768: 1 }}
        leadLines={{ phone: { 356: 6, 439: 5, 581: 4, 768: 3 }, wide: 3 }}
        headline={hero.headline}
        emphasis={hero.emphasis}
        lead={hero.lead}
        actions={
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
            <Button href={hero.primary.href} arrow>
              {hero.primary.label}
            </Button>
            <Button href={hero.secondary.href} variant="secondary" arrow>
              {hero.secondary.label}
            </Button>
          </div>
        }
      />
      <PartsHub id="parts" {...parts} />
      <OutcomeChapters items={chapters} />
      <SystemsBand id="systems" headline={systems.headline} intro={systems.intro} columns={systems.columns} shared={systems.shared} />
      <PanelPair id="on-site" label={pair.label} light={pair.provides} dark={pair.safety} />
      <FaqCentered tone="paper" items={faqFor("platform")} />
      <AccentPanel id="closing" headline={close.headline} emphasis={close.emphasis} action={close.action} secondary={close.secondary} />
    </>
  );
}
