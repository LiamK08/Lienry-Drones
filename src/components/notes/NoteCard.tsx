import { noteDate, noteHref, notesIndex, statById, type Note } from "@/content/notes";
import { LinkCard } from "@/components/ui/LinkCard";

/**
 * Ten bars rising a little each year: the calculator's sum drawn as its method (year one, then each later
 * year raised by an increase), not data. Year one is in the accent.
 */
function YearsDrawing() {
  const bars = Array.from({ length: 10 }, (_, i) => 34 + i * 3.4 + i * i * 0.22);
  return (
    <span className="flex flex-col items-center gap-3">
      <svg viewBox="0 0 196 80" className="h-20 w-[12.25rem]" aria-hidden="true">
        {bars.map((h, i) => (
          <rect key={i} x={i * 20} y={80 - h} width="14" height={h} rx="2" className={i === 0 ? "fill-accent" : "fill-accent/25"} />
        ))}
      </svg>
      <span className="text-small text-fg-muted">Year one to year ten</span>
    </span>
  );
}

/**
 * A note as a linked card (LinkCard): its topic, its title and "Read the note", with its published date in
 * the meta slot. On top, an existing still where one truly fits the note, else its key figure in the
 * serif with a short line, or the years drawing. The stand repeats what the note itself cites, so it is
 * hidden from assistive tech: the title names the card.
 */
export function NoteCard({ note, ground = "tint", tall = false }: { note: Note; ground?: "tint" | "white"; tall?: boolean }) {
  const c = note.card;
  const stand =
    "stat" in c ? (
      <span aria-hidden="true" className="flex flex-col items-center gap-3 px-6 text-center">
        <span className="font-display text-[3.5rem] leading-none tracking-[-0.02em] text-ink md:text-[4rem]">{statById(c.stat).value}</span>
        <span className="text-small text-fg-muted">{c.caption}</span>
      </span>
    ) : "drawing" in c ? (
      <span aria-hidden="true">
        <YearsDrawing />
      </span>
    ) : undefined;
  return (
    <LinkCard
      href={noteHref(note)}
      title={note.title}
      action={notesIndex.action}
      topic={note.topic}
      meta={<time dateTime={note.published}>{noteDate(note.published)}</time>}
      picture={"picture" in c ? { ...c.picture, sizes: tall ? "(min-width: 1248px) 588px, (min-width: 768px) 50vw, 100vw" : undefined } : undefined}
      stand={stand}
      ground={ground}
      tall={tall}
    />
  );
}
