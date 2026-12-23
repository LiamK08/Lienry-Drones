import Image from "next/image";
import type { ReactNode } from "react";
import type { Action, ImageRef } from "@/lib/types";
import { PartsHubStage } from "@/components/blocks/PartsHubStage";
import { Drawing } from "@/components/drawings/kit";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { PaneField } from "@/components/ui/PaneField";
import { Picture } from "@/components/ui/Picture";
import { Headline } from "@/components/ui/SectionHead";
import styles from "./PartsHub.module.css";

type PartId = "dock" | "tether" | "drone" | "scan" | "software" | "automation";
export type Part = { id: string; tab: string; title: string; body: string; link: Action; image: ImageRef };

export type PartsHubProps = {
  id: string;
  headline: string;
  /** The trailing phrase of `headline`, in the night's pale glass blue italic. */
  emphasis?: string;
  /** The round button's two names. */
  pause: string;
  play: string;
  items: readonly Part[];
};

const HOSE = "M8 41C8 20 27 34 34 23S48 9 63 9";

/** Each part's drawing on its tile: the kit's hand and colours (drawings/kit.tsx), cut down to read at 44px. */
const GLYPHS: Record<PartId, ReactNode> = {
  dock: (
    <>
      <path d="M12 42V19l9-10h30l9 10v23z" fill="var(--d-face)" stroke="var(--d-line)" />
      <path d="M17.5 21h37v11h-37z" fill="var(--d-glass)" stroke="none" />
      <path d="M28 26.5c1.2-2.6 5.6-4 9.4-3.4 2.6.4 3.8 2.200 4 3.900zM30.500 27v2.800M39 27v2.800M23.500 23.300h6M41.500 23.300h6" fill="var(--d-line)" stroke="var(--d-line)" />
      <path d="M17.500 32h37" stroke="var(--d-glow)" strokeWidth="2.500" />
      <path d="M18.500 37h13M40.500 37h13" stroke="var(--d-soft)" />
      <path d="M8 42h56" stroke="var(--d-line)" strokeWidth="2.250" />
    </>
  ),
  tether: (
    <>
      <path d={HOSE} stroke="var(--d-line)" strokeWidth="8" strokeLinecap="butt" />
      <path d={HOSE} stroke="var(--d-glass)" strokeWidth="5" strokeLinecap="butt" />
      <path d={HOSE} stroke="var(--d-line)" strokeWidth="2.250" strokeDasharray="0.100 8" />
      <path d="M2.500 39h11v6h-11zM61 3.500h7v11h-7z" fill="var(--d-face)" stroke="var(--d-line)" />
    </>
  ),
  drone: (
    <>
      <path d="M21 21.500 9.500 20M52 19.500l11-1.500" stroke="var(--d-line)" strokeWidth="2.500" />
      <path d="M0.800 14.500h17M54.500 12.500h17" stroke="var(--d-line)" />
      <path d="M7 16h5v5.500H7zM60.500 14h5v5.500h-5z" fill="var(--d-face)" stroke="var(--d-line)" />
      <path d="M31 28 26.500 42.500M44 28l4.500 14.500M22 42.500h32" stroke="var(--d-line)" strokeWidth="1.750" />
      <path d="M27.500 32H11" stroke="var(--d-line)" strokeWidth="2.250" />
      <circle cx="8.500" cy="32" r="3.250" fill="var(--d-face)" stroke="var(--d-glow)" strokeWidth="2" />
      <path d="M16.500 24.700C17 20.600 22.800 16.800 31.500 14c8-2.300 18.500-3.200 22.500-.8 2.300 1.400 2.300 4 4.200 6.700 1.100 1.700 1.100 5-.6 6.200-4.100 1.600-27 2.200-34 .8-4.200-.8-7-1.200-7.100-2.200z" fill="var(--d-face)" stroke="var(--d-line)" />
      <path d="M17 25.800c7-1.300 34-1.900 41.500-1.200-.500 1.600-26.900 3.600-34.900 2.300-3.200-.500-5.500-.6-6.600-1.100z" fill="var(--d-shade)" stroke="none" />
      <path d="M20.800 21.600l7.600-2.600v1.400l-7.600 2.500z" fill="var(--d-line)" stroke="var(--d-line)" strokeWidth="1" />
    </>
  ),
  scan: (
    <>
      <path d="M24 9.500 36 4l12 5.500L36 15z" fill="var(--d-face)" stroke="var(--d-line)" />
      <path d="M24 9.500 36 15v30l-12-5.500z" fill="var(--d-face)" stroke="var(--d-line)" />
      <path d="M36 15l12-5.500v30L36 45z" fill="var(--d-shade)" stroke="var(--d-line)" />
      <path d="M24 17l12 5.500L48 17M24 32l12 5.500L48 32" stroke="var(--d-soft)" />
      <path d="M4 23.500 24 14.500v9.700l12 5.500 12-5.500v-9.700l20 9L36 38z" fill="var(--d-glass)" fillOpacity=".7" stroke="none" />
      <path d="M24 14.500 4 23.500 36 38l32-14.500-20-9M24 24.200l12 5.500 12-5.500" stroke="var(--d-glow)" strokeWidth="1.750" />
    </>
  ),
  software: (
    <>
      <path d="M12 4.500h48a4 4 0 0 1 4 4v29a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4v-29a4 4 0 0 1 4-4z" fill="var(--d-face)" stroke="var(--d-line)" />
      <path d="M8 12.500h56" stroke="var(--d-line)" />
      <path d="M13 8.500h.010M17 8.500h.010M21 8.500h.010" stroke="var(--d-line)" strokeWidth="2.250" />
      <path d="M16 18h15v18H16z" fill="var(--d-glass)" stroke="none" />
      <path d="M16 24h15M16 30h15M21 18v18M26 18v18" stroke="var(--d-face)" />
      <path d="M16 18h15v18H16z" stroke="var(--d-line)" />
      <path d="M38 20.500h18M38 27.500h18M38 34.500h18" stroke="var(--d-soft)" strokeWidth="2" />
      <path d="M50 20.500h.010M43 27.500h.010M53 34.500h.010" stroke="var(--d-glow)" strokeWidth="5.500" />
    </>
  ),
  automation: (
    <>
      <path d="M54.200 21.500A18.500 18.500 0 0 0 20.300 14M17.800 26.500A18.500 18.500 0 0 0 51.700 34" stroke="var(--d-line)" strokeWidth="2.250" />
      <path d="M19.300 6.500v8h8M52.700 41.500v-8h-8" stroke="var(--d-line)" strokeWidth="2.250" />
      <path d="M36 13.500c4 4.900 6.900 8.300 6.900 12.200a6.900 6.900 0 0 1-13.800 0c0-3.900 2.900-7.300 6.900-12.200z" fill="var(--d-glass)" stroke="var(--d-line)" />
      <path d="M33 26.500a3.200 3.200 0 0 0 2.700 3" stroke="var(--d-face)" strokeWidth="1.750" />
    </>
  ),
};

