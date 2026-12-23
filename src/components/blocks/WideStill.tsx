import type { ImageRef } from "@/lib/types";
import { Picture } from "@/components/ui/Picture";

/**
 * A solution page's widest render, edge to edge under its hero, closing on the short list of what the
 * page's system is designed for. No caption.
 */
export function WideStill({ id = "for", image, label, items }: { id?: string; image: ImageRef; label: string; items: readonly string[] }) {
  return (
    <section id={id} aria-label={label} data-band={id} data-tone="plaster" className="relative bg-plaster">
      <Picture id={image.id} alt={image.alt} position={image.position} positionMd={image.positionMd} positionSm={image.positionSm} aspect="21/9" aspectMd="16/9" aspectSm="4/5" rounded="none" sizes="100vw" />
      <div className="page-x py-12 md:py-14">
        <div className="mx-auto flex max-w-grid flex-col gap-4 lg:flex-row lg:items-baseline lg:gap-10">
          <p className="text-small text-fg-muted lg:w-[15rem] lg:shrink-0">{label}</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            {items.map((w) => (
              <li key={w} className="font-display text-h3 text-ink">
                {w}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
