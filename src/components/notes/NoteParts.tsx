import Link from "next/link";
import type { ReactNode } from "react";
import type { Note } from "@/content/notes";
import { statById } from "@/content/notes";
import { CITED_NOTE } from "@/components/sections/StatBand";
import { NoteText, SourceMark, type SourceIndex } from "@/components/notes/NoteText";
import { PaneField } from "@/components/ui/PaneField";
import { TextLink } from "@/components/ui/TextLink";

/** A note's body copy: 18px at 1.65 in ink (17 on phones), held to the site's measure (max-w-prose). */
export const noteProse = "max-w-prose text-pretty text-[1.0625rem] leading-[1.65] text-fg md:text-[1.125rem]";

/** A section of a note: its h2 (a fragment target, so it takes focus when the contents jump to it), then its blocks. */
export function NoteSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-16 first:mt-0 md:mt-24">
      <h2 id={id} tabIndex={-1} className="scroll-mt-28 max-w-[40rem] text-balance text-h3">
        {title}
      </h2>
      <div className="mt-5 md:mt-6">{children}</div>
    </section>
  );
}

/**
 * "In short": the note's answer first, on a pale glass-blue panel across the note's width. Each line's lead stands
 * at its left and its words beside it from 768, so the leads alone read down as the answer; every line is backed
 * further down by a cited figure or a design-intent line.
 */
export function NoteInShort({ items, index }: { items: Note["inShort"]; index: SourceIndex }) {
  return (
    <section aria-labelledby="in-short" className="rounded-panel bg-tint px-6 py-7 md:px-10 md:py-10">
      <h2 id="in-short" tabIndex={-1} className="scroll-mt-28 text-h2s">
        In short
      </h2>
      <ul className="mt-5 md:mt-7">
        {items.map((it) => (
          <li key={it.lead} className="grid gap-x-8 gap-y-1.5 border-t border-hairline py-5 text-body leading-[1.65] text-fg last:pb-0 md:grid-cols-[14.5rem_minmax(0,1fr)]">
            <strong className="font-display text-row font-normal leading-[1.3]">
              {it.lead}
              <span className="sr-only">:</span>
            </strong>{" "}
            <span className="max-w-[34rem] text-pretty">
              <NoteText text={it.text} index={index} />
            </span>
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
    <figure className="mt-6 border-l-2 border-accent pl-5 md:pl-6">
      <div className={noteProse}>
        <p>
          {s.detail}
          <SourceMark n={index(stat)} />
        </p>
      </div>
      <figcaption className="mt-3 max-w-prose text-small leading-[1.5] text-fg-muted">{s.source}</figcaption>
    </figure>
  );
}

/**
 * Two figures that stand side by side and are not to be combined: on the night panel, each numeral over its label
 * and its source line (the note's own index and a link to the primary source, new tab), with the times sign between
 * them struck out. The Sources section carries the cited note.
 */
export function NoteFigures({ stats, index }: { stats: readonly string[]; index: SourceIndex }) {
  return (
    <div className="on-dark ground-deep relative isolate my-10 overflow-hidden rounded-panel px-6 py-9 text-white md:px-10 md:py-12">
      <PaneField tone="night" className="inset-0 -z-10" />
      <ul className="relative grid gap-y-20 md:grid-cols-2 md:gap-x-28 md:gap-y-0">
        {stats.map((id, i) => {
          const s = statById(id);
          return (
            <li key={id} className="relative">
              {i ? (
                <span aria-hidden="true" className="absolute -top-[3.875rem] left-0 md:-left-14 md:top-1 md:-translate-x-1/2">
                  <svg viewBox="0 0 44 44" className="size-11 text-accent-on-dark" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                    <circle cx="22" cy="22" r="20" />
                    <path d="m16 16 12 12M28 16 16 28" strokeOpacity=".65" />
                    <path d="M7.900 36.100 36.100 7.900" stroke="var(--color-white)" strokeWidth="2" />
                  </svg>
                </span>
              ) : null}
              <p data-stat={id} className="numeral text-[clamp(3.25rem,2rem+3.5vw,4.5rem)] text-white">
                {s.value}
              </p>
              <p className="mt-4 text-body leading-[1.5] text-white">{s.label}</p>
              <p className="mt-3 text-small text-white/80">
                <sup data-source-index className="mr-2 text-label">
                  {index(id)}
                </sup>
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
