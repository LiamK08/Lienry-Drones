"use client";

import type { ReactNode } from "react";
import { LOGO_LETTERS } from "@/components/ui/Wordmark";
import type { StepId } from "@/components/three/survey/steps";
import { Foot, Head, Live, Next, Num, Part, Row, Track, type Found } from "./panel";
import { SoftwareWindow, type WindowProps, type WindowScene } from "./SoftwareWindow";
import styles from "./SoftwareWindow.module.css";

const ADDRESS = "Example solar farm, NSW";
/** The colours of what is found on the map, and of the dirt, as the software has them. */
const INK = { panels: "#7cc0ff", plant: "#f2c46b", grass: "#9ed170", road: "#ccccd4", near: "#9e9ea8" } as const;
const DIRT = [
  { name: "Very dirty", ink: "#4a2b15", left: 281 },
  { name: "Dirty", ink: "#b1752f", left: 1115 },
  { name: "A little", ink: "#ecc77a", left: 642 },
] as const;

const FOUND: Found[] = [
  { id: "long", name: "Long rows", detail: "2,147 m²", ink: INK.panels },
  { id: "short", name: "Short rows", detail: "215 m²", ink: INK.panels },
  { id: "power", name: "Power unit", detail: "27 m²", ink: INK.plant, aside: [76, -46] },
  { id: "track", name: "Access track", detail: "34 m²", ink: INK.road, aside: [48, 14] },
  { id: "pits", name: "Cable pits", detail: "2", ink: INK.plant, aside: [-44, 34] },
  { id: "grass", name: "Open grass", detail: "218 m²", ink: INK.grass },
  { id: "trees", name: "Trees", detail: "Left out", ink: INK.near },
  { id: "rest", name: "Other rows", detail: "Left out", ink: INK.near },
];

/** The twelve rows from the north: each one's dirt before the clean, as a place in DIRT, and how much of it is washed in the still. */
const ROWS = [...Array(12)].map((_, i) => ({ dirt: Number("111112211121"[i]), share: i ? 0 : 0.69, short: i > 9 }));
/** Each row as a bar as long as it stands: in its dirt's colour, and pale from its end as its two strips are washed. */
function Lanes() {
  return (
    <ol className={styles.lanes}>
      {ROWS.map(({ dirt, share, short }, i) => (
        <li key={i}>
          <span>{i + 1}</span>
          <span data-i="" data-short={short ? "" : undefined} style={{ background: DIRT[dirt].ink }}><span data-i="" data-live={`row-${i}-track`} style={{ transform: `scaleX(${share})` }} /></span>
        </li>
      ))}
    </ol>
  );
}

