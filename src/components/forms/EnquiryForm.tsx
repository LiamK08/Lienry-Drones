"use client";

import { useId, useState, type ReactNode } from "react";
import { enquirySchema, enquiryTypes, enquiryTypeLabels, propertyCounts, propertyTypes } from "@/lib/enquiry-schema";
import { registerPage } from "@/content/register";
import { booking } from "@/content/home";
import { ENQUIRY_FORM, useEnquiry, useEnquiryType } from "@/components/forms/EnquiryTypeTabs";
import { Button } from "@/components/ui/Button";
import { Field, SelectField, checkInput, choiceBox, choiceInput, describedBy, fieldArea, fieldControl, radioCard } from "@/components/ui/Field";
import { TextLink } from "@/components/ui/TextLink";
import { WithEmail } from "@/components/ui/WithEmail";
import { longDay } from "@/lib/booking";
import { brand } from "@/lib/site";

type Errors = Partial<Record<string, string>>;

/** What a booked demo needs to say back: where the invitation went and how we will talk. */
export type Reached = { email: string; phone: string; callBy: "video" | "phone" };

/** Moves focus to the success heading as it mounts, so the confirmation is announced and in view. */
const focusOnMount = (el: HTMLHeadingElement | null) => el?.focus();

/** radioCard (ui/Field), tightened for a 480px card: 12 in, 12 to the label, the dot centred on the label's lines. */
const typeCard = radioCard.replace("items-start gap-4", "items-center gap-3").replace(" p-4 ", " p-3 ");

/**
 * The enquiry form on /register-interest and the home page. Every control is a Field (role tokens, so
 * it reads on plaster); the type comes from the page's own choice (EnquirerChoice, beside the form and part
 * of it by `form=`) or ?type=, and picks the organisation field's label; an investor is asked about no property, and
 * the message takes that room. On /register-interest it is a real
 * form before script too: a plain post runs the same checks (sendEnquiry) and comes back with its answer. Errors sit under their control and focus moves to the
 * first; on success the form is replaced by a panel whose heading takes the focus.
 *
 * `variant="booking"` is the booking card's short step: name and email, the type (a select) and the suburb (an
 * investor's fund or firm), how to talk (video or phone, which then needs the number) and what to look at. With a
 * `call` it sends the chosen Sydney day and time, the visitor's zone and the call method (source "booking"); if
 * the route says the time is no longer open, `onSlotRejected` hears why, and once the demo is in our calendar
 * `booked` draws the confirmation.
 *
 * The layout follows the form's own width (a container query), not the viewport: from 384px the
 * short fields pair up, which suits the 480px card on /register-interest, the home
 * card (390 wide at 1024, wider above) and a phone alike.
 */
export type EnquiryFormProps = {
  /** "full" (default): /register-interest's form. "booking": the booking card's short step. */
  variant?: "full" | "booking";
  /** The booking card's chosen call: its Sydney day (yyyy-mm-dd), its time and the visitor's zone. */
  call?: { date: string; slot: string; timeZone?: string };
  /** Keeps the call's own fields (how to call, the number) while the time is being changed and `call`
   *  is unset, so what was typed in them survives. The booking card sets it unless the time is skipped. */
  callFields?: boolean;
  /** Hears the route's reason when a requested time is no longer open. */
  onSlotRejected?: (message: string) => void;
  /** Hears that the enquiry was sent, and whether the demo is now in our calendar (the booking card then drops its ways back). */
  onSent?: (booked: boolean) => void;
  /** Hears when a request goes out and when it is answered (the booking card holds its ways back meanwhile). */
  onSending?: (sending: boolean) => void;
  /** The submit label. Default "Send message". */
  submitLabel?: string;
  /** The confirmation that replaces the form. Default the register page's. */
  success?: { headline: string; body: string };
  /** Replaces the confirmation once a demo is in our calendar. */
  booked?: (reached: Reached) => ReactNode;
  /** Drawn under the confirmation (/register-interest, whose card keeps its height). */
  art?: ReactNode;
};

