"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { fitCheck } from "@/content/home";
import styles from "./fitcheck/FitCheck.module.css";
import { all, gapsOf, scoreFor, verdictFor, zoneLabel, type Answer, type Answers } from "./fitcheck/model";
import { ResultFoot, ResultTop } from "./fitcheck/Result";
import { Sheet } from "./fitcheck/Sheet";
import { Steps } from "./fitcheck/Steps";
import { useCountUp } from "./fitcheck/useCountUp";

export type FitCheckProps = {
  /** Prefixes the radio names and label ids. */
  id?: string;
  /** The home card shows its own title ("Is your building a fit?") and a line under it: at the head of
   *  the result panel from 1024, and of the strip at the top of the card below it. /fit-check leaves
   *  the title to the page's h1. */
  titled?: boolean;
};

/** The card's raised shadow, mixed from the palette's night (the calculator's panel takes it too). */
export const raisedShadow = "shadow-[0_30px_80px_-30px_color-mix(in_srgb,var(--color-night)_22%,transparent)]";

/** How long a chosen answer shows before the next statement arrives by itself. */
const HOLD = 300;

/**
 * The fit check: seven statements from the design brief, one at a time, each answered Yes, Partly or
 * No, and scored out of 100 (fitcheck/model.ts: the weights, the ceiling the building answers set, the
 * three zones and the points to talk through). Indicative only.
 *
 * One raised white card on its band. The statements take the left of it (Steps): an answer holds for a
 * moment, then the next statement slides in, and "Back" returns with the earlier answer kept. From
 * 1024 the live result sits beside them as a sheet on an accent panel (Sheet): the score, which counts
 * to each new value over about 450ms (none under reduced motion; the live line reads only the final
 * figure), the three-zone bar, and the seven statements gaining their tags. Below 1024 one line in a
 * strip at the top of the card reads the count and the score so far instead.
 *
 * After the seventh answer the result takes the statements' place with a 10px rise and a fade: the
 * score and its zone, the points to talk through, "Check your answers" (the sheet's rows, each now a
 * switch that re-scores at once), the primary action and the send form in place at the foot, answered
 * by a person. From 1024 the card keeps one height through every step and the result: the result is
 * laid out from the start, out of sight and inert, in the cells the statements sit over. Below 1024
 * every step shares one height and the result, which is longer, opens downward once. Focus moves to
 * each new statement and to the result as they arrive, and a polite live line says where things stand.
 */
