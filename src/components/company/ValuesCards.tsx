import type { CSSProperties } from "react";
import type { ImageRef } from "@/lib/types";
import { Band, Container } from "@/components/ui/Band";
import { Picture } from "@/components/ui/Picture";
import styles from "./ValuesCards.module.css";

// Each card's ground, left to right: its frame (a 6px edge, a lighter step of its face, or white on the pale
// tint), its face (--face, which the picture fades into), the title's and the line's colours, and its tilt.
const grounds = [
  { frame: "bg-ink-raised", face: "on-dark bg-night", fade: "var(--color-night)", title: "text-white", body: "text-white/85", tilt: "-4deg", small: "-1.5deg" },
  { frame: "bg-accent-on-night", face: "on-dark bg-accent", fade: "var(--color-accent)", title: "text-white", body: "text-white", tilt: "3deg", small: "1.5deg" },
  { frame: "bg-white", face: "bg-tint", fade: "var(--color-tint)", title: "text-ink", body: "text-muted", tilt: "-2deg", small: "-1deg" },
] as const;

type Value = { title: string; body: string };

/**
 * How we work (/company): the heading over its one line, then the three values as big leaning cards, each under a
 * picture that fades into the card's own ground, so every word stands on a solid colour. From 768 they overlap in
 * a row and the one under the pointer straightens and lifts (ValuesCards.module.css); on a phone they are a deck,
 * each laid a little over the one before. The values' words are company.ts's, unchanged.
 */
export function ValuesCards({ id, headline, lead, pictures, items }: { id: string; headline: string; lead: string; pictures: readonly (ImageRef & { zoom?: number })[]; items: readonly Value[] }) {
  return (
    <Band id={id} tone="plaster" labelledBy={`${id}-heading`} className="overflow-x-clip">
      <Container className="flex flex-col items-center">
        <h2 id={`${id}-heading`} className="text-center text-display text-balance">
          {headline}
        </h2>
        <p className="mt-5 max-w-[36rem] text-center text-lead leading-[1.55] text-balance text-fg-muted">{lead}</p>
        <ul className="mt-12 flex w-full flex-col md:mt-[4.5rem] md:w-auto md:flex-row md:items-stretch md:justify-center md:py-4">
          {items.slice(0, grounds.length).map((v, i) => {
            const g = grounds[i];
            const p = pictures[i];
            return (
              <li key={v.title} style={{ "--tilt": g.tilt, "--small": g.small, "--z": i } as CSSProperties} className={`${styles.card} rounded-panel p-1.5 shadow-float md:w-[15.5rem] lg:w-[20rem] xl:w-[22rem] ${g.frame}`}>
                <div className={`relative isolate flex h-full min-h-[23rem] flex-col justify-end overflow-hidden rounded-card px-6 pb-7 md:min-h-[26rem] lg:min-h-[29.25rem] lg:px-8 lg:pb-9 ${i < grounds.length - 1 ? "md:pr-10 lg:pr-12" : ""} ${g.face}`}>
                  {p ? (
                    <div aria-hidden="true" className={styles.picture} style={{ "--fade": g.fade, "--zoom": p.zoom ?? 1, "--at": p.position } as CSSProperties}>
                      <Picture id={p.id} alt={p.alt} position={p.position} fit="fill" rounded="none" sizes="(min-width: 1280px) 340px, (min-width: 1024px) 308px, (min-width: 768px) 236px, 90vw" className="h-full" />
                    </div>
                  ) : null}
                  <h3 className={`text-h3 text-balance ${g.title}`}>{v.title}</h3>
                  <p className={`mt-3 text-body leading-[1.55] text-pretty md:min-h-[4.65em] ${g.body}`}>{v.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </Band>
  );
}
