import type { Metadata } from "next";
import { downloadPage } from "@/content/download";
import { pageMetadata } from "@/lib/site";
import { DesktopRow } from "@/components/download/DesktopRows";
import { NightScene } from "@/components/download/NightScene";
import { PartTiles } from "@/components/download/PartTiles";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqCentered } from "@/components/blocks/FaqCentered";
import { ProductHero } from "@/components/blocks/ProductHero";
import { Button } from "@/components/ui/Button";

const d = downloadPage;

export const metadata: Metadata = pageMetadata("/download", d.meta.description);

/**
 * /download: the software our own team runs. The product hero (the h1, the lead and two steps over our software at work
 * on the example house or the example apartment block); then the same software on a tower, as two rows with the night scene between them; then the
 * parts of the platform it works with, the questions, and the closing panel with its two steps. The address is from
 * when the page offered the software for download; nothing on it does now.
 */
export default function DownloadPage() {
  const { hero, rows, night, parts, faq, close } = d;
  return (
    <>
      {/* Measured at every phone width (320 to 767) in the web fonts and the fallbacks a phone shows first
          (iOS's size-adjusted Times and Arial, Android's Noto Serif and Roboto): each hold is the most lines
          any of them wraps to in its band (holdLines). */}
      <ProductHero
        phoneLines={{ 480: 2, 768: 1 }}
        leadLines={{ phone: { 389: 4, 590: 3, 768: 2 }, wide: 2 }}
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
      <DesktopRow row={rows.model} tone="plaster" right />
      <NightScene id="night" {...night} />
      <DesktopRow row={rows.live} tone="plaster" right={false} />
      <PartTiles id="parts" {...parts} />
      <FaqCentered items={faq.items} />
      <AccentPanel id="closing" band="close" headline={close.headline} emphasis={close.emphasis} action={close.action} secondary={close.secondary} />
    </>
  );
}
