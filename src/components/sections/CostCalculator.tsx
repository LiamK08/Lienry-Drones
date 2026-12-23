"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import { calculatorCopy as copy } from "@/content/calculator";
import { LIMITS, formatAud, formatPerArea, formatWhole, inRange, parsePercent, parseWhole, perSquareMetre, totalOver } from "@/lib/calculator";
import { propertyTypes } from "@/lib/enquiry-schema";
import give from "@/components/blocks/fitcheck/FitCheck.module.css";
import { useCountUp } from "@/components/blocks/fitcheck/useCountUp";
import { CostChart } from "@/components/sections/cost/CostChart";
import s from "@/components/sections/cost/Console.module.css";
import { Button } from "@/components/ui/Button";
import { Field, describedBy, fieldControl } from "@/components/ui/Field";

type PropertyType = (typeof propertyTypes)[number];
type FieldKey = "area" | "spend" | "rise";

/** "{five}" style templates. */
const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");

/** The spend is the one figure the chart waits for, so its field is the console's largest. */
const fieldLarge = fieldControl.replace("h-12", "h-16").replace("text-body", "text-[1.75rem] font-figure tracking-[-0.02em]");

/** Thousands commas, three digits at a time from the right ("0012000" keeps its zeros: "0,012,000"). */
const group = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/**
 * A whole number re-grouped with thousands commas as it is typed, so the area and the spend always
 * read alike. The caret stays after the same digit. Deleting a comma deletes the digit beside it
 * instead (the comma would only come back). Anything but digits, commas and spaces is left exactly as
 * typed, for the blur to flag.
 */
function regroup(next: string, caret: number | null, prev: string, inputType: string | undefined): { value: string; caret: number | null } {
  let value = next;
  let at = caret;
  const digitsOf = (s: string) => s.replace(/\D/g, "");
  // Only a comma taken out on its own: deleting any other character ("1234." or "120x") deletes just that.
  const commaGone = at !== null && value.length === prev.length - 1 && value === prev.slice(0, at) + prev.slice(at + 1) && prev[at] === ",";
  if (at !== null && commaGone && digitsOf(value) === digitsOf(prev) && digitsOf(value) !== "") {
    if (inputType === "deleteContentForward") value = value.slice(0, at) + value.slice(at + 1);
    else if (at > 0) {
      value = value.slice(0, at - 1) + value.slice(at);
      at -= 1;
    }
  }
  if (!/^[\d,\s]*$/.test(value)) return { value, caret: at };
  const before = at === null ? null : digitsOf(value.slice(0, at)).length;
  const grouped = group(digitsOf(value));
  if (before === null) return { value: grouped, caret: null };
  // The caret goes after the same count of digits in the grouped text.
  let pos = 0;
  for (let seen = 0; pos < grouped.length && seen < before; pos++) if (/\d/.test(grouped[pos])) seen++;
  return { value: grouped, caret: pos };
}

