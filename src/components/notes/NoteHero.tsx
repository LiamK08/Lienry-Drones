import Link from "next/link";
import { noteDate, type Note } from "@/content/notes";
import { brand } from "@/lib/site";
import { holdLines } from "@/components/blocks/holdLines";
import { YearsPlate } from "@/components/notes/NoteCard";
import { Container } from "@/components/ui/Band";
import { PaneField } from "@/components/ui/PaneField";
import { Picture } from "@/components/ui/Picture";
import s from "./Notes.module.css";

/** The night sheet a notes page opens on, under the white bar: the accent rising from one corner, and the panes
 *  round its picture, clear of the words. */
export function NightSheet() {
  return (
    <div aria-hidden="true" className={`${s.sheet} bg-night`}>
      <div className={s.glow} />
      <PaneField tone="night" at={[100, 100]} drift={[-40, -45]} className="inset-x-0 bottom-0 h-56 md:h-96 lg:left-[58%] lg:h-full" />
    </div>
  );
}

/** Between the meta line's parts, where it is one line; on a phone, where it wraps, a gap parts them. */
const Dot = () => (
  <span aria-hidden="true" className="hidden md:inline">
    ·
  </span>
);

/**
 * A note's head: its question on the night sheet at the section step (the page-title step on phones), the standfirst and one meta line (topic,
 * published and reviewed dates, the byline and the way back to all notes), with the picture its card showed at the
 * right, half over the sheet's foot. Below 1024 the picture stands under the words at 3:2, over the foot as well.
 */
export function NoteHero({ note }: { note: Note }) {
  const hold = holdLines(note.phoneLines.title);
  const standHold = holdLines(note.phoneLines.standfirst);
  const metaHold = holdLines(note.phoneLines.meta);
  const still = "picture" in note.card ? note.card.picture : null;
  return (
    <header id="note-head" data-band="note-head" data-tone="night" aria-labelledby="note-heading" className="on-dark page-x relative isolate z-[1] mt-(--nav-h) text-white">
      <NightSheet />
      <Container className="relative grid pt-14 md:pt-20 lg:min-h-[29rem] lg:grid-cols-[minmax(0,1fr)_26.25rem] lg:gap-x-16 lg:pt-20">
        <div className="lg:self-center lg:pb-20">
          <h1 id="note-heading" className={`max-w-[42rem] text-balance text-h1 md:text-h2 ${hold.className}`} style={hold.style}>
            {note.title}
          </h1>
          <p className={`mt-5 max-w-[34rem] text-lead text-white/85 ${standHold.className}`} style={standHold.style}>
            {note.standfirst}
          </p>
          {/* A div, not a p: the site's measure caps a paragraph, and the meta line keeps to one line from 768.
              Below it the line holds the most rows it wraps to in the web font or a phone's fallback, so the
              font arriving moves nothing under it: its rows are 25px apart by their line height, with no
              gap, so the hold counts them in lines. */}
          <div className={`mt-6 flex flex-wrap items-center gap-x-4 text-small md:gap-x-2.5 leading-[1.5625rem] text-white/80 ${metaHold.className}`} style={metaHold.style}>
            <span className="font-medium text-white">{note.topic}</span>
            <Dot />
            <span>
              Published <time dateTime={note.published}>{noteDate(note.published)}</time>
            </span>
            <Dot />
            <span>
              Reviewed <time dateTime={note.reviewed}>{noteDate(note.reviewed)}</time>
            </span>
            <Dot />
            <span>{brand.name}</span>
            <Dot />
            <Link href="/notes" className="link">
              All notes
            </Link>
          </div>
        </div>
        <div className={`${s.plate} relative -mb-10 mt-10 lg:-mb-14 lg:mt-0 lg:self-end`}>
          {still ? (
            <Picture id={still.id} alt="" priority variant="note" rounded="none" aspect="1/1" aspectMd="3/2" aspectSm="3/2" position={still.square ?? still.position} positionMd={still.lead ?? still.position} sizes="(min-width: 1024px) 420px, 100vw" />
          ) : (
            <YearsPlate className="aspect-[3/2] lg:aspect-square" />
          )}
        </div>
      </Container>
    </header>
  );
}
