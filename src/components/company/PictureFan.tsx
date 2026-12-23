import type { CSSProperties } from "react";
import type { ImageRef } from "@/lib/types";
import { Picture } from "@/components/ui/Picture";
import styles from "./PictureFan.module.css";

// Each card's width, its tilt at rest and fanned, from 768 (the middle one narrower and in front), and its
// overlap: 2.5rem with the card before it. Below 768 the first card is left out and the other two lean -3
// and 3 degrees at 11rem, so only the last overlaps there.
const cards = [
  { width: "w-44 md:w-[15rem] lg:w-[20rem] xl:w-[25rem]", rest: "-4deg", fan: "-5.5deg", sm: "", phone: false, overlap: "" },
  { width: "w-[11.5rem] max-[374px]:w-36 md:w-[14rem] lg:w-[18.5rem] xl:w-[23rem]", rest: "1deg", fan: "2.5deg", sm: "-3deg", phone: true, overlap: "md:-ml-10" },
  { width: "w-[11.5rem] max-[374px]:w-36 md:w-[15rem] lg:w-[20rem] xl:w-[25rem]", rest: "4deg", fan: "5.5deg", sm: "3deg", phone: true, overlap: "-ml-10" },
] as const;

/**
 * Three stills as framed cards, fanned: each a white card (the card corners, 8px of frame, a long soft
 * shadow in the night's own value) holding a 3:4 picture with the image corners, the three overlapping
 * by 2.5rem and leaning -4, 1 and 4 degrees, the middle one in front and set a little lower. From 768,
 * hovering the fan opens it 1.5 degrees further and lifts it 4px, and the card under the pointer
 * straightens, grows to 1.03 and rises 10px in front of the others, so the fan parts around it (300ms,
 * PictureFan.module.css). The cards are not links, so they take no focus and keep the default cursor.
 * Under reduced motion nothing moves. Below 768 two cards show, 11rem wide at -3 and 3 degrees, inside
 * the page margins.
 *
 * The tilt is static (no scroll link). Each still is framed once on the page.
 */
export function PictureFan({ pictures }: { pictures: readonly (ImageRef & { zoom?: number })[] }) {
  return (
    <div className={`${styles.fan} flex items-center justify-center`}>
      {pictures.slice(0, cards.length).map((p, i) => {
        const c = cards[i];
        const style = { "--rest": c.rest, "--fan": c.fan, "--sm": c.sm || c.rest, "--y": i === 1 ? "0.5rem" : "0rem" } as CSSProperties;
        return (
          <div
            key={p.id}
            style={style}
            className={`${styles.card} ${c.phone ? "" : "max-md:hidden"} ${c.width} ${c.overlap} relative shrink-0 rounded-card bg-white p-2 shadow-float ${i === 1 ? "z-10" : ""}`}
          >
            <div className="overflow-hidden rounded-[0.75rem] lg:rounded-[0.5rem]">
              <div style={p.zoom ? { scale: p.zoom, transformOrigin: p.position } : undefined}>
                <Picture
                  id={p.id}
                  alt={p.alt}
                  position={p.position}
                  aspect="3/4"
                  rounded="none"
                  sizes="(min-width: 1280px) 384px, (min-width: 1024px) 304px, (min-width: 768px) 224px, 160px"
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
