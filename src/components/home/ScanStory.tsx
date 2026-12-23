"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { how } from "@/content/home";
import { project, zones, type BuildingZoneId } from "@/content/software";
import { DEBRIS_SHOWN, FACADE_MAP_SIZE, facadeCellBox } from "@/components/software/FacadeMap";
import { CELLS, CELL_COUNT } from "@/components/three/software/dims";
import { FINISHED, SCAN_ENDS, ZONES_FROM, storyCells, storyNumbers, type StoryNumbers } from "@/components/three/scan/story";
import type { LabelId, Reading, ScanStage } from "@/components/three/scan/stage";
import { Band, Container } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";
import { afterLoadIdle } from "@/lib/hooks";
import styles from "./ScanStory.module.css";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** What each label on the scene says: the four zones of the plan, then the record's three blocks. */
const LABELS: { id: LabelId; name: string; line?: string }[] = [
  ...zones.map((z) => ({ id: z.id as LabelId, name: z.name, line: `${z.preset}, ${z.pressure}` })),
  { id: "map-north", name: "North" },
  { id: "map-east", name: "East" },
  { id: "map-roof", name: "Roof" },
];

/** Each step's reading on the rail, finished as the server renders it: the words around the number. */
const READINGS: { before?: string; value: string; after?: string }[] = [
  { value: String(CELL_COUNT), after: "panels mapped" },
  { value: String(zones.length), after: "zones planned" },
  { value: String(CELL_COUNT), after: `of ${CELL_COUNT} washed` },
  { value: String(project.debrisZones), after: "areas shaded" },
  { before: "Next clean", value: project.nextClean },
];

/**
 * The scene's stand-in, the software's facade map at a point of the story, straight on the night ground as the
 * scene's own record is: outlines until the scan reaches them, then each zone lit as it is planned, the wash
 * down the faces, and the re-scan's debris.
 */
function PlainMap({ s }: { s: number }) {
  const passes = storyCells(s);
  const { width, height } = FACADE_MAP_SIZE;
  const zone = ZONES_FROM.filter((from) => s >= from).length - 1;
  const lit = s < 2 && zone >= 0 ? ((["north", "east", "roof", "shopfront"] as const)[zone] satisfies BuildingZoneId) : null;
  return (
    <svg viewBox={`-1 -1 ${width + 2} ${height + 2}`} aria-hidden="true" className={styles.map}>
      {CELLS.map((cell, i) => {
        const box = facadeCellBox(i);
        const mapped = clamp(s / SCAN_ENDS) * height > box.y;
        const due = s >= 3 && passes[i] === 0 && cell.debris > DEBRIS_SHOWN;
        const state = !mapped ? "out" : due ? "debris" : passes[i] === 1 ? "washed" : passes[i] ? "half" : lit && cell.zone === lit ? "lit" : "mapped";
        return <rect key={i} {...box} rx={0.8} data-state={state} fillOpacity={due ? 0.5 + cell.debris * 0.5 : undefined} />;
      })}
    </svg>
  );
}

/**
 * How a clean runs, as one scene: the software's demo building appears from dust as the drone scans it, is
 * planned zone by zone, washed, scanned again and laid out flat as its record, all from the page's own
 * scroll. The scene (three/scan) is pinned under the header, and each step's words hold beside it while
 * their step plays; the rail at its foot links to each step and reads out what the scene has done so far, in demo data.
 *
 * The scene loads only once the page has, as the band comes near, and draws only on screen in a visible
 * tab while something is changing: a few seconds after the last scroll it stands still. Under reduced
 * motion nothing is pinned and it is one finished picture; without WebGL, or with Save-Data on, the
 * software's facade map tells the same story in its place, and it is that picture without JavaScript.
 */
