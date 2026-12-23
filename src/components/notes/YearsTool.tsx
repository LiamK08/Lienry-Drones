"use client";

import { useState, type CSSProperties } from "react";
import s from "./Notes.module.css";

const TOP = 10;
// The steepest setting, and year one's share of the chart: at the top step the tenth bar just fills it.
const STEEPEST = 0.12;
const LEVEL = 100 / (1 + STEEPEST) ** 9;
const says = (step: number) => (step === 0 ? "None" : step < 4 ? "Gentle" : step < 8 ? "Steady" : "Steep");

/**
 * The note's sum as ten bars the reader can steepen: each year is the year before, raised by the increase the slider
 * sets. It shows the method and carries no figure (check 47), so the slider speaks in words.
 */
export function YearsTool() {
  const [step, setStep] = useState(7);
  const rate = (step / TOP) * STEEPEST;
  return (
    <div className="ground-wash my-10 rounded-panel px-5 pb-5 pt-6 md:px-10 md:pb-8 md:pt-10">
      <div className="relative" style={{ "--level": `${LEVEL.toFixed(2)}%` } as CSSProperties}>
        <div aria-hidden="true" className={s.bars}>
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className={s.bar} style={{ "--top": `${(LEVEL * (1 + rate) ** i).toFixed(2)}%` } as CSSProperties}>
              <span className={s.gain} />
              <span className={s.base} />
            </div>
          ))}
        </div>
        <span aria-hidden="true" className={s.level} />
      </div>
      <div aria-hidden="true" className="mt-2 flex justify-between border-t-2 border-accent pt-2.5 text-small text-fg">
        <span>Year one</span>
        <span>Year ten</span>
      </div>
      <div className="mt-6 grid gap-x-12 gap-y-4 md:grid-cols-2 md:items-end">
        <label className="block">
          <span className="flex items-baseline justify-between gap-4 text-body">
            <span className="font-medium text-fg">Yearly increase</span>
            <span aria-hidden="true" className="text-fg-muted">
              {says(step)}
            </span>
          </span>
          <input type="range" min={0} max={TOP} step={1} value={step} onChange={(e) => setStep(Number(e.target.value))} aria-valuetext={says(step)} className={s.slider} style={{ "--at": `${(step / TOP) * 100}%` } as CSSProperties} />
        </label>
        <p className="text-small leading-[1.6] text-fg-muted">
          {step === 0 ? "With no increase, every year matches year one." : "Dark panes repeat year one. Pale panes are what the increase adds, and each year adds more than the last."} A picture of the method, not of anyone&rsquo;s costs.
        </p>
      </div>
    </div>
  );
}
