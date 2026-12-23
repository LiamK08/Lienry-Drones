import Link from "next/link";
import { Band, Container } from "@/components/ui/Band";
import { ArrowGlyph } from "@/components/ui/IconButton";
import { PartArt } from "./PartArt";
import s from "./PartTiles.module.css";

export type PartTile = { id: "scan" | "dock" | "automation" | "surfaces"; title: string; text: string; href: string };

/** The rest of the system, one tall tile a part, each a way into /platform. */
export function PartTiles({ id, headline, items }: { id: string; headline: string; items: readonly PartTile[] }) {
  return (
    <Band id={id} tone="plaster" pad="feature" labelledBy={`${id}-heading`}>
      <Container>
        <h2 id={`${id}-heading`} className="mx-auto max-w-[36rem] text-balance text-center text-h2">
          {headline}
        </h2>
        <ul className={`${s.grid} mt-10 lg:mt-14`}>
          {items.map((p) => (
            <li key={p.id} className="min-w-0">
              <Link href={p.href} data-part={p.id} className={`group/card link-card ${s.tile}`}>
                <span aria-hidden="true" className={s.wash} />
                <span aria-hidden="true" className={s.art}>
                  <PartArt id={p.id} />
                </span>
                <div className={s.copy}>
                  <div className="flex items-center gap-2 sm:justify-between">
                    <h3 className="font-display text-row">{p.title}</h3>
                    <span aria-hidden="true" className={s.go}>
                      <ArrowGlyph />
                    </span>
                  </div>
                  <p className="mt-1.5 text-pretty text-small text-ink-hover">{p.text}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </Band>
  );
}
