"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { usePageVisible } from "@/components/home/useScenes";
import { IconButton } from "@/components/ui/IconButton";
import { useOnScreen } from "@/lib/hooks";
import styles from "./PanelPair.module.css";

export type Supply = "water" | "power" | "desktop" | "phone";

/** Drawn for Lienry on the site's 24-unit icon grid. */
const GLYPHS: Record<Supply, string> = {
  water: "M12 3.5c3.6 4.2 5.5 7.3 5.5 9.8a5.5 5.5 0 0 1-11 0C6.5 10.8 8.4 7.7 12 3.5ZM9.5 13.8a2.6 2.6 0 0 0 2.3 2.6",
  power: "M13 3 6 13.5h5L10.5 21 18 10.2h-5.2L13 3Z",
  desktop: "M5 5h14v10H5zM2.5 18.5h19M9.5 18.5l.6 1.2h3.8l.6-1.2",
  phone: "M8.5 3h7a1.5 1.5 0 0 1 1.5 1.5v15a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5v-15A1.5 1.5 0 0 1 8.5 3ZM11 18h2",
};

/**
 * What the building supplies (on the inner ring) and what runs the system (on the outer), turning slowly round the
 * badge: a picture of the list under it, so hidden from a screen reader but for its pause button. It turns only on
 * screen in a visible tab, holds under a pointer or focus, and stands still under reduced motion.
 */
export function SupplyOrbit({ supplies, pause, play }: { supplies: readonly { glyph: Supply; name: string }[]; pause: string; play: string }) {
  const [ref, near] = useOnScreen<HTMLDivElement>("0px", 0.2);
  const visible = usePageVisible();
  const [paused, setPaused] = useState(false);
  const rings = [
    { id: "inner", from: -28, items: supplies.slice(0, 2) },
    { id: "outer", from: -152, items: supplies.slice(2, 4) },
  ];
  return (
    <div ref={ref} className={styles.orbit} data-live={near && visible ? "" : undefined} data-paused={paused ? "" : undefined}>
      <div aria-hidden="true" className="contents">
        <div className={styles.sun} />
        {rings.map((ring) => (
          <div key={ring.id} data-ring={ring.id} className={styles.ring}>
            {ring.items.map((s, i) => (
              <div key={s.glyph} className={styles.spot} style={{ "--at": `${ring.from + i * 180}deg` } as CSSProperties}>
                <div>
                  <div className={styles.tile}>
                    <div className={styles.upright}>
                      <span className={styles.glyph}>
                        <svg viewBox="0 0 24 24" className="size-6 md:size-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d={GLYPHS[s.glyph]} />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
        <div className={styles.hub}>
          <Image src="/brand/lienry-badge.svg" alt="" width={76} height={76} unoptimized className="size-14 md:size-[4.75rem]" />
        </div>
      </div>
      <IconButton label={paused ? play : pause} onClick={() => setPaused((p) => !p)} className={styles.pause}>
        <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M5 3.25v9.5l7.5-4.75z" /> : <path d="M4.5 3h2.25v10H4.5zM9.25 3h2.25v10H9.25z" />}
        </svg>
      </IconButton>
    </div>
  );
}