export function FitCheck({ id = "fit", titled = false }: FitCheckProps) {
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"next" | "back" | null>(null);
  const [result, setResult] = useState(false);
  // Counts the restarts: the result's foot is keyed by it, so a sent form never outlives its answers.
  const [run, setRun] = useState(0);
  // While an answer holds before the next statement, the live line keeps what it said, so each answer
  // is announced once, after the move, with the next statement's place and the new score.
  const [heldLine, setHeldLine] = useState<string | null>(null);
  const hold = useRef(0);
  // Set by a move, so focus follows the new statement (or the result) once it is on the page.
  const follow = useRef(false);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // Set by "Start again": below 1024 the result is longer than a step, so the card closes up above the
  // screen and the first statement has to be brought back into view.
  const toTop = useRef(false);
  // The switch an answer was changed with on the result, and where it stood: a changed answer adds or
  // removes a point above it below 1024, and the page follows so the switch stays under the finger.
  const anchor = useRef<{ el: Element; top: number } | null>(null);

  const answered = all.filter((q) => answers[q.id]).length;
  const pct = scoreFor(answers);
  const shown = useCountUp(pct) ?? pct;
  const verdict = verdictFor(answers);
  const count = fitCheck.panel.answered.replace("{n}", String(answered));

  useEffect(() => () => window.clearTimeout(hold.current), []);
  useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    const target = (result ? resultRef : statementRef).current;
    if (!target) return;
    target.focus({ preventScroll: true });
    if (toTop.current) {
      toTop.current = false;
      const box = target.getBoundingClientRect();
      const bar = document.querySelector("body > header")?.getBoundingClientRect().bottom ?? 0;
      if (box.top < bar || box.bottom > window.innerHeight) rootRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
    if (document.activeElement === target) return;
    // Under reduced motion every property takes a 0.01ms transition (globals.css), visibility included,
    // so the result is still hidden for a frame after it is shown and cannot take focus yet: once more,
    // after that frame.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => target.focus({ preventScroll: true }));
    });
    return () => cancelAnimationFrame(frame);
  }, [step, result]);
  useLayoutEffect(() => {
    const held = anchor.current;
    anchor.current = null;
    if (!held || !held.el.isConnected) return;
    const moved = held.el.getBoundingClientRect().top - held.top;
    if (Math.abs(moved) >= 1) window.scrollBy({ top: moved, behavior: "instant" });
  }, [answers]);

  // What the live line says: the result once it shows; before it, the statement's place and the score so far.
  const fresh = result
    ? `${fitCheck.panel.label}: ${pct} out of 100, ${zoneLabel(verdict.zone)}.`
    : dir || answered
      ? `${fitCheck.steps.announce.replace("{n}", String(step + 1))}${answered ? ` ${pct} ${fitCheck.panel.soFar}.` : ""}`
      : "";
  const live = heldLine ?? fresh;

  const move = (to: number, way: "next" | "back") => {
    window.clearTimeout(hold.current);
    follow.current = true;
    setHeldLine(null);
    if (to >= all.length) setResult(true);
    else {
      setStep(to);
      setDir(way);
    }
  };
  const pick = (q: string, a: Answer, go = false) => {
    setAnswers((s) => (s[q] === a ? s : { ...s, [q]: a }));
    if (!go) return;
    window.clearTimeout(hold.current);
    setHeldLine(live);
    hold.current = window.setTimeout(() => move(step + 1, "next"), HOLD);
  };
  const restart = () => {
    setAnswers({});
    setResult(false);
    setRun((n) => n + 1);
    toTop.current = true;
    move(0, "back");
  };

  // Until the result shows it only holds its room from 1024 (and none below): out of sight and inert.
  const rest = result ? styles.riseIn : "max-lg:hidden lg:invisible";

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={fitCheck.title}
      onChangeCapture={(e) => {
        if (result) anchor.current = { el: e.target as Element, top: (e.target as Element).getBoundingClientRect().top };
      }}
      className={`grid scroll-mt-[calc(var(--nav-h)+1rem)] rounded-panel bg-white ${raisedShadow} lg:grid-cols-2 lg:grid-rows-[auto_1fr]`}
    >
      {result ? null : (
        <Steps
          id={id}
          step={step}
          dir={dir}
          answers={answers}
          count={count}
          score={shown}
          onPick={pick}
          onBack={() => move(step - 1, "back")}
          onNext={() => move(step + 1, "next")}
          statementRef={statementRef}
          titled={titled}
          className="px-5 py-6 md:p-10 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:p-10"
        />
      )}
      <div inert={!result} aria-hidden={!result || undefined} className={`px-5 pt-6 md:px-10 md:pt-10 lg:col-start-1 lg:row-start-1 lg:px-10 lg:pt-10 ${rest}`}>
        <ResultTop shown={shown} pct={pct} verdict={verdict} gaps={gapsOf(answers)} answers={answers} focusRef={resultRef} />
      </div>
      <Sheet id={id} answers={answers} step={result ? -1 : step} done={result} shown={shown} pct={pct} verdict={verdict} count={count} onPick={pick} titled={titled} className={`lg:col-start-2 lg:row-span-2 lg:row-start-1 ${result ? "max-lg:mt-8" : "max-lg:hidden"}`} />
      <div inert={!result} aria-hidden={!result || undefined} className={`px-5 pb-6 pt-8 md:px-10 md:pb-10 lg:col-start-1 lg:row-start-2 lg:self-end lg:px-10 lg:pb-10 lg:pt-7 ${rest}`}>
        <ResultFoot key={run} pct={pct} count={count} verdict={verdict} answers={answers} onRestart={restart} />
      </div>
      <p aria-live="polite" className="sr-only">
        {live}
      </p>
    </div>
  );
}
