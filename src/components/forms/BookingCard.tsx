"use client";

import Link from "next/link";
import { Fragment, Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { booking } from "@/content/home";
import { registerPage } from "@/content/register";
import { EnquiryForm, type Reached } from "@/components/forms/EnquiryForm";
import { Icon } from "@/components/blocks/Icon";
import { useMediaQuery, useOnScreen } from "@/lib/hooks";
import { BOOKING_ZONE, addDays, dayIn, isOpenDay, longDay, placeOf, shortWeekday, slotInstant, slotKey, sydneyToday, timeIn, weekday, type DayKey } from "@/lib/booking";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** How many weeks the calendar shows, from the current week's Monday: enough to hold every open day. */
const WEEKS = 5;

// Today in Sydney and the visitor's own zone, read on the client only: the server renders the calendar
// without dates, so the first paint never disagrees with the visitor's clock or zone.
const noop = () => () => {};
const todayKey = () => sydneyToday();
const zoneKey = () => Intl.DateTimeFormat().resolvedOptions().timeZone || BOOKING_ZONE;

const partsOf = (k: DayKey) => k.split("-").map(Number) as [number, number, number];
const monthName = (k: DayKey, style: "long" | "short" = "long") => {
  const [y, m] = partsOf(k);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-AU", { timeZone: "UTC", month: style });
};

/**
 * A Sydney time as a zone's clock reads it, or null where it reads the same (the zone keeps Sydney's
 * clock that day). On another calendar day there the day goes with it: short on the time buttons
 * ("3:30 pm Mon"), in full in the summary and the confirmation ("3:30 pm Monday 26 October").
 */
function readingIn(zone: string, d: DayKey, slot: string, full = false) {
  const at = slotInstant(d, slot);
  if (!at) return null;
  const t = timeIn(at, zone);
  const k = dayIn(at, zone);
  if (k === d && t === slot) return null;
  return `${t}${k === d ? "" : ` ${full ? longDay(k) : shortWeekday(k)}`}`;
}

type Taken = { live: boolean; taken: ReadonlySet<string> };
const UNASKED: Taken = { live: false, taken: new Set() };

/**
 * Which times are taken, asked of our own calendar (/api/times) once, as the card comes near the screen. Until it
 * answers, or if it never does, every time shows as open and a time is asked for rather than booked; the route checks
 * the calendar again when the demo is sent, so nobody can book a time that has gone.
 */
function useTaken(): [React.RefObject<HTMLDivElement | null>, Taken, (key: string) => void] {
  const [ref, near] = useOnScreen<HTMLDivElement>("600px");
  const [state, setState] = useState<Taken>(UNASKED);
  const asked = useRef(false);
  useEffect(() => {
    if (!near || asked.current) return;
    asked.current = true;
    fetch("/api/times")
      .then((res) => (res.ok ? (res.json() as Promise<{ live?: boolean; taken?: string[] }>) : null))
      .then((said) => said?.live && setState((now) => ({ live: true, taken: new Set([...now.taken, ...(said.taken ?? [])]) })))
      .catch(() => {});
  }, [near]);
  return [ref, state, (key) => setState((now) => ({ ...now, taken: new Set([...now.taken, key]) }))];
}

/** Moves focus to a step's heading or summary as it opens. */
const focusOnMount = (el: HTMLElement | null) => el?.focus();

/**
 * The booking card, in steps like a scheduler's (its title sits in the card's body, Finale): the call's facts
 * over a calendar of the coming five weeks, Monday first, running on into the next month (weekdays from
 * tomorrow to four weeks out are open, in Sydney; where a month turns, its short name stands as muted text
 * over the first day's column), then the day's times (shown muted under "Pick a day" until one is picked, so
 * the card holds no blank), then the short enquiry step with the chosen time over it, in three lines. One selection state throughout: the accent edge on the pale tint, for the day
 * and for the chosen call method; fields are white with the control edge. Times are Sydney time;
 * where the visitor's clock reads them differently, each also reads in theirs, with their own day when it
 * falls on another (a Monday evening in London for a Tuesday morning in Sydney). On a phone, picking a
 * day swaps the calendar for that day's times under "All days" (the calendar leaves the flow meanwhile,
 * so the card ends under the times). The steps share one grid cell; the details step leaves the flow
 * while another step shows (on a phone it also mounts only once first
 * reached), so the calendar is never left over a tall blank, the card grows only when the visitor opens
 * the details, and what was typed survives a change of time.
 *
 * Where our calendar answers (useTaken), the times it is busy in read as taken, a day with none left is closed,
 * and the demo is booked on the spot: the card ends on what was booked, how we will talk and where the invitation
 * went. Without it nothing is booked here: the day and time travel with the enquiry (source "booking") and a person
 * confirms them by email. If the time has gone meanwhile, or the day has turned today while the card was open, the
 * card goes back to the calendar with the route's line over it. "Send us a message instead" skips the time.
 *
 * Until script runs the card is its own frame: the weekdays over blank day discs, the times muted, and a line
 * that leads to the enquiry form instead. The real days then fill that frame in place, so nothing moves.
 *
 * With `showNext` (/register-interest), a status line under the facts names the first open time, worked
 * out from the card's own calendar in the visitor's clock (NextOpen). With `scene` (the home finale, whose
 * ticks stand beside the card and say its facts) the card is the compact one: the zone is named over the
 * times instead, a new month inside its first day, and in a card wide enough (a tablet's) the times stand
 * beside the days.
 */
export function BookingCard({ showNext = false, scene = false }: { showNext?: boolean; scene?: boolean } = {}) {
  const today = useSyncExternalStore(noop, todayKey, () => "");
  const zone = useSyncExternalStore(noop, zoneKey, () => BOOKING_ZONE);
  const phone = useMediaQuery("(max-width: 47.99rem)");
  const [day, setDay] = useState<DayKey | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [skip, setSkip] = useState(false);
  // The route's line when the day asked for has closed; it stays over the calendar while another day is
  // found and clears as the calendar step closes, so it never moves the calendar under the pointer.
  const [rejected, setRejected] = useState<string | null>(null);
  // While a request is out, the ways back hold still, so the confirmation always names what was sent.
  const [sending, setSending] = useState(false);
  // Once the request is sent the card keeps its confirmation: no way back to change the time.
  const [sent, setSent] = useState<"asked" | "booked" | null>(null);
  const [card, { live, taken }, setTaken] = useTaken();
  // On a phone the details step mounts when first reached and then stays, so a change of time keeps
  // what was typed (it is set by the buttons that open it).
  const [reached, setReached] = useState(false);
  // Where focus goes once a step opens from a button in the step that closes (it turns inert).
  const focusTo = useRef<"calendar" | "form" | "rejected" | null>(null);
  const setFocusTo = (to: "calendar" | "form" | "rejected") => {
    focusTo.current = to;
  };
  const monthRef = useRef<HTMLParagraphElement>(null);
  const formStartRef = useRef<HTMLButtonElement>(null);
  const rejectedRef = useRef<HTMLParagraphElement>(null);

  const local = (d: DayKey, slot: string, full = false) => readingIn(zone, d, slot, full);
  // Whether the facts say the times show in the visitor's zone too: if any open day reads differently,
  // worked out once over the whole window, so the line never changes as days are picked (Brisbane
  // matches Sydney until Sydney's daylight saving starts). Clocks change at night, so a day's first
  // time stands for all six.
  const isTaken = (d: DayKey, t: string) => taken.has(slotKey(d, t));
  const isOpen = (d: DayKey) => !!today && isOpenDay(d, today, booking.daysAhead) && booking.times.some((t) => !isTaken(d, t));
  const elsewhere = useMemo(
    () => !!today && Array.from({ length: booking.daysAhead }, (_, i) => addDays(today, i + 1)).some((d) => isOpenDay(d, today, booking.daysAhead) && readingIn(zone, d, booking.times[0]) !== null),
    [today, zone],
  );
  const step: "calendar" | "times" | "form" = skip || (day && time) ? "form" : phone && day ? "times" : "calendar";
  const call = day && time ? { date: day, slot: time, timeZone: zone } : undefined;
  const reading = day && time ? local(day, time, true) : null;
  const yours = reading ? `${reading} ${booking.yours}` : null;
  const when = day && time ? `${longDay(day)} at ${time} Sydney time${yours ? ` (${yours})` : ""}` : "";

  // After React has lifted `inert` from the step that opened, focus its first line.
  useEffect(() => {
    const to = focusTo.current;
    if (!to) return;
    focusTo.current = null;
    (to === "calendar" ? monthRef.current : to === "rejected" ? rejectedRef.current : formStartRef.current)?.focus();
  }, [step]);

  const pickDay = (d: DayKey | null) => {
    // On a phone a day opens its own step, so the line can go now; elsewhere it waits for a time.
    if (phone) setRejected(null);
    setDay(d);
  };
  const pickTime = (t: string) => {
    setRejected(null);
    setReached(true);
    setTime(t);
  };

  return (
    // White fields inside the card (the surface's field fill), and the form's chosen call method in the
    // card's one selection state: the accent edge on the tint, as the picked day.
    <div ref={card} className="@container grid [--s-field:var(--color-white)] [&_label:has(input[type=radio]:checked)]:border-accent [&_label:has(input[type=radio]:checked)]:bg-tint [&_input[type=radio]]:accent-accent">
      {/* The calendar, with the picked day's times under it (on a phone, their own step, and while they
          show the calendar leaves the flow, so the card ends under the six times). */}
      <Step on={step === "calendar"} collapse={phone && step === "times"}>
        {scene ? null : <Facts elsewhere={elsewhere} zone={zone} />}
        {showNext ? <NextOpen today={today} zone={zone} isTaken={isTaken} /> : null}
        {rejected ? (
          <p ref={rejectedRef} tabIndex={-1} className={`text-small font-medium text-error focus-visible:outline-none ${scene ? "mb-4" : "mt-5"}`}>
            {rejected}
          </p>
        ) : null}
        <div className={`contents ${scene ? "@[40rem]:grid @[40rem]:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] @[40rem]:gap-x-10" : ""}`}>
          <Calendar today={today} day={day} isOpen={isOpen} onPick={pickDay} monthRef={monthRef} scene={scene} />
          <div className={`contents ${scene ? "@[40rem]:flex @[40rem]:flex-col" : ""}`}>
            {phone ? null : (
              // Before a day is picked the times show muted (inert and hidden from assistive technology, which
              // hears one line instead) under "Pick a day", so the card keeps its height with nothing blank in
              // it. The server cannot know a phone, so there the styles leave them out until script does.
              <div className={`max-md:hidden ${scene ? "mt-5 @[40rem]:mt-0" : "mt-6"}`}>
                {day ? null : <p className="sr-only">{booking.previewNote}</p>}
                <Times day={day} local={local} isTaken={isTaken} onPick={pickTime} preview={!day} zoneLine={scene ? zoneLine(elsewhere, zone) : undefined} />
              </div>
            )}
            <Skip
              live={!!today}
              className={scene ? "mt-5 @[40rem]:mt-auto" : "mt-6"}
              onSkip={() => {
                setRejected(null);
                setReached(true);
                setSkip(true);
                setFocusTo("form");
              }}
            />
          </div>
        </div>
      </Step>

      {/* A phone's times step: the day's times under a way back to every day. */}
      <Step on={step === "times"}>
        <button
          type="button"
          onClick={() => {
            pickDay(null);
            setFocusTo("calendar");
          }}
          className="min-h-6 self-start text-small font-medium text-accent hover:underline hover:underline-offset-4"
        >
          ← {booking.allDays}
        </button>
        {step === "times" && day ? (
          <>
            <p ref={focusOnMount} tabIndex={-1} className="mt-4 text-body font-semibold text-ink focus-visible:outline-none">
              {longDay(day)}
            </p>
            {local(day, booking.times[0]) ? <p className="mt-1 text-small text-muted">{shownIn(zone)}</p> : null}
            <p aria-live="polite" className="sr-only">{`${booking.times.filter((t) => !isTaken(day, t)).length} times on ${longDay(day)}`}</p>
            <div className="mt-3">
              <Times day={day} local={local} isTaken={isTaken} onPick={pickTime} heading={false} />
            </div>
          </>
        ) : null}
      </Step>

      {/* The short enquiry step, with the chosen time over it. It is out of the flow while another step
          shows, so the calendar holds no blank under it, and it keeps what was typed; on a phone it also
          mounts only when first reached. */}
      {phone && !reached ? null : (
      <Step on={step === "form"} collapse>
        {sent === "booked" ? null : day && time ? (
          <div ref={step === "form" ? focusOnMount : undefined} tabIndex={-1} className="mb-6 flex items-start justify-between gap-4 rounded-card bg-tint p-4 focus-visible:outline-none">
            {/* The chosen call in three lines: the day, the Sydney time, and the visitor's own where it differs. */}
            <p className="flex items-start gap-3 text-small leading-[1.5] text-ink">
              <Icon name="clock" className="mt-0.5 size-4 shrink-0 text-accent" />
              <span>
                <span className="block font-medium">{longDay(day)}</span>
                <span className="block text-muted">{time} Sydney time</span>
                {yours ? <span className="block text-muted">{yours}</span> : null}
              </span>
            </p>
            {sent ? null : (
              <button
                type="button"
                disabled={sending}
                onClick={() => {
                  setTime(null);
                  // On a phone the day's times open with their heading focused; elsewhere, the calendar.
                  if (!phone) setFocusTo("calendar");
                }}
                className="min-h-6 shrink-0 text-small font-medium text-accent enabled:hover:underline enabled:hover:underline-offset-4 disabled:text-muted"
              >
                {booking.change}
              </button>
            )}
          </div>
        ) : sent ? null : (
          <button
            ref={formStartRef}
            type="button"
            disabled={sending}
            onClick={() => {
              setSkip(false);
              setFocusTo("calendar");
            }}
            className="mb-6 min-h-6 self-start text-small font-medium text-accent enabled:hover:underline enabled:hover:underline-offset-4 disabled:text-muted"
          >
            ← {booking.pick}
          </button>
        )}
        <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
          <EnquiryForm
            variant="booking"
            call={call}
            callFields={!skip}
            onSlotRejected={(message) => {
              // The day has closed or the time has gone since the card was opened: that time now reads as
              // taken, and the card goes back to the calendar with the route's line over it.
              if (day && time) setTaken(slotKey(day, time));
              setRejected(message);
              setTime(null);
              setDay(null);
              setFocusTo("rejected");
            }}
            onSending={setSending}
            onSent={(booked) => setSent(booked ? "booked" : "asked")}
            submitLabel={call ? booking.submit[live ? "live" : "ask"] : booking.message}
            success={call ? booking.success(when) : booking.sent}
            booked={(reached) => (day && time ? <Booked day={day} time={time} yours={yours} reached={reached} /> : null)}
          />
        </Suspense>
        {call && !sent ? <p className="mt-4 text-small text-muted">{booking.note[live ? "live" : "ask"]}</p> : null}
      </Step>
      )}
    </div>
  );
}

/** The end of a booking: a tick, what was booked, how we will talk and where the invitation went. */
function Booked({ day, time, yours, reached }: { day: DayKey; time: string; yours: string | null; reached: Reached }) {
  const b = booking.booked;
  const rows = [
    { icon: "calendar" as const, label: b.when, text: `${longDay(day)}, ${time} Sydney time`, more: yours },
    { icon: reached.callBy === "phone" ? ("phone" as const) : ("video" as const), label: b.how, text: reached.callBy === "phone" ? b.phone(reached.phone) : b.video },
    { icon: "mail" as const, label: b.invite, text: b.sentTo(reached.email) },
  ];
  return (
    <>
      <span aria-hidden="true" data-booked="" className="flex size-12 items-center justify-center rounded-pill bg-accent text-white">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m5.5 12.5 4.300 4.300 8.700-9.600" pathLength="1" className="booked-tick" />
        </svg>
      </span>
      <h2 ref={focusOnMount} tabIndex={-1} className="mt-5 text-h3 focus-visible:outline-none">
        {b.headline}
      </h2>
      <dl className="mt-6 border-t border-line">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start gap-3 border-b border-line py-4 text-small leading-[1.5]">
            <Icon name={r.icon} className="mt-0.5 size-4 shrink-0 text-accent" />
            <div className="min-w-0">
              <dt className="text-muted">{r.label}</dt>
              <dd className="font-medium text-ink [overflow-wrap:anywhere]">
                {r.text}
                {r.more ? <span className="block font-normal text-muted">{r.more}</span> : null}
              </dd>
            </div>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-small text-muted">{b.change}</p>
    </>
  );
}

/**
 * One step of the card: all share the grid's one cell, and a step not shown is invisible and inert.
 * With `collapse` a step not shown also leaves the flow (display none), so it holds no room.
 */
function Step({ on, collapse = false, children }: { on: boolean; collapse?: boolean; children: ReactNode }) {
  return (
    <div inert={!on} aria-hidden={!on || undefined} className={`flex-col [grid-area:1/1] ${on ? "flex" : collapse ? "hidden" : "invisible flex"}`}>
      {children}
    </div>
  );
}


const SYDNEY = booking.facts.find((f) => f.icon === "globe")?.text;
/** The zone line where the visitor's clock differs: "Sydney time, shown in London time too". */
const shownIn = (zone: string) => `${SYDNEY}, shown in ${placeOf(zone)} time too`;
const zoneLine = (elsewhere: boolean, zone: string) => (elsewhere ? shownIn(zone) : SYDNEY);

/**
 * The call's facts under the card's title: how long, how, and the zone the times are in (and that they show in
 * yours too). The zone keeps a row of its own, so naming the visitor's zone, known on the client only, moves nothing.
 */
function Facts({ elsewhere, zone }: { elsewhere: boolean; zone: string }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
      {booking.facts.map((f) => (
        <li key={f.text} className={`flex items-center gap-2 text-small text-muted ${f.icon === "globe" ? "basis-full" : ""}`}>
          <Icon name={f.icon} className="size-4 shrink-0 text-ink" />
          {f.icon === "globe" ? zoneLine(elsewhere, zone) : f.text}
        </li>
      ))}
    </ul>
  );
}

