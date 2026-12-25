"use client";

import { PreloadStill } from "@/components/ui/PreloadStill";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Story } from "@/components/three/survey/place";
import { STEPS, type StepId } from "@/components/three/survey/steps";
import { IconButton } from "@/components/ui/IconButton";
import { LOGO_LETTERS } from "@/components/ui/Wordmark";
import { afterLoadIdle, usePrefersReducedMotion, useSaveData, useSmallMachine } from "@/lib/hooks";
import { Overlay, Panel, type Found } from "./panel";
import type { Player } from "./play";
import styles from "./SoftwareWindow.module.css";

/** The software's own steps along its top bar, and which of ours is in each. */
const BAR = ["Details", "Scan", "Areas", "Clean", "Results", "Export"];
const IN_BAR: Record<StepId, string> = { find: "Details", outline: "Details", detect: "Details", scan: "Scan", clean: "Clean", report: "Export" };

type Key = { name: string; ink: string };
/** One property in the window: its words, its stills and where its story comes from. */
export type WindowScene = {
  /** The first part of its stills' names in public/software. */
  id: string;
  name: string;
  label: string;
  /** What the slider that turns the view is called. */
  look: string;
  /** The step whose still stands in the window until the story is ready to play. */
  cover: number;
  /** Where north is on that still, in degrees. */
  north: number;
  says: Record<StepId, string>;
  keys: Record<"map" | "model" | "dirt", Key[]>;
  found: readonly Found[];
  panels: Record<StepId, ReactNode>;
  pack: ReactNode;
  note: string;
  /** The building is a tall one: on a phone its view uses the height of the screen. */
  tower?: boolean;
  /** A farm: on a phone its panel has room for its rows. */
  rows?: boolean;
  story: () => Promise<Story>;
};
const SIZES = "(min-width: 1440px) 1080px, calc(100vw - 22.5rem)";

export type WindowProps = {
  /** The window is in the first screen: its still is the page's largest picture, so it loads at once. */
  priority?: boolean;
  /** It takes turns with another scene in one place (SoftwareScenes), so both stand as tall: on a phone a house's panel has the room a tower's view has over its own. */
  beside?: boolean;
};

/**
 * Our software over one example property, from the address to the pack: a slim bar, one docked panel, the map, and
 * under the screen the six steps' names. The 3D is only fetched when the window is about to be seen; until then,
 * without WebGL and with less data asked for, stills stand in its place, and under reduced motion the names step
 * through them.
 */
