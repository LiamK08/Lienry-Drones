import { Fragment, type CSSProperties } from "react";
import type { ImageRef } from "@/lib/types";
import { Band, Container } from "@/components/ui/Band";
import { Picture } from "@/components/ui/Picture";
import styles from "./VisionBand.module.css";

type VisionBandProps = {
  id: string;
  /** The band's accessible name. */
  label: string;
  /** The opening sentence, set back in the muted white. */
  lead: string;
  /** The sentence it leads into, in white. */
  line: string;
  /** The closing sentence, under the display line in Inter. */
  close: string;
  name: string;
  title: string;
  image: ImageRef;
};

/**
 * The founder's statement (/company): the hero's still out of focus, edge to edge, and on it a night panel
 * (about 1100px) holding the statement as a quotation. The first two sentences are one display line, PT Serif at
 * 32px on phones and 52 on wide screens, the first set back in the muted white; the third follows in Inter; then
 * the name and title. No italic: the band is named by its label, not a heading. The still is decorative, and every
 * word stands on the panel's own night.
 *
 * The display line lights word by word as the page scrolls (VisionBand.module.css): each word is its own
 * span, rendered here with its resting colour, so the words, their order and the copied text never
 * change; only where scroll timelines run, with motion allowed, does each start dimmer.
 */
export function VisionBand({ id, label, lead, line, close, name, title, image }: VisionBandProps) {
  // overflow-clip, not hidden: a hidden band would be a scroll container, and the words' view timeline
  // would follow it instead of the page.
  return (
    <Band id={id} tone="night" ariaLabel={label} className="isolate overflow-clip">
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        {/* Out of focus, so the still is only light and glass behind the words: grown past its box, so the blur has
            no soft edge, and the smallest file will do. */}
        <div className="absolute -inset-10 blur-[0.875rem]">
          <Picture id={image.id} alt="" position={image.position} fit="fill" rounded="none" sizes="480px" className="h-full" />
        </div>
        <div className="absolute inset-0 bg-night/35" />
      </div>
      <Container>
        <figure className="on-dark mx-auto max-w-[68.75rem] rounded-panel bg-night px-6 py-12 shadow-float md:px-12 md:py-16 lg:px-20 lg:py-24">
          <blockquote>
            {/* data-scroll-lit marks the site's one scroll-driven effect for check 21. */}
            <p data-scroll-lit="" className={`font-display text-pretty text-white ${styles.statement}`}>
              <Words lead={lead} line={line} />
            </p>
            <p className="mt-8 max-w-[40rem] text-lead leading-[1.55] text-white/85 lg:mt-12">{close}</p>
          </blockquote>
          <figcaption className="mt-8 md:mt-10 lg:mt-12">
            <span className="block text-body font-medium leading-[1.4] text-white">{name}</span>
            <span className="block text-small leading-[1.5] text-white/70">{title}</span>
          </figcaption>
        </figure>
      </Container>
    </Band>
  );
}

/** The display line as word spans, each with its slice of the run (--a to --b, a little overlap so the
 *  light passes smoothly): the lead's words rest at white 60%, the line's at white. */
function Words({ lead, line }: { lead: string; line: string }) {
  const words = [...lead.split(" ").map((w) => ({ w, back: true })), ...line.split(" ").map((w) => ({ w, back: false }))];
  const n = words.length;
  return (
    <>
      {words.map(({ w, back }, i) => (
        <Fragment key={i}>
          {i > 0 ? " " : null}
          <span
            data-scroll-lit=""
            className={`${styles.word} ${back ? "text-white/60" : ""}`}
            style={{ "--a": (i / n).toFixed(4), "--b": (Math.min(n, i + 1.5) / n).toFixed(4) } as CSSProperties}
          >
            {w}
          </span>
        </Fragment>
      ))}
    </>
  );
}
