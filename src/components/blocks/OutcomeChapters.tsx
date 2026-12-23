import type { Action } from "@/lib/types";
import { RecordScene, ScanScene, SurfaceScene } from "@/components/blocks/ChapterScenes";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";
import s from "./OutcomeChapters.module.css";

export type OutcomeChapter = {
  /** The band's id and anchor (the six parts' links land on it). */
  id: string;
  title: string;
  /** The trailing phrase of `title`, in the accent italic. One chapter in three at most (check 9). */
  emphasis?: string;
  body: string;
  /** Three at most, each a fact already stated on the page. */
  ticks: readonly string[];
  /** The primary pill to the page that goes deeper. */
  action: Action;
  /** A white pill beside it (the last chapter's lighter step). */
  secondary?: Action;
  /** The chapter's picture (ChapterScenes). */
  scene: keyof typeof SCENES;
};

const SCENES = { scan: ScanScene, surface: SurfaceScene, record: RecordScene } as const;

/** Each chapter's cards are coded screens (CLAUDE.md: Demo data, and an illustrative note in the band). */
const DEMO_NOTE = "The cards are illustrative interfaces with demo data.";

function Tick() {
  return (
    <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-hard bg-tint text-accent">
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m4.25 8.25 2.5 2.5 5-5.5" />
      </svg>
    </span>
  );
}

/**
 * Outcome chapters, the reference's platform rhythm in Lienry's words: each chapter is its own white band
 * labelled by its one h2 (so a chapter's italic labels its own band), text in columns 1-5 and the scene in
 * 7-12 from 1024, the sides alternating (text left, right, left). The bands share the ground, so their
 * pads halve where two meet: the section pad above the first and below the last, half of it (48 from
 * 1024) on each side of a join. Copy: the h2 at the section step, one paragraph, the ticks, the pill, and the
 * note on the coded cards at the column's foot. Below 1024 the copy comes first, then the scene. A scene
 * assembles once as it scrolls in and keeps one quiet loop while it is on screen (ChapterScenes).
 */
export function OutcomeChapters({ items }: { items: readonly OutcomeChapter[] }) {
  return (
    <>
      {items.map((c, i) => {
        const first = i === 0;
        const last = i === items.length - 1;
        // The scene takes the right on even rows (text left), the left on odd ones.
        const sceneRight = i % 2 === 0;
        const pads = `${first ? "pt-(--section-y)" : "pt-[calc(var(--section-y)/2)]"} ${last ? "pb-(--section-y)" : "pb-[calc(var(--section-y)/2)]"}`;
        const Scene = SCENES[c.scene];
        return (
          <Band key={c.id} id={c.id} tone="plaster" pad="none" labelledBy={`${c.id}-heading`} className={`scroll-mt-24 ${pads}`}>
            <Container>
              <div className={`${s.chapter} grid items-center gap-y-12 lg:grid-12 lg:gap-y-0`}>
                <div className={`max-lg:max-w-[34rem] lg:col-span-5 lg:row-start-1 ${sceneRight ? "" : "lg:col-start-8"}`}>
                  <h2 id={`${c.id}-heading`} className={`text-h2 text-balance ${c.emphasis ? "em-accent" : ""}`}>
                    <Headline text={c.title} emphasis={c.emphasis} breakBefore />
                  </h2>
                  <p className="mt-6 text-body leading-[1.6] text-ink-hover">{c.body}</p>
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
                  <p className="mt-9 text-small text-fg-muted">{DEMO_NOTE}</p>
                </div>
                <div className={`lg:col-span-6 lg:row-start-1 ${sceneRight ? "lg:col-start-7" : "lg:col-start-1"}`}>
                  <Scene />
                </div>
              </div>
            </Container>
          </Band>
        );
      })}
    </>
  );
}