/** A whole-number field (the area, the spend) that keeps its thousands commas as it is typed, with an optional prefix ("$") drawn inside its left edge. */
function WholeInput({ id, value, onValue, onBlur, invalid, describedBy: described, prefix, large = false }: { id: string; value: string; onValue: (v: string) => void; onBlur: () => void; invalid: boolean; describedBy?: string; prefix?: string; large?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  // After React writes the re-grouped value (which puts the caret at the end), put it back.
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && caret.current !== null && document.activeElement === el) el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });
  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const r = regroup(e.target.value, e.target.selectionStart, value, (e.nativeEvent as InputEvent).inputType);
    if (r.value !== value) caret.current = r.caret;
    else if (r.caret !== null) {
      // Re-grouped to the same text (a comma or space typed mid-number): nothing renders, so the effect
      // above never runs, but React still writes the value back, caret at the end. Put it back after that.
      const el = e.target;
      const at = r.caret;
      queueMicrotask(() => document.activeElement === el && el.setSelectionRange(at, at));
    }
    onValue(r.value);
  };
  const input = (
    <input
      ref={ref}
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      enterKeyHint="done"
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      aria-invalid={invalid || undefined}
      aria-describedby={described}
      className={`${large ? fieldLarge : fieldControl} ${prefix ? (large ? "pl-10" : "pl-8") : ""}`}
    />
  );
  if (!prefix) return input;
  return (
    <div className="relative">
      <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 left-4 flex items-center text-fg-muted ${large ? "text-[1.75rem] font-figure" : "text-body"}`}>
        {prefix}
      </span>
      {input}
    </div>
  );
}

// The building type: one radio pill per type, as the fit check's answers are drawn (the
// native radio is sr-only inside its label, and the label draws the focus ring). Chosen is the accent
// tint with a 2px accent edge (the border and an inset ring, so the pill never changes size) and the
// accent label, so the choice never rests on the colour of the text alone; in forced colours it is
// HighlightText on Highlight, hovered or not. The label text is the type's name and nothing else: it is
// the radio's accessible name. As the fit check's answers do, a chip gives by 3% while it is pressed and
// answers the pointer over 150ms (`give`, FitCheck.module.css: none under reduced motion); one not yet
// chosen also takes half the tint under the pointer (`chipHover`).
const chip =
  `${give.give} relative inline-flex h-11 md:h-9 cursor-pointer select-none items-center rounded-pill border px-4 text-small font-medium ` +
  "border-line bg-white text-fg-muted hover:border-ink hover:text-ink " +
  "has-[:checked]:border-accent has-[:checked]:bg-tint has-[:checked]:text-accent has-[:checked]:shadow-[inset_0_0_0_1px_var(--color-accent)] not-forced-colors:has-[:checked]:hover:border-accent not-forced-colors:has-[:checked]:hover:text-accent " +
  "forced-colors:has-[:checked]:forced-color-adjust-none forced-colors:has-[:checked]:border-[Highlight] forced-colors:has-[:checked]:bg-[Highlight] forced-colors:has-[:checked]:text-[HighlightText] " +
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-focus";

const chipHover = "hover:bg-[color-mix(in_srgb,var(--color-tint)_50%,var(--color-white))]";

/**
 * The cost calculator: what outsourced exterior cleaning costs the visitor over 5 and 10 years, and
 * per square metre, from their own figures only. No Lienry price, saving, ROI or comparison, and
 * nothing leaves the browser (no fetch, no storage).
 *
 * One console: the figures on white, the ten years on night (CostChart). From 1024 they stand side by side; below
 * it the spend comes first and the chart straight under it, then the slider and the rest, so a phone sees the
 * years rise while the figure is typed.
 *
 * The values follow every keystroke: a figure already on screen counts to its new value over about 450ms
 * (useCountUp; at once under reduced motion, and a first figure arrives at once), ending on the exact sum. The
 * yearly increase is one value in two controls, a field to type in and a slider to drag. The area and the spend
 * keep thousands commas as they are typed; errors show on blur only (a non-empty, invalid field). One polite
 * status region reads the final totals 600ms after the last change while the spend is valid, never a figure
 * mid-count. The building type changes only the area label and the follow-on link.
 */
export function CostCalculator({ headingId, heading, noteId }: { headingId: string; heading: string; noteId: string }) {
  const [type, setType] = useState<PropertyType | "">("");
  const [area, setArea] = useState("");
  const [spend, setSpend] = useState("");
  const [rise, setRise] = useState<string>(copy.fields.rise.defaultValue);
  const [shown, setShown] = useState<Record<FieldKey, boolean>>({ area: false, spend: false, rise: false });
  const [summary, setSummary] = useState("");
  // The last change came from the slider: the towers follow the hand, with no stagger.
  const [sliding, setSliding] = useState(false);

  const areaN = parseWhole(area);
  const spendN = parseWhole(spend);
  const riseN = parsePercent(rise);
  const areaOk = inRange(areaN, LIMITS.area);
  const spendOk = inRange(spendN, LIMITS.spend);
  const riseOk = inRange(riseN, LIMITS.rise);
  const valid: Record<FieldKey, boolean> = { area: areaOk, spend: spendOk, rise: riseOk };
  const raw: Record<FieldKey, string> = { area, spend, rise };

  const totals = spendOk && riseOk ? { five: totalOver(5, spendN!, riseN!), ten: totalOver(10, spendN!, riseN!) } : null;
  const rate = spendOk && areaOk ? perSquareMetre(spendN!, areaN!) : null;
  const five = totals ? formatAud(totals.five) : null;
  const ten = totals ? formatAud(totals.ten) : null;
  const perArea = rate !== null ? formatPerArea(rate, copy.outputs.underOne) : null;
  // The figures as shown: each counts from the one on screen to the new sum. The status line reads the sums themselves.
  const fiveAt = useCountUp(totals ? totals.five : null);
  const tenAt = useCountUp(totals ? totals.ten : null);
  const rateAt = useCountUp(rate, { whole: false });
  const fiveShown = totals && fiveAt !== null ? formatAud(fiveAt) : five;
  const tenShown = totals && tenAt !== null ? formatAud(tenAt) : ten;
  const perAreaShown = rate !== null && rateAt !== null ? formatPerArea(rateAt, copy.outputs.underOne) : perArea;

  // The status line follows the figures 600ms after the last change. With no totals to read (the spend
  // cleared or out of range) it empties, so it never keeps figures the page no longer shows.
  useEffect(() => {
    const next = five && ten ? [fill(copy.status.five, { five }), fill(copy.status.ten, { ten }), perArea ? fill(copy.status.perArea, { perArea }) : ""].filter(Boolean).join(" ") : "";
    const t = window.setTimeout(() => setSummary(next), 600);
    return () => window.clearTimeout(t);
  }, [five, ten, perArea]);

  const change = (key: FieldKey, value: string) => {
    setSliding(false);
    if (key === "area") setArea(value);
    else if (key === "spend") setSpend(value);
    else setRise(value);
    // An error shown on blur goes as soon as the field is valid (or empty) again.
    if (shown[key]) {
      const ok = value.trim() === "" || (key === "rise" ? inRange(parsePercent(value), LIMITS.rise) : inRange(parseWhole(value), key === "area" ? LIMITS.area : LIMITS.spend));
      if (ok) setShown((s) => ({ ...s, [key]: false }));
    }
  };

  const blur = (key: FieldKey) => {
    const value = raw[key];
    const empty = value.trim() === "";
    setShown((s) => ({ ...s, [key]: !empty && !valid[key] }));
    if (!empty && valid[key] && key !== "rise") {
      const n = parseWhole(value);
      if (n !== null) change(key, formatWhole(n));
    }
  };

  const error = (key: FieldKey) => (shown[key] ? copy.fields[key].error : undefined);
  const route = copy.routes[type];
  const solar = type === "Solar farm";
  const riseAt = riseOk ? riseN! : 0;
  const needsRate = !spendOk && !areaOk ? copy.needs.both : !areaOk ? (solar ? copy.needs.areaSolar : copy.needs.area) : copy.needs.spend;

  return (
    <form data-calculator="" aria-labelledby={headingId} aria-describedby={noteId} noValidate onSubmit={(e) => e.preventDefault()} className={`${s.console} bg-white shadow-float`}>
      <div className={s.spend}>
        <Field id="cost-spend" label={copy.fields.spend.label} error={error("spend")}>
          <WholeInput id="cost-spend" large prefix={copy.fields.spend.prefix} value={spend} onValue={(v) => change("spend", v)} onBlur={() => blur("spend")} invalid={shown.spend} describedBy={describedBy("cost-spend", undefined, error("spend"))} />
        </Field>
      </div>

      <CostChart
        className={s.chart}
        headingId={headingId}
        heading={heading}
        spend={spendOk ? spendN! : null}
        rise={riseAt}
        sliding={sliding}
        line={!spendOk ? copy.chart.ask : !riseOk ? copy.needs.rise : riseAt === 0 ? copy.chart.level : fill(copy.chart.rising, { rise: String(riseAt) })}
        needs={spendOk ? copy.needs.rise : copy.needs.spend}
        five={five}
        ten={ten}
        fiveShown={fiveShown}
        tenShown={tenShown}
        onAsk={() => document.getElementById("cost-spend")?.focus()}
      />

      <div className={s.rise}>
        <div className="flex items-center justify-between gap-4">
          <label htmlFor="cost-rise" className="text-small font-medium text-fg">
            {copy.fields.rise.label}
          </label>
          <div className="relative w-[6rem] shrink-0">
            <input
              id="cost-rise"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              enterKeyHint="done"
              value={rise}
              onChange={(e) => change("rise", e.target.value)}
              onBlur={() => blur("rise")}
              aria-invalid={shown.rise || undefined}
              aria-describedby={describedBy("cost-rise", copy.fields.rise.help, error("rise"))}
              className={`${fieldControl} pr-9 text-lead tabular-nums`}
            />
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-body text-fg-muted">
              %
            </span>
          </div>
        </div>
        {/* The track is twenty panes, one for each per cent. */}
        <div className={s.slider} style={{ "--at": riseAt / LIMITS.rise.max } as CSSProperties}>
          <span aria-hidden="true" className={s.track} />
          <span aria-hidden="true" className={`${s.track} ${s.filled}`} />
          <input
            type="range"
            aria-label={copy.fields.rise.slider}
            aria-valuetext={`${riseAt}%`}
            min={LIMITS.rise.min}
            max={LIMITS.rise.max}
            step={0.5}
            value={riseAt}
            onChange={(e) => {
              change("rise", e.target.value);
              setSliding(true);
            }}
            className={s.range}
          />
        </div>
        <div aria-hidden="true" className="flex justify-between text-small text-fg-muted">
          <span>{LIMITS.rise.min}%</span>
          <span>{LIMITS.rise.max}%</span>
        </div>
        <p id="cost-rise-help" className="mt-2 text-small text-fg-muted">
          {copy.fields.rise.help}
        </p>
        {error("rise") ? (
          <p id="cost-rise-error" className="mt-2 text-small text-error">
            {error("rise")}
          </p>
        ) : null}
      </div>

      <div className={s.rest}>
        <fieldset id="cost-type" className="min-w-0">
          <legend className="text-small font-medium text-fg">{copy.fields.type.label}</legend>
          {/* Below 768 the chips sit two to a row, so the web font and its fallback wrap them alike and
              the fields under them never move as the font arrives; from 768 they wrap as they fit. */}
          <div className="mt-3 flex flex-col gap-2 md:flex-row md:flex-wrap">
            {propertyTypes
              .filter((_, i) => i % 2 === 0)
              .map((first, i) => (
                <div key={first} className="flex flex-wrap gap-2 md:contents">
                  {propertyTypes.slice(i * 2, i * 2 + 2).map((t) => (
                    <label key={t} className={type === t ? chip : `${chip} ${chipHover}`}>
                      <input type="radio" name="cost-type" value={t} checked={type === t} onChange={() => setType(t)} className="sr-only" />
                      {t}
                    </label>
                  ))}
                </div>
              ))}
          </div>
        </fieldset>
        <div className={s.area}>
          <Field id="cost-area" label={solar ? copy.fields.area.labelSolar : copy.fields.area.label} error={error("area")}>
            <WholeInput id="cost-area" value={area} onValue={(v) => change("area", v)} onBlur={() => blur("area")} invalid={shown.area} describedBy={describedBy("cost-area", undefined, error("area"))} />
          </Field>
          <dl className={s.rate}>
            <dt className="text-small font-medium text-fg">{copy.outputs.perArea}</dt>
            <dd id="cost-area-rate" className="mt-2 flex h-12 min-w-0 items-center">
              {perAreaShown ? <span style={{ "--n": Math.max(perArea?.length ?? 0, 4) } as CSSProperties} className="font-figure tracking-[-0.02em] tabular-nums text-fg">{perAreaShown}</span> : <small className="text-small leading-[1.35] text-fg-muted">{needsRate}</small>}
            </dd>
          </dl>
        </div>
      </div>

      <div className={s.foot}>
        <p id={noteId} className="text-small text-fg-muted">
          {copy.note}
        </p>
        <div className={s.next}>
          <p className="text-small text-fg-muted">{copy.listing.route}</p>
          <Button href={route.href} arrow>
            {route.label}
          </Button>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {summary}
      </p>
    </form>
  );
}
