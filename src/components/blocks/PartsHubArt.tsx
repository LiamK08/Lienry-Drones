"use client";

import type { ReactNode } from "react";
import { Drawing } from "@/components/drawings/kit";
import styles from "./PartsHub.module.css";

type PartId = "trailer" | "hose" | "drone" | "scan" | "software" | "visits";

const HOSE = "M8 41C8 20 27 34 34 23S48 9 63 9";

/** Each part's drawing on its tile: the kit's hand and colours (drawings/kit.tsx), cut down to read at 44px. */
const GLYPHS: Record<PartId, ReactNode> = {
  trailer: (
    <>
      <path d="M54 31.500 69 35M54 34.500l13 .5" stroke="var(--d-line)" strokeWidth="2.250" />
      <path d="M10.500 27l6-12 6 12" stroke="var(--d-line)" strokeWidth="2.250" />
      <circle cx="16.500" cy="15" r="11" fill="var(--d-face)" stroke="var(--d-line)" />
      <circle cx="16.500" cy="15" r="6.500" stroke="var(--d-glow)" strokeWidth="3" />
      <circle cx="16.500" cy="15" r="1.250" fill="var(--d-line)" stroke="none" />
      <path d="M31 27V14.500h12V27zM45.500 27v-8H53v8z" fill="var(--d-face)" stroke="var(--d-line)" />
      <path d="M34 18.500h6M34 22h6M28.500 10.500h26" stroke="var(--d-line)" />
      <path d="M5 27h50v10H5z" fill="var(--d-face)" stroke="var(--d-line)" />
      <path d="M23 37a9 9 0 0 1 18 0" fill="var(--d-shade)" stroke="var(--d-line)" />
      <circle cx="32" cy="39.500" r="6" fill="var(--d-face)" stroke="var(--d-line)" strokeWidth="2.250" />
      <path d="M4 46h64" stroke="var(--d-soft)" />
    </>
  ),
  hose: (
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
  visits: (
    <>
      <path d="M54.200 21.500A18.500 18.500 0 0 0 20.300 14M17.800 26.500A18.500 18.500 0 0 0 51.700 34" stroke="var(--d-line)" strokeWidth="2.250" />
      <path d="M19.300 6.500v8h8M52.700 41.500v-8h-8" stroke="var(--d-line)" strokeWidth="2.250" />
      <path d="M36 13.500c4 4.900 6.900 8.300 6.900 12.200a6.900 6.900 0 0 1-13.800 0c0-3.900 2.900-7.300 6.900-12.200z" fill="var(--d-glass)" stroke="var(--d-line)" />
      <path d="M33 26.500a3.200 3.200 0 0 0 2.700 3" stroke="var(--d-face)" strokeWidth="1.750" />
    </>
  ),
};

/**
 * The hose as a closed loop, in the ring's own units: a hose with two pale edges and its shadow, bubbles in
 * the water moving through it, and the droplet, all dashes on one path that starts at the trailer and is 600 long (100 a part), so one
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

/** The hose at both widths. */
export function HubHose() {
  return (
    <>
      <Hose className={styles.wide} box="0 0 690 600" d="M142.600 461.800A272 216 -14 0 1 547.400 138.200A272 216 -14 0 1 142.600 461.800" />
      <Hose className={styles.phone} box="0 0 350 330" d="M78.800 251.800A132 122 -14 0 1 271.200 78.200A132 122 -14 0 1 78.800 251.800" />
    </>
  );
}

/** A part's drawing on its tile. A client drawing, like every large one: its lines are sent once, in the HTML. */
export function PartGlyph({ id }: { id: string }) {
  return (
    <Drawing viewBox="0 0 72 48" className={styles.glyph}>
      {GLYPHS[id as PartId]}
    </Drawing>
  );
}
