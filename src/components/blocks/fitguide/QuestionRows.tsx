import type { fitCheckPage } from "@/content/tools";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { SectionHead } from "@/components/ui/SectionHead";
import { all } from "../fitcheck/model";
import { UpLink, type Back } from "./UpLink";

type Checks = (typeof fitCheckPage)["checks"];

/**
 * What each question checks, under the result split (/fit-check), on the mist band. From 1024 the
 * heading, its paragraph, the onward links and the way back up to the check take the rail's first four
 * columns, and seven numbered hairline rows the last seven; below 1024 the rows follow. Each row is one
 * of the check's statements, in its order: a short title, what a Yes means and its weight (from the
 * check's own sums), and a small tag at the hard radius: the design need it tests for the building's
 * three, otherwise the point it raises when it is not a Yes. No reveal, no hover but the links'.
 */
export function QuestionRows({ id, checks, back }: { id: string; checks: Checks; back: Back }) {
  return (
    <Band id={id} tone="mist" labelledBy={`${id}-heading`}>
      <Container className="grid gap-10 lg:grid-12 lg:gap-y-0">
        {/* From 1024 the text column holds under the bar while the seven rows pass beside it (CLAUDE.md's
            sticky rule: a block holding a heading, under the header), so the long list never leaves it as
            a bare column. */}
        <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:col-span-4 lg:self-start">
          <SectionHead id={`${id}-heading`} layout="stack" size="h2s" headline={checks.headline} intro={checks.body} />
          <ul className="mt-5 flex flex-col items-start">
            {checks.links.map((l) => (
              <li key={l.href}>
                <Button href={l.href} variant="tertiary" arrow>
                  {l.label}
                </Button>
              </li>
            ))}
          </ul>
          <UpLink back={back} className="mt-3" />
        </div>
        <ol className="border-b border-line lg:col-span-7 lg:col-start-6">
          {checks.rows.map((row, i) => {
            const q = all.find((x) => x.id === row.id);
            if (!q) return null;
            const need = "need" in row ? row.need : undefined;
            return (
              <li key={row.id} className="flex gap-4 border-t border-line py-6 sm:gap-6">
                <span className="w-6 shrink-0 pt-[0.3rem] text-[0.75rem] font-medium leading-[1.4] tracking-[0.02em] text-accent tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="font-display text-[1.125rem] leading-[1.2] tracking-[-0.01em] text-ink md:text-[1.25rem]">{row.title}</h3>
                    <span className="text-caption text-muted tabular-nums">{checks.weight.replace("{n}", String(q.weight))}</span>
                  </div>
                  <p className="mt-1.5 text-body text-fg-muted">{row.yes}</p>
                  {/* Set as one line of text, so a long tag wraps as a sentence on a phone. */}
                  <p className="mt-3 w-fit rounded-hard border border-line bg-white px-2.5 py-1 text-small text-ink">
                    <span className="font-medium text-accent">{need ? checks.need : checks.otherwise}:</span> {need ?? q.gap}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </Band>
  );
}
