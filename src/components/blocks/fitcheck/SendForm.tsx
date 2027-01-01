"use client";

import { useId, useState, type RefObject } from "react";
import { fitCheck } from "@/content/home";
import { enquirySchema, enquiryTypeLabels, enquiryTypes } from "@/lib/enquiry-schema";
import { Button } from "@/components/ui/Button";
import { Field, SelectField, describedBy, fieldControl } from "@/components/ui/Field";
import { WithEmail } from "@/components/ui/WithEmail";
import styles from "./FitCheck.module.css";
import { all, labelOf, zoneLabel, type Answers, type Verdict } from "./model";
import { Mark } from "./parts";

const { send } = fitCheck.panel;
/** Moves focus onto the sent line as it takes the form's place. */
const focusOnMount = (el: HTMLElement | null) => el?.focus({ preventScroll: true });

/** The line that says a send failed stands over the fields: on a phone the button is well below it, so focus brings it into view. */
const toFailure = (el: HTMLElement | null) => el?.focus();

/**
 * "Send me my result", in the result's place and no taller: a name, who is asking and an email, sent with the
 * answers and the score through the enquiry route and answered by a person (no report is sent). The name and the
 * email each keep a line of room under them for an error, and the line that says a send failed takes the
 * helper's place, so nothing moves. It stays mounted while the result shows, so what was typed is kept; once sent,
 * it says so for as long as the answers stay the ones that were sent.
 */
export function SendForm({ hidden, pct, count, verdict, answers, onBack, focusRef }: { hidden: boolean; pct: number; count: string; verdict: Verdict; answers: Answers; onBack: () => void; focusRef: RefObject<HTMLParagraphElement | null> }) {
  const [mode, setMode] = useState<"form" | "sending" | "failed">("form");
  const [errors, setErrors] = useState<Partial<Record<"name" | "email", string>>>({});
  const [sent, setSent] = useState<{ name: string; email: string; message: string } | null>(null);
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;

  const lines = all.map((q, i) => `${i + 1}. ${q.text}: ${answers[q.id] ? labelOf(answers[q.id]) : "Not answered"}`);
  const message = [`Fit check: ${pct} / 100 (${zoneLabel(verdict.zone)}), ${count}.`, ...lines].join("\n");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (mode === "sending") return;
    const form = new FormData(e.currentTarget);
    const parsed = enquirySchema.safeParse({
      // The select shows each type's label; the enquiry carries its id.
      type: enquiryTypes.find((t) => enquiryTypeLabels[t] === form.get("type")) ?? "commercial",
      source: "fit-check",
      name: form.get("name"),
      email: form.get("email"),
      company: form.get("company") ?? "",
      message,
    });
    if (!parsed.success) {
      const next: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (key === "name" || key === "email") next[key] ??= issue.message;
      }
      setErrors(next);
      const first = (["name", "email"] as const).find((k) => next[k]);
      if (first) document.getElementById(fid(first))?.focus();
      return;
    }
    setErrors({});
    setMode("sending");
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (res.ok) setSent({ name: parsed.data.name, email: parsed.data.email, message });
      setMode(res.ok ? "form" : "failed");
    } catch {
      setMode("failed");
    }
  }

  // A field over the line of room its error takes, so an error never moves what follows.
  const input = (name: "name" | "email", label: string, props: React.ComponentPropsWithRef<"input">) => (
    <div className="min-h-[6.625rem] min-w-0">
      <Field id={fid(name)} label={label} error={errors[name]}>
        <input id={fid(name)} name={name} className={fieldControl} aria-invalid={errors[name] ? true : undefined} aria-describedby={describedBy(fid(name), undefined, errors[name])} {...props} />
      </Field>
    </div>
  );
  const [sentLead, sentTail = ""] = send.sent.body.split("{email}");
  const back = (
    <Button variant="tertiary" onClick={onBack}>
      {fitCheck.steps.keep}
    </Button>
  );

  if (sent?.message === message) {
    return (
      <div hidden={hidden} className={hidden ? "" : `${styles.riseIn} flex grow flex-col`}>
        <div role="status" ref={focusOnMount} tabIndex={-1} className="my-auto py-8 focus-visible:outline-none">
          <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-pill bg-accent-on-dark text-ink">
            <Mark answer="yes" className="size-6" />
          </span>
          <p className="mt-6 font-display text-h2s text-white">{send.sent.title}</p>
          <p className="mt-3 max-w-[26rem] text-body text-white">
            {sentLead}
            <span className="font-semibold [overflow-wrap:anywhere]">{sent.email}</span>
            {sentTail}
          </p>
        </div>
        <div className="flex min-h-11 items-center">{back}</div>
      </div>
    );
  }
  return (
    <form hidden={hidden} noValidate onSubmit={onSubmit} aria-labelledby={fid("title")} className={hidden ? "" : `${styles.riseIn} flex grow flex-col`}>
      <p id={fid("title")} ref={focusRef} tabIndex={-1} className="font-display text-h2s text-white focus-visible:outline-none">
        {send.title}
      </p>
      <div className="mt-3 grid text-body">
        <p aria-hidden={mode === "failed" || undefined} className={`text-pretty text-white [grid-area:1/1] ${mode === "failed" ? "invisible" : ""}`}>
          {send.body}
        </p>
        <p key={mode === "failed" ? "failed" : "room"} ref={mode === "failed" ? toFailure : undefined} tabIndex={-1} role={mode === "failed" ? "alert" : undefined} aria-hidden={mode !== "failed" || undefined} className={`text-pretty text-error [grid-area:1/1] focus-visible:outline-none ${mode === "failed" ? "" : "invisible"}`}>
          <WithEmail text={send.failed} />
        </p>
      </div>
      <div className="my-auto grid gap-x-4 py-6 sm:grid-cols-2 lg:py-3 xl:py-6 lg:grid-cols-1 xl:grid-cols-2 [&_option]:bg-white [&_option]:text-ink">
        {input("name", "Name", { autoComplete: "name", defaultValue: sent?.name })}
        <div className="min-h-[6.625rem]">
          <Field id={fid("type")} label={send.who}>
            <SelectField id={fid("type")} name="type" options={enquiryTypes.map((t) => enquiryTypeLabels[t])} defaultValue={enquiryTypeLabels.commercial} />
          </Field>
        </div>
        <div className="sm:col-span-2 lg:col-span-1 xl:col-span-2">{input("email", "Email", { type: "email", autoComplete: "email", inputMode: "email", defaultValue: sent?.email })}</div>
        <Button type="submit" size="lg" className="w-full sm:col-span-2 lg:col-span-1 xl:col-span-2" aria-disabled={mode === "sending" || undefined} aria-busy={mode === "sending" || undefined}>
          {mode === "sending" ? send.sending : send.submit}
        </Button>
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor={fid("company")}>Company</label>
        <input id={fid("company")} name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex min-h-11 items-center">{back}</div>
    </form>
  );
}
