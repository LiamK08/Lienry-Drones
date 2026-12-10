import type { Metadata } from "next";
import { faqFor } from "@/content/faq";
import { platformPage } from "@/content/platform";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqCentered } from "@/components/blocks/FaqCentered";
import { OutcomeChapters } from "@/components/blocks/OutcomeChapters";
import { PanelPair } from "@/components/blocks/PanelPair";
import { PillarTabs } from "@/components/blocks/PillarTabs";
import { ProductHero } from "@/components/blocks/ProductHero";
import { SystemsBand } from "@/components/blocks/SystemsBand";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = pageMetadata(
  "/platform",
  "One drone platform, two systems, six parts: dock, tether, drone, scan, software and automation. Built for buildings under 70 metres.",
);

/**
 * /platform: the product first (the centred head and its two pills over the working software window),
 * the six parts as tabs (each panel is the anchor the menus and the footer link to), three outcome
 * chapters on white (it maps the building, cleans each surface as its own material, keeps the record),
 * the two systems on night (#systems), what the building provides beside how it keeps people off ropes,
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
        liveEvent
        phoneLines={{ 356: 3, 742: 2, 768: 1 }}
        leadLines={{ phone: { 379: 5, 521: 4, 768: 3 }, wide: 3 }}
        headline={hero.headline}
        emphasis={hero.emphasis}
        lead={hero.lead}
        actions={
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
            <Button href={hero.primary.href} arrow className="max-sm:w-full">
              {hero.primary.label}
            </Button>
            <Button href={hero.secondary.href} variant="secondary" arrow className="max-sm:w-full">
              {hero.secondary.label}
            </Button>
          </div>
        }
      />
      <PillarTabs id="parts" headline={parts.headline} emphasis={parts.emphasis} items={parts.items} />
      <OutcomeChapters items={chapters} />
      <SystemsBand id="systems" headline={systems.headline} intro={systems.intro} columns={systems.columns} shared={systems.shared} />
      <PanelPair id="on-site" label={pair.label} light={pair.provides} dark={pair.safety} />
      <FaqCentered tone="paper" items={faqFor("platform")} />
      <AccentPanel id="closing" headline={close.headline} emphasis={close.emphasis} action={close.action} secondary={close.secondary} />
    </>
  );
}
