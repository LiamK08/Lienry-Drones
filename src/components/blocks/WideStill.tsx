import type { ImageRef } from "@/lib/types";
import { Picture } from "@/components/ui/Picture";
import s from "./WideStill.module.css";

/**
 * What a solution page's system is designed for, said once as one large quiet sentence, then the page's widest
 * render edge to edge. The words come first so the hero's still and this one never stand picture on picture, on a
 * phone most of all. No caption.
 */
export function WideStill({ id = "for", image, label, items }: { id?: string; image: ImageRef; label: string; items: readonly string[] }) {
  // Each thing keeps its words together, so no line ends on half of one.
  const kept = items.map((w) => w.replaceAll(" ", "\u00a0"));
  return (
    <section id={id} aria-label={label} data-band={id} data-tone="plaster" className="relative bg-plaster">
      <div className="page-x pb-14 pt-4 md:pb-20 lg:pb-24 lg:pt-8">
        <div data-rail="wide" className="mx-auto max-w-wide">
          <p className="max-w-[66rem] text-pretty font-display text-h3 leading-[1.2] tracking-[-0.02em] text-fg-muted md:text-h2 md:leading-[1.16]">
            <span className="lg:block">{label}:</span> <span className="text-ink">{`${kept.slice(0, -1).join(", ")} and\u00a0${kept.at(-1)}.`}</span>
          </p>
        </div>
      </div>
      <div className="overflow-clip">
        <div data-scroll-settle="" className={s.settle}>
          <Picture id={image.id} alt={image.alt} position={image.position} positionMd={image.positionMd} positionSm={image.positionSm} aspect="21/9" aspectMd="16/9" aspectSm="4/5" rounded="none" sizes="100vw" />
        </div>
      </div>
    </section>
  );
}
