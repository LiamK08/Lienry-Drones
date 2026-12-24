"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { landlordStory } from "@/content/homes";
import { useOnScreen } from "@/lib/hooks";
import { RequestPanel, useCleanDemo, type CleanDemo } from "@/components/request/RequestPanel";
import { HouseScene } from "@/components/drawings/HouseScene";
import { Picture } from "@/components/ui/Picture";
import styles from "./RequestStory.module.css";

const { clocks, pictures, steps, arriving } = landlordStory;

/** The pictures in the story's order: a scene drawn in code (HouseScene) at each end and as we arrive, and a still of
 *  each area while the drone washes it. */
const story = { before: pictures.before, ready: { ...arriving, scene: "ready" as const }, driveway: pictures.driveway, panels: pictures.panels, windows: pictures.windows, after: pictures.after };
type Shot = keyof typeof story;
const shots = Object.entries(story) as [Shot, (typeof story)[Shot]][];

/** What the picture shows: before a clean (and while the request is on its way), the trailer at the house, each area
 *  as the drone washes it, then after. */
function shotOf(demo: CleanDemo): Shot {
  if (demo.phase === "choose") return "before";
  if (demo.phase === "done") return "after";
  if (demo.step === "sending") return "before";
  return demo.step === "arriving" ? "ready" : (demo.chosen[demo.active] ?? "after");
}

/* ------------------------------------------------------------------ the water */

// Traced over each still in its own coordinates (300 wide, 3:4 or 2:3): the hose the water comes along, and
// the jets it leaves in. They run only while that still is on show.
const water: Partial<Record<Shot, { box: string; hose: string; jets: string[]; mist: [number, number, number, number] }>> = {
  driveway: {
    box: "0 0 300 400",
    hose: "M0 246C16 251 30 259 45 261 62 262 66 240 70 222 72 208 71 190 72 173",
    jets: ["M145 218 170 272", "M145.5 218 176 274", "M146 218 183 275", "M146.5 218 190 276", "M147 217.5 196 276", "M147.5 217 202 275", "M148 217 207 273"],
    mist: [189, 274, 24, 4.5],
  },
  panels: {
    box: "0 0 300 400",
    hose: "M254 196 225 170C210 157 195 146 182 137L168 125.5",
    jets: ["M115 158 94 178", "M115.5 158.5 95.5 180", "M116 159 97 181", "M116.5 159 99 181"],
    mist: [96, 180, 7, 3.5],
  },
  windows: {
    box: "0 0 300 450",
    hose: "M300 291C284 286 268 284 250 280 226 274 216 263 194 263 164 263 144 281 124 282 112 281 112 268 114 256 116 242 118 234 122 224L132 203",
    jets: ["M166 223 165 252", "M169.5 224 169 259", "M173 225 173 254", "M176.5 225 176 261", "M180 225 180.5 256", "M183.5 224 184 260", "M187 223 188 251"],
    mist: [176, 259, 13, 4],
  },
};

function Water({ shot, on }: { shot: Shot; on: boolean }) {
  const w = water[shot];
  if (!w) return null;
  return (
    <svg aria-hidden="true" viewBox={w.box} className={`absolute inset-0 h-full w-full ${styles.water}`} data-on={on ? "" : undefined} fill="none" strokeLinecap="round">
      <radialGradient id={`mist-${shot}`}>
        <stop offset="0" stopColor="var(--color-white)" />
        <stop offset="1" stopColor="var(--color-white)" stopOpacity="0" />
      </radialGradient>
      <path className={styles.hose} d={w.hose} pathLength={100} />
      {w.jets.map((d, i) => (
        <path key={d} className={styles.jet} d={d} style={{ animationDelay: `${-i * 130}ms` }} />
      ))}
      <ellipse className={styles.mist} cx={w.mist[0]} cy={w.mist[1]} rx={w.mist[2] * 1.4} ry={w.mist[3] * 1.8} fill={`url(#mist-${shot})`} />
    </svg>
  );
}

/* ----------------------------------------------------------------- the clocks */

const tick = (notify: () => void) => {
  const t = setInterval(notify, 1000);
  return () => clearInterval(t);
};
const seconds = () => Math.floor(Date.now() / 1000);

type Reading = { h: number; m: number; s: number; text: string; day: string };

function read(at: number, zone: string): Reading {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: zone, weekday: "long", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(at * 1000);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { h: +get("hour"), m: +get("minute"), s: +get("second"), text: `${get("hour")}:${get("minute")}`, day: get("weekday") };
}

/** The two readings, or null before there is a clock to read (the server, and the first paint). A visitor who
 *  shares Sydney's time sees London's instead, and is told so. */
function useClocks() {
  const now = useSyncExternalStore(tick, seconds, () => null);
  if (now === null) return null;
  const mine = Intl.DateTimeFormat().resolvedOptions().timeZone || clocks.exampleZone;
  const there = read(now, clocks.there.zone);
  const own = read(now, mine);
  const example = own.text === there.text && own.day === there.day;
  const zone = example ? clocks.exampleZone : mine;
  return { here: example ? read(now, zone) : own, there, example, place: zone.split("/").pop()!.replace(/_/g, " ") };
}

