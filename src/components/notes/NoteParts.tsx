import Link from "next/link";
import type { ReactNode } from "react";
import type { Note } from "@/content/notes";
import { statById } from "@/content/notes";
import { CITED_NOTE } from "@/components/sections/StatBand";
import { NoteText, SourceMark, type SourceIndex } from "@/components/notes/NoteText";
import { TextLink } from "@/components/ui/TextLink";

/** A note's body copy: 17px at 1.7 in ink, held to the site's measure (max-w-prose). */
export const noteProse = "max-w-prose text-[1.0625rem] leading-[1.7] text-fg";

/** A section of a note: its h2 (a fragment target, so it takes focus when the contents jump to it), then its blocks. */
export function NoteSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-14 first:mt-0 md:mt-16">
      <h2 id={id} tabIndex={-1} className="scroll-mt-28 text-balance text-h3">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/**
 * "In short": the note's answer first, on a mist paper card with the card corners. Each line opens on a
 * bold lead-in; every line is backed further down by a cited figure or a design-intent line.
 */
export function NoteInShort({ items, index }: { items: Note["inShort"]; index: SourceIndex }) {
  return (
    <section aria-labelledby="in-short" className="rounded-card bg-paper p-6 md:p-8">
      <h2 id="in-short" tabIndex={-1} className="scroll-mt-28 text-h3">
        In short
      </h2>
      <ul className="mt-4 border-t border-line">
        {items.map((it) => (
          <li key={it.lead} className="border-b border-line py-3.5 text-body leading-[1.6] text-fg last:border-b-0 last:pb-0">
            <strong className="font-semibold">{it.lead}:</strong> <NoteText text={it.text} index={index} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * A stat's detail behind an accent rule, with its index and its source under it: a cited summary in
 * stats.ts's words, so it is not marked up as the source's own words (no blockquote).
 */
export function NoteQuote({ stat, index }: { stat: string; index: SourceIndex }) {
  const s = statById(stat);
  return (
    <figure className="my-6 border-l-2 border-accent pl-5">
      <div className={noteProse}>
        <p>
          {s.detail}
          <SourceMark n={index(stat)} />
        </p>
      </div>
      <figcaption className="mt-2 max-w-prose text-caption text-fg-muted">{s.source}</figcaption>
    </figure>
  );
}

/**
 * Key figures as FiguresPanel sets them: on a mist paper card, side by side from 640 with a rule
 * between; each the numeral (Inter light), its label, and its source line with the note's own index
 * and a link to the primary source (new tab). The Sources section carries the cited note.
 */
export function NoteFigures({ stats, index }: { stats: readonly string[]; index: SourceIndex }) {
  return (
    <div className="my-8 rounded-card bg-paper px-6 py-8 md:px-10 md:py-10">
      <ul className="grid gap-8 sm:grid-cols-2 sm:gap-0">
        {stats.map((id, i) => {
          const s = statById(id);
          return (
            <li key={id} className={i ? "border-t border-line pt-8 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-8" : "sm:pr-8"}>
              <p data-stat={id} className="numeral text-[clamp(2.75rem,1.5rem+3vw,3.5rem)] text-fg">
                {s.value}
              </p>
              <p className="mt-4 text-body leading-[1.5] text-fg">{s.label}</p>
              <p className="mt-3 text-caption text-fg-muted">
                <sup data-source-index className="mr-2 text-label">{index(id)}</sup>
                {/* The source as its own unit, so check 47 matches it whole against stats.ts. */}
                <cite className="not-italic">{s.source}</cite>.{" "}
                <TextLink external href={s.sourceUrl}>
                  Source
                </TextLink>
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Sources, last in the contents: an ordered list rendering each cited stat's source exactly as stats.ts
 * has it, linked to its primary source (new tab); its positions are the figures' indices. Then the Lienry
 * pages the note draws on, and one muted closing line: the cited note where the note has figures, and
 * that it is general information about a concept-stage system.
 */
export function NoteSources({ note, stats }: { note: Note; stats: ReturnType<typeof statById>[] }) {
  return (
    <NoteSection id="sources" title="Sources">
      {stats.length ? (
        <ol className={`list-decimal space-y-2 pl-5 marker:text-fg-muted ${noteProse}`}>
          {stats.map((s, i) => (
            <li key={s.id} id={`source-${i + 1}`} tabIndex={-1} className="scroll-mt-28 pl-1">
              <a href={s.sourceUrl} target="_blank" rel="noreferrer noopener" className="link-copy">
                {s.source}
                <span className="sr-only">, opens in a new tab</span>
              </a>
            </li>
          ))}
        </ol>
      ) : (
        <p className={noteProse}>This note describes Lienry&rsquo;s own design and tools, so its sources are our own pages.</p>
      )}
      <p className={`mt-5 ${noteProse}`}>
        On this site:{" "}
        {note.onSite.map((l, i) => (
          <span key={l.href}>
            {i ? ", " : null}
            {/* A block with room above and below, so lines that wrap keep their 24px targets apart. */}
            <Link href={l.href} className="link-copy inline-block py-1">
              {l.label}
            </Link>
          </span>
        ))}
        {/* A full stop, unless the last label ends its own sentence ("Is your building a fit?"). */}
        {/[.?!]$/.test(note.onSite.at(-1)?.label ?? "") ? null : "."}
      </p>
      <p className="mt-6 max-w-prose text-small leading-[1.6] text-fg-muted">
        {stats.length ? `${CITED_NOTE} ` : null}
        This note is general information. Lienry is at concept stage, and nothing described in it is in service.
      </p>
    </NoteSection>
  );
}
