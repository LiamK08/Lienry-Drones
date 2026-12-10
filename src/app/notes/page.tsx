import type { Metadata } from "next";
import { notes, notesIndex } from "@/content/notes";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { holdLines } from "@/components/blocks/holdLines";
import { NoteCard } from "@/components/notes/NoteCard";
import { Band, Container } from "@/components/ui/Band";
import { RevealItem, RevealList } from "@/components/ui/Reveal";

export const metadata: Metadata = pageMetadata("/notes", "Short, sourced explainers on exterior cleaning, solar soiling and how Lienry's system is designed to work.");

/**
 * /notes: every note at once on the white band, with no search, no count and no paging. The h1 and its
 * lead, left on the rail, then the notes two to a row as linked cards (a still where one truly fits the
 * note, else the years drawing, never a figure: a figure on a card would stand without its source),
 * rising in once as they scroll into view; under them, a line saying each note cites its own figures.
 * Then the closing panel.
 */
export default function NotesPage() {
  // Measured at every phone width in the web fonts and the fallbacks a phone shows first (holdLines).
  const hold = holdLines({ 514: 2, 768: 1 });
  const leadHold = holdLines({ 333: 9, 355: 8, 406: 7, 485: 6, 768: 5 });
  return (
    <>
      <Band id="notes" tone="plaster" pad="hero" labelledBy="notes-heading">
        <Container>
          <header className="max-w-[49.5rem]">
            <h1 id="notes-heading" className={`text-balance text-h1 ${hold.className}`} style={hold.style}>
              {notesIndex.headline}
            </h1>
            <p className={`mt-4 max-w-prose text-lead text-fg-muted ${leadHold.className}`} style={leadHold.style}>
              {notesIndex.lead}
            </p>
          </header>
          <RevealList animate className="mt-12 grid gap-6 md:grid-cols-2 lg:mt-14">
            {notes.map((n, i) => (
              <RevealItem key={n.slug} className="flex">
                <NoteCard note={n} tall heading="h2" priority={i === 0} />
              </RevealItem>
            ))}
          </RevealList>
          <p className="mt-8 max-w-prose text-small leading-[1.6] text-fg-muted">Each note cites its figures where they stand and lists its sources at its end. Every figure is taken from those sources, not from {"Lienry's"} results, and the words around it are ours.</p>
        </Container>
      </Band>
      <AccentPanel id="closing" band="close" headline={notesIndex.close.headline} action={notesIndex.close.action} secondary={notesIndex.close.secondary} />
    </>
  );
}
