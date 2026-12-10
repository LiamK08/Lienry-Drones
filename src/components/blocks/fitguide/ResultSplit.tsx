import { fitCheck } from "@/content/home";
import type { fitCheckPage } from "@/content/tools";
import { Band, Container } from "@/components/ui/Band";
import { SectionHead } from "@/components/ui/SectionHead";
import { all, chosen, gapsOf, labelOf, scoreFor, verdictFor, zoneTone, type Answers } from "../fitcheck/model";
import { GapRow, ZoneBar } from "../fitcheck/parts";
import { UpLink, type Back } from "./UpLink";

type Gives = (typeof fitCheckPage)["gives"];

/**
 * A sheet's paper: white, the card radius and a soft slate shadow, so it lifts off the tinted panel. Forced
 * colours drop the ground and the shadow, so there the sheet keeps a 1px edge.
 */
const sheet = "on-light relative rounded-card bg-white p-4 text-ink shadow-[0_18px_44px_-20px_color-mix(in_srgb,var(--color-night)_30%,transparent)] forced-colors:outline forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText] sm:p-5 lg:p-6";

/** The sheet's name and its "Example" tag, so nobody reads it as their own result or a customer's. */
function SheetHead({ label, tag }: { label: string; tag: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-small font-medium text-ink">{label}</p>
      <span className="rounded-hard border border-hairline px-2 py-0.5 text-[0.75rem] font-medium leading-[1.4] text-muted">{tag}</span>
    </div>
  );
}

/**
 * The back sheet: the statements, each with its tagged answer, as the result lists them (the first four
 * below 768, all seven from 768), over an empty foot that the front sheet covers, so it never cuts a row.
 */
function AnswersSheet({ tag, answers, className }: { tag: string; answers: Answers; className: string }) {
  return (
    <div className={`${sheet} ${className}`}>
      <SheetHead label={fitCheck.panel.record} tag={tag} />
      <ol className="mt-2">
        {all.map((q, i) => (
          <li key={q.id} className={`flex items-center gap-2.5 border-b border-line py-2 last:border-b-0 max-md:nth-4:border-b-0 lg:py-2.5 ${i >= 4 ? "max-md:hidden" : ""}`}>
            <span className="w-4 shrink-0 self-start text-[0.75rem] leading-[1.45] text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1 text-[0.75rem] leading-[1.45] text-pretty sm:text-caption lg:text-small">{q.text}</span>
            <span className={`inline-flex h-6 shrink-0 items-center rounded-hard border px-2 text-[0.75rem] ${chosen(answers[q.id])}`}>{labelOf(answers[q.id])}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The front sheet: the score, its zone, the three-zone bar and the points to talk through, by the check's own sums. */
function ScoreSheet({ tag, answers, className }: { tag: string; answers: Answers; className: string }) {
  const pct = scoreFor(answers);
  const verdict = verdictFor(answers);
  return (
    <div className={`${sheet} ${className}`}>
      <SheetHead label={fitCheck.panel.label} tag={tag} />
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3">
        <p className="flex items-baseline gap-1.5">
          <span className="text-[2.5rem] font-light leading-none tracking-[-0.04em] tabular-nums sm:text-[3rem]">{pct}</span>
          <span className="text-small leading-none text-muted">{fitCheck.panel.outOf}</span>
        </p>
        <p className={`font-display text-[1.125rem] leading-[1.25] sm:text-[1.25rem] ${zoneTone[verdict.zone].text}`}>{verdict.title}</p>
      </div>
      <ZoneBar pct={pct} zone={verdict.zone} done labels={false} className="mt-4" />
      <p className="mt-4 text-caption font-medium text-ink">{fitCheck.panel.gaps}</p>
      <ul className="mt-1 border-t border-line">
        {gapsOf(answers).map((q) => (
          <GapRow key={q.id} q={q} no={answers[q.id] === "no"} still />
        ))}
      </ul>
    </div>
  );
}

/**
 * What the result gives you, under the check (/fit-check). On white: from 1024 the heading, its lead and
 * five numbered hairline rows (one per part of the result sheet) take the rail's first five columns, and
 * a pale glass-blue panel takes the last six; below 1024 the panel follows the rows. The panel holds two
 * copies of an example result drawn in code from the check's own parts, tilted -6 and +3 degrees: the
 * answers behind, the score in front, each tagged "Example". They are decoration: hidden from assistive
 * technology (the rows say the same), still, with no hover and no reveal. The column ends on the way
 * back up to the check.
 */
export function ResultSplit({ id, gives, back }: { id: string; gives: Gives; back: Back }) {
  const answers = gives.example.answers as Answers;
  return (
    <Band id={id} tone="plaster" labelledBy={`${id}-heading`}>
      <Container className="grid gap-12 lg:grid-12 lg:gap-y-0">
        <div data-col className="lg:col-span-5">
          <SectionHead id={`${id}-heading`} layout="stack" size="h2s" headline={gives.headline} emphasis={gives.emphasis} intro={gives.lead} />
          <ol className="mt-8 border-b border-line lg:mt-10">
            {gives.rows.map((row, i) => (
              <li key={row.id} className="flex gap-4 border-t border-line py-5 sm:gap-6">
                <span className="w-6 shrink-0 pt-[0.3rem] text-[0.75rem] font-medium leading-[1.4] tracking-[0.02em] text-accent tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-display text-row leading-[1.2] text-ink">{row.title}</h3>
                  <p className="mt-1.5 text-body text-fg-muted">{row.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <UpLink back={back} className="mt-4" />
        </div>
        {/* The two sheets overlap in flow, centred in the panel: the answers to the left, the score over
            their empty foot to the right (never over a row, so no statement is cut), the answers' foot
            kept deeper than the overlap plus both tilts. From 1024 they fill the panel beside the rows,
            so neither column ends far above the other (check 2). */}
        <div data-col aria-hidden="true" className="flex flex-col justify-center overflow-hidden rounded-panel bg-tint px-[6%] py-10 sm:py-14 lg:col-span-6 lg:col-start-7 lg:min-h-[36rem] lg:py-10">
          <AnswersSheet tag={gives.example.tag} answers={answers} className="w-[84%] -rotate-6 pb-16 sm:w-[68%] sm:pb-16 lg:w-[70%] lg:pb-16" />
          <ScoreSheet tag={gives.example.tag} answers={answers} className="-mt-10 w-[80%] self-end rotate-3 sm:w-[60%] lg:w-[66%]" />
        </div>
      </Container>
    </Band>
  );
}
