"use client";

import { useState, type RefObject } from "react";
import { fitCheck } from "@/content/home";
import { Button } from "@/components/ui/Button";
import styles from "./FitCheck.module.css";
import { all, labelOf, night, zoneAnswer, type Answers, type Question, type Verdict } from "./model";
import { Gauge, Mark } from "./parts";

const { panel } = fitCheck;

export type ResultProps = {
  shown: number;
  pct: number;
  verdict: Verdict;
  gaps: Question[];
  answers: Answers;
  /** The statement whose answer is under the pointer or the focus: its part of the drawing stands out. */
  onLight: (id: string | undefined) => void;
  onEdit: (step: number) => void;
  onSend: () => void;
  onRestart: () => void;
  focusRef: RefObject<HTMLDivElement | null>;
};

/**
 * The result, where the statements stood and no taller: the verdict as the heading, the score once and large
 * over its three zones, up to three points to talk through (the Nos first, then the Partlys) or a clear line,
 * and the seven answers as numbered discs in their own tones, each with its mark. A disc opens its statement
 * again, and the score recounts on the way back. Then the primary action, and the send form in this same place.
 */
export function Result({ shown, pct, verdict, gaps, answers, onLight, onEdit, onSend, onRestart, focusRef }: ResultProps) {
  const [over, setOver] = useState<number | null>(null);
  const point = (i: number | null) => {
    setOver(i);
    onLight(i === null ? undefined : all[i].id);
  };
  const said = over === null ? null : answers[all[over].id];
  return (
    <div className={`${styles.riseIn} flex grow flex-col`}>
      <div ref={focusRef} tabIndex={-1} className="focus-visible:outline-none">
        <p className={`font-display text-h2s ${night[zoneAnswer[verdict.zone]].text}`}>{verdict.title}</p>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
          <p className="flex shrink-0 items-baseline gap-2 text-white">
            <span className="font-display text-[6.5rem] leading-[0.8] tracking-[-0.05em] tabular-nums">{shown}</span>
            <span className="text-body leading-none text-fg-muted">{panel.outOf}</span>
          </p>
          <p className="max-w-[26rem] text-body leading-[1.45] text-balance text-white lg:max-w-[12rem] lg:text-small xl:max-w-[17rem] xl:text-body">{verdict.body}</p>
        </div>
        <Gauge pct={pct} zone={verdict.zone} className="mt-7" />
      </div>

      <div className="mt-6 lg:mt-5">
        {gaps.length ? (
          <>
            <p className="text-small font-medium text-white">{panel.gaps}</p>
            <ul className="mt-1.5 grid gap-1">
              {gaps.map((q) => {
                const a = answers[q.id];
                return (
                  <li key={q.id} className="flex items-start gap-2.5 text-small leading-[1.45] text-white">
                    <Mark answer={a} className={`mt-[0.1875rem] size-3.5 shrink-0 ${night[a].text}`} />
                    <span>
                      <span className="sr-only">{labelOf(a)}: </span>
                      {q.gap}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="flex max-w-[26rem] items-start gap-3 text-body leading-[1.45] text-pretty text-white">
            <Mark answer="yes" className="mt-0.5 size-5 shrink-0 text-accent-on-dark" />
            {panel.clear}
          </p>
        )}
      </div>

      <div className="mt-6 lg:mt-auto">
        <p className="text-small text-fg-muted" aria-hidden="true">
          {over !== null && said ? (
            <span className="text-white">{all[over].replies[said]}</span>
          ) : (
            <>
              <span className="font-medium text-white">{panel.record}.</span> {panel.change}
            </>
          )}
        </p>
        <ul aria-label={panel.record} className="mt-2 flex max-w-[24rem] lg:gap-2.5" onPointerLeave={() => point(null)}>
          {all.map((q, i) => {
            const a = answers[q.id];
            const ink = night[a];
            return (
              <li key={q.id} className="min-w-0 flex-1 lg:flex-none">
                <button
                  type="button"
                  data-disc={i}
                  aria-label={`${i + 1}. ${q.text}: ${labelOf(a)}. Change`}
                  onClick={() => {
                    point(null);
                    onEdit(i);
                  }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && point(i)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && point(i)}
                  onBlur={() => point(null)}
                  className={`${styles.give} group/disc relative flex h-11 w-full max-w-11 items-center justify-center rounded-pill text-small lg:w-11 font-semibold tabular-nums ${ink.text}`}
                >
                  <span className={`flex size-[2.375rem] items-center justify-center rounded-pill border-[1.5px] bg-ink-raised transition-[background-color] duration-150 group-hover/disc:bg-ink-hover lg:size-11 ${ink.edge}`}>{i + 1}</span>
                  <span className={`absolute -bottom-1.5 left-1/2 flex -translate-x-1/2 size-[1.125rem] items-center justify-center rounded-pill text-night ring-2 ring-night ${ink.fill}`}>
                    <Mark answer={a} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-7">
        <Button href={panel.action.href} arrow className="max-sm:w-full">
          {panel.action.label}
        </Button>
        <Button variant="secondary" onClick={onSend} className="max-sm:w-full">
          {panel.send.title}
        </Button>
      </div>
      <div className="mt-4 flex min-h-11 items-center justify-between gap-4 lg:mt-3 lg:-mb-2">
        <p className="max-w-[13.5rem] text-small leading-[1.4] text-fg-muted">{panel.note}</p>
        <Button variant="tertiary" onClick={onRestart} className="shrink-0">
          {panel.restart}
        </Button>
      </div>
    </div>
  );
}