const PANELS: Record<StepId, ReactNode> = {
  find: (
    <>
      <Head title="Find the farm">
        <p className={styles.quiet}>Type the address and the map goes there.</p>
        <p className={styles.field}><Live is="address">{ADDRESS}</Live><span data-i="" data-live="caret" /></p>
        <p className={styles.match} data-live="match">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M8 14.2S3.2 9.9 3.2 6.4a4.8 4.8 0 0 1 9.6 0C12.8 9.9 8 14.2 8 14.2Z" /><circle cx="8" cy="6.4" r="1.7" /></svg>
          <span>{ADDRESS}</span>
        </p>
      </Head>
      <div className={styles.body}>
        <Part title="On the map">
          <ul className={styles.rows}>
            <Row name="Aerial photo" is="photo">Ready</Row>
            <Row name="Border">Not drawn yet</Row>
            <Row name="Scan">Not flown yet</Row>
          </ul>
        </Part>
      </div>
      <Next to="border" is="find-foot" />
    </>
  ),
  outline: (
    <>
      <Head title="Border drawn" live="outline-title"><Track is="outline" share={100} /></Head>
      <div className={styles.body}>
        <dl className={styles.nums}>
          <Num name="Area" is="area" unit="m²">4,680</Num>
          <Num name="All the way round" is="around" unit="m">280</Num>
        </dl>
        <Part title="Sides">
          <ul className={styles.rows}>
            <Row name="North side" is="side-north">58.4 m</Row>
            <Row name="East side" is="side-east">81.8 m</Row>
            <Row name="South side" is="side-south">57.8 m</Row>
            <Row name="West side" is="side-west">82.2 m</Row>
          </ul>
        </Part>
      </div>
      <Next to="what is there" is="outline-foot" />
    </>
  ),
  detect: (
    <>
      <Head title="What is on the farm"><p className={styles.quiet} data-live="detect-count">8 found, rows by panel area</p></Head>
      <div className={styles.body}>
        <Part>
          <ul className={`${styles.rows} ${styles.found}`}>
            {FOUND.map((f) => <Row key={f.id} name={f.name} ink={f.ink} is={`item-${f.id}`}>{f.detail}</Row>)}
          </ul>
        </Part>
      </div>
      <Next to="plan the scan" is="detect-foot" />
    </>
  ),
  scan: (
    <>
      <Head title="Scan complete" live="scan-title"><Track is="scan" share={100} /></Head>
      <div className={`${styles.body} ${styles.during}`}>
        <dl className={styles.nums}>
          <Num name="Height" is="height" unit="m">8.0</Num>
          <Num name="Battery" is="battery" unit="%">88</Num>
          <Num name="Points" is="points" wide>6,180,400</Num>
        </dl>
        <Part title="This flight">
          <ul className={styles.rows}>
            <Row name="Laps">2, at 10 m and 16 m</Row>
            <Row name="Flies from">Beside our trailer</Row>
            <Row name="Hose">Not connected</Row>
          </ul>
        </Part>
        <Part spare><p className={styles.quiet}>Hold here stops the scan and holds where the drone is. The pilot&rsquo;s mode switch takes over at any time.</p></Part>
      </div>
      <div className={`${styles.body} ${styles.after}`}>
        <dl className={styles.nums}>
          <Num name="Points" is="total" wide>6,180,400</Num>
          <div className={styles.phone}><dt>Flight time</dt><dd><b>4:20</b> min</dd></div>
          <div className={styles.phone}><dt>Battery</dt><dd><b>87</b> %</dd></div>
        </dl>
        <Part>
          <ul className={styles.rows}>
            <Row name="Flight time">4 min 20 s</Row>
            <Row name="Rows found">12</Row>
            <Row name="Laps left out">0</Row>
            <Row name="Battery left">87%</Row>
          </ul>
        </Part>
        <Part spare><p className={styles.quiet}>The scan stays with this farm. The next step turns its points into rows of glass, frames and posts.</p></Part>
      </div>
      <div className={styles.during}><Foot keys={["Hold here", "Come home", "Land here"]} /></div>
      <div className={styles.after}><Next to="3D map" /></div>
    </>
  ),
  clean: (
    <>
      <Head title="Cleaning row 1" live="clean-title">
        <p className={styles.quiet} data-live="strip">Row 1 of 12</p>
        <Track is="clean" share={6} />
      </Head>
      <div className={styles.body}>
        <dl className={`${styles.nums} ${styles.three}`}>
          <Num name="Area cleaned" is="cleaned" unit="of 2,361 m²" wide>147</Num>
          <Num name="Time" is="minutes" unit="h">0:13</Num>
          <Num name="Water" is="litres" unit="L">91</Num>
        </dl>
        <Part title="Rows"><Lanes /></Part>
        <Part title="Dirt left" spare>
          <ul className={styles.rows}>
            {DIRT.map((d, i) => <Row key={d.name} name={d.name} ink={d.ink} is={`dirt-${i}`}>{d.left.toLocaleString("en-AU")} m²</Row>)}
          </ul>
        </Part>
      </div>
      <div className={styles.during}><Foot keys={["Hold here", "Come home", "Land here"]} /></div>
      <div className={styles.after}><Next to="report" /></div>
    </>
  ),
  report: (
    <>
      <Head title="Ready to send"><p className={styles.quiet}>2,361 m² cleaned in 3 h 21 min.</p></Head>
      <div className={styles.body}>
        <Part title="In the pack">
          <ul className={`${styles.rows} ${styles.files}`}>
            <Row name="Before and after">12 photos</Row>
            <Row name="Debris map">12 rows</Row>
            <Row name="Timelapse">1:00</Row>
            <Row name="Report">3 pages</Row>
          </ul>
        </Part>
        <Part title="Solar panels">
          <ul className={`${styles.rows} ${styles.files}`}>
            <Row name="Rows cleaned">12 of 12</Row>
            <Row name="Area">2,361 m²</Row>
            <Row name="Dirt before">41 of 100</Row>
            <Row name="Dirt after">4 of 100</Row>
            <Row name="Water">1,464 L</Row>
            <Row name="Pressure">Low, for glass</Row>
          </ul>
        </Part>
      </div>
      <Foot keys={["Open email"]} />
    </>
  ),
};

