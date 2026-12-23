"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { fitCheck } from "@/content/home";
import { all, gapsOf, scoreFor, verdictFor, zoneLabel, type Answer, type Answers } from "./fitcheck/model";
import { Plot } from "./fitcheck/Plot";
import { Question } from "./fitcheck/Question";
import { Result } from "./fitcheck/Result";
import { SendForm } from "./fitcheck/SendForm";
import { useCountUp } from "./fitcheck/useCountUp";

export type FitCheckProps = {
  /** Prefixes the radio names and label ids. */
  id?: string;
};

/** A white panel's raised shadow, mixed from the palette's night (the calculator's). */
export const raisedShadow = "shadow-[0_30px_80px_-30px_color-mix(in_srgb,var(--color-night)_22%,transparent)]";

/** How long a chosen answer shows before the next statement arrives by itself. */
const HOLD = 300;

type View = "ask" | "result" | "send";

/**
 * The fit check: seven statements from the design brief, one at a time, each answered Yes, Partly or
 * No, and scored out of 100 (fitcheck/model.ts: the weights, the ceiling the building answers set, the
 * three zones and the points to talk through). Indicative only.
 *
 * One console. Its night half asks: an answer holds for a moment, then the next statement slides in, and
 * "Back" returns with the earlier answer kept (Question). Its other half draws the visitor's building, one
 * part an answer, with the score so far over its corner (Plot): the score counts to each new value over about
 * 450ms (none under reduced motion), and the live line reads only the final figure.
 *
 * After the seventh answer the result takes the statements' place in the same card (Result), where any answer
 * can be opened again and changed, and the send form takes the result's (SendForm). From 1024 the card keeps
 * one height through all of it; below 1024 the drawing is a strip on top, every step shares one height, and
 * the result opens downward. Focus moves to each new statement, to the result and to the form as they arrive,
 * and back to the answer that was changed.
 */
export function FitCheck({ id = "fit" }: FitCheckProps) {
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"next" | "back" | null>(null);
  const [view, setView] = useState<View>("ask");
  // One answer opened again from the result.
  const [editing, setEditing] = useState(false);
  const [lit, setLit] = useState<string>();
  // Counts the restarts: the form is keyed by it, so a sent one never outlives its answers.
  const [run, setRun] = useState(0);
  // While an answer holds before the next statement, the live line keeps what it said, so each answer
  // is announced once, after the move, with the next statement's place and the new score.
  const [heldLine, setHeldLine] = useState<string | null>(null);
  const hold = useRef(0);
  // Set by a move: what focus follows to once it is on the page.
  const follow = useRef<"head" | number | null>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLParagraphElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const answered = all.filter((q) => answers[q.id]).length;
  const pct = scoreFor(answers);
  const shown = useCountUp(pct) ?? pct;
  const verdict = verdictFor(answers);
  const count = fitCheck.panel.answered.replace("{n}", String(answered));

  useEffect(() => () => window.clearTimeout(hold.current), []);
  useEffect(() => {
    const to = follow.current;
    if (to === null) return;
    follow.current = null;
    const target = typeof to === "number" ? rootRef.current?.querySelector<HTMLElement>(`[data-disc="${to}"]`) : { ask: statementRef, result: resultRef, send: formRef }[view].current;
    if (!target) return;
    target.focus({ preventScroll: true });
    // Below 1024 the result is longer than a step, so a move from low on it can leave the new view above the
    // screen: the card is brought back under the bar.
    const box = target.getBoundingClientRect();
    const bar = document.querySelector("body > header")?.getBoundingClientRect().bottom ?? 0;
    if (box.top < bar || box.bottom > window.innerHeight) rootRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [step, view]);

  // What the live line says: the result once it shows; before it, the statement's place and the score so far.
  const fresh =
    view !== "ask"
      ? `${fitCheck.panel.label}: ${pct} out of 100, ${zoneLabel(verdict.zone)}.`
      : dir || answered
        ? `${fitCheck.steps.announce.replace("{n}", String(step + 1))}${answered ? ` ${pct} ${fitCheck.panel.soFar}.` : ""}`
        : "";
  const live = heldLine ?? fresh;

  const show = (next: View, focus: "head" | number = "head") => {
    window.clearTimeout(hold.current);
    follow.current = focus;
    setHeldLine(null);
    setEditing(false);
    setView(next);
  };
  const ask = (to: number, way: "next" | "back") => {
    show("ask");
    setStep(to);
    setDir(way);
  };
  const next = () => {
    if (editing) show("result", step);
    else if (step === all.length - 1) show("result");
    else ask(step + 1, "next");
  };
  const pick = (q: string, a: Answer, go = false) => {
    setAnswers((s) => (s[q] === a ? s : { ...s, [q]: a }));
    if (!go) return;
    window.clearTimeout(hold.current);
    setHeldLine(live);
    hold.current = window.setTimeout(next, HOLD);
  };
  const edit = (i: number) => {
    ask(i, "back");
    setEditing(true);
    setLit(undefined);
  };
  const restart = () => {
    setAnswers({});
    setRun((n) => n + 1);
    ask(0, "back");
  };
  // 1, 2 and 3 answer the statement on screen while focus is in the console.
  const onKeyDown = (e: KeyboardEvent) => {
    const a = fitCheck.answers[Number(e.key) - 1];
    if (view !== "ask" || !a || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    pick(all[step].id, a.id, true);
  };

  const done = view !== "ask" || editing;
  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={fitCheck.title}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="grid scroll-mt-[calc(var(--nav-h)+0.75rem)] overflow-hidden rounded-panel bg-night shadow-float focus-visible:outline-none lg:min-h-[37.5rem] lg:grid-cols-2"
    >
      <Plot answers={answers} asking={view === "ask" ? all[step].id : undefined} lit={lit} done={done} work={view !== "ask"} shown={shown} pct={pct} verdict={verdict} className="lg:order-2" />
      <div className="on-dark flex min-w-0 flex-col bg-[radial-gradient(90%_75%_at_100%_100%,color-mix(in_srgb,var(--color-accent-hover)_42%,var(--color-night)),var(--color-night))] px-5 pb-4 pt-5 text-fg md:px-10 md:pb-6 md:pt-8 lg:px-8 xl:px-10">
        {view === "ask" ? (
          <Question id={id} step={step} dir={dir} answers={answers} count={count} editing={editing} onPick={pick} onBack={() => ask(step - 1, "back")} onNext={next} statementRef={statementRef} />
        ) : null}
        {view === "result" ? (
          <Result shown={shown} pct={pct} verdict={verdict} gaps={gapsOf(answers)} answers={answers} onLight={setLit} onEdit={edit} onSend={() => show("send")} onRestart={restart} focusRef={resultRef} />
        ) : null}
        {answered === all.length ? <SendForm key={run} hidden={view !== "send"} pct={pct} count={count} verdict={verdict} answers={answers} onBack={() => show("result")} focusRef={formRef} /> : null}
      </div>
      <p aria-live="polite" className="sr-only">
        {live}
      </p>
    </div>
  );
}
