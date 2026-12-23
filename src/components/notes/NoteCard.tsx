import Link from "next/link";
import { noteDate, noteHref, notesIndex, type Note } from "@/content/notes";
import { YearsArt } from "@/components/notes/NoteArt";
import { ButtonFace } from "@/components/ui/Button";
import { PaneField } from "@/components/ui/PaneField";
import { Picture } from "@/components/ui/Picture";

/** A note's coded drawing in a frame its parent sizes: the ten years, on the accent. */
export function YearsPlate({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`relative isolate block overflow-hidden bg-accent ${className}`}>
      <PaneField tone="accent" className="inset-0 -z-10" />
      <YearsArt className="absolute inset-0 h-full w-full" />
    </span>
  );
}

/**
 * A note as one linked card: its picture large on top (a still, or its drawing where none truly fits, never a
 * figure: a figure on a card would stand without its source), then its title, and a foot with "Read the note" and
 * the topic over the date. It answers the pointer and focus as every linked card does (globals.css, .link-card).
 * `lead`: the index's newest note, the width of the rail from 768, its picture in seven columns, over the night
 * sheet's foot; its still may be the page's largest paint, so it loads first.
 */
export function NoteCard({ note, ground = "tint", lead = false, heading: Title = "h3" }: { note: Note; ground?: "tint" | "white"; lead?: boolean; heading?: "h2" | "h3" }) {
  const c = note.card;
  const still = "picture" in c ? c.picture : null;
  const date = <time dateTime={note.published}>{noteDate(note.published)}</time>;
  return (
    <Link href={noteHref(note)} data-link-card={ground} className={`group group/card link-card relative flex w-full flex-col rounded-card ${lead ? "shadow-float lg:rounded-panel" : ""}`}>
      <span className={`on-light flex flex-1 flex-col overflow-hidden rounded-card ${lead ? "md:grid md:min-h-[25rem] md:grid-cols-2 lg:min-h-[30rem] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:rounded-panel" : "md:max-lg:grid md:max-lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"}`}>
        {still ? (
          lead ? (
            <span className="relative block aspect-[4/3] md:aspect-auto">
              <Picture id={still.id} alt="" fit="fill" rounded="none" zoom priority position={still.lead ?? still.position} frameAspect={1.4} sizes="(min-width: 1248px) 700px, (min-width: 1024px) 58vw, (min-width: 768px) 50vw, 100vw" className="absolute inset-0" />
            </span>
          ) : (
            <Picture id={still.id} alt="" rounded="none" zoom aspect="1/1" aspectSm="4/3" position={still.position} sizes="(min-width: 1248px) 384px, (min-width: 1024px) 31vw, (min-width: 768px) 38vw, 100vw" />
          )
        ) : (
          <YearsPlate className={lead ? "aspect-[4/3] md:aspect-auto" : "aspect-[4/3] shrink-0 md:aspect-square"} />
        )}
        <span className={`flex flex-1 flex-col p-6 ${lead ? "lg:p-10" : ""}`}>
          <Title className={`text-balance ${lead ? "text-h1" : "text-[length:var(--text-card)] leading-[1.16] tracking-[-0.02em]"}`}>{note.title}</Title>
          {lead ? (
            <>
              <span className="mt-4 block max-w-prose text-body leading-[1.6] text-fg-muted">{note.summary}</span>
              {/* What it answers, in its own In short leads: words only, since a figure here would stand without its source. */}
              <span className="mt-6 hidden border-b border-line lg:block">
                {note.inShort.map((it) => (
                  <span key={it.lead} className="block border-t border-line py-3 text-body text-fg">
                    {it.lead}
                  </span>
                ))}
              </span>
            </>
          ) : null}
          <span className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-4 pt-8">
            <ButtonFace variant={lead ? "primary" : "secondary"} arrow={lead}>
              {notesIndex.action}
            </ButtonFace>
            <span className="text-small text-fg-muted">
              <span className="block text-fg">{note.topic}</span>
              {date}
            </span>
          </span>
        </span>
      </span>
    </Link>
  );
}
