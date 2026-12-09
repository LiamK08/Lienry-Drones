import type { Metadata } from "next";
import { notes, notesIndex } from "@/content/notes";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { holdLines } from "@/components/blocks/holdLines";
import { NoteCard } from "@/components/notes/NoteCard";
import { CITED_NOTE } from "@/components/sections/StatBand";
import { Band, Container } from "@/components/ui/Band";
import { RevealItem, RevealList } from "@/components/ui/Reveal";

export const metadata: Metadata = pageMetadata("/notes", "Short, sourced explainers on exterior cleaning, solar soiling and how Lienry's system is designed to work.");

/**
 * /notes: every note at once on the white band, with no search, no count and no paging. The h1 and its
 * lead, left on the rail, then the notes two to a row as linked cards (a still where one truly fits the
 * note, else its key figure in the serif, or the years drawing), rising in once as they scroll into view;
 * under them, the cited note, as the cards' figures are the notes' own. Then the closing panel.
 */
export default function NotesPage() {
  const hold = holdLines(2);
  return (
    <>
      <Band id="notes" tone="plaster" pad="hero" labelledBy="notes-heading">
        <Container>
          <header className="max-w-[49.5rem]">
            <h1 id="notes-heading" className={`text-balance text-h1 ${hold.className}`} style={hold.style}>
              {notesIndex.headline}
            </h1>
            <p className="mt-4 max-w-prose text-lead text-fg-muted">{notesIndex.lead}</p>
          </header>
          <RevealList animate className="mt-12 grid gap-6 md:grid-cols-2 lg:mt-14">
            {notes.map((n, i) => (
              <RevealItem key={n.slug} className="flex">
                <NoteCard note={n} tall heading="h2" priority={i === 0} />
              </RevealItem>
            ))}
          </RevealList>
          <p className="mt-8 max-w-prose text-small leading-[1.6] text-fg-muted">{CITED_NOTE} Each figure is quoted exactly from the source its note lists; the words around it are ours.</p>
        </Container>
      </Band>
      <AccentPanel id="closing" band="close" headline={notesIndex.close.headline} action={notesIndex.close.action} secondary={notesIndex.close.secondary} />
    </>
  );
}
