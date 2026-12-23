"use client";

import { useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { registerPage } from "@/content/register";
import { BookingCard } from "@/components/forms/BookingCard";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { useEnquiry } from "@/components/forms/EnquiryTypeTabs";
import s from "./EnquiryScene.module.css";

type Mode = "write" | "call";
const MODES: readonly Mode[] = ["write", "call"];
const ID = "mode";

// The address's hash, read on the client only: the close's "#book" opens the card on the call.
const subscribeHash = (on: () => void) => {
  window.addEventListener("hashchange", on);
  return () => window.removeEventListener("hashchange", on);
};
const readHash = () => window.location.hash;

/**
 * The form card's switch on /register-interest: "Write to us" (the enquiry form) or "Book a call" (the
 * booking card, with its next open time). Two tabs in a pill track, the chosen one on a white pill that
 * glides across (250ms, none under reduced motion). Arrow keys, Home and End move along the pair, and focus
 * selects.
 *
 * Both sides are in the served page, so the form is there at the first paint, and from 1024 they share one
 * cell, so the card keeps one height whichever shows and what was picked or typed in either stays. ?mode=call
 * opens it on the call, and so does the close's "#book"; either wins until someone picks, and a pick is kept
 * while the address stays as it was. Which side shows is written once, as `data-mode`, so the page's own
 * script can set it before the first paint (OpenFromAddress); hence suppressHydrationWarning.
 * `sent` is drawn under the confirmation once an enquiry has gone.
 * data-sweep="form": below 1024 the switch changes the card's height, so the band's follows it (check 3).
 */
export function EnquiryModes({ sent }: { sent?: ReactNode }) {
  const m = registerPage.modes;
  const { call: fromUrl } = useEnquiry();
  const hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const key = `${fromUrl ? "call" : ""}|${hash}`;
  const wanted: Mode = fromUrl || hash === "#book" ? "call" : "write";
  const [picked, setPicked] = useState<{ mode: Mode; key: string } | null>(null);
  const mode = picked && picked.key === key ? picked.mode : wanted;

  const pick = (to: Mode) => {
    // A pick clears the close's "#book", so following it again opens the call again.
    let k = key;
    if (hash === "#book") {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      k = `${fromUrl ? "call" : ""}|`;
    }
    setPicked({ mode: to, key: k });
  };

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const n = MODES.length;
    const to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(MODES[to]);
    document.getElementById(`${ID}-tab-${MODES[to]}`)?.focus();
  }

  return (
    <div id="enquiry" data-sweep="form" data-mode={mode} suppressHydrationWarning className={s.modes}>
      <div role="tablist" aria-label={m.label} className={s.switch}>
        <span aria-hidden="true" className={s.pill} />
        {MODES.map((k, i) => {
          const on = k === mode;
          return (
            <button key={k} id={`${ID}-tab-${k}`} data-side={k} type="button" role="tab" aria-selected={on} aria-controls={`${ID}-panel-${k}`} tabIndex={on ? 0 : -1} onClick={() => pick(k)} onKeyDown={(e) => onKeyDown(e, i)} className={s.tab}>
              {m[k]}
            </button>
          );
        })}
      </div>
      <div className={s.sides}>
        <div id={`${ID}-panel-write`} data-side="write" role="tabpanel" aria-labelledby={`${ID}-tab-write`} className={s.side}>
          <EnquiryForm art={sent} />
        </div>
        <div id={`${ID}-panel-call`} data-side="call" role="tabpanel" aria-labelledby={`${ID}-tab-call`} className={s.side}>
          <BookingCard showNext />
        </div>
      </div>
    </div>
  );
}