/** A clock face in the drawing kit's hand: pale by day, night after six. Its hands hold at ten past ten until
 *  there is a time to show. */
function Dial({ time, className = "" }: { time: Reading | undefined; className?: string }) {
  const dark = time ? time.h < 6 || time.h >= 18 : false;
  // The second hand is told whole turns, so it never winds back at the minute.
  const { h, m, s } = time ?? { h: 10, m: 10, s: 0 };
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80" fill="none" strokeLinecap="round" data-dark={dark ? "" : undefined} className={`${styles.dial} ${className}`}>
      <circle cx="40" cy="40" r="38" className={styles.face} strokeWidth="1.5" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={i % 3 ? "M40 8v2.5" : "M40 7.5v6"} transform={`rotate(${i * 30} 40 40)`} className={i % 3 ? styles.markSoft : styles.mark} strokeWidth={i % 3 ? 1.5 : 2} />
      ))}
      {time ? <path d="M40 47V13" transform={`rotate(${s * 6} 40 40)`} className={styles.second} strokeWidth="1" /> : null}
      <path d="M40 40V23.5" transform={`rotate(${h * 30 + m / 2} 40 40)`} className={styles.mark} strokeWidth="3.5" />
      <path d="M40 40V14.5" transform={`rotate(${m * 6 + s / 10} 40 40)`} className={styles.mark} strokeWidth="2.25" />
      <circle cx="40" cy="40" r="2.75" className={styles.pin} />
    </svg>
  );
}

