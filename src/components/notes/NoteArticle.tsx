import Link from "next/link";
import { citedStats, noteDate, notesIndex, type Note, type NoteBlock } from "@/content/notes";
import { brand, siteUrl } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqRows } from "@/components/blocks/FaqRows";
import { LegalToc } from "@/components/blocks/LegalToc";
import { holdLines } from "@/components/blocks/holdLines";
import { MoreNotes } from "@/components/notes/MoreNotes";
import { NoteAsk } from "@/components/notes/NoteAsk";
import { NoteFigures, NoteInShort, NoteQuote, NoteSection, NoteSources, noteProse } from "@/components/notes/NoteParts";
import { NoteTable } from "@/components/notes/NoteTable";
import { NoteText, type SourceIndex } from "@/components/notes/NoteText";
import { Band, Container } from "@/components/ui/Band";

function Block({ block, index, id }: { block: NoteBlock; index: SourceIndex; id: string }) {
  switch (block.kind) {
    case "p":
      return (
        <p className={`mt-5 first:mt-0 ${noteProse}`}>
          <NoteText text={block.text} index={index} />
        </p>
      );
    case "list":
      return (
        <ul className={`mt-5 list-disc space-y-3 pl-5 marker:text-fg-muted first:mt-0 ${noteProse}`}>
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              <NoteText text={item} index={index} />
            </li>
          ))}
        </ul>
      );
    case "quote":
      return <NoteQuote stat={block.stat} index={index} />;
    case "figures":
      return <NoteFigures stats={block.stats} index={index} />;
    case "table":
      return <NoteTable id={id} caption={block.caption} head={block.head} rows={block.rows} source={block.source} index={index} />;
  }
}

/** Article JSON-LD with honest fields only: what the note is, who wrote it, when, and what it cites. */
function ArticleJsonLd({ note, citations }: { note: Note; citations: { name: string; url: string }[] }) {
  const org = { "@type": "Organization", name: brand.name, url: siteUrl };
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: note.title,
    description: note.summary,
    datePublished: note.published,
    dateModified: note.reviewed,
    inLanguage: "en-AU",
    mainEntityOfPage: `${siteUrl}/notes/${note.slug}`,
    image: `${siteUrl}/og.png`,
    author: org,
    publisher: { ...org, logo: { "@type": "ImageObject", url: `${siteUrl}/icon-512.png` } },
    isAccessibleForFree: true,
    citation: citations.map((c) => ({ "@type": "CreativeWork", name: c.name, url: c.url })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

/**
 * A note (/notes/[slug]) on the white band's 12 columns. From 1024 the contents take columns 1-3,
 * sticky under the bar (LegalToc, the section in view marked), and the note takes 4-10: the h1 at the
 * page-title step, the standfirst, one meta line (topic, published and reviewed dates, the byline and
 * the way back to all notes), then the body: In short, the question-led sections, the questions in
 * FaqRows (each row its own address, #faq-<id>), what we do not know yet, and Sources, last in the
 * contents; then the ask. Below 1024 the contents are hidden and the note reads straight down. After it,
 * the other notes on the mist band and the closing panel.
 */
export function NoteArticle({ note }: { note: Note }) {
  const stats = citedStats(note);
  const index: SourceIndex = (id) => stats.findIndex((s) => s.id === id) + 1;
  const toc = [
    { id: "in-short", title: "In short" },
    ...note.sections.map(({ id, title }) => ({ id, title })),
    { id: "questions", title: "Questions" },
    { id: "unknowns", title: "What we do not know yet" },
    { id: "sources", title: "Sources" },
  ];
  const hold = holdLines(note.phoneLines.title);
  const standHold = holdLines(note.phoneLines.standfirst);
  const metaHold = holdLines(note.phoneLines.meta);
  return (
    <>
      <Band id="note" tone="plaster" pad="hero" labelledBy="note-heading">
        <Container className="lg:grid-12">
          <LegalToc items={toc} className="lg:col-span-3 lg:row-span-2 lg:row-start-1" />
          <header className="lg:col-span-7 lg:col-start-4 lg:row-start-1">
            <h1 id="note-heading" className={`text-balance text-h1 ${hold.className}`} style={hold.style}>
              {note.title}
            </h1>
            <p className={`mt-4 max-w-prose text-lead text-fg-muted ${standHold.className}`} style={standHold.style}>
              {note.standfirst}
            </p>
            {/* A div, not a p: the site's measure caps a paragraph, and the meta line keeps to one line from 768.
                Below it the line holds the most rows it wraps to in the web font or a phone's fallback, so the
                font arriving moves nothing under it: its rows are 25px apart by their line height, with no
                gap, so the hold counts them in lines. */}
            <div className={`mt-5 flex flex-wrap items-center gap-x-2.5 text-small leading-[1.5625rem] text-fg-muted ${metaHold.className}`} style={metaHold.style}>
              <span className="font-medium text-fg">{note.topic}</span>
              <span aria-hidden="true">·</span>
              <span>
                Published <time dateTime={note.published}>{noteDate(note.published)}</time>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Reviewed <time dateTime={note.reviewed}>{noteDate(note.reviewed)}</time>
              </span>
              <span aria-hidden="true">·</span>
              <span>{brand.name}</span>
              <span aria-hidden="true">·</span>
              <Link href="/notes" className="link">
                All notes
              </Link>
            </div>
          </header>
          <div data-prose="" className="mt-10 min-w-0 lg:col-span-7 lg:col-start-4 lg:row-start-2 lg:mt-12">
            <NoteInShort items={note.inShort} index={index} />
            <div className="mt-14 md:mt-16">
              {note.sections.map((s) => (
                <NoteSection key={s.id} id={s.id} title={s.title}>
                  {s.blocks.map((b, i) => (
                    <Block key={i} block={b} index={index} id={`${s.id}-table-${i}`} />
                  ))}
                </NoteSection>
              ))}
              <NoteSection id="questions" title="Questions">
                <FaqRows id="faq" items={note.faq} />
              </NoteSection>
              <NoteSection id="unknowns" title="What we do not know yet">
                <ul className={`list-disc space-y-3 pl-5 marker:text-fg-muted ${noteProse}`}>
                  {note.unknowns.map((u, i) => (
                    <li key={i} className="pl-1">
                      <NoteText text={u} index={index} />
                    </li>
                  ))}
                </ul>
              </NoteSection>
              <NoteSources note={note} stats={stats} />
            </div>
            <NoteAsk tool={note.ask} />
          </div>
        </Container>
      </Band>
      <MoreNotes current={note} />
      <AccentPanel id="closing" headline={notesIndex.close.headline} action={notesIndex.close.action} secondary={notesIndex.close.secondary} />
      <ArticleJsonLd note={note} citations={stats.map((s) => ({ name: s.source, url: s.sourceUrl }))} />
    </>
  );
}