/** The pack the farm's owner gets, on the paper it is read on. Its pictures are drawn from the map itself. */
function Pack() {
  return (
    <div className={`${styles.pack} ${styles.tower}`} data-live="pack">
      <div className={styles.packHead}>
        <svg viewBox="0 0 4895 740" fill="currentColor" aria-hidden="true">{LOGO_LETTERS.slice(0, 6).map((d) => <path key={d.slice(0, 12)} d={d} />)}</svg>
        <p className={styles.packTitle}>Clean report</p>
        <p>{ADDRESS}</p>
      </div>
      <div className={styles.shot}>
        <span className={styles.pair}>
          <canvas data-shot="before" />
          <canvas data-shot="after" data-live="after" />
          <span data-i="" data-live="split" />
        </span>
        <p><b>Before</b><b>After</b></p>
      </div>
      <dl className={styles.facts}>
        {[["Rows cleaned", "12 of 12"], ["Area", "2,361 m²"], ["Time", "3 h 21 min"], ["Water", "1,464 L"], ["Pressure", "Low, for glass"]].map(([name, is]) => <div key={name}><dt>{name}</dt><dd>{is}</dd></div>)}
      </dl>
      <div className={styles.shot}>
        <span className={styles.film}><canvas data-shot="film" /><span data-i=""><span data-i="" data-live="film-bar" /></span></span>
        <p><b>Timelapse</b><span data-live="film-time">0:24 of 1:00</span></p>
      </div>
      <div className={styles.shot}>
        <span className={`${styles.levels} ${styles.plan}`}><canvas data-shot="map" /><b>1</b><b>12</b></span>
        <p><b>Debris map</b><span className={styles.key}>{[{ name: "Clean", ink: "#dfe9e7" }, ...[...DIRT].reverse()].map((d) => <span key={d.name}><span data-i="" style={{ background: d.ink }} />{d.name}</span>)}</span></p>
      </div>
    </div>
  );
}

const SCENE: WindowScene = {
  rows: true,
  id: "farm",
  name: ADDRESS,
  label: "Our software over an example solar farm, demo window",
  look: "Look around the farm",
  cover: 4,
  north: -161,
  says: {
    find: "We type the address and the map goes to the farm.",
    outline: "The border goes round the rows, with every side measured.",
    detect: "The rows, the power unit and the open grass are picked out and named.",
    scan: "The drone lifts off beside our trailer, flies two laps and builds the farm in 3D.",
    clean: "The map shows where the dirt is, and the drone washes one row at a time.",
    report: "The owner gets before and after, a map of every row and a timelapse.",
  },
  keys: {
    map: [{ name: "Solar rows", ink: INK.panels }, { name: "Power", ink: INK.plant }, { name: "Grass", ink: INK.grass }],
    model: [{ name: "Panel glass", ink: "#5c80b3" }, { name: "Frame", ink: "#e6ebf0" }, { name: "Steel", ink: "#94999e" }, { name: "Grass", ink: "#93906b" }],
    dirt: [...DIRT, { name: "Clean", ink: "#dfe9e7" }],
  },
  found: FOUND,
  panels: PANELS,
  pack: <Pack />,
  note: "Model is illustrative: the panels, power unit and trailer are drawn in. The software will render each farm from its scan.",
  story: () => import("@/components/three/farm/story").then((m) => m.FARM),
};

/** Our software over the example solar farm (/solar). */
export const FarmWindow = (props: WindowProps) => <SoftwareWindow scene={SCENE} {...props} />;
