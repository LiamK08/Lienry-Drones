import Link from "next/link";
import { Fragment } from "react";
import { statById, type Text } from "@/content/notes";

/** A figure's place in its note's Sources list (1-based), by stat id. */
export type SourceIndex = (statId: string) => number;

/**
 * A figure's index: a small raised link to its Sources entry, named for assistive tech. It is a 24px box
 * hung from the top of the line (the digit at its top), not a sup, so it meets the 24px target size
 * without raising the line it sits in; its side margins give back the room its width takes.
 */
export function SourceMark({ n }: { n: number }) {
  return (
    <a href={`#source-${n}`} aria-label={`Source ${n}`} className="link-copy relative -mx-2 inline-flex h-6 min-w-6 justify-center align-top text-label leading-[1.1] tracking-normal">
      {n}
    </a>
  );
}

/**
 * A note's run of text: plain words, a cited figure (the stat's value exactly as stats.ts has it, held
 * on one line, then its index; marked data-stat, so check 47 can hold its sentence to the stat's label
 * or qualifiers), a stat's own label, or a link into the site (.link-copy, the link inside body copy).
 */
export function NoteText({ text, index }: { text: Text; index: SourceIndex }) {
  if (typeof text === "string") return <>{text}</>;
  return (
    <>
      {text.map((run, i) => {
        if (typeof run === "string") return <Fragment key={i}>{run}</Fragment>;
        if ("stat" in run)
          return (
            <span key={i} data-stat={run.stat} className="whitespace-nowrap">
              {statById(run.stat).value}
              <SourceMark n={index(run.stat)} />
            </span>
          );
        if ("label" in run) return <Fragment key={i}>{statById(run.label).label}</Fragment>;
        return (
          <Link key={i} href={run.href} className="link-copy">
            {run.text}
          </Link>
        );
      })}
    </>
  );
}
