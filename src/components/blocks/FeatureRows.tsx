import type { Action } from "@/lib/types";
import { GlassScene, type SceneImage } from "@/components/blocks/GlassScene";
import { RichCopy, copyText, type CopyParagraph } from "@/components/blocks/RichCopy";
import { RowPanel, type RowPanelId } from "@/components/blocks/RowPanel";
import { BlockScene, TrailerScene } from "@/components/drawings/TrailerScene";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";

export type FeatureRowItem = {
  /** The row's anchor id, e.g. "trailer". */
  id: string;
  title: string;
  /** The trailing phrase of `title`, set in the accent italic (each title labels its own band, check 9). */
  emphasis?: string;
  /** Plain strings, or text with inline `.link-copy` links (RichCopy). */
  paragraphs: readonly CopyParagraph[];
  /** Two or three, and none that the page's hero already ticks. */
  checks?: readonly string[];
  link?: Action;
  /** The picture, brought in on its subject (GlassScene), with a coded card on the glass over it. */
  image?: SceneImage;
  /** In place of the picture: a scene drawn in code, under the same card: a house with our trailer (TrailerScene), or an apartment block (BlockScene). */
  scene?: { alt: string; kind?: "block" };
  panel?: { id: RowPanelId; side: "start" | "end"; smoke?: boolean };
};

export type FeatureRowsProps = {
  items: readonly FeatureRowItem[];
  /** The side the first row's picture stands on; the sides then alternate. */
  startSide?: "left" | "right";
  /** The group's name on the page. Each row is a band of its own, with its own id. */
  id?: string;
  /** @deprecated The solution pages' rows are the only ones left. */
  variant?: "solutions";
};

/** The note under every card on glass (check 13). It closes the row's text, never sits under the picture as a caption. */
const CARD_NOTE = "The card is an illustrative interface with demo data.";

/** A check: a 20px square with the hard corners and a 1.5px accent tick, white on a tinted band. */
function Check() {
  return (
    <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-hard bg-tint text-accent in-data-[tone=tint]:bg-white">
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m4.25 8.25 2.5 2.5 5-5.5" />
      </svg>
    </span>
  );
}

// From 1024 the picture takes 7 of the rail's 12 columns and the text the other 5: one shape for every row, so the
// page keeps its rhythm. The text is first in the DOM and on a phone.
const cells = (right: boolean) => ({
  text: right ? "lg:col-span-5 lg:pr-6 xl:pr-8" : "lg:col-span-5 lg:col-start-8 lg:pl-6 xl:pl-8",
  media: right ? "lg:col-span-7 lg:col-start-6" : "lg:col-span-7 lg:col-start-1",
});

const SCENE_SIZES = "(min-width: 1248px) 662px, (min-width: 1024px) 55vw, (min-width: 768px) calc(100vw - 4.75rem), calc(100vw - 2.5rem)";

/**
 * The solution pages' rows. Each is a band of its own at the feature pad, the grounds alternating (a wash of sky,
 * then white), with a heading at the section step, one short paragraph with its link, two or three checks, and
 * beside it a picture under glass with a coded card (GlassScene, RowPanel).
 */
export function FeatureRows({ items, startSide = "right" }: FeatureRowsProps) {
  return items.map((r, i) => {
    const right = (i % 2 === 0) === (startSide === "right");
    const at = cells(right);
    return (
      <Band key={r.id} id={r.id} tone={i % 2 === 0 ? "tint" : "plaster"} pad="feature" labelledBy={`${r.id}-heading`} className="scroll-mt-24">
        <Container>
          <div className="grid items-center gap-y-10 lg:grid-12 lg:gap-y-0">
            <div className={`max-lg:max-w-[34rem] lg:row-start-1 ${at.text}`}>
              <h2 id={`${r.id}-heading`} className={r.emphasis ? "em-accent text-h2" : "text-h2"}>
                <Headline text={r.title} emphasis={r.emphasis} />
              </h2>
              <div className="mt-5 space-y-4 md:mt-6">
                {r.paragraphs.map((p) => (
                  <p key={copyText(p)} className="text-body leading-[1.6] text-ink-hover">
                    <RichCopy value={p} />
                  </p>
                ))}
              </div>
              {r.checks ? (
                <ul className="mt-6 space-y-2.5">
                  {r.checks.map((c) => (
                    <li key={c} className="flex gap-3 text-body leading-[1.5] text-fg">
                      <Check />
                      {c}
                    </li>
                  ))}
                </ul>
              ) : null}
              {r.link ? (
                <Button href={r.link.href} variant="secondary" arrow className="mt-8">
                  {r.link.label}
                </Button>
              ) : null}
              {r.panel ? <p className="mt-8 text-small text-fg-muted">{CARD_NOTE}</p> : null}
            </div>
            <div className={`min-w-0 lg:row-start-1 ${at.media}`}>
              {r.panel ? <GlassScene image={r.image} drawn={r.scene ? r.scene.kind === "block" ? <BlockScene alt={r.scene.alt} /> : <TrailerScene alt={r.scene.alt} /> : undefined} side={r.panel.side} smoke={r.panel.smoke} sizes={SCENE_SIZES} card={<RowPanel id={r.panel.id} />} /> : null}
            </div>
          </div>
        </Container>
      </Band>
    );
  });
}