export function ScanStory() {
  const story = useRef<HTMLDivElement>(null);
  const pinned = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const readout = useRef<HTMLDivElement>(null);
  /** Where the story stands on the facade map; null while the scene (or its first frame) is what shows. */
  const [plain, setPlain] = useState<number | null>(null);

  useEffect(() => {
    const root = story.current;
    const holder = pinned.current;
    const el = canvas.current;
    const panel = readout.current;
    if (!root || !holder || !el || !panel) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const blocks = [...root.querySelectorAll<HTMLElement>("[data-block]")];
    const labels = new Map([...panel.querySelectorAll<HTMLElement>("[data-label]")].map((n) => [n.dataset.label as LabelId, n]));
    const segments = [...panel.querySelectorAll<HTMLElement>("[data-segment]")];
    const values = [...panel.querySelectorAll<HTMLElement>("[data-value]")];
    let stage: ScanStage | null = null;
    let onMap = false;
    let gone = false;
    let on = false;
    /** The line the words hold on, down the screen: a step begins as its block's top crosses it. */
    let line = 0;
    let width = 0;
    let height = 0;
    let shown = -2;
    // Each block's top from the story's own top, then the last one's foot: scrolling through a block is one step.
    let edges: number[] = [];

    const measure = () => {
      const top = root.getBoundingClientRect().top;
      edges = blocks.map((b) => b.getBoundingClientRect().top - top);
      edges.push(blocks[blocks.length - 1].getBoundingClientRect().bottom - top);
      line = parseFloat(getComputedStyle(blocks[0].firstElementChild!).top) || 0;
      width = holder.clientWidth;
      height = holder.clientHeight;
    };
    /** Where that line stands in the blocks, as the story counts it (-1 to 5). */
    const place = () => {
      const at = line - root.getBoundingClientRect().top;
      let i = 0;
      while (i < edges.length - 2 && at >= edges[i + 1]) i++;
      return i - 1 + clamp((at - edges[i]) / Math.max(1, edges[i + 1] - edges[i]));
    };

    /** The rail: how far each step has come, its reading, and which step the visitor is in. */
    const read = (s: number, n: StoryNumbers) => {
      [n.mapped, n.zones, n.washed, n.shaded].forEach((v, i) => {
        const text = String(v);
        if (values[i].textContent !== text) values[i].textContent = text;
      });
      segments.forEach((li, i) => li.style.setProperty("--done", clamp(s - i).toFixed(3)));
      const active = Math.min(4, Math.floor(s));
      if (active === shown) return;
      shown = active;
      blocks.forEach((b, i) => b.toggleAttribute("data-away", i !== active + 1));
      segments.forEach((li, i) => {
        li.toggleAttribute("data-on", i === active);
        const a = li.querySelector("a");
        if (i === active) a?.setAttribute("aria-current", "step");
        else a?.removeAttribute("aria-current");
      });
    };
    const write = (r: Reading) => {
      if (reduce.matches) return;
      read(r.s, r);
      for (const label of r.labels) {
        const n = labels.get(label.id);
        if (!n) continue;
        n.style.opacity = label.on.toFixed(3);
        if (label.on <= 0) continue;
        const flat = label.id.startsWith("map-");
        // A label near the right edge hangs to the left of its place.
        const left = !flat && label.x + n.offsetWidth > width - 16;
        n.toggleAttribute("data-left", left);
        n.style.transform = `translate(${label.x.toFixed(1)}px, ${label.y.toFixed(1)}px) translate(${left ? "-100%" : "0"}, ${flat ? "0" : "calc(-100% - 1.5rem)"})`;
      }
    };

    const follow = () => {
      if (reduce.matches) return;
      const s = place();
      if (stage) stage.to(s);
      // Until the scene is up, or in its place, the rail follows the scroll by itself.
      if (!el.hasAttribute("data-ready")) read(s, storyNumbers(s));
      if (onMap) setPlain(Math.round(s * 50) / 50);
    };
    const running = () => stage?.setRunning(on && !reduce.matches && document.visibilityState === "visible");
    const settle = () => {
      measure();
      stage?.resize(width, height);
      if (!reduce.matches) return follow();
      stage?.still(FINISHED);
      if (onMap) setPlain(FINISHED);
    };
    const drawMap = () => {
      if (gone) return;
      onMap = true;
      stage?.dispose();
      stage = null;
      el.removeAttribute("data-ready");
      // The labels pointed at the scene's building, not at the map's.
      labels.forEach((n) => (n.style.opacity = "0"));
      settle();
    };

    const mount = async () => {
      if (gone || stage) return;
      const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
      if (connection?.saveData) return drawMap();
      try {
        const { ScanStage: Stage } = await import("@/components/three/scan/stage");
        if (gone) return;
        const phone = !window.matchMedia("(min-width: 48rem) and (pointer: fine)").matches;
        const modest = (navigator.hardwareConcurrency ?? 4) < 4;
        stage = new Stage(el, {
          dpr: Math.min(window.devicePixelRatio || 1, phone ? 2 : 1.75),
          passes: modest ? 4 : phone ? 6 : 12,
          onFrame: write,
          onReady: () => el.setAttribute("data-ready", ""),
        });
        settle();
        await stage.load();
        if (gone) return;
        settle();
        running();
      } catch {
        drawMap();
      }
    };
    // A lost context (a phone that has run out of graphics memory) leaves the map in its place.
    el.addEventListener("webglcontextlost", drawMap);

    measure();
    follow();
    let cancelIdle = () => {};
    const approach = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        approach.disconnect();
        cancelIdle = afterLoadIdle(() => void mount());
      },
      { rootMargin: "120% 0px" },
    );
    approach.observe(root);
    // A tenth of the screen in: the band starts right where the first screen ends, and an edge that only touches
    // the window counts as on screen, so without the margin the scene would draw under the film, unseen.
    const watch = new IntersectionObserver(
      (entries) => {
        on = entries[entries.length - 1].isIntersecting;
        follow();
        running();
      },
      { rootMargin: "-10% 0px" },
    );
    watch.observe(root);
    const sizes = new ResizeObserver(settle);
    sizes.observe(holder);
    sizes.observe(root);
    const lean = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && on && !reduce.matches) stage?.lean((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    const swap = () => {
      settle();
      running();
    };
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("pointermove", lean, { passive: true });
    document.addEventListener("visibilitychange", running);
    reduce.addEventListener("change", swap);
    return () => {
      gone = true;
      cancelIdle();
      approach.disconnect();
      watch.disconnect();
      sizes.disconnect();
      el.removeEventListener("webglcontextlost", drawMap);
      window.removeEventListener("scroll", follow);
      window.removeEventListener("pointermove", lean);
      document.removeEventListener("visibilitychange", running);
      reduce.removeEventListener("change", swap);
      stage?.dispose();
    };
  }, []);

  return (
    <Band id="how" tone="night" pad="none" labelledBy="how-heading" className="px-0!">
      <div ref={story} data-scan-story="" className={styles.story}>
        <div ref={pinned} data-scan-stage="" className={styles.stage}>
          <canvas ref={canvas} aria-hidden="true" className={styles.canvas} />
          {plain !== null ? <PlainMap s={plain} /> : null}
          <noscript>
            <PlainMap s={FINISHED} />
          </noscript>
          <div aria-hidden="true" className={styles.scrim} />
        </div>

        <div className={styles.words}>
          <div data-block="" className={styles.block}>
            <div data-scan-stage="words" className={styles.hold}>
              <Container>
                <div className={`${styles.text} lg:max-w-[40rem]`}>
                  <h2 id="how-heading" className="em-accent text-display">
                    <Headline text={how.headline} emphasis={how.emphasis} />
                  </h2>
                  <p className="mt-5 max-w-[24rem] text-lead text-fg-muted">{how.intro}</p>
                </div>
              </Container>
            </div>
          </div>
          {how.steps.map((step) => (
            <div key={step.id} id={`how-${step.id}`} data-block="" className={styles.block}>
              <div data-scan-stage="words" className={styles.hold}>
                <Container>
                  <div className={`${styles.text} lg:max-w-[27rem]`}>
                    <h3 className="text-h2">{step.title}</h3>
                    <p className="mt-4 max-w-[24rem] text-lead text-fg-muted">{step.body}</p>
                  </div>
                </Container>
              </div>
            </div>
          ))}
        </div>

        <div ref={readout} data-scan-stage="readout" data-demo="" className={styles.readout}>
          {LABELS.map((label) => (
            <div key={label.id} data-label={label.id} data-flat={label.line ? undefined : ""} aria-hidden={label.line ? undefined : true} className={`${styles.label} whitespace-nowrap rounded-hard text-caption leading-tight ${label.line ? "border border-white/15 bg-ink-raised px-2.5 py-1.5 text-white" : "text-white/80"}`}>
              {label.name}
              {label.line ? <span className="block text-muted-on-dark max-md:hidden">{label.line}</span> : null}
            </div>
          ))}
          <div className={styles.rail}>
            <Container>
              <nav aria-label={how.label}>
                <ol className="grid grid-cols-5 gap-2 md:gap-6">
                  {how.steps.map((step, i) => (
                    <li key={step.id} data-segment="" className="group/seg min-w-0" style={{ "--done": 1 } as CSSProperties}>
                      <a href={`#how-${step.id}`} className="block rounded-hard">
                        <span aria-hidden="true" className="block h-[3px] overflow-hidden rounded-pill bg-white/20">
                          <span className={`${styles.fill} block h-full rounded-pill bg-accent-on-dark`} />
                        </span>
                        <span className="mt-3 flex items-baseline gap-2 text-small text-white/80 transition-colors duration-200 group-hover/seg:text-white group-data-on/seg:text-white">
                          <span className="tabular-nums text-muted-on-dark max-md:hidden">{step.n}</span>
                          {step.short}
                        </span>
                      </a>
                      <p className="mt-1 text-caption tabular-nums text-muted-on-dark max-md:hidden">
                        {READINGS[i].before ? `${READINGS[i].before} ` : null}
                        <span data-value="">{READINGS[i].value}</span>
                        {READINGS[i].after ? ` ${READINGS[i].after}` : null}
                      </p>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="mt-4 flex items-start gap-3 text-caption text-muted-on-dark">
                <span className="shrink-0 rounded-hard bg-ink-raised px-2 py-1 leading-none text-white">Demo data</span>
                <span className="pt-px">{how.note}</span>
              </div>
            </Container>
          </div>
        </div>
      </div>
    </Band>
  );
}
