import type { Text } from "@/content/notes";
import { NoteText, type SourceIndex } from "@/components/notes/NoteText";
import { ScrollBox } from "@/components/notes/ScrollBox";

/**
 * A note's table: its caption above in Inter 600, then the table in Inter 16/1.55 (15 on phones) in ink,
 * the header row on the pale glass-blue tint at 600, hairline rows and 18px 24px cells, inside a hairline
 * frame with the card corners, across the note's whole width; under it, a muted line saying where its figures come from. A table of
 * more than two columns keeps its width on phones and scrolls sideways inside its frame (ScrollBox: a
 * named, focusable region while it scrolls, with a line saying so); a two-column table fits the phone column.
 */
export function NoteTable({ id, caption, head, rows, source, index }: { id: string; caption: string; head: readonly string[]; rows: readonly (readonly Text[])[]; source: Text; index: SourceIndex }) {
  const wide = head.length > 2;
  return (
    <figure className="my-10">
      <figcaption id={id} className="text-body font-semibold leading-[1.4] text-fg">
        {caption}
      </figcaption>
      <ScrollBox labelledBy={id} hint="The table scrolls sideways to show every column.">
        <table className={`w-full border-collapse text-left text-[0.9375rem] leading-[1.55] text-fg md:text-body ${wide ? "min-w-[36rem] md:min-w-0" : ""}`}>
          <thead>
            <tr className="bg-tint">
              {head.map((h) => (
                <th key={h} scope="col" className="px-4 py-3.5 align-bottom md:px-6 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className="border-t border-line">
                {row.map((cell, c) =>
                  c === 0 ? (
                    <th key={c} scope="row" className="px-4 py-4 align-top md:px-6 md:py-[1.125rem] font-medium">
                      <NoteText text={cell} index={index} />
                    </th>
                  ) : (
                    <td key={c} className="px-4 py-4 align-top md:px-6 md:py-[1.125rem]">
                      <NoteText text={cell} index={index} />
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollBox>
      <p className="mt-3 text-small text-fg-muted">
        <NoteText text={source} index={index} />
      </p>
    </figure>
  );
}