export function EnquiryForm({ variant = "full", call, callFields = false, onSlotRejected, onSent, onSending, submitLabel = booking.message, success = registerPage.success, booked, art }: EnquiryFormProps = {}) {
  const [type, setType] = useEnquiryType();
  const { posted: last, post } = useEnquiry();
  const short = variant === "booking";
  const investor = type === "investor";
  // What a plain post brought back (no script): its errors, and what had been typed.
  const posted = short ? null : last;
  const typed = posted?.values ?? {};
  const [errors, setErrors] = useState<Errors>(posted?.errors ?? {});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">(posted?.status ?? "idle");
  const [callBy, setCallBy] = useState<"video" | "phone">("video");
  const [reached, setReached] = useState<Reached | null>(null);
  const id = useId();
  const fid = (name: string) => `${id}-${name}`;
  const withCall = !!call || callFields;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = new FormData(e.currentTarget);
    const raw = Object.fromEntries(form.entries());
    const request = call ? { source: "booking", preferredDate: call.date, preferredSlot: call.slot, timeZone: call.timeZone, callBy } : {};
    const parsed = enquirySchema.safeParse({ ...raw, ...request, type, updates: form.get("updates") === "on" });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      const first = Object.keys(next)[0];
      document.getElementById(fid(first))?.focus();
      return;
    }
    setErrors({});
    setStatus("sending");
    onSending?.(true);
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(parsed.data) });
      const body = (await res.json().catch(() => null)) as { booked?: boolean; issues?: { path: string[]; message: string }[] } | null;
      if (res.status === 422 && body?.issues?.length) {
        const slot = body.issues.find((i) => i.path[0] === "preferredDate");
        const field = body.issues.find((i) => document.getElementById(fid(String(i.path[0]))));
        if ((slot && onSlotRejected) || field) {
          setStatus("idle");
          onSending?.(false);
          if (slot && onSlotRejected) return onSlotRejected(slot.message);
          setErrors({ [String(field!.path[0])]: field!.message });
          document.getElementById(fid(String(field!.path[0])))?.focus();
          return;
        }
      }
      const inCalendar = res.ok && !!body?.booked;
      if (inCalendar) setReached({ email: parsed.data.email, phone: parsed.data.phone ?? "", callBy });
      setStatus(res.ok ? "sent" : "failed");
      onSending?.(false);
      if (res.ok) onSent?.(inCalendar);
    } catch {
      setStatus("failed");
      onSending?.(false);
    }
  }

  if (status === "sent" && reached && booked) {
    return (
      <div data-form-success="" role="status">
        {booked(reached)}
      </div>
    );
  }

  if (status === "sent") {
    return (
      <div data-form-success="" role="status" className={art ? "flex h-full flex-col" : "border-t border-rule pt-8"}>
        <h2 ref={focusOnMount} tabIndex={-1} className="text-h3 focus-visible:outline-none">
          {success.headline}
        </h2>
        <p className="mt-4 text-body text-fg-muted">{success.body}</p>
        {art}
      </div>
    );
  }

  // Nothing could be delivered: an email still can, and for a demo it opens with the time they picked.
  const asked = call
    ? `mailto:${brand.email}?subject=${encodeURIComponent(booking.failed.subject)}&body=${encodeURIComponent(booking.failed.body(`${longDay(call.date)}, ${call.slot} Sydney time`, callBy))}`
    : undefined;

  // A control's error state: marked invalid and pointed at its error line.
  const invalid = (name: string) => ({ "aria-invalid": errors[name] ? true : undefined, "aria-describedby": describedBy(fid(name), undefined, errors[name]) });
  const text = (name: string, label: string, props: React.ComponentPropsWithoutRef<"input"> = {}) => (
    <Field id={fid(name)} label={label} error={errors[name]}>
      <input id={fid(name)} name={name} className={fieldControl} defaultValue={typed[name]} {...invalid(name)} {...props} />
    </Field>
  );

  return (
    <form id={short ? undefined : ENQUIRY_FORM} action={short ? undefined : post} onSubmit={onSubmit} noValidate className={`@container flex flex-col ${short ? "gap-6" : "gap-5"}`} aria-describedby={`${id}-note`}>
      {short ? (
        <div className="grid gap-x-4 gap-y-5 @[24rem]:grid-cols-2">
          {text("name", "Name", { autoComplete: "name", required: true })}
          {text("email", "Email", { type: "email", autoComplete: "email", required: true })}
          <Field id={fid("type")} label="I am a">
            <SelectField id={fid("type")} options={enquiryTypes.map((t) => enquiryTypeLabels[t])} value={enquiryTypeLabels[type]} onChange={(label) => setType(enquiryTypes.find((t) => enquiryTypeLabels[t] === label) ?? type)} />
          </Field>
          {investor ? text("organisation", "Fund or firm (optional)", { autoComplete: "organization" }) : text("location", "Suburb", { autoComplete: "address-level2", placeholder: "Sydney" })}
          {withCall ? (
            <fieldset className="@[24rem]:col-span-2">
              <legend className="text-small font-medium text-fg">{booking.callBy.legend}</legend>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(["video", "phone"] as const).map((c) => (
                  <label key={c} className={`${typeCard} text-small text-fg`}>
                    <span className={choiceBox}>
                      <input type="radio" name="callBy" value={c} checked={callBy === c} onChange={() => setCallBy(c)} className={choiceInput} />
                    </span>
                    {booking.callBy[c]}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          {/* Always there with a call, so choosing Phone never moves the form: it is required only then. */}
          {withCall ? text("phone", callBy === "phone" ? "Phone" : "Phone (optional)", { type: "tel", autoComplete: "tel", required: callBy === "phone" }) : null}
          <div className="@[24rem]:col-span-2">
            <Field id={fid("message")} label={booking.cover.label} error={errors.message}>
              <textarea id={fid("message")} name="message" rows={3} maxLength={2000} className={fieldArea.replace("min-h-32", "min-h-24")} placeholder={booking.cover.placeholder} {...invalid("message")} />
            </Field>
          </div>
          <div className="hidden" aria-hidden="true">
            <label htmlFor={fid("company")}>Company</label>
            <input id={fid("company")} name="company" tabIndex={-1} autoComplete="off" />
          </div>
        </div>
      ) : (
        <div className="grid gap-x-4 gap-y-4 @[24rem]:grid-cols-2">
          {text("name", "Name", { autoComplete: "name", required: true })}
          {text("email", "Email", { type: "email", autoComplete: "email", required: true })}
          {text("phone", "Phone (optional)", { type: "tel", autoComplete: "tel" })}
          {text("organisation", `${investor ? "Fund or firm" : type === "commercial" ? "Company or strata" : "Organisation"} (optional)`, { autoComplete: "organization" })}
          {/* Disabled, not removed: nothing of it is sent, and what was chosen is there again on the way back. */}
          <fieldset disabled={investor} className={investor ? "hidden" : "contents"}>
            <Field id={fid("propertyType")} label="Property type">
              <SelectField id={fid("propertyType")} name="propertyType" options={propertyTypes} placeholder="Choose one" defaultValue={typed.propertyType ?? ""} />
            </Field>
            <Field id={fid("propertyCount")} label="How many properties">
              <SelectField id={fid("propertyCount")} name="propertyCount" options={propertyCounts} placeholder="Choose one" defaultValue={typed.propertyCount ?? ""} />
            </Field>
            <div className="@[24rem]:col-span-2">{text("location", "Suburb or city", { autoComplete: "address-level2", placeholder: "Sydney" })}</div>
          </fieldset>
          <div className="@[24rem]:col-span-2">
            <Field id={fid("message")} label={investor ? "Your message" : "Anything else"} error={errors.message}>
              <textarea
                id={fid("message")}
                name="message"
                rows={3}
                maxLength={2000}
                defaultValue={typed.message}
                {...invalid("message")}
                className={fieldArea.replace("min-h-32", investor ? "min-h-48 lg:min-h-[18.5rem]" : "min-h-24 lg:min-h-28")}
                placeholder={investor ? "Fund, stage, and what you would like to see." : "How many buildings, which surfaces, and when."}
              />
            </Field>
          </div>
          <div className="hidden" aria-hidden="true">
            <label htmlFor={fid("company")}>Company</label>
            <input id={fid("company")} name="company" tabIndex={-1} autoComplete="off" />
          </div>
        </div>
      )}

      {short ? null : (
      <label className="flex cursor-pointer items-start gap-4 text-small text-fg-muted transition-[color] duration-200 ease-instrument hover:text-fg motion-reduce:transition-none">
        <span className={choiceBox}>
          <input type="checkbox" name="updates" defaultChecked={typed.updates === "on"} className={checkInput} />
        </span>
        <span className="max-w-prose">Keep me posted about your first cleans. No marketing lists, and you can stop any time.</span>
      </label>
      )}

      <div className="flex flex-col items-start gap-4 @[24rem]:flex-row @[24rem]:items-center @[24rem]:gap-6">
        <Button type="submit" size="lg" disabled={status === "sending"} aria-busy={status === "sending"}>
          {status === "sending" ? "Sending…" : submitLabel}
        </Button>
        <p id={`${id}-note`} className="text-caption text-fg-muted">
          We use your details to reply, and as set out in our <TextLink href="/privacy">privacy policy</TextLink>. We do not sell them.
        </p>
      </div>
      {status === "failed" ? (
        <p role="alert" className="text-small text-error">
          <WithEmail text={call ? booking.failed.call : booking.failed.message} href={asked} />
        </p>
      ) : null}
    </form>
  );
}
