"use client";

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { how } from "@/content/home";
import { Band, Container } from "@/components/ui/Band";
import { Picture } from "@/components/ui/Picture";
import { SectionHead } from "@/components/ui/SectionHead";
import { useOnScreen, usePrefersReducedMotion } from "@/lib/hooks";
import { StagePanel, type StagePanelId } from "@/components/home/DemoPanels";
import { usePageVisible } from "@/components/home/useScenes";

// An even 9s a step, so each panel's two scenes fit (DemoPanels' STAGE_STORY).
const STEP_MS = 9000;
/** How long "Clean complete" shows before the stage moves on, once the visitor has washed the map. */
const DONE_MS = 2000;

/**
 * How it works: one framed instrument on the white band, a paper frame (6px in) holding the stage and,
 * under it, its five tabs, so the stage and its progress read as one piece of software (and the focus
 * order follows what is seen: the stage, then the tabs). Each tab shows its 3px rule, then its number as
 * a 12px caption and its name, ink when chosen; the rule fills while its step is shown, and each finished
 * step's rule stays full until the clean starts again, so the row reads as one progress bar; a white tile
 * glides on the paper to the chosen tab. After nine seconds the next
 * step takes over, looping, while the band is on screen. Picking a tab shows it and restarts the timer
 * from there. The timer holds while the pointer is on the stage, after a press on it on touch (until a
 * press lands elsewhere) or while the keyboard is in the steps (WCAG 2.2.2), and under reduced motion
 * nothing advances on its own. Once the visitor washes the map on step
 * 03, the stage stays there until they finish, pick a step or the band leaves the screen (WCAG 2.2.1).
 *
 * The stage: the step's picture with its title and line on a scrim at its foot, and beside it (from 1024,
 * on the night the picture fades into; below the picture on smaller screens) the step's coded panel
 * playing in demo data: one demo building followed through the five steps on the software's facade map,
 * each step a short story in two scenes (a Next step bar pressed by a coded pointer, then what it did)
 * that holds with the timer. On step 03 the visitor can wash the map themselves; when they finish, the stage moves on to the check.
 */
