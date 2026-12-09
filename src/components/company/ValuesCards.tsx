import type { CSSProperties } from "react";
import type { MenuGlyphName } from "@/components/site/menuGlyphs";
import { MenuTile } from "@/components/site/MenuTile";
import { Band, Container } from "@/components/ui/Band";
import styles from "./ValuesCards.module.css";

// Each card's ground, left to right: its frame (the 6px edge, a lighter step of its face, or white with
// the hairline on the pale tint), its face, the title's and the line's colours, and its tilt from 768.
const grounds = [
  { frame: "bg-ink-raised", face: "on-dark bg-night", title: "text-white", body: "text-white/80", tile: "ring-1 ring-white/15", tilt: "-4deg" },
  { frame: "bg-accent-on-night", face: "on-dark bg-accent", title: "text-white", body: "text-white/85", tile: "", tilt: "3deg" },
  { frame: "bg-white ring-1 ring-line", face: "bg-tint", title: "text-ink", body: "text-muted", tile: "", tilt: "-2deg" },
] as const;

type Value = { title: string; body: string };

/**
 * How we work (/company, after Liam's statement): the inner section title centred over its one line, then
 * the three values as tilted cards in the framed geometry: a 6px frame (the panel corners) round a face
 * with the card corners, on night, the accent and the pale tint, with a soft slate shadow. Each face holds
 * its menu tile at the top and, at its foot, the value's title (PT Serif at the card-title step) and its
 * line. From 768 they overlap and lean, and the one under the pointer straightens and lifts
 * (ValuesCards.module.css); below 768 they stack, flat, at the content's height. The values' words are
 * company.ts's, unchanged.
 */
export function ValuesCards({ id, headline, lead, glyphs, items }: { id: string; headline: string; lead: string; glyphs: readonly MenuGlyphName[]; items: readonly Value[] }) {
  return (
    <Band id={id} tone="plaster" labelledBy={`${id}-heading`}>
      <Container className="flex flex-col items-center">
        <h2 id={`${id}-heading`} className="text-center text-h2s text-balance">
          {headline}
        </h2>
        <p className="mt-4 max-w-[36rem] text-center text-body leading-[1.6] text-balance text-fg-muted">{lead}</p>
        <ul className="mt-12 flex w-full flex-col gap-4 md:mt-16 md:w-auto md:flex-row md:items-stretch md:justify-center md:gap-0 md:pb-3 md:pt-3">
          {items.slice(0, grounds.length).map((v, i) => {
            const g = grounds[i];
            return (
              <li
                key={v.title}
                style={{ "--tilt": g.tilt, "--z": i } as CSSProperties}
                className={`${styles.card} rounded-panel p-1.5 shadow-[0_18px_44px_-16px_rgb(17_26_34/0.22)] md:w-[15rem] lg:w-[18.75rem] ${g.frame}`}
              >
                {/* From 768 the next card covers this one's right 2.5rem, so the words keep clear of it. */}
                <div className={`flex h-full flex-col rounded-card px-6 pb-7 pt-6 md:min-h-[22rem] lg:min-h-[24rem] ${i < grounds.length - 1 ? "md:pr-14" : ""} ${g.face}`}>
                  <span className={`self-start rounded-[0.625rem] ${g.tile}`}>
                    <MenuTile name={glyphs[i] ?? "check"} />
                  </span>
                  <h3 className={`mt-16 text-h3 text-balance md:mt-auto ${g.title}`}>{v.title}</h3>
                  <p className={`mt-3 text-body leading-[1.55] ${g.body}`}>{v.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </Band>
  );
}
