import type { Text } from "@/content/notes";
import { RowLife } from "@/components/blocks/RowLife";
import { NoteBay } from "@/components/notes/NoteBays";
import { NoteText, type SourceIndex } from "@/components/notes/NoteText";
import { PaneField } from "@/components/ui/PaneField";
import s from "./Notes.module.css";

/**
 * A table of steps (a step, and what it is designed to do) set as one drawing: the same tower at each step, five
 * bays on one ground line, the step's name and words under each. Below 1024 the steps read down the page, each with
 * its bay at its left. Nothing here is a screen or a figure.
 */
export function NoteSteps({ id, caption, rows, source, index }: { id: string; caption: string; rows: readonly (readonly Text[])[]; source: Text; index: SourceIndex }) {
  return (
    <figure className="my-10">
      <figcaption id={id} className="sr-only">
        {caption}
      </figcaption>
      <RowLife className={`${s.steps} on-dark ground-deep relative isolate overflow-hidden rounded-panel px-5 py-3 text-white md:px-8 lg:px-0 lg:pb-9 lg:pt-8`}>
        <PaneField tone="night" className="inset-0 -z-10" />
        <ol aria-labelledby={id} className="relative divide-y divide-white/15 lg:grid lg:grid-cols-5 lg:divide-y-0">
          {rows.map(([name, what], i) => (
            <li key={i} className="grid grid-cols-[6.75rem_minmax(0,1fr)] items-center gap-x-5 py-4 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-8 lg:block lg:py-0">
              <NoteBay n={i} />
              <div className="lg:px-5 lg:pt-5">
                <h3 className="text-[length:var(--text-card)] leading-[1.16] tracking-[-0.02em]">
                  <NoteText text={name} index={index} />
                </h3>
                <p className="mt-1.5 text-small leading-[1.5] text-white/80">
                  <NoteText text={what} index={index} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </RowLife>
      <p className="mt-3 text-small text-fg-muted">
        <NoteText text={source} index={index} />
      </p>
    </figure>
  );
}