/**
 * The first open time as a status line, read in the visitor's clock
 * ("Thursday 10 December, 9:30 am Sydney time", or their own time and day where those differ). The
 * small step on the pale tint with the hard corners and an accent dot. Its room is held from the first paint by
 * its longest reading, unseen in the same cell (today is known on the client only, and on a phone the line
 * takes two), so it never moves the calendar; it is left out if no day is open.
 */
function NextOpen({ today, zone, isTaken }: { today: DayKey; zone: string; isTaken: (d: DayKey, t: string) => boolean }) {
  let text: ReactNode = "";
  const days = today ? Array.from({ length: booking.daysAhead }, (_, i) => addDays(today, i + 1)).filter((d) => isOpenDay(d, today, booking.daysAhead)) : [];
  const [first, slot] = days.flatMap((d) => booking.times.filter((t) => !isTaken(d, t)).map((t) => [d, t] as const))[0] ?? [];
  const at = first && slot ? slotInstant(first, slot) : null;
  if (first && at) {
    const k = dayIn(at, zone);
    const t = timeIn(at, zone);
    // The time and whose it is never part, so a line that wraps breaks after the day.
    const when = k === first && t === slot ? `${t} Sydney time` : `${t} ${booking.yours}`;
    text = (
      <>
        {longDay(k)}, <span className="whitespace-nowrap">{when}</span>
      </>
    );
  }
  if (today && !text) return null;
  // The dot sits in its own column, so a line that wraps keeps its words aligned.
  const line = (reading: ReactNode, held = false) => (
    <p aria-hidden={held || undefined} className={`flex max-w-none items-baseline gap-2 rounded-hard bg-tint px-2.5 py-1 text-small leading-[1.5] text-ink [grid-area:1/1] ${held ? "invisible" : ""}`}>
      <span aria-hidden="true" className="size-1.5 shrink-0 -translate-y-px rounded-pill bg-accent forced-colors:bg-[CanvasText]" />
      <span>
        {registerPage.nextOpen}: {reading}
      </span>
    </p>
  );
  return (
    <div className="mt-4 grid items-start justify-items-start">
      {line(
        <>
          Wednesday 30 September, <span className="whitespace-nowrap">9:30 am Sydney time</span>
        </>,
        true,
      )}
      {text ? line(text) : null}
    </div>
  );
}

