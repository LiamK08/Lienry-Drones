"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { registerPage } from "@/content/register";
import { BookingCard } from "@/components/forms/BookingCard";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { useIndicator } from "@/components/home/useIndicator";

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
 * glides to the next choice (useIndicator, 250ms, none under reduced motion); until it has measured, the
 * chosen tab draws its own, so the choice shows from the first paint. Arrow keys, Home and End move along
 * the pair, and focus selects.
 *
 * ?mode=call opens it on the call, and so does the close's "#book" (the card's own anchor); either wins
 * until someone picks, and a pick is kept while the address stays as it was. The booking card mounts when
 * first opened and then stays, hidden while the form shows, so a picked day and anything typed survive a
 * switch. Both panels read the enquirer type the page's tabs share (?type= and its labels unchanged).
 * data-sweep="form": the switch changes the card's height, so the band's height follows it (check 3).
 */
export function EnquiryModes() {
  const m = registerPage.modes;
  const fromUrl = useSearchParams().get("mode") === "call";
  const hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const key = `${fromUrl ? "call" : ""}|${hash}`;
  const wanted: Mode = fromUrl || hash === "#book" ? "call" : "write";
  const [picked, setPicked] = useState<{ mode: Mode; key: string } | null>(null);
  const mode = picked && picked.key === key ? picked.mode : wanted;
  // Whether the booking card has been opened (it then stays mounted).
  const [opened, setOpened] = useState(false);
  if (mode === "call" && !opened) setOpened(true);
  const rowRef = useRef<HTMLDivElement>(null);
  useIndicator(rowRef, MODES.indexOf(mode));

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
    <div data-sweep="form">
      <div ref={rowRef} role="tablist" aria-label={m.label} className="group/ind relative grid grid-cols-2 rounded-pill bg-paper p-1">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-(--ih) w-(--iw) translate-x-(--ix) translate-y-(--iy) rounded-pill bg-white opacity-0 shadow-[0_1px_3px_rgb(17_26_34/0.12)] group-data-[indicator-ready]/ind:opacity-100 group-data-[indicator-ready]/ind:transition-[translate,width] group-data-[indicator-ready]/ind:duration-[250ms] group-data-[indicator-ready]/ind:ease-instrument motion-reduce:transition-none! forced-colors:border forced-colors:border-[Highlight]"
        />
        {MODES.map((k, i) => {
          const on = k === mode;
          return (
            <button
              key={k}
              id={`${ID}-tab-${k}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${ID}-panel-${k}`}
              tabIndex={on ? 0 : -1}
              data-indicator-item=""
              onClick={() => pick(k)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`relative z-10 flex h-10 cursor-pointer items-center justify-center rounded-pill text-small font-medium transition-[color] duration-200 ease-instrument motion-reduce:transition-none ${
                on ? "text-ink" : "text-fg-muted hover:text-ink"
              }`}
            >
              {/* The chosen tab's own pill, until the gliding one has measured. */}
              <span aria-hidden="true" className={`absolute inset-0 -z-10 rounded-pill bg-white shadow-[0_1px_3px_rgb(17_26_34/0.12)] ${on ? "group-data-[indicator-ready]/ind:invisible" : "invisible"}`} />
              {m[k]}
            </button>
          );
        })}
      </div>
      <div id={`${ID}-panel-write`} role="tabpanel" aria-labelledby={`${ID}-tab-write`} hidden={mode !== "write"} className="mt-6 md:mt-8">
        <EnquiryForm />
      </div>
      <div id={`${ID}-panel-call`} role="tabpanel" aria-labelledby={`${ID}-tab-call`} hidden={mode !== "call"} className="mt-6 md:mt-8">
        {opened ? <BookingCard showNext /> : null}
      </div>
    </div>
  );
}
