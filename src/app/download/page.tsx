import type { Metadata } from "next";
import { downloadPage } from "@/content/download";
import { desktopRelease } from "@/lib/download";
import { pageMetadata } from "@/lib/site";
import { DesktopRow } from "@/components/download/DesktopRows";
import { DownloadActions } from "@/components/download/DownloadActions";
import { NightScene } from "@/components/download/NightScene";
import { PartTiles } from "@/components/download/PartTiles";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqCentered } from "@/components/blocks/FaqCentered";
import { ProductHero } from "@/components/blocks/ProductHero";

const d = downloadPage;
const description = desktopRelease.available ? d.meta.description.live : d.meta.description.soon;

export const metadata: Metadata = pageMetadata("/download", description);

/**
 * /download: the product hero (the h1, the lead, Register interest with the availability line under it
 * while the downloads are not live, over the working window in its glass frame); then what the
 * software does as four rows, each a large coded picture of the same demo building, with the night scene
 * between the second and the third; then the parts of the platform it works with, the questions, and the
 * closing panel with its two steps.
 */
export default function DownloadPage() {
  const { hero, rows, night, parts, faq, close } = d;
  return (
    <>
      {/* Measured at every phone width (320 to 767) in the web fonts and the fallbacks a phone shows first
          (iOS's size-adjusted Times and Arial, Android's Noto Serif and Roboto): each hold is the most lines
          any of them wraps to in its band (holdLines). */}
      <ProductHero
        phoneLines={{ 406: 2, 768: 1 }}
        leadLines={{ phone: { 387: 3, 768: 2 }, wide: 2 }}
        headline={hero.headline}
        emphasis={hero.emphasis}
        lead={hero.lead}
        actions={<DownloadActions className="flex flex-col items-center" />}
      />
      <DesktopRow row={rows.model} tone="plaster" right />
      <DesktopRow row={rows.zones} tone="tint" right={false} />
      <NightScene id="night" {...night} />
      <DesktopRow row={rows.live} tone="plaster" right />
      <DesktopRow row={rows.record} tone="tint" right={false} />
      <PartTiles id="parts" {...parts} />
      <FaqCentered items={faq.items} />
      <AccentPanel id="closing" band="close" headline={close.headline} emphasis={close.emphasis} action={close.action} secondary={close.secondary} />
    </>
  );
}
