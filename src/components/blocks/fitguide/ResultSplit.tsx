import { fitCheck } from "@/content/home";
import type { fitCheckPage } from "@/content/tools";
import { Band, Container } from "@/components/ui/Band";
import { SectionHead } from "@/components/ui/SectionHead";
import { all, gapsOf, night, scoreFor, verdictFor, zoneAnswer, type Answers } from "../fitcheck/model";
import { Gauge, Mark } from "../fitcheck/parts";
import { UpLink, type Back } from "./UpLink";
import styles from "./ResultSplit.module.css";

type Gives = (typeof fitCheckPage)["gives"];
type Row = Gives["rows"][number]["id"];

/** A part of the example with its row's number on its edge, so the picture reads against the list. */
function Part({ id, n, className = "", children }: { id: Row; n: number; className?: string; children: React.ReactNode }) {
  return (
    <div data-part={id} className={`relative ${styles.part} ${className}`}>
      <span className={`${styles.pin} absolute -left-10 top-0 flex size-7 items-center justify-center rounded-pill bg-white text-small font-semibold leading-none text-accent shadow-float sm:-left-[3.375rem] sm:size-8`}>{n}</span>
      {children}
    </div>
  );
}

/**
 * The result as the console above shows it, drawn from a made-up set of answers by the check's own sums
 * and the check's own parts, and tagged "Example" so nobody reads it as their own or a customer's.
 */
function ExampleResult({ gives }: { gives: Gives }) {
  const { panel } = fitCheck;
  const answers = gives.example.answers as Answers;
  const pct = scoreFor(answers);
  const verdict = verdictFor(answers);
  const n = (id: Row) => gives.rows.findIndex((r) => r.id === id) + 1;
  return (
    <div className={`${styles.card} on-dark relative w-full max-w-[29rem] rounded-panel bg-night pb-7 pl-11 pr-4 pt-6 text-white shadow-float sm:pb-9 sm:pl-16 sm:pr-9 sm:pt-8 lg:max-w-[31rem] forced-colors:border`}>
      <span className="absolute right-4 top-6 rounded-hard border border-white/30 px-2 py-0.5 text-[0.75rem] font-medium leading-[1.4] text-white sm:right-9 sm:top-9">{gives.example.tag}</span>
      <Part id="zone" n={n("zone")} className="pr-16">
        <p className={`font-display text-h3 leading-[1.1] ${night[zoneAnswer[verdict.zone]].text}`}>{verdict.title}</p>
      </Part>
      <Part id="score" n={n("score")} className="mt-6">
        <p className="flex items-baseline gap-2">
          <span className="font-display text-[5.5rem] leading-[0.8] tracking-[-0.05em] tabular-nums sm:text-[6.5rem]">{pct}</span>
          <span className="text-body leading-none text-fg-muted">{panel.outOf}</span>
        </p>
        <Gauge pct={pct} zone={verdict.zone} className="mt-7" />
      </Part>
      <Part id="points" n={n("points")} className="mt-7">
        <p className="text-small font-medium">{panel.gaps}</p>
        <ul className="mt-2 grid gap-1.5">
          {gapsOf(answers).map((q) => (
            <li key={q.id} className="flex items-start gap-2.5 text-small leading-[1.45]">
              <Mark answer={answers[q.id]} className={`mt-[0.1875rem] size-3.5 shrink-0 ${night[answers[q.id]].text}`} />
              {q.gap}
            </li>
          ))}
        </ul>
      </Part>
      <Part id="answers" n={n("answers")} className="mt-7">
        <p className="text-small font-medium">{panel.record}</p>
        <ul className="mt-3 flex max-w-[22rem] justify-between gap-1">
          {all.map((q, i) => {
            const ink = night[answers[q.id]];
            return (
              <li key={q.id} className={`relative flex h-9 w-8 items-start justify-center rounded-pill border-[1.5px] bg-ink-raised pt-1 text-small sm:pt-0 sm:items-center font-semibold tabular-nums sm:size-11 ${ink.text} ${ink.edge}`}>
                {i + 1}
                <span className={`absolute -bottom-2 left-1/2 flex size-[1.125rem] -translate-x-1/2 items-center justify-center rounded-pill text-night ring-2 ring-night ${ink.fill}`}>
                  <Mark answer={answers[q.id]} />
                </span>
              </li>
            );
          })}
        </ul>
      </Part>
      <Part id="next" n={n("next")} className="mt-9">
        <p className="flex h-11 w-fit items-center gap-2.5 whitespace-nowrap rounded-pill bg-white pl-1.5 pr-4 text-small font-medium text-ink sm:h-12 sm:gap-3 sm:pr-5 sm:text-body">
          <span className="flex size-8 items-center justify-center rounded-pill bg-accent text-white sm:size-9">
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </span>
          {panel.action.label}
        </p>
      </Part>
    </div>
  );
}

/**
 * What the result gives you, under the check (/fit-check). On white: from 1024 the heading, its lead and
 * five numbered rows (one per part of the result) take the rail's first five columns, and the result itself
 * the last seven, on the accent-to-glass ground with the same five numbers on its edge; below 1024 it
 * follows the rows. Pointing at a row dims the other parts of the picture, so the row shows where it is
 * (CSS alone, colour and opacity only). The picture is hidden from assistive technology: the rows say it.
 */
export function ResultSplit({ id, gives, back }: { id: string; gives: Gives; back: Back }) {
  return (
    <Band id={id} tone="plaster" labelledBy={`${id}-heading`}>
      <Container className={`${styles.split} grid gap-12 lg:grid-12 lg:gap-y-0`}>
        <div data-col className="lg:col-span-5">
          <SectionHead id={`${id}-heading`} layout="stack" size="h2s" headline={gives.headline} emphasis={gives.emphasis} intro={gives.lead} />
          <ol className="mt-8 border-b border-line lg:mt-10">
            {gives.rows.map((row, i) => (
              <li key={row.id} data-row={row.id} className="flex gap-4 border-t border-line py-5 sm:gap-5">
                <span className={`${styles.disc} flex size-7 shrink-0 items-center justify-center rounded-pill bg-tint text-small font-semibold leading-none text-accent tabular-nums`}>{i + 1}</span>
                <div>
                  <h3 className="font-display text-row leading-[1.2] text-ink">{row.title}</h3>
                  <p className="mt-1.5 text-body text-fg-muted">{row.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <UpLink back={back} className="mt-4" />
        </div>
        <div data-col aria-hidden="true" className="ground-glass relative flex items-center justify-center overflow-hidden rounded-panel px-4 py-8 sm:px-10 sm:py-16 lg:col-span-7 lg:col-start-6 lg:ml-6 lg:min-h-[44rem] lg:py-10">
          <span className={styles.glow} />
          <ExampleResult gives={gives} />
        </div>
      </Container>
    </Band>
  );
}
