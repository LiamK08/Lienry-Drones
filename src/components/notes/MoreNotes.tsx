import { notesIndex, otherNotes, type Note } from "@/content/notes";
import { NoteCard } from "@/components/notes/NoteCard";
import { Band, Container } from "@/components/ui/Band";
import { RevealItem, RevealList } from "@/components/ui/Reveal";

/**
 * More notes, after a note: only the other notes, never the one being read (shared topic first, then the
 * newest), as many cards as there are, on the mist band, so the accent close and the night footer meet no
 * second night band. The cards rise in once as the row scrolls into view.
 */
export function MoreNotes({ current }: { current: Note }) {
  const others = otherNotes(current);
  if (!others.length) return null;
  return (
    <Band id="more-notes" tone="mist" labelledBy="more-notes-heading">
      <Container>
        <h2 id="more-notes-heading" className="text-h2s">
          {notesIndex.more}
        </h2>
        <RevealList animate className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {others.map((n) => (
            <RevealItem key={n.slug} className="flex">
              <NoteCard note={n} ground="white" heading="h3" />
            </RevealItem>
          ))}
        </RevealList>
      </Container>
    </Band>
  );
}
