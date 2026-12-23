import { statById } from "@/content/notes";
import { RowLife } from "@/components/blocks/RowLife";
import { FigureArt } from "@/components/notes/NoteArt";
import { SourceMark, type SourceIndex } from "@/components/notes/NoteText";
import { TextLink } from "@/components/ui/TextLink";
import s from "./Notes.module.css";

/** How to read each figure's drawing (FigureArt), by its stat. */
const keys: Record<string, string> = {
  "iea-soiling": "One pane is one per cent. Amber marks the range, the paler panes its upper end.",
  "unsw-soiling": "One pane is one per cent, on the same count.",
  "joule-soiling": "Money, not a share, so it has no panes to count.",
  "cer-rooftop": "One house of the three has panels.",
  "abs-renting": "One small house is one per cent of dwellings.",
};

/**
 * A cited figure beside the paragraph that sets it out (in the margin from 1200, under it below): what it counts,
 * drawn on a night tile, then the figure itself with its whole label, its index and its source. The figure and its
 * label are one paragraph, so check 47 reads them together.
 */
export function StudyFigure({ stat, index }: { stat: string; index: SourceIndex }) {
  const f = statById(stat);
  const key = keys[stat];
  return (
    <RowLife className="grid gap-x-6 gap-y-4 sm:grid-cols-[minmax(0,17.625rem)_minmax(0,1fr)] sm:items-center min-[75rem]:grid-cols-1">
      {key ? (
        <div aria-hidden="true" className={`${s.tile} ground-deep`}>
          <FigureArt stat={stat} />
        </div>
      ) : null}
      <div>
        <p className="text-pretty text-body leading-[1.45] text-fg">
          <span data-stat={stat} className="numeral mb-2 block whitespace-nowrap text-[2.75rem] leading-none text-fg">
            {f.value}
          </span>{" "}
          {f.label}
          <SourceMark n={index(stat)} />
        </p>
        {key ? <p className="mt-2.5 text-small text-fg-muted">{key}</p> : null}
        <p className="mt-1.5 text-small">
          <TextLink external href={f.sourceUrl} className="inline-block py-1">
            Source
          </TextLink>
        </p>
      </div>
    </RowLife>
  );
}
