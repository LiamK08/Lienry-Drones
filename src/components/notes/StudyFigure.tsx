import { statById } from "@/content/notes";
import { RowLife } from "@/components/blocks/RowLife";
import { figureTile } from "@/components/notes/NoteArt";
import { SourceMark, type SourceIndex } from "@/components/notes/NoteText";
import { TextLink } from "@/components/ui/TextLink";
import s from "./Notes.module.css";

/**
 * A cited figure beside the paragraph that sets it out (in the margin from 1200, under it below): what it counts,
 * drawn on a night tile, then the figure itself with its whole label, its index and its source. The figure and its
 * label are one paragraph, so check 47 reads them together.
 */
export function StudyFigure({ stat, index }: { stat: string; index: SourceIndex }) {
  const f = statById(stat);
  const tile = figureTile(stat);
  return (
    <RowLife className="grid gap-x-6 gap-y-4 sm:grid-cols-[minmax(0,17.625rem)_minmax(0,1fr)] sm:items-center min-[75rem]:grid-cols-1">
      {tile ? (
        <div aria-hidden="true" className={`${s.tile} ground-deep`}>
          {tile.art}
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
        {tile ? <p className="mt-2.5 text-small text-fg-muted">{tile.key}</p> : null}
        <p className="mt-1.5 text-small">
          <TextLink external href={f.sourceUrl} className="inline-block py-1">
            Source
          </TextLink>
        </p>
      </div>
    </RowLife>
  );
}