// A day's round cell, as wide as its column allows up to 44px.
const dayCell = "relative mx-auto flex aspect-square w-full max-w-11 items-center justify-center rounded-pill text-small";

/**
 * The five weeks from this week's Monday, with the open days as buttons: a filled paper circle with an
 * ink numeral at rest (its edge turning ink on hover), the accent edge on the tint once picked; closed
 * days are plain muted numerals. Where a month turns after the first cell, a short row over that
 * week names the new month, in muted text over its first day's column (in the `scene` card, the first day
 * itself reads "1 Jan"). Without its dates (before script) it is the same frame with blank discs.
 */
function Calendar({ today, day, isOpen, onPick, monthRef, scene }: { today: DayKey; day: DayKey | null; isOpen: (d: DayKey) => boolean; onPick: (d: DayKey) => void; monthRef: RefObject<HTMLParagraphElement | null>; scene: boolean }) {
  const start = today ? addDays(today, -((weekday(today) + 6) % 7)) : null;
  const cells = start ? Array.from({ length: WEEKS * 7 }, (_, i) => addDays(start, i)) : Array.from({ length: WEEKS * 7 }, () => null);
  const end = start ? addDays(start, WEEKS * 7 - 1) : null;
  // One month: "December 2026"; two in one year: "November – December 2026"; across a new year each month
  // keeps its own year: "December 2026 – January 2027".
  const span =
    start && end
      ? partsOf(start)[1] === partsOf(end)[1]
        ? `${monthName(start)} ${partsOf(start)[0]}`
        : partsOf(start)[0] === partsOf(end)[0]
          ? `${monthName(start)} – ${monthName(end)} ${partsOf(end)[0]}`
          : `${monthName(start)} ${partsOf(start)[0]} – ${monthName(end)} ${partsOf(end)[0]}`
      : null;
  const weeks = Array.from({ length: WEEKS }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  return (
    <div className={scene ? undefined : "mt-5 border-t border-line pt-5"}>
      <p ref={monthRef} id="booking-month" tabIndex={-1} className="text-body font-semibold text-ink focus-visible:outline-none">
        {span ?? (
          <>
            <span className="sr-only">{booking.pick}</span>
            <span aria-hidden="true" className="inline-block h-3 w-44 rounded-pill bg-mist" />
          </>
        )}
      </p>
      <div role="group" aria-labelledby="booking-month" className="mt-3 grid grid-cols-7 gap-x-1 gap-y-1.5 text-center">
        {WEEKDAYS.map((w) => (
          <span key={w} aria-hidden="true" className="pb-1 text-small text-muted">
            {w}
          </span>
        ))}
        {weeks.map((week, wi) => {
          const turn = week.findIndex((d, di) => !!d && partsOf(d)[2] === 1 && wi * 7 + di > 0);
          const turnDay = turn >= 0 ? week[turn] : null;
          return (
            <Fragment key={wi}>
              {scene ? null : turnDay ? (
                <span aria-hidden="true" className="col-span-7 grid grid-cols-7 gap-x-1">
                  <span style={{ gridColumnStart: turn + 1 }} className="text-small font-medium leading-none text-muted">
                    {monthName(turnDay, "short")}
                  </span>
                </span>
              ) : !start && wi === 1 ? (
                // Five weeks always hold a turn: its row, held until the dates are known.
                <span aria-hidden="true" className="col-span-7 h-3.5" />
              ) : null}
              {week.map((d, di) => {
                const i = wi * 7 + di;
                if (!d) return <span key={i} aria-hidden="true" className={`${dayCell} ${di < 5 ? "bg-paper" : ""}`} />;
                const can = isOpen(d);
                const on = day === d;
                const isToday = d === today;
                const label = scene && turn === di ? `${partsOf(d)[2]} ${monthName(d, "short")}` : partsOf(d)[2];
                if (!can) {
                  return (
                    <span key={i} aria-hidden="true" className={`${dayCell} whitespace-nowrap text-muted`}>
                      {label}
                      {isToday ? <span className="absolute bottom-1 size-1 rounded-pill bg-accent" /> : null}
                    </span>
                  );
                }
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={on}
                    aria-label={longDay(d)}
                    onClick={() => onPick(d)}
                    className={`${dayCell} whitespace-nowrap border transition-[background-color,border-color,color] duration-200 motion-reduce:transition-none forced-colors:border-[ButtonBorder] ${
                      on ? "border-accent bg-tint font-semibold text-accent ring-1 ring-inset ring-accent forced-colors:border-[Highlight] forced-colors:ring-0" : "border-transparent bg-paper font-medium text-ink hover:border-ink"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

/**
 * A day's six times, each with the visitor's own reading under it where it differs (the zone line above
 * says whose). Its name reads in full: "9:30 am Sydney time, 3:30 pm Mon your time". As a preview (no
 * day picked yet) the six show muted with a dashed edge under "Pick a day", inert and hidden from
 * assistive technology, so the card shows what comes next instead of holding a blank. `zoneLine` names the
 * zone under the heading, where nothing else in the card does.
 */
function Times({ day, local, isTaken, onPick, preview = false, heading = true, zoneLine }: { day: DayKey | null; local: (d: DayKey, slot: string) => string | null; isTaken: (d: DayKey, slot: string) => boolean; onPick: (t: string) => void; preview?: boolean; heading?: boolean; zoneLine?: string }) {
  return (
    <div>
      {heading ? (
        <p aria-hidden={preview || undefined} className="text-small font-medium text-ink">
          {day ? longDay(day) : booking.pick}
        </p>
      ) : null}
      {zoneLine ? <p className="text-small text-muted">{zoneLine}</p> : null}
      <ul
        aria-label={day ? `Times on ${longDay(day)}` : booking.pick}
        aria-hidden={preview || undefined}
        inert={preview}
        className={`${heading ? "mt-3" : ""} grid grid-cols-2 gap-2 @[22rem]:grid-cols-3 ${zoneLine ? "@[40rem]:grid-cols-2" : ""}`}
      >
        {booking.times.map((t) => {
          const yours = day ? local(day, t) : null;
          const gone = !!day && isTaken(day, t);
          return (
            <li key={t}>
              <button
                type="button"
                disabled={gone}
                onClick={() => onPick(t)}
                className={`flex min-h-10 w-full flex-col items-center justify-center rounded-pill border px-2 py-1.5 text-small leading-tight transition-[background-color,border-color,color] duration-200 motion-reduce:transition-none ${
                  preview || gone ? `border-dashed border-hairline text-muted ${gone ? "line-through" : ""}` : "border-line bg-white text-ink hover:border-accent hover:text-accent"
                }`}
              >
                {t}
                {gone ? <span className="sr-only"> Sydney time, {booking.takenLabel}</span> : null}
                {yours && !gone ? (
                  <>
                    <span className="sr-only"> Sydney time, </span>
                    <span className="text-small leading-tight text-muted">
                      {yours}
                      <span className="sr-only"> {booking.yours}</span>
                    </span>
                  </>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The way past the calendar. Until script runs (`live`) it is a link to the enquiry form's own page. */
function Skip({ live, onSkip, className }: { live: boolean; onSkip: () => void; className: string }) {
  const look = `min-h-6 self-start text-left text-small font-medium text-accent ${className}`;
  return live ? (
    <button type="button" onClick={onSkip} className={`${look} hover:underline hover:underline-offset-4`}>
      {booking.skip}
    </button>
  ) : (
    <p className={look}>
      {booking.slow}{" "}
      <Link href="/register-interest" className="underline underline-offset-4">
        Send us a message
      </Link>{" "}
      instead.
    </p>
  );
}
