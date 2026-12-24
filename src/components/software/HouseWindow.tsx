"use client";

import { useEffect, useRef } from "react";
import { isCapture, now } from "@/lib/clock";
import { LOGO_LETTERS } from "@/components/ui/Wordmark";
import type { HouseStage, StageReading } from "@/components/three/house/stage";
import { FLIGHT_TIME, SCAN_S, scanReading } from "@/components/three/house/flight";
import styles from "./HouseWindow.module.css";

const PHOTO = "/software/example-property.webp";
const STEPS = ["Details", "Scan", "Areas", "Clean", "Results", "Export"];
const HOLD_S = 2.2;

const KEYS = [
  { name: "Roof", ink: "#a5a2ae" },
  { name: "Wall", ink: "#e2e0da" },
  { name: "Window", ink: "#6b879e" },
  { name: "Tree", ink: "#5f7f45" },
];

/** The scan step of our software over the example property, playing on its own clock. */
export function HouseWindow() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!;
    const box = canvas.current!.parentElement!;
    const part = <T extends HTMLElement>(name: string) => el.querySelector<T>(`[data-part="${name}"]`)!;
    const parts = { title: part("title"), share: part("share"), track: part("track"), height: part("height"), battery: part("battery"), points: part("points"), total: part("total"), map: part("map"), model: part("model"), north: part("north"), scale: part("scale"), bar: part("bar"), keys: part("keys") };
    const say = (node: HTMLElement, words: string) => { if (node.textContent !== words) node.textContent = words; };
    const onFrame = (r: StageReading) => {
      const s = scanReading(r.t);
      say(parts.title, s.title);
      el.toggleAttribute("data-done", s.done);
      if (s.done) say(parts.total, r.points.toLocaleString("en-AU"));
      say(parts.share, `${Math.round(s.share * 100)}%`);
      parts.track.style.transform = `scaleX(${s.share.toFixed(4)})`;
      say(parts.height, s.height.toFixed(1));
      say(parts.battery, String(s.battery));
      say(parts.points, r.points.toLocaleString("en-AU"));
      parts.north.style.transform = `rotate(${(r.turn).toFixed(2)}deg)`;
      const three = r.tilt > 0.12;
      parts.map.classList.toggle(styles.on, !three);
      parts.model.classList.toggle(styles.on, three);
      parts.scale.style.opacity = String(Math.max(0, 1 - r.tilt * 14));
      parts.bar.style.width = `${(r.ten * 2).toFixed(1)}px`;
      parts.keys.style.opacity = String(Math.min(1, Math.max(0, (r.tilt - 0.1) * 6)));
    };

    let stage: HouseStage | null = null;
    let raf = 0;
    let gone = false;
    let began = 0;
    const size = new ResizeObserver(() => stage?.resize(box.clientWidth, box.clientHeight));
    const draw = () => stage?.show(((now() - began) / 1000) % (SCAN_S + HOLD_S));
    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };
    (async () => {
      const { HouseStage: Stage } = await import("@/components/three/house/stage");
      if (gone) return;
      const phone = window.innerWidth < 768;
      stage = new Stage(canvas.current!, { dpr: Math.min(2, window.devicePixelRatio), density: phone ? 0.5 : 1, photo: PHOTO, onFrame });
      stage.resize(box.clientWidth, box.clientHeight);
      size.observe(box);
      await stage.load();
      if (gone) return;
      el.dataset.ready = "";
      if (isCapture()) {
        (window as Window & { __house?: HouseStage }).__house = stage;
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return stage.show(SCAN_S);
      began = now();
      loop();
    })();
      return () => {
      gone = true;
      cancelAnimationFrame(raf);
      size.disconnect();
      stage?.dispose();
    };
  }, []);

  return (
    <div ref={root} className={styles.app} data-software-preview data-demo="">
      <div className={styles.bar}>
        <span className={styles.mark}>
          <svg viewBox="0 0 4895 740" fill="currentColor" aria-hidden="true">{LOGO_LETTERS.slice(0, 6).map((d) => <path key={d.slice(0, 12)} d={d} />)}</svg>
        </span>
        <span className={styles.name}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m10 3-5 5 5 5" /></svg>
          Example property, Sydney
        </span>
        <span className={styles.steps}>{STEPS.map((s) => <span key={s} className={s === "Scan" ? styles.on : undefined}>{s}</span>)}</span>
        <span className={styles.state}>
          <span className={styles.link}><i /><b>Connected</b></span>
          <span className={styles.tag}>Demo data</span>
        </span>
      </div>

      <div className={styles.panel}>
        <div className={styles.head}>
          <p className={styles.now} data-part="title">Taking off</p>
          <p className={styles.done}><span className={styles.track}><i data-part="track" /></span><span className={styles.share} data-part="share">0%</span></p>
        </div>
        <div className={`${styles.body} ${styles.during}`}>
          <dl className={styles.nums}>
            <div><dt>Height</dt><dd><b data-part="height">0.0</b> m</dd></div>
            <div><dt>Battery</dt><dd><b data-part="battery">96</b> %</dd></div>
            <div className={styles.wide}><dt>Points</dt><dd><b data-part="points">0</b></dd></div>
          </dl>
          <div className={styles.part}>
            <p className={styles.sub}>This flight</p>
            <ul className={styles.rows}>
              <li><span>Laps</span><span>2, at 12 m and 17 m</span></li>
              <li><span>Inside the border</span><span>4,710 m²</span></li>
              <li><span>Hose</span><span>Not connected</span></li>
            </ul>
          </div>
          <div className={styles.part}>
            <p className={styles.quiet}>Hold here stops the scan and holds where the drone is. The pilot&rsquo;s mode switch takes over at any time.</p>
          </div>
        </div>
        <div className={`${styles.foot} ${styles.during}`}><span className={styles.main}>Hold here</span><span>Come home</span><span>Land here</span></div>

        <div className={`${styles.body} ${styles.after}`}>
          <dl className={styles.nums}>
            <div className={styles.wide}><dt>Points</dt><dd><b data-part="total">0</b></dd></div>
            <div className={styles.phone}><dt>Flight time</dt><dd><b>4:10</b> min</dd></div>
            <div className={styles.phone}><dt>Battery</dt><dd><b>87</b> %</dd></div>
          </dl>
          <div className={styles.part}>
            <ul className={styles.rows}>
              <li><span>Flight time</span><span>{FLIGHT_TIME}</span></li>
              <li><span>Stops for obstacles</span><span>0</span></li>
              <li><span>Laps left out</span><span>0</span></li>
              <li><span>Battery left</span><span>87%</span></li>
            </ul>
          </div>
          <div className={styles.part}>
            <p className={styles.quiet}>The scan is saved with this property. The next step turns its points into walls, roofs and windows.</p>
          </div>
        </div>
        <div className={`${styles.foot} ${styles.after}`}><span className={styles.main}>Next: 3D map</span></div>
      </div>

      <div className={styles.tools}>
        <span className={`${styles.word} ${styles.on}`} data-part="map">Map</span>
        <span className={styles.word} data-part="model">3D</span>
        <i className={styles.rule} />
        <Tool d="M8 2v2.5M8 11.5V14M2 8h2.5M11.5 8H14M8 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
        <Tool d="m8 2 6 3.2-6 3.2-6-3.2L8 2ZM2.6 8.2 8 11l5.4-2.8M2.6 11 8 13.8l5.4-2.8" on />
        <span className={styles.push} />
        <Tool d="M8 3v10M3 8h10" />
        <Tool d="M3 8h10" />
        <Tool d="M2.5 6V2.5H6M10 2.5h3.500V6M13.500 10v3.500H10M6 13.500H2.500V10" />
      </div>

      <div className={styles.view}>
        <canvas ref={canvas} aria-hidden="true" />
        <span className={styles.north}>
          <svg data-part="north" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 13.200 10H6.800Z" fill="#ee5d5d" /><path d="M10 18 13.200 10H6.800Z" fill="#a5a5aa" /></svg>
        </span>
        <span className={styles.scale} data-part="scale">20 m<i data-part="bar" /></span>
        <span className={styles.keys} data-part="keys" style={{ opacity: 0 }}>{KEYS.map((k) => <span key={k.name}><i style={{ background: k.ink }} />{k.name}</span>)}</span>
        <span className={styles.credit}>Photo © State of New South Wales (Spatial Services)</span>
      </div>
    </div>
  );
}

function Tool({ d, on = false }: { d: string; on?: boolean }) {
  return <span className={on ? styles.on : undefined}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg></span>;
}