function ClockCard({ time, label, short, place, landed, className = "" }: { time: Reading | undefined; label: string; short?: string; place: string; landed?: boolean; className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 md:gap-4 md:rounded-card md:bg-white md:p-4 md:pr-5 md:shadow-screen ${styles.clock} ${className}`} data-landed={landed ? "" : undefined}>
      <Dial time={time} className="size-11 shrink-0 md:size-20" />
      <div className="min-w-0">
        <p className="whitespace-nowrap text-small text-muted">
          {short ? (
            <>
              <span className="md:hidden">{short}</span>
              <span className="max-md:hidden">{label}</span>
            </>
          ) : (
            label
          )}
        </p>
        <p className="font-display text-[1.375rem] leading-[1.15] tracking-tight tabular-nums text-ink md:mt-0.5 md:text-[2rem]">{time?.text ?? "–"}</p>
        <p className="whitespace-nowrap text-small text-muted max-md:hidden">{time ? place : " "}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ the phone */

/** The phone, drawn: its body, its edge, the screen and the camera. The panel is laid over the screen. */
function PhoneBody() {
  return (
    <svg aria-hidden="true" viewBox="0 0 344 716" className={`absolute inset-0 h-full w-full max-lg:hidden ${styles.phone}`}>
      <path d="M1 176h3M1 236h3M343 214h-3" stroke="var(--color-ink-hover)" strokeWidth="4" strokeLinecap="round" />
      <path d="M1 212v44M343 190v68" stroke="var(--color-ink-hover)" strokeWidth="3" strokeLinecap="round" />
      <rect x="2" y="0" width="340" height="716" rx="54" fill="var(--color-ink)" />
      <rect x="3" y="1" width="338" height="714" rx="53" fill="none" stroke="var(--color-muted)" strokeWidth="1.5" />
      <rect x="6" y="4" width="332" height="708" rx="50" fill="none" stroke="var(--color-night)" strokeWidth="2" />
      <rect x="13" y="11" width="318" height="694" rx="43" fill="var(--color-white)" />
      <rect x="126" y="23" width="92" height="26" rx="13" fill="var(--color-ink)" />
      <circle cx="203" cy="36" r="4.5" fill="var(--color-ink-hover)" />
      <g fill="var(--color-ink)">
        <path d="M262 39h3v3h-3zM267 36h3v6h-3zM272 33h3v9h-3zM277 30h3v12h-3z" />
        <rect x="287" y="31" width="18" height="10" rx="2" />
        <path d="M306.5 34h1.5v4h-1.5z" />
      </g>
      <path d="M122 695h100" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ the stage */

function stepOf(demo: CleanDemo) {
  if (demo.phase === "choose") return demo.chosen.length ? 0 : -1;
  if (demo.phase === "done") return 3;
  return demo.step === "sending" ? 1 : 2;
}

/**
 * The request and the house that follows it. The working demo runs on the phone; the picture beside it shows the
 * house: our trailer coming before the clean, the drone lifting off beside it, each chosen area while the drone washes
 * it (its water moving), then the clean house with the trailer packed up. Two clocks stand on the picture's foot, the
 * visitor's own and Sydney's. Pressing Send request sends it along the line between them, and only when it lands does
 * anything move at the house.
 *
 * The pictures are stacked in one cell, so each has loaded before it is needed (the later drawn scenes join only
 * once there is a request); the new one fades in over the last, and only the one on show is exposed to assistive
 * tech (the panel's live region tells the story). Below 1024 the picture comes first, the clocks on one card at its
 * foot, and sending the request brings it back into view.
 */
export function RequestStage() {
  const demo = useCleanDemo();
  const time = useClocks();
  const [stageRef, near] = useOnScreen<HTMLDivElement>("0px", 0.35);
  const house = useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = useState(false);
  if (near && !arrived) setArrived(true);

  const shot = shotOf(demo);
  // The picture under the incoming one stays opaque until the next change, and above any picture still
  // fading out, so the fade never shows the empty cell, or an older picture, through the new one.
  const [shown, setShown] = useState(shot);
  const [under, setUnder] = useState<Shot | null>(null);
  if (shot !== shown) {
    setUnder(shown);
    setShown(shot);
  }

  const running = demo.phase === "running";
  const sending = running && demo.step === "sending";
  const isArriving = running && demo.step === "arriving";
  // The drone lifts off as its scene is drawn, so that one is drawn afresh each time we arrive.
  const drawn = (key: Shot) => key === "before" || (key === "ready" ? running && !sending : demo.touched);
  useEffect(() => {
    const el = house.current;
    if (!running || !el || window.innerWidth >= 1024) return;
    const foot = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    const top = el.getBoundingClientRect().top - foot - 12;
    if (top < 0) window.scrollBy({ top, behavior: "smooth" });
  }, [running]);

  const chip = story[shown].chip;
  const current = stepOf(demo);
  const words = !time ? clocks.words.resting : (time.example ? clocks.words.example : clocks.words.here).replace("{here}", time.here.text).replace("{there}", time.there.text);

  return (
    <div ref={stageRef} className={styles.stage}>
      <div ref={house} className={styles.house}>
        <div className="absolute inset-0 overflow-hidden rounded-panel bg-media shadow-float">
          {shots.map(([key, pic]) => {
            const on = key === shown;
            return (
              <div key={key} aria-hidden={!on || undefined} className={styles.shot} data-on={on ? "" : undefined} data-under={key === under ? "" : undefined} data-shot={key}>
                <div className={styles.plate} data-tall={key === "windows" ? "" : undefined} data-drawn={"scene" in pic ? "" : undefined}>
                  {"scene" in pic ? (
                    <div role="img" aria-label={pic.alt} className="h-full w-full">
                      {drawn(key) ? <HouseScene scene={pic.scene} /> : null}
                    </div>
                  ) : (
                    <>
                      <Picture id={pic.id} alt={pic.alt} aspect={key === "windows" ? "2/3" : "3/4"} rounded="none" sizes="(min-width: 1280px) 924px, (min-width: 1024px) 72vw, calc(100vw - 2.5rem)" />
                      <Water shot={key} on={on && running} />
                    </>
                  )}
                </div>
              </div>
            );
          })}
          <span aria-hidden="true" className={styles.sheen} data-on={shown === "after" ? "" : undefined} />
        </div>
        <p aria-hidden="true" className="absolute right-3 top-3 z-20 overflow-hidden rounded-hard bg-white px-3 py-2 text-small font-medium text-ink md:right-5 md:top-5">
          {demo.phase === "done" ? (
            <svg viewBox="0 0 16 16" className="mr-1.5 inline-block size-4 align-[-0.1875rem] text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
            </svg>
          ) : null}
          {chip}
          <span className={styles.bar} style={{ transform: `scaleX(${running && demo.step === "washing" ? demo.progress / 100 : 0})` }} />
        </p>
        <div className={styles.strip}>
          <ClockCard time={time?.here} label={time?.example ? clocks.here.example : clocks.here.label} short={time?.example ? clocks.here.exampleShort : undefined} place={time?.example ? time.here.day : `${time?.place}, ${time?.here.day}`} />
          <svg aria-hidden="true" viewBox="0 0 240 56" className={styles.arc} data-sending={sending ? "" : undefined} fill="none" strokeLinecap="round">
            <path className={styles.arcLine} d="M4 50C70 6 170 6 236 50" />
            <path className={styles.arcPulse} d="M4 50C70 6 170 6 236 50" pathLength={100} />
          </svg>
          <ClockCard time={time?.there} label={clocks.there.label} place={time?.there.day ?? ""} landed={isArriving} />
          <p className={`text-small leading-[1.5] text-muted ${styles.words}`}>{words}</p>
        </div>
      </div>
      <div className={styles.device}>
        <PhoneBody />
        <span aria-hidden="true" className="absolute left-[2.375rem] top-[1.625rem] text-caption font-medium leading-none tabular-nums text-ink max-lg:hidden">
          {time?.here.text}
        </span>
        <RequestPanel demo={demo} nudge={arrived && !demo.touched} className="max-lg:rounded-panel max-lg:p-5 max-lg:shadow-screen lg:absolute lg:inset-x-[1.625rem] lg:bottom-8 lg:top-[4.25rem]" />
      </div>
      <ol className={styles.steps}>
        {steps.map((text, i) => (
          <li key={text} className={styles.step} data-lit={i <= current ? "" : undefined} aria-current={i === current ? "step" : undefined}>
            <span aria-hidden="true" className={styles.number}>
              {i + 1}
            </span>
            {text}
          </li>
        ))}
      </ol>
    </div>
  );
}
