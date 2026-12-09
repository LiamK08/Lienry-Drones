import type { Action, ImageRef } from "@/lib/types";
import { project } from "@/content/software";
import { RowPanel } from "@/components/blocks/RowPanel";
import { CardPanelStill, Rows, Shell } from "@/components/home/DemoPanels";
import { FacadeMap, FacadeMapAxis } from "@/components/software/FacadeMap";
import { CELLS } from "@/components/three/software/dims";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { Headline } from "@/components/ui/SectionHead";

/** What a chapter shows beside its copy: a still with one Demo data card on it, or the coded scan panel. */
export type ChapterVisual =
  | { kind: "picture"; image: ImageRef; card: "pressure" | "history"; corner?: "start" | "end" }
  | { kind: "scan" };

export type OutcomeChapter = {
  /** The band's id and anchor (the six parts' links land on it). */
  id: string;
  title: string;
  /** The trailing phrase of `title`, in the accent italic. One chapter in three at most (check 9). */
  emphasis?: string;
  body: string;
  /** Four or five facts already stated on the page. */
  ticks: readonly string[];
  /** The primary pill to the page that goes deeper. */
  action: Action;
  /** A white pill beside it (the last chapter's lighter step). */
  secondary?: Action;
  visual: ChapterVisual;
};

/** A tick: a 20px tint square with the 4px corners and a 1.5px accent tick (FeatureRows' check). */
/** The illustrative note under each chapter's coded panel (CLAUDE.md: Demo data and an illustrative note). */
const DEMO_NOTE = "The panels are illustrative interfaces with demo data.";

function Tick() {
  return (
    <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-hard bg-tint text-accent">
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m4.25 8.25 2.5 2.5 5-5.5" />
      </svg>
    </span>
  );
}

/** No pass washed yet: the map shows the scan's result, every planned panel pending, the debris shaded. */
const SCANNED = new Float32Array(CELLS.length);

/**
 * The first chapter's visual: the software's facade map from the last scan (debris shaded) with the
 * re-scan week laid over its foot, both standing finished on the glass-blue tint. Coded from the demo
 * model (src/content/software.ts), so every figure is Demo data.
 */
function ScanPanel() {
  return (
    <div className="grid grid-cols-12 rounded-panel bg-tint p-5 sm:p-8 xl:p-10">
      <div className="col-span-12 row-start-1 sm:col-span-11 lg:col-span-12 xl:col-span-10">
        <Shell size="stage" label="The demo building's facade map from its last scan, every planned panel mapped and the built-up debris shaded." title="Facade map" sub={`${project.name} · scanned ${project.scanAge} ago`}>
          <div className="mt-1">
            <FacadeMap cells={SCANNED} version={0} wash={false} debris selected={null} decorative strong />
            <FacadeMapAxis />
          </div>
          <span className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-caption leading-tight text-muted">
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2 bg-[color-mix(in_srgb,var(--color-map-pending),var(--color-border-strong)_25%)]" />
              Mapped
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2 bg-debris" />
              Built-up debris
            </span>
          </span>
          {/* The foot the re-scan week overlaps (40px, 64px from 640, less the card's 20px pad) plus 8px,
              so the card crosses only this empty pad and never the map, its captions or its key. */}
          <span aria-hidden="true" className="block h-7 shrink-0 sm:h-13" />
        </Shell>
      </div>
      {/* The re-scan week overlaps the map card's foot, at the panel's end. */}
      <div className="col-span-12 row-start-2 -mt-10 flex justify-end sm:-mt-16">
        <CardPanelStill id="repeat" />
      </div>
    </div>
  );
}

/** The last chapter's card: the clean history, each zone washed, and the next clean due. */
function HistoryCard() {
  return (
    <Shell size="row" label="The clean history: the north facade, east facade and roof glazing washed, and the next clean due." title="Clean history" sub="Desktop software">
      <Rows beat={9} items={[{ text: "North facade", note: "Washed" }, { text: "East facade", note: "Washed" }, { text: "Roof glazing", note: "Washed" }]} />
      <span className="mt-auto flex items-center justify-between rounded-[0.5rem] bg-paper px-2.5 py-2 text-caption leading-tight">
        <span className="text-muted">Next clean</span>
        <span className="font-medium">{project.nextClean}</span>
      </span>
    </Shell>
  );
}

const SIZES = "(min-width: 1248px) 588px, (min-width: 1024px) calc(50vw - 36px), (min-width: 768px) calc(100vw - 3rem), calc(100vw - 2.5rem)";

