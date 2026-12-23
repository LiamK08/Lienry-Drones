import type { ReactNode } from "react";
import { citedStats, notesIndex, type Note, type NoteBlock } from "@/content/notes";
import { brand, siteUrl } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { FaqRows } from "@/components/blocks/FaqRows";
import { MoreNotes } from "@/components/notes/MoreNotes";
import { asks, NoteAsk } from "@/components/notes/NoteAsk";
import { NoteAside } from "@/components/notes/NoteAside";
import { NoteHero } from "@/components/notes/NoteHero";
import { NoteFigures, NoteInShort, NoteQuote, NoteSection, NoteSources, noteProse } from "@/components/notes/NoteParts";
import { NoteSteps } from "@/components/notes/NoteSteps";
import { NoteTable } from "@/components/notes/NoteTable";
import { NoteText, type SourceIndex } from "@/components/notes/NoteText";
import { StudyFigure } from "@/components/notes/StudyFigure";
import { YearsTool } from "@/components/notes/YearsTool";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";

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
    case "years":
      return <YearsTool />;
    case "table":
      if (block.as === "steps") return <NoteSteps id={id} caption={block.caption} rows={block.rows} source={block.source} index={index} />;
      return <NoteTable id={id} caption={block.caption} head={block.head} rows={block.rows} source={block.source} index={index} />;
  }
}

/**
 * A section's blocks in order. A paragraph and the cited summary it introduces make one row, with the figure drawn
 * and set large beside them from 1200 (under them below); everything else runs down the column.
 */
function Blocks({ blocks, index, id }: { blocks: readonly NoteBlock[]; index: SourceIndex; id: string }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const next = blocks[i + 1];
    if (next?.kind === "quote") {
      const at = i++;
      // The paragraphs that carry on from the summary stay beside its figure too.
      const more: NoteBlock[] = [];
      while (blocks[i + 1]?.kind === "p" && blocks[i + 2]?.kind !== "quote") more.push(blocks[++i]);
      out.push(
        <div key={at} className="my-12 grid gap-x-16 gap-y-7 first:mt-0 last:mb-0 min-[75rem]:grid-cols-[minmax(0,1fr)_17.625rem] min-[75rem]:items-start">
          <div>
            <Block block={b} index={index} id={id} />
            <Block block={next} index={index} id={id} />
            {more.map((m, k) => (
              <div key={k} className="mt-7">
                <Block block={m} index={index} id={id} />
              </div>
            ))}
          </div>
          <StudyFigure stat={next.stat} index={index} />
        </div>,
      );
    } else out.push(<Block key={i} block={b} index={index} id={`${id}-table-${i}`} />);
  }
  return out;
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

/** The small night card under the contents: one place to go from this note, in a line and a pill. */
function AsideAsk({ note }: { note: Note }) {
  const a = note.aside === "solar" ? { title: "How the design washes a solar panel", action: { label: "See the solar page", href: "/solar" } } : asks[note.ask];
  return (
    <div className="on-dark ground-deep rounded-card p-5 text-white">
      <p className="text-balance font-display text-row">{a.title}</p>
      <Button href={a.action.href} variant="secondary" className="mt-4">
        {a.action.label}
      </Button>
    </div>
  );
}

/**
 * A note (/notes/[slug]): its head on a night sheet (NoteHero), then the note on the white band's 12 columns. From
 * 1024 the contents take columns 1-3, sticky under the bar with one small ask below them (NoteAside), and the note
 * takes 4-12: its words hold the reading measure, and its panels, tables and drawings use the whole nine. In short
 * comes first, then the question-led sections, the questions in FaqRows (each row its own address, #faq-<id>), what
 * we do not know yet, and Sources, last in the contents; then the ask. Below 1024 the contents are hidden and the
 * note reads straight down. After it, the other notes on the mist band and the closing panel.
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
  return (
    <>
      <NoteHero note={note} />
      <Band id="note" tone="plaster" pad="none" labelledBy="note-heading" className="pb-(--section-y) pt-24 lg:pt-[8.5rem]">
        <Container className="lg:grid-12">
          <NoteAside items={toc} className="lg:col-span-3">
            <AsideAsk note={note} />
          </NoteAside>
          <div data-prose="" className="min-w-0 lg:col-span-9 lg:col-start-4">
            <NoteInShort items={note.inShort} index={index} />
            <div className="mt-16 md:mt-20">
              {note.sections.map((s) => (
                <NoteSection key={s.id} id={s.id} title={s.title}>
                  <Blocks blocks={s.blocks} index={index} id={s.id} />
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