export function StepTimer() {
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0);
  // Each step's own story epoch: picking a step restarts its story alone, so the panel fading out keeps
  // its scene to the end of the fade.
  const [epochs, setEpochs] = useState<number[]>(() => how.steps.map(() => 0));
  // The step fading out, so its panel keeps its map through the crossfade.
  const [previous, setPrevious] = useState<number | null>(null);
  // The step whose panel the visitor finished (the clean), until another step is shown or they wash on.
  const [finished, setFinished] = useState<number | null>(null);
  // The visitor is washing the clean's map: it holds the stage until another step is shown, a tab is
  // picked or the band leaves the screen.
  const [washing, setWashing] = useState(false);
  const [shownStep, setShownStep] = useState(active);
  if (shownStep !== active) {
    setPrevious(shownStep);
    setShownStep(active);
    setFinished(null);
    setWashing(false);
  }
  // Read as a store with a false server snapshot, so hydration matches the server's markup.
  const reduce = usePrefersReducedMotion();
  const [ref, inView] = useOnScreen<HTMLDivElement>();
  if (washing && !inView) setWashing(false);
  const running = inView && !reduce;
  const [pointerIn, setPointerIn] = useState(false);
  const [keyboardIn, setKeyboardIn] = useState(false);
  // On touch, where nothing hovers, a press on the stage holds it as the pointer does (WCAG 2.2.2), until
  // a press lands outside the stage (a tab, the page) or the band leaves the screen.
  const [touchIn, setTouchIn] = useState(false);
  if (touchIn && !inView) setTouchIn(false);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!touchIn) return;
    const away = (e: PointerEvent) => {
      if (!stage.current?.contains(e.target as Node)) setTouchIn(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [touchIn]);
  const held = pointerIn || keyboardIn || touchIn;
  // A hidden tab holds the step too, as it holds the panel's story.
  const visible = usePageVisible();
  const ticking = running && visible && !held && !washing;

  // The step's time left: a hold pauses it and the step carries on from there; leaving the screen,
  // or a new step, starts it whole. (This reset runs before the timer below in the same commit.)
  const left = useRef(STEP_MS);
  useEffect(() => {
    left.current = STEP_MS;
  }, [active, cycle, inView]);
  useEffect(() => {
    if (!ticking) return;
    const start = performance.now();
    const t = window.setTimeout(() => setActive((i) => (i + 1) % how.steps.length), left.current);
    return () => {
      window.clearTimeout(t);
      left.current = Math.max(0, left.current - (performance.now() - start));
    };
  }, [ticking, active, cycle]);

  // The visitor washed the whole map on step 03: the check follows, unless the keyboard is still in it
  // or they wash on (a reset, a step back) first.
  useEffect(() => {
    if (finished !== active || !running || keyboardIn) return;
    const t = window.setTimeout(() => setActive((i) => (i + 1) % how.steps.length), DONE_MS);
    return () => window.clearTimeout(t);
  }, [finished, active, running, keyboardIn]);

  const pick = (i: number) => {
    setActive(i);
    setCycle((c) => c + 1);
    setEpochs((e) => e.map((n, k) => (k === i ? n + 1 : n)));
    setWashing(false);
  };
  // The keyboard in the steps (focus there, and the last input a key) holds the timer; a click's focus does not.
  const onFocus = (e: FocusEvent<HTMLDivElement>) => setKeyboardIn(e.target.matches(":focus-visible"));
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setKeyboardIn(false);
  };
  const keys = {
    onFocus,
    onBlur,
    onKeyDown: () => setKeyboardIn(true),
    onPointerDown: () => setKeyboardIn(false),
  };

  return (
    <Band id="how" tone="plaster" labelledBy="how-heading">
      <Container>
        <SectionHead id="how-heading" layout="center" headline={how.headline} emphasis={how.emphasis} intro={how.intro} />
        <div ref={ref} {...keys} className="mt-(--head-gap)">
          <div className="rounded-panel bg-paper p-1.5">
            <div
              id="how-panel"
              role="tabpanel"
              aria-labelledby={`how-tab-${how.steps[active].id}`}
              ref={stage}
              onPointerEnter={(e) => setPointerIn(e.pointerType !== "touch")}
              onPointerLeave={() => setPointerIn(false)}
              onPointerDown={(e) => {
                if (e.pointerType === "touch") setTouchIn(true);
              }}
              className="relative overflow-hidden rounded-card bg-night lg:grid lg:h-[30rem] lg:grid-cols-12 lg:gap-x-6 xl:h-[34rem]"
            >
              {/* From 1024 the picture takes seven columns and fades into the night, where the step's panel stands. */}
              <div className="relative aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:[-webkit-mask-image:linear-gradient(90deg,#000_70%,transparent)] lg:[mask-image:linear-gradient(90deg,#000_70%,transparent)]">
                {how.steps.map((s, i) => (
                  <div key={s.id} aria-hidden={i !== active} className={`absolute inset-0 transition-opacity duration-700 ease-instrument motion-reduce:transition-none ${i === active ? "opacity-100" : "opacity-0"}`}>
                    <Picture id={s.image.id} alt={i === active ? s.image.alt : ""} position={s.image.position} fit="fill" frameAspect={1.5} rounded="none" sizes="(min-width: 1280px) 816px, (min-width: 1024px) 720px, 100vw" className="absolute inset-0" />
                  </div>
                ))}
                <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--color-night)_75%,transparent)_0%,transparent_55%)]" />
                {/* On phones a title can wrap high into the picture's bright upper half: the caption carries
                    its own scrim there, from its foot to above its first line. */}
                <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--color-night)_60%,transparent),color-mix(in_srgb,var(--color-night)_55%,transparent)_70%,transparent)] px-6 pb-6 pt-10 text-white md:inset-x-8 md:bottom-8 md:bg-none md:p-0 lg:right-auto lg:max-w-[26rem]">
                  <p className="font-display text-[1.5rem] leading-tight">{how.steps[active].title}</p>
                  <p className="mt-1 text-small leading-normal text-white/85">{how.steps[active].body}</p>
                </div>
              </div>
              {/* Each step's coded panel (demo data), centred on the stage's solid night half, playing while
                  its step is shown on screen. A change is sequenced, never a cross-fade: the old panel fades
                  out in 200ms, the stage stands blank for 250ms, then the new one fades in over 300ms (at
                  once under reduced motion). The steps not shown are hidden and inert, so nothing in them
                  can be reached while they are faded out. */}
              <div className="grid grid-cols-[minmax(0,1fr)] justify-items-center p-5 md:p-8 lg:col-span-5 lg:self-center lg:p-0">
                {how.steps.map((s, i) => {
                  const on = i === active;
                  // null: the page took the visitor's gesture (a scroll) and the map is the drone's again.
                  const onWash = (done: boolean | null) => {
                    setWashing(done !== null);
                    setFinished(done ? i : null);
                  };
                  return (
                    <div key={s.id} aria-hidden={!on} inert={!on} className={`flex w-full max-w-[21.25rem] justify-center transition-opacity ease-instrument [grid-area:1/1] motion-reduce:transition-none motion-reduce:delay-0 md:max-w-[26rem] lg:max-w-[21.25rem] xl:max-w-[26rem] ${on ? "opacity-100 duration-300 delay-[450ms]" : "opacity-0 duration-200"}`}>
                      <StagePanel id={s.id as StagePanelId} active={on && inView} held={held} fading={!on && i === previous} epoch={epochs[i]} map={on || i === previous} onWash={s.id === "clean" ? onWash : undefined} />
                    </div>
                  );
                })}
              </div>
            </div>
            {/* The tabs under the stage, inside the frame. Below 360 the frame's inset and the tabs' own pad
                narrow, so the five short names keep their row. */}
            <div className="px-3 pb-3 pt-4 max-[374px]:px-1.5 md:px-6 md:pb-4 md:pt-5">
              <div role="tablist" aria-label={how.label} className="relative grid grid-cols-5 gap-(--tab-gap) [--tab-gap:0.25rem] md:[--tab-gap:1.25rem]" style={{ "--i": active } as CSSProperties}>
                {/* The chosen tab's marker, a white tile on the paper frame: it glides to the next choice in
                    250ms (a jump under reduced motion). */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[calc((100%-4*var(--tab-gap))/5)] translate-x-[calc(var(--i)*(100%+var(--tab-gap)))] rounded-[0.625rem] bg-white transition-[translate] duration-[250ms] ease-settle motion-reduce:transition-none forced-colors:border-2 forced-colors:border-[Highlight] md:rounded-card"
                />
                {how.steps.map((s, i) => {
                  const on = i === active;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      id={`how-tab-${s.id}`}
                      aria-selected={on}
                      aria-controls="how-panel"
                      tabIndex={on ? 0 : -1}
                      onClick={() => pick(i)}
                      onKeyDown={(e) => {
                        const last = how.steps.length - 1;
                        const to = e.key === "ArrowRight" ? (i + 1) % how.steps.length : e.key === "ArrowLeft" ? (i + last) % how.steps.length : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
                        if (to < 0) return;
                        e.preventDefault();
                        pick(to);
                        document.getElementById(`how-tab-${how.steps[to].id}`)?.focus();
                      }}
                      className="group/tab relative min-w-0 rounded-[0.625rem] px-1.5 py-3 text-left max-[359px]:px-1 md:rounded-card md:p-4"
                    >
                      <span aria-hidden="true" className="relative block h-[3px] overflow-hidden rounded-pill bg-hairline">
                        <span
                          key={i < active ? `${s.id}-done` : `${s.id}-${on ? cycle : "off"}-${on ? active : ""}`}
                          className={`absolute inset-y-0 left-0 rounded-pill bg-accent ${i < active || (on && reduce) ? "w-full" : on && inView ? "animate-[fill_9s_linear_forwards]" : "w-0"}`}
                          style={on && !reduce ? { animationPlayState: ticking ? "running" : "paused" } : undefined}
                        />
                      </span>
                      <span className="mt-3 block text-[0.75rem] leading-none tabular-nums text-muted md:mt-4">{s.n}</span>
                      {/* On phones the five tabs share one row and show the short name, from 768 the full one at
                          16px: each tab is named by what it shows (WCAG 2.5.3). */}
                      <span className={`mt-1.5 block truncate text-small transition-colors duration-200 max-[359px]:text-[0.8125rem] md:hidden ${on ? "font-medium text-ink" : "text-muted group-hover/tab:text-ink"}`}>{s.short}</span>
                      <span className={`hidden md:mt-2 md:block md:truncate md:text-body md:leading-tight md:transition-colors md:duration-200 ${on ? "md:font-medium md:text-ink" : "md:text-muted md:group-hover/tab:text-ink"}`}>{s.tab}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <p className="mt-3 max-w-none text-caption text-muted">{how.note}</p>
        </div>
      </Container>
    </Band>
  );
}