export function SoftwareWindow({ scene, priority = false, beside = false }: WindowProps & { scene: WindowScene }) {
  const { cover } = scene;
  const still = (step: number, size: 1200 | 2160 | "tall") => `/software/${scene.id}-${STEPS[step].id}-${size}.webp`;
  const files = (step: number) => `${still(step, 1200)} 1200w, ${still(step, 2160)} 2160w`;
  const root = useRef<HTMLDivElement>(null);
  const player = useRef<Player | null>(null);
  const [step, setStep] = useState(cover);
  // The step whose still stands in the window until the story plays: the cover's, or the one a visitor asked for.
  const [held, setHeld] = useState(cover);
  const asked = useRef<number | null>(null);
  /** The keyboard pressed the panel's Next, which leaves with its panel: the focus goes on to the new step's. */
  const follow = useRef(false);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const calm = usePrefersReducedMotion();
  const saving = useSaveData();
  const small = useSmallMachine();
  const stills = calm || saving || small || failed;

  useEffect(() => {
    const el = root.current!;
    let gone = false;
    let cancel = () => {};
    let mine: Player | null = null;
    const start = async () => {
      const [{ play }, story] = await Promise.all([import("./play"), scene.story()]);
      if (gone) return;
      mine = play(el, { story, still: stills, onStep: setStep, onReady: () => setReady(true), onFail: () => setFailed(true) });
      player.current = mine;
      if (stills || asked.current !== null) mine.go(asked.current ?? cover);
    };
    const io = new IntersectionObserver((list) => {
      if (!list[list.length - 1].isIntersecting) return;
      io.disconnect();
      cancel = afterLoadIdle(start);
    }, { rootMargin: "500px" });
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      cancel();
      mine?.dispose();
      player.current = null;
      setReady(false);
      setPaused(false);
    };
  }, [stills, scene, cover]);

  useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    const el = root.current!;
    const next = el.querySelector<HTMLElement>(`[data-panel="${STEPS[step].id}"] [data-next]`);
    // While the drone is at work there is no way on yet.
    (next?.offsetParent ? next : el.querySelectorAll<HTMLElement>("ol button")[step]).focus({ preventScroll: true });
  }, [step]);

  const { id } = STEPS[step];
  const solid = id === "scan" || id === "clean" || id === "report";
  const live = ready && !stills;
  const shown = stills ? step : held;
  const go = (to: number) => {
    if (paused) {
      setPaused(false);
      player.current?.pause(false);
    }
    asked.current = to;
    setStep(to);
    if (!live) setHeld(to);
    player.current?.go(to);
    // On a phone the names stand well under the picture: what was asked for comes back into view.
    const view = root.current!.querySelector("[data-view]")!;
    const { top, bottom, height } = view.getBoundingClientRect();
    if (Math.min(bottom, window.innerHeight) - Math.max(top, 0) < height * 0.3) view.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div ref={root} className={styles.root} data-software-preview data-live-view={live ? "" : undefined} data-beside={beside ? "" : undefined}>
      <div className={styles.app} role="group" aria-label={scene.label} data-ui="" data-demo="" data-step={id} data-tower={scene.tower ? "" : undefined} data-rows={scene.rows ? "" : undefined}>
        <div className={styles.bar}>
          <span className={styles.mark}>
            <svg viewBox="0 0 4895 740" fill="currentColor" aria-hidden="true">{LOGO_LETTERS.slice(0, 6).map((d) => <path key={d.slice(0, 12)} d={d} />)}</svg>
          </span>
          <span className={styles.name}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m10 3-5 5 5 5" /></svg>
            <span>{scene.name}</span>
          </span>
          <span className={styles.steps}>{BAR.map((s) => <span key={s} className={s === IN_BAR[id] ? styles.on : undefined}>{s}</span>)}</span>
          <span className={styles.state}>
            <span className={styles.link}><span data-i=""  /><b>Connected</b></span>
            <span className={styles.tag}>Demo data</span>
          </span>
        </div>

        <div className={styles.panel} onClick={(e) => {
          if (!(e.target as Element).closest("[data-next]")) return;
          follow.current = e.detail === 0;
          go(step + 1);
        }}><Panel step={id} panels={scene.panels} /></div>

        <div className={styles.tools}>
          <span className={styles.word} data-live="tool-map" data-on={solid ? undefined : ""}>Map</span>
          <span className={styles.word} data-live="tool-3d" data-on={solid ? "" : undefined}>3D</span>
          <span data-i="" className={styles.rule} />
          <Tool d="M8 2v2.5M8 11.5V14M2 8h2.5M11.5 8H14M8 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
          <Tool d="m8 2 6 3.2-6 3.2-6-3.2L8 2ZM2.6 8.2 8 11l5.4-2.8M2.6 11 8 13.8l5.4-2.8" on />
          <Tool d="M2.5 11.5 11.5 2.5l2 2-9 9-2.5.5.5-2.5Z" />
          <span className={styles.push} />
          <Tool d="M8 3v10M3 8h10" />
          <Tool d="M3 8h10" />
          <Tool d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />
        </div>

        <div className={styles.view} data-view="" data-solid={solid && live ? "" : undefined}>
          <Overlay found={scene.found} />
          <span className={styles.cover} data-live="cover" />
          {/* The view itself at one moment of the step: its words are the panel's and the line under the names. */}
          {priority ? <PreloadStill files={`${still(cover, "tall")} 1x`} sizes="" type="image/webp" media="(max-width: 899px)" /> : null}
          {priority ? <PreloadStill files={files(cover)} sizes={SIZES} type="image/webp" media="(min-width: 900px)" /> : null}
          <picture className={styles.still} data-off={live ? "" : undefined}>
            <source media="(max-width: 899px)" srcSet={still(shown, "tall")} width={780} height={scene.tower ? 998 : 796} />
            <img
              src={still(shown, 1200)}
              srcSet={files(shown)}
              sizes={SIZES}
              width={2160}
              height={1366}
              alt=""
              decoding="async"
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              data-step={STEPS[shown].id}
            />
          </picture>
          <input className={styles.look} type="range" min={-72} max={72} step={9} defaultValue={0} disabled={!live} aria-disabled={!solid} data-look="" aria-label={scene.look} />
          <span className={styles.north} data-live="compass">
            <svg data-live="north" style={{ transform: `rotate(${scene.north}deg)` }} width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 13.2 10H6.8Z" fill="#ee5d5d" /><path d="M10 18 13.2 10H6.8Z" fill="#a5a5aa" /></svg>
          </span>
          <span className={styles.scale} data-live="scale"><b data-live="scale-of">20 m</b><span data-i="" data-live="scale-bar" /></span>
          {(["map", "model", "dirt"] as const).map((k) => (
            <span key={k} className={styles.keys} data-live={`keys-${k}`} style={{ opacity: k === "dirt" ? 1 : 0 }}>{scene.keys[k].map((key) => <span key={key.name}><span data-i="" style={{ background: key.ink }} />{key.name}</span>)}</span>
          ))}
          <span className={styles.hint} data-live="hint">Drag to look around</span>
          {scene.pack}
        </div>
      </div>

      <div className={styles.under}>
        <ol className={styles.names}>
          {STEPS.map((s, i) => (
            <li key={s.id}>
              <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>
                {s.name}
                <span data-i=""><span data-i="" data-fill="" /></span>
              </button>
            </li>
          ))}
        </ol>
        {live ? (
          <IconButton
            label={paused ? "Play the demo" : "Pause the demo"}
            onClick={() => {
              setPaused(!paused);
              player.current?.pause(!paused);
            }}
          >
            <svg width="12" height="12" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">{paused ? <path d="M2.5 1l6.5 4-6.5 4z" /> : <path d="M1.5 1H4v8H1.5zM6 1h2.5v8H6z" />}</svg>
          </IconButton>
        ) : <span className={styles.room} />}
      </div>
      <p className={styles.says}>{scene.says[id]}</p>
      <p className={styles.note}>
        <span>{scene.note}</span> Aerial photo © State of New South Wales (Spatial Services, a business unit of the Department of Customer Service NSW). For current information go to{" "}
        <a className="link-copy" href="https://www.spatial.nsw.gov.au">spatial.nsw.gov.au</a>.
      </p>
    </div>
  );
}

function Tool({ d, on = false }: { d: string; on?: boolean }) {
  return <span data-on={on ? "" : undefined}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg></span>;
}
