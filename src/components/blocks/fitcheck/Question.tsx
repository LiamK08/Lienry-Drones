"use client";

import { useRef, type RefObject } from "react";
import { fitCheck } from "@/content/home";
import { Button } from "@/components/ui/Button";
import styles from "./FitCheck.module.css";
import { all, forced, type Answer, type Answers } from "./model";

const { steps, panel } = fitCheck;

/** Which of the seven this is: seven short segments (the pale glass blue once answered, white for the one on screen) and "2 of 7". */
function Progress({ step, answers, count }: { step: number; answers: Answers; count: string }) {
  const answered = all.filter((q) => answers[q.id]).length;
  return (
    <div className="flex items-center gap-4 text-small">
      <div role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={all.length} aria-valuenow={answered} aria-valuetext={count} className="flex min-w-0 flex-1 gap-1.5">
        {all.map((q, i) => (
          <span
            key={q.id}
            className={`h-1 flex-1 rounded-pill transition-[background-color] duration-300 motion-reduce:transition-none forced-colors:forced-color-adjust-none ${
              i === step ? "bg-white forced-colors:bg-[Highlight]" : answers[q.id] ? "bg-accent-on-dark forced-colors:bg-[Highlight]" : "bg-white/18 forced-colors:bg-[GrayText]"
            }`}
          />
        ))}
      </div>
      <p className="shrink-0 font-medium tabular-nums text-white">{steps.count.replace("{n}", String(step + 1))}</p>
    </div>
  );
}

export type QuestionProps = {
  /** Prefixes the radio names and the statement's id. */
  id: string;
  step: number;
  /** The way the last move went, for the slide; null before the first move (the first paint never slides). */
  dir: "next" | "back" | null;
  answers: Answers;
  /** "2 of 7 answered", for the bar. */
  count: string;
  /** Opened from the result to change one answer: the way on is back to it. */
  editing: boolean;
  /** An answer chosen; `go` when it was a press, Enter or Space, which also moves on. */
  onPick: (q: string, a: Answer, go: boolean) => void;
  onBack: () => void;
  onNext: () => void;
  /** The statement on screen: focus moves to it as it arrives. */
  statementRef: RefObject<HTMLParagraphElement | null>;
};

/**
 * One statement at a time on the night half of the console, and its three answers as full-width pills in one
 * radio group, each a short sentence of its own. The arrow keys move between them without leaving the
 * statement; a press, Enter, Space or its number answers it and, after a short hold, the next statement slides
 * in. Every statement holds the room of the longest (hidden copies in the same cell), so no step is taller
 * than another. At the foot, the indicative note, "Back" with the earlier answer kept, and "Next" once the
 * statement on screen has an answer.
 */
export function Question({ id, step, dir, answers, count, editing, onPick, onBack, onNext, statementRef }: QuestionProps) {
  const q = all[step];
  const value = answers[q.id];
  // A press on a pill reaches its radio as a second click: this tells it from the click an arrow key makes.
  const pressed = useRef(false);
  const sid = `${id}-statement`;
  return (
    <>
      <Progress step={step} answers={answers} count={count} />
      <div key={q.id} data-dir={dir ?? undefined} className={`mt-7 mb-auto pb-5 md:mt-8 lg:mt-9 lg:pb-6 ${dir ? styles.stepIn : ""}`}>
        <div className="grid">
          {all.map((x) => (
            <p key={x.id} aria-hidden="true" className="invisible font-display text-h3 text-balance [grid-area:1/1] lg:text-h2s">
              {x.text}
            </p>
          ))}
          <p id={sid} ref={statementRef} tabIndex={-1} className="self-end font-display text-h3 text-balance text-white [grid-area:1/1] focus-visible:outline-none lg:text-h2s">
            {q.text}
          </p>
        </div>
        <div role="radiogroup" aria-labelledby={sid} className="mt-5 grid gap-2.5 lg:mt-8 lg:gap-3">
          {fitCheck.answers.map((a, i) => {
            const on = value === a.id;
            return (
              <label
                key={a.id}
                onClick={(e) => {
                  if (!(e.target instanceof HTMLInputElement)) pressed.current = true;
                }}
                className={`${styles.give} group/answer flex h-14 cursor-pointer select-none items-center gap-3 rounded-pill pl-6 pr-4 text-body has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-focus lg:h-16 lg:pl-7 lg:pr-5 ${
                  on ? `bg-accent-on-dark font-semibold text-ink ${forced}` : "bg-ink-raised font-medium text-white hover:bg-[color-mix(in_srgb,var(--color-ink-hover)_50%,var(--color-ink-raised))]"
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-${q.id}`}
                  value={a.id}
                  checked={on}
                  onChange={() => onPick(q.id, a.id, false)}
                  onClick={() => {
                    if (!pressed.current) return;
                    pressed.current = false;
                    onPick(q.id, a.id, true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter" && e.key !== " ") return;
                    e.preventDefault();
                    if (!e.repeat) onPick(q.id, a.id, true);
                  }}
                  className="sr-only"
                />
                <span className="min-w-0 flex-1">{q.replies[a.id]}</span>
                {/* The chosen pill's tick, in the place of its key: the choice never rests on colour alone. */}
                {on ? (
                  <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-ink text-accent-on-dark">
                    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m3.5 8.5 3 3 6-7" />
                    </svg>
                  </span>
                ) : (
                  <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-pill border border-white/25 text-small tabular-nums text-white/75 transition-[border-color] duration-150 group-hover/answer:border-white/60 [@media(hover:none)]:invisible">
                    {i + 1}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </div>
      <div className="flex min-h-11 items-center justify-between gap-4">
        <p className="max-w-[13.5rem] text-small leading-[1.4] text-fg-muted">{panel.note}</p>
        <div className="flex shrink-0 gap-5">
          {step && !editing ? (
            <Button variant="tertiary" onClick={onBack}>
              {steps.back}
            </Button>
          ) : null}
          {value ? (
            <Button variant="tertiary" onClick={onNext}>
              {editing ? steps.keep : step === all.length - 1 ? steps.finish : steps.next}
            </Button>
          ) : null}
        </div>
      </div>
    </>
  );
}