/**
 * A chapter's media: the still in the image frame (5:4 from 1024, 4:3 below) with its card 24px inside
 * the bottom corner on the `corner` side from 1280; below 1280 the card follows the still in the flow,
 * 16px in from that side, rising 40px over its foot, always whole. Nothing here moves or waits.
 */
function Media({ visual, mediaRight }: { visual: ChapterVisual; mediaRight: boolean }) {
  if (visual.kind === "scan") return <ScanPanel />;
  const end = (visual.corner ?? (mediaRight ? "end" : "start")) === "end";
  // The still and its card share their own frame, so the card measures its 24px from the still's foot,
  // not from the illustrative note under the media.
  return (
    <div className="relative">
      <Picture id={visual.image.id} alt={visual.image.alt} position={visual.image.position} aspect="5/4" aspectMd="4/3" aspectSm="4/3" rounded="image" sizes={SIZES} />
      <div className={`relative z-[1] -mt-10 flex px-4 xl:absolute xl:bottom-6 xl:mt-0 xl:w-[16rem] xl:px-0 ${end ? "justify-end xl:right-6" : "justify-start xl:left-6"}`}>
        {visual.card === "pressure" ? <RowPanel id="right-pressure" /> : <HistoryCard />}
      </div>
    </div>
  );
}

/**
 * Outcome chapters, the reference's platform rhythm in Lienry's words: each chapter is its own white band
 * labelled by its one h2 (so a chapter's italic labels its own band), text in columns 1-5 and the media in
 * 7-12 from 1024, the sides alternating (text left, right, left). The bands share the ground, so their
 * pads halve where two meet: the section pad above the first and below the last, half of it (48 from
 * 1024) on each side of a join, 96px between rows. Copy: the h2 at the inner section step (an italic payoff on its own line from 768), one paragraph,
 * the ticks and a primary pill to the page that goes deeper (the last adds a white pill). Below 1024 the
 * copy comes first, then the media. Nothing reveals, plays or sticks: the cards stand finished.
 */
export function OutcomeChapters({ items }: { items: readonly OutcomeChapter[] }) {
  return (
    <>
      {items.map((c, i) => {
        const first = i === 0;
        const last = i === items.length - 1;
        // The media takes the right on even rows (text left), the left on odd ones.
        const mediaRight = i % 2 === 0;
        const pads = `${first ? "pt-(--section-y)" : "pt-[calc(var(--section-y)/2)]"} ${last ? "pb-(--section-y)" : "pb-[calc(var(--section-y)/2)]"}`;
        return (
          <Band key={c.id} id={c.id} tone="plaster" pad="none" labelledBy={`${c.id}-heading`} className={`scroll-mt-24 ${pads}`}>
            <Container>
              <div className="grid items-center gap-y-12 lg:grid-12 lg:gap-y-0">
                <div className={`max-lg:max-w-[30rem] lg:col-span-5 lg:row-start-1 ${mediaRight ? "" : "lg:col-start-8"}`}>
                  <h2 id={`${c.id}-heading`} className={`text-h2s text-balance ${c.emphasis ? "em-accent" : ""}`}>
                    <Headline text={c.title} emphasis={c.emphasis} breakBefore />
                  </h2>
                  <p className="mt-5 text-body leading-[1.6] text-ink-hover">{c.body}</p>
                  <ul className="mt-7 space-y-3">
                    {c.ticks.map((t) => (
                      <li key={t} className="flex gap-3 text-body leading-[1.5] text-fg">
                        <Tick />
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-9 flex flex-wrap gap-3">
                    <Button href={c.action.href} arrow>
                      {c.action.label}
                    </Button>
                    {c.secondary ? (
                      <Button href={c.secondary.href} variant="secondary" arrow>
                        {c.secondary.label}
                      </Button>
                    ) : null}
                  </div>
                </div>
                <div className={`relative lg:col-span-6 lg:row-start-1 ${mediaRight ? "lg:col-start-7" : "lg:col-start-1"}`}>
                  <Media visual={c.visual} mediaRight={mediaRight} />
                  {/* Each chapter's coded panel carries Demo data; the band says the interface is illustrative. */}
                  <p className="mt-3 text-caption text-fg-muted">{DEMO_NOTE}</p>
                </div>
              </div>
            </Container>
          </Band>
        );
      })}
    </>
  );
}