/**
 * The tether as a closed loop, in the ring's own units: a hose with two pale edges and its shadow, bubbles in
 * the water moving through it, and the droplet, all dashes on one path that starts at the dock and is 600 long (100 a part), so one
 * number, `--p`, places the droplet and `--full` says how much of the hose it has filled (PartsHub.module.css).
 */
function Hose({ d, box, className }: { d: string; box: string; className: string }) {
  const line = { d, pathLength: 600 };
  return (
    <svg viewBox={box} fill="none" aria-hidden="true" className={`${styles.hose} ${className}`}>
      <path {...line} className={styles.halo} />
      <path {...line} className={styles.dry} />
      <path {...line} className={styles.wall} />
      <path {...line} className={styles.core} />
      <path {...line} className={styles.shine} />
      <path {...line} className={styles.flow} />
      <path {...line} className={`${styles.drop} ${styles.tail3}`} />
      <path {...line} className={`${styles.drop} ${styles.tail2}`} />
      <path {...line} className={`${styles.drop} ${styles.tail1}`} />
      <path {...line} className={`${styles.drop} ${styles.bloom}`} />
      <path {...line} className={`${styles.drop} ${styles.head}`} />
    </svg>
  );
}

/** One part in the card: its render, its title, two or three lines and its link. */
function Panel({ part }: { part: Part }) {
  return (
    <div className={styles.part}>
      <Picture
        id={part.image.id}
        alt={part.image.alt}
        position={part.image.position}
        positionSm={part.image.positionSm}
        aspect="4/3"
        aspectSm="16/9"
        rounded="none"
        className={styles.picture}
        sizes="(min-width: 1248px) 470px, (min-width: 1024px) 38vw, (min-width: 768px) 50vw, calc(100vw - 3.5rem)"
      />
      <div className={styles.words}>
        <h3 className="text-(length:--text-card) leading-(--text-card--line-height) tracking-(--text-card--letter-spacing)">{part.title}</h3>
        <p className="mt-3 max-w-none text-body leading-[1.55] text-fg-muted">{part.body}</p>
        <Button href={part.link.href} variant="secondary" arrow className={styles.link}>
          {part.link.label}
        </Button>
      </div>
    </div>
  );
}

/**
 * The parts of the platform as one thing, on night: six white tiles on a tether that runs round the Lienry
 * badge, and beside them the chosen part, its render, a few lines and its link. A droplet runs in the hose
 * from tile to tile; where it lands, the tile lights and the card changes. The tiles are a tablist
 * (PartsHubStage), each panel's id is its part id, and a link such as /platform#tether chooses that part.
 */
export function PartsHub({ id, headline, emphasis, pause, play, items }: PartsHubProps) {
  return (
    <Band id={id} tone="night" labelledBy={`${id}-heading`} className="isolate overflow-hidden">
      <div aria-hidden="true" className={styles.light} />
      <PaneField tone="night" at={[20, 48]} drift={[50, 20]} className="inset-x-0 top-0 bottom-[6%]" />
      <Container className="relative">
        <h2 id={`${id}-heading`} className="em-accent scroll-mt-10 text-center text-display lg:scroll-mt-12">
          <Headline text={headline} emphasis={emphasis} />
        </h2>
        <PartsHubStage
          id={id}
          label={headline}
          pause={pause}
          play={play}
          hose={
            <>
              <Hose className={styles.wide} box="0 0 690 600" d="M142.600 461.800A272 216 -14 0 1 547.400 138.200A272 216 -14 0 1 142.600 461.800" />
              <Hose className={styles.phone} box="0 0 350 330" d="M78.800 251.800A132 122 -14 0 1 271.200 78.200A132 122 -14 0 1 78.800 251.800" />
            </>
          }
          badge={<Image src="/brand/lienry-badge.svg" alt="" width={132} height={132} unoptimized className={styles.badge} />}
          parts={items.map((p) => ({
            id: p.id,
            tab: p.tab,
            glyph: (
              <Drawing viewBox="0 0 72 48" className={styles.glyph}>
                {GLYPHS[p.id as PartId]}
              </Drawing>
            ),
            panel: <Panel part={p} />,
          }))}
        />
      </Container>
    </Band>
  );
}
