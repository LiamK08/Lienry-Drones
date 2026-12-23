import type { CSSProperties } from "react";
import type { ImageRef } from "@/lib/types";
import { Picture } from "@/components/ui/Picture";
import { Headline } from "@/components/ui/SectionHead";
import { holdLines, type HoldBands } from "@/components/blocks/holdLines";
import s from "./BubbleHero.module.css";

// Where each round picture sits, clear of the words at every width.
const SPOTS = [
  "[--d:8.25rem] -left-[2.5rem] top-[1.25rem] md:[--d:17vw] md:-left-[4vw] lg:[--d:clamp(11rem,17.6vw,16.25rem)] lg:-left-[4.4vw] lg:top-[2.25rem]",
  "[--d:5.25rem] left-[40%] top-[0.75rem] md:left-[21%] md:[--d:7rem] lg:[--d:clamp(6rem,9.7vw,8.75rem)] lg:left-[15.5%] lg:top-[17.5rem]",
  "[--d:7.25rem] -right-[2rem] top-[3rem] md:[--d:14vw] lg:[--d:clamp(8rem,13.4vw,12.25rem)] lg:-right-[2.8vw] lg:top-[1.75rem]",
  "[--d:7.5rem] -left-[2.25rem] bottom-[8.5rem] md:[--d:15vw] lg:[--d:clamp(8.5rem,14vw,13rem)] lg:-left-[2.4vw] lg:bottom-[5.5rem]",
  "[--d:8rem] -right-[2.5rem] bottom-[7rem] md:[--d:18vw] lg:[--d:clamp(11rem,18vw,16.25rem)] lg:-right-[4.6vw] lg:bottom-[4.5rem]",
  "hidden md:block md:[--d:6.5rem] md:right-[20%] lg:[--d:clamp(6rem,10vw,9.25rem)] lg:right-[14.5%] lg:top-[12.5rem]",
] as const;

type Bubble = ImageRef & { zoom?: number };

export function BubbleHero({ headline, emphasis, lead, images, phoneLines, leadLines }: { headline: string; emphasis: string; lead: string; images: readonly Bubble[]; phoneLines?: HoldBands; leadLines?: HoldBands }) {
  const hold = holdLines(phoneLines);
  const leadHold = holdLines(leadLines);
  return (
    <header id="hero" data-band="hero" data-tone="night" data-scatter="" aria-labelledby="hero-heading" className="on-dark relative isolate mt-(--nav-h) overflow-hidden rounded-b-panel bg-night pb-[17rem] pt-[11rem] text-white lg:flex lg:min-h-[42.5rem] lg:items-center lg:pb-[9rem] lg:pt-[4rem]">
      <div aria-hidden="true" className={s.dome}>
        <div className={s.glow} />
        <div className={s.lit} />
      </div>
      <ul aria-hidden="true" className="absolute inset-0">
        {images.slice(0, SPOTS.length).map((im, i) => (
          <li key={im.id} className={`${s.bubble} ${SPOTS[i]}`} style={{ "--pop": `${120 + i * 110}ms`, "--turn": `${9 + (i % 3) * 2}s`, "--lead": `${-i * 1.7}s`, "--zoom": im.zoom ?? 1 } as CSSProperties}>
            <div className={s.pop}>
              <div className={s.drift}>
                <Picture id={im.id} alt="" position={im.position} aspect="1/1" rounded="none" sizes="(min-width: 1024px) 400px, 240px" />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="page-x relative mx-auto w-full max-w-[1048px] text-center">
        <h1 id="hero-heading" className={`em-accent mx-auto text-balance text-[2.75rem] leading-none tracking-[-0.045em] md:text-[4.5rem] lg:text-statement ${hold.className}`} style={hold.style}>
          <Headline text={headline} emphasis={emphasis} breakBefore />
        </h1>
        <p className={`mx-auto mt-6 max-w-[40rem] text-balance text-lead text-white/85 lg:mt-8 ${leadHold.className}`} style={leadHold.style}>
          {lead}
        </p>
      </div>
    </header>
  );
}
