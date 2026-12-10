import { noteDate, noteHref, notesIndex, type Note } from "@/content/notes";
import { LinkCard } from "@/components/ui/LinkCard";

/**
 * Ten bars rising a little each year: the calculator's sum drawn as its method (year one, then each later
 * year raised by an increase), not data. Year one is in the accent.
 */
function YearsDrawing() {
  const bars = Array.from({ length: 10 }, (_, i) => 34 + i * 3.4 + i * i * 0.22);
  return (
    <span className="flex w-full flex-col items-center gap-3">
      {/* Three fifths of the frame's width at every size, so it holds its frame beside the stills. */}
      <svg viewBox="0 0 196 80" className="h-auto w-3/5" aria-hidden="true">
        {bars.map((h, i) => (
          <rect key={i} x={i * 20} y={80 - h} width="14" height={h} rx="2" className={i === 0 ? "fill-accent" : "fill-accent/25"} />
        ))}
      </svg>
      <span className="text-small text-fg-muted">Year one to year ten</span>
    </span>
  );
}

/**
 * A note as a linked card (LinkCard): its title and "Read the note", with its topic over its published date
 * in the foot's meta slot. On top, an existing still where one truly fits the note, else the years drawing (no
 * figure: a figure on a card would stand without its source). The drawing is hidden from assistive
 * tech: the title names the card.
 */
/** `priority`: the card is first on the page, so its still may be the LCP (the notes index). */
export function NoteCard({ note, ground = "tint", tall = false, heading, priority = false }: { note: Note; ground?: "tint" | "white"; tall?: boolean; heading?: "h2" | "h3"; priority?: boolean }) {
  const c = note.card;
  const stand =
    "drawing" in c ? (
      <span aria-hidden="true" className="w-full">
        <YearsDrawing />
      </span>
    ) : undefined;
  return (
    <LinkCard
      href={noteHref(note)}
      title={note.title}
      heading={heading}
      action={notesIndex.action}
      topic={note.topic}
      meta={<time dateTime={note.published}>{noteDate(note.published)}</time>}
      picture={"picture" in c ? { ...c.picture, priority, sizes: tall ? "(min-width: 1248px) 588px, (min-width: 768px) 50vw, 100vw" : undefined } : undefined}
      stand={stand}
      ground={ground}
      tall={tall}
    />
  );
}
