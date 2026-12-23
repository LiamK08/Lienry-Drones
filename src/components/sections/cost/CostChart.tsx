"use client";

import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { calculatorCopy as copy } from "@/content/calculator";
import { formatAud } from "@/lib/calculator";
import { Towers } from "./Towers";
import { LEVEL, YEARS, skyline } from "./skyline";
import s from "./CostChart.module.css";

/** What an increase could add, sketched behind the outlines while there is none: a shape, never a figure. */
const sketch = (i: number) => (i === 0 ? undefined : ([LEVEL.wide * 1.08 ** i, LEVEL.phone * 1.08 ** i] as const));

/** A total, set as large as its column takes it (--n: its characters), or its place in empty panes. */
function Total({ id, label, value, shown, needs, late = false }: { id: string; label: string; value: string | null; shown: string | null; needs: string; late?: boolean }) {
  return (
    <div className={s.total}>
      <dt className="flex items-center gap-2 text-small text-white/80">
        <span aria-hidden="true" className={s.key}>
          <span />
          {late ? <span data-late="" /> : null}
        </span>
        {label}
      </dt>
      <dd id={id} className={`font-display ${s.figure}`} style={{ "--n": Math.max(value?.length ?? 0, 7) } as CSSProperties}>
        {shown && value ? (
          shown
        ) : (
          <>
            <span className="sr-only">{needs}</span>
            <span aria-hidden="true" className={s.blank}>
              {"000,000".split("").map((c, i) => <span key={i} data-comma={c === "," ? "" : undefined} />)}
            </span>
          </>
        )}
      </dd>
    </div>
  );
}

/**
 * The ten years, on night: the two totals over the early years, and the towers standing on the panel's floor,
 * free to climb into the space beside them. Before there is a spend they stand as outlines; the glass rises
 * inside them, year by year, as it is typed.
 *
 * One year is always read above its tower: year ten, until the visitor points at, taps or steps to another. The
 * plot is one stop for the keyboard (a slider from year one to year ten), so a screen reader meets the totals once
 * and reads the years only if it asks for them.
 */
export function CostChart({
  className = "",
  headingId,
  heading,
  spend,
  rise,
  sliding,
  line,
  needs,
  five,
  ten,
  fiveShown,
  tenShown,
  onAsk,
}: {
  className?: string;
  headingId: string;
  heading: string;
  /** The yearly spend, or null while there is none to draw. */
  spend: number | null;
  rise: number;
  /** The increase is being dragged: the towers follow at once. */
  sliding: boolean;
  /** One line under the heading: what to do, then what the chart shows. */
  line: string;
  needs: string;
  five: string | null;
  ten: string | null;
  fiveShown: string | null;
  tenShown: string | null;
  /** Pressing the empty chart goes to the field it waits for. */
  onAsk: () => void;
}) {
  const [year, setYear] = useState(YEARS);
  // Which wash is running: it turns each time the spend changes (React's own pattern for state that follows a prop).
  const [washed, setWashed] = useState<{ spend: number | null; beat: 0 | 1 | 2 }>({ spend: null, beat: 0 });
  if (washed.spend !== spend) setWashed({ spend, beat: spend === null ? 0 : washed.beat === 1 ? 2 : 1 });

  const filled = spend !== null && ten !== null;
  const heights = skyline(rise);
  const phone = skyline(rise, LEVEL.phone);
  const valueOf = (y: number) => formatAud((spend ?? 0) * (1 + rise / 100) ** (y - 1));
  const yearName = copy.chart.year.replace("{year}", String(year));

  const read = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setYear(Math.min(YEARS, Math.max(1, Math.ceil(((e.clientX - r.left) / r.width) * YEARS))));
  };
  const step = (e: KeyboardEvent) => {
    const to = { ArrowRight: year + 1, ArrowUp: year + 1, ArrowLeft: year - 1, ArrowDown: year - 1, Home: 1, End: YEARS }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setYear(Math.min(YEARS, Math.max(1, to)));
  };

  return (
    <div className={`on-dark ground-deep text-white ${s.panel} ${className}`}>
      <div className={s.head}>
        <h2 id={headingId} className="scroll-mt-6 text-[length:var(--text-card)] leading-[1.16] tracking-[-0.02em]">
          {heading}
        </h2>
        <p className={`text-small text-white/80 ${s.line}`}>{line}</p>
        <noscript>
          <p className="mt-2 text-small text-white">{copy.chart.noScript}</p>
        </noscript>
        <dl className={s.totals}>
          <Total id="cost-five" label={copy.outputs.five} value={five} shown={fiveShown} needs={needs} />
          <Total id="cost-ten" label={copy.outputs.ten} value={ten} shown={tenShown} needs={needs} late />
        </dl>
      </div>

      <div className={s.stage} style={{ "--h": heights[year - 1].toFixed(4), "--hp": phone[year - 1].toFixed(4), "--x": (year - 0.5) / YEARS } as CSSProperties}>
        {/* The pointer reads a year anywhere over its column; the keyboard has the axis, one stop for the ten. */}
        <div
          className={s.plot}
          onPointerMove={filled ? read : undefined}
          onPointerDown={filled ? read : undefined}
          onPointerLeave={(e) => e.pointerType === "mouse" && setYear(YEARS)}
          onClick={filled ? undefined : onAsk}
          data-filled={filled ? "" : undefined}
        >
          <Towers
            towers={heights.map((h, i) => ({ h, hp: phone[i], late: i > 4, on: filled && i === year - 1, ghost: sketch(i) }))}
            empty={!filled}
            ghost={rise === 0}
            live={sliding}
            beat={filled ? washed.beat : 0}
          />
          <div
            className={s.years}
            {...(filled
              ? { role: "slider", tabIndex: 0, "aria-label": copy.chart.label, "aria-valuemin": 1, "aria-valuemax": YEARS, "aria-valuenow": year, "aria-valuetext": `${yearName}, ${valueOf(year)}`, onKeyDown: step }
              : { "aria-hidden": true })}
          >
            {heights.map((_, i) => (
              <span key={i} data-on={filled && i === year - 1 ? "" : undefined}>
                {i === 0 ? <span className="max-md:hidden">{copy.chart.year.replace("{year}", "")}</span> : null}
                {i + 1}
              </span>
            ))}
          </div>
        </div>
        <span aria-hidden="true" className={s.chip} data-shown={filled ? "" : undefined} data-live={sliding ? "" : undefined}>
          <span className="text-muted">{yearName}</span>
          <span className="font-semibold tabular-nums text-ink">{filled ? valueOf(year) : ""}</span>
        </span>
      </div>
    </div>
  );
}
