import type { Metadata } from "next";
import { notes, notesIndex } from "@/content/notes";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { holdLines } from "@/components/blocks/holdLines";
import { PageWash } from "@/components/notes/NoteArt";
import { NoteCard } from "@/components/notes/NoteCard";
import { NightSheet } from "@/components/notes/NoteHero";
import { Band, Container } from "@/components/ui/Band";
import { RevealItem, RevealList } from "@/components/ui/Reveal";

export const metadata: Metadata = pageMetadata("/notes", "Short, sourced explainers on exterior cleaning, solar soiling and how a Lienry clean is designed to run.");

/**
 * /notes: every note at once, with no search, no count and no paging. The head stands on a night sheet, its picture
 * the drone washing a page until its lines read; the newest note is a card the width of the rail over the sheet's foot,
 * and the others are three tall cards under it, rising in once as they scroll into view (a still where one truly
 * fits the note, else its drawing, never a figure: a figure on a card would stand without its source). Under them,
 * a line saying each note cites its own figures, then the closing panel.
 */
export default function NotesPage() {
  // Measured at every phone width in the web fonts and the fallbacks a phone shows first (holdLines).
  const hold = holdLines({ 347: 3, 768: 2 });
  const leadHold = holdLines({ 333: 9, 355: 8, 406: 7, 485: 6, 768: 5 });
  const [first, ...rest] = notes;
  return (
    <>
      <header id="hero" data-band="hero" data-tone="night" aria-labelledby="notes-heading" className="on-dark page-x relative isolate mt-(--nav-h) text-white">
        <NightSheet />
        <Container className="relative grid gap-x-10 pb-32 pt-14 md:pb-44 md:pt-20 lg:min-h-[41rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,33rem)] lg:pb-52">
          <div className="lg:self-center">
            <h1 id="notes-heading" className={`text-balance text-display ${hold.className}`} style={hold.style}>
              {notesIndex.headline}
            </h1>
            <p className={`mt-6 max-w-[33rem] text-lead text-white/85 ${leadHold.className}`} style={leadHold.style}>
              {notesIndex.lead}
            </p>
          </div>
          <div className="relative mx-auto mt-10 w-full max-w-[26rem] md:max-w-[33rem] lg:mt-0 lg:self-end">
            <PageWash className="h-auto w-full" />
          </div>
        </Container>
      </header>
      <Band id="notes" tone="plaster" pad="none" labelledBy="notes-heading" className="pb-(--section-y)">
        <Container className="flow-root">
          <div className="relative -mt-24 md:-mt-32 lg:-mt-40">
            <NoteCard note={first} lead ground="white" heading="h2" />
          </div>
          <RevealList animate className="mt-6 grid gap-6 lg:grid-cols-3">
            {rest.map((n) => (
              <RevealItem key={n.slug} className="flex">
                <NoteCard note={n} heading="h2" />
              </RevealItem>
            ))}
          </RevealList>
          <p className="mt-10 max-w-[42rem] text-small leading-[1.6] text-fg-muted">Each note cites its figures where they stand and lists its sources at its end. Every figure is taken from those sources, not from {"Lienry's"} results, and the words around it are ours.</p>
        </Container>
      </Band>
      <AccentPanel id="closing" band="close" headline={notesIndex.close.headline} action={notesIndex.close.action} secondary={notesIndex.close.secondary} />
    </>
  );
}
