import type { Text } from "@/content/notes";
import { NoteText, type SourceIndex } from "@/components/notes/NoteText";

/**
 * A note's table: its caption above in Inter 600, then the table in Inter 16/1.55 (15 on phones) in ink,
 * the header row on the pale glass-blue tint at 600, hairline rows and 18px 24px cells, inside a hairline
 * frame with the card corners, across the note's whole width; under it, a muted line saying where its figures come
 * from. Below 768 a table of more than two columns stacks: each row is a block under its own name, and each cell
 * stands under its column's (the roles keep it a table there, whatever its boxes are laid out as).
 */
export function NoteTable({ id, caption, head, rows, source, index }: { id: string; caption: string; head: readonly string[]; rows: readonly (readonly Text[])[]; source: Text; index: SourceIndex }) {
  const wide = head.length > 2;
  const block = wide ? "max-md:block" : "";
  return (
    <figure className="my-10">
      <figcaption id={id} className="text-body font-semibold leading-[1.4] text-fg">
        {caption}
      </figcaption>
      <div className="mt-3 overflow-hidden rounded-card border border-line">
        <table role="table" aria-labelledby={id} className={`w-full border-collapse text-left text-[0.9375rem] leading-[1.55] text-fg md:text-body ${block}`}>
          <thead role="rowgroup" className={wide ? "max-md:sr-only" : ""}>
            <tr role="row" className="bg-tint">
              {head.map((h) => (
                <th key={h} role="columnheader" scope="col" className="px-4 py-3.5 align-bottom md:px-6 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className={block}>
            {rows.map((row, r) => (
              <tr key={r} role="row" className={`border-t border-line ${wide ? "max-md:block max-md:first:border-t-0" : ""}`}>
                {row.map((cell, c) =>
                  c === 0 ? (
                    <th key={c} role="rowheader" scope="row" className={`px-4 align-top font-medium md:px-6 md:py-[1.125rem] ${wide ? "max-md:block max-md:bg-tint max-md:py-3 max-md:font-semibold" : "py-4"}`}>
                      <NoteText text={cell} index={index} />
                    </th>
                  ) : (
                    <td key={c} role="cell" className={`px-4 align-top md:px-6 md:py-[1.125rem] ${wide ? "max-md:block max-md:pt-3.5 max-md:last:pb-4" : "py-4"}`}>
                      {wide ? (
                        <span aria-hidden="true" className="block text-small text-fg-muted md:hidden">
                          {head[c]}
                        </span>
                      ) : null}{" "}
                      <NoteText text={cell} index={index} />
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-small text-fg-muted">
        <NoteText text={source} index={index} />
      </p>
    </figure>
  );
}
