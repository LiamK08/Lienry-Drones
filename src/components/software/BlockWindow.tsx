"use client";

import { Fragment, type ReactNode } from "react";
import { LOGO_LETTERS } from "@/components/ui/Wordmark";
import type { StepId } from "@/components/three/survey/steps";
import { Foot, Head, Live, Next, Num, Part, Row, Track, type Found } from "./panel";
import { SoftwareWindow, type WindowProps, type WindowScene } from "./SoftwareWindow";
import styles from "./SoftwareWindow.module.css";

const ADDRESS = "Example apartment block, Sydney";
/** The colours of what is found on the map, and of the dirt, as the software has them. */
const INK = { building: "#7cc0ff", plant: "#f2c46b", tree: "#9ed170", road: "#ccccd4", near: "#9e9ea8" } as const;
const DIRT = [
  { name: "Very dirty", ink: "#4a2b15", left: 134 },
  { name: "Dirty", ink: "#b1752f", left: 702 },
  { name: "A little", ink: "#ecc77a", left: 662 },
] as const;

const FOUND: Found[] = [
  { id: "roof", name: "Roof", detail: "403 m²", ink: INK.building },
  { id: "lift", name: "Lift room", detail: "38 m²", ink: INK.building },
  { id: "air", name: "Air conditioning", detail: "8 units", ink: INK.plant, aside: [-34, 46] },
  { id: "solar", name: "Solar panels", detail: "42 m²", ink: INK.plant, aside: [128, -40] },
  { id: "drive", name: "Driveway", detail: "220 m²", ink: INK.road },
  { id: "trees", name: "Trees", detail: "19", ink: INK.tree },
  { id: "hedges", name: "Hedges", detail: "33 m", ink: INK.tree },
  { id: "near", name: "Neighbours", detail: "Left out", ink: INK.near },
];

/** The four sides in the order they are washed: each floor's dirt before the clean, from the ground up, as a place in DIRT, and how much of each floor is washed in the still. */
const SIDES = [
  { id: 2, name: "South", floors: "01112222", share: [0.26, 0.26, 0.42, 0.46, 0.46, 0.46, 0.46, 0.46] },
  { id: 3, name: "West", floors: "01111211", share: null },
  { id: 0, name: "North", floors: "11222111", share: null },
  { id: 1, name: "East", floors: "12122222", share: null },
] as const;
/** Each side of the building as a column of its floors: in its dirt's colour, and pale from the left as its strips are washed. */
function Floors() {
  return (
    <div className={styles.floors}>
      <span />
      {SIDES.map((s) => <span key={s.id} data-live={`side-${s.id}-name`}>{s.name}</span>)}
      {[7, 6, 5, 4, 3, 2, 1, 0].map((k) => (
        <Fragment key={k}>
          <span>{k || "G"}</span>
          {SIDES.map((s) => (
            <span key={s.id} data-i="" style={{ background: DIRT[Number(s.floors[k])].ink }}><span data-i="" data-live={`floor-${s.id}-${k}-track`} style={{ transform: `scaleX(${s.share?.[k] ?? 0})` }} /></span>
          ))}
        </Fragment>
      ))}
    </div>
  );
}

const PANELS: Record<StepId, ReactNode> = {
  find: (
    <>
      <Head title="Find the building">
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
          <Num name="Area" is="area" unit="m²">1,800</Num>
          <Num name="All the way round" is="around" unit="m">175</Num>
        </dl>
        <Part title="Sides">
          <ul className={styles.rows}>
            <Row name="Street side" is="side-street">47.2 m</Row>
            <Row name="South side" is="side-south">40.4 m</Row>
            <Row name="Back" is="side-back">70.2 m</Row>
            <Row name="North side" is="side-north">16.7 m</Row>
          </ul>
        </Part>
      </div>
      <Next to="what is there" is="outline-foot" />
    </>
  ),
  detect: (
    <>
      <Head title="What is on the block"><p className={styles.quiet} data-live="detect-count">8 found, sizes on the ground</p></Head>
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
          <Num name="Height" is="height" unit="m">25.8</Num>
          <Num name="Flown" is="flown" unit="m">487</Num>
          <Num name="Points" is="points" wide>4,962,300</Num>
        </dl>
        <Part title="This flight">
          <ul className={styles.rows}>
            <Row name="Laps">4, from 6 m up to 27 m</Row>
            <Row name="Floors a lap">2</Row>
            <Row name="Flies from">The roof dock</Row>
          </ul>
        </Part>
        <Part spare><p className={styles.quiet}>Hold here stops the scan and holds where the drone is. The pilot&rsquo;s mode switch takes over at any time.</p></Part>
      </div>
      <div className={`${styles.body} ${styles.after}`}>
        <dl className={styles.nums}>
          <Num name="Points" is="total" wide>4,962,300</Num>
          <div className={styles.phone}><dt>Flight time</dt><dd><b>11:20</b> min</dd></div>
          <div className={styles.phone}><dt>Flown</dt><dd><b>487</b> m</dd></div>
        </dl>
        <Part>
          <ul className={styles.rows}>
            <Row name="Flight time">11 min 20 s</Row>
            <Row name="Floors found">8</Row>
            <Row name="Laps left out">0</Row>
            <Row name="Flown">487 m</Row>
          </ul>
        </Part>
        <Part spare><p className={styles.quiet}>The scan stays with this building. The next step turns its points into walls, glass and balconies.</p></Part>
      </div>
      <div className={styles.during}><Foot keys={["Hold here", "Come home", "Land here"]} /></div>
      <div className={styles.after}><Next to="3D map" /></div>
    </>
  ),
  clean: (
    <>
      <Head title="Cleaning the south side" live="clean-title">
        <p className={styles.quiet} data-live="strip">Strip 3 of 25</p>
        <Track is="clean" share={10} />
      </Head>
      <div className={styles.body}>
        <dl className={`${styles.nums} ${styles.three}`}>
          <Num name="Area cleaned" is="cleaned" unit="of 1,657 m²" wide>162</Num>
          <Num name="Time" is="minutes" unit="h">0:14</Num>
          <Num name="Water" is="litres" unit="L">100</Num>
        </dl>
        <Part title="Sides and floors"><Floors /></Part>
        <Part title="Dirt left" spare>
          <ul className={styles.rows}>
            {DIRT.map((d, i) => <Row key={d.name} name={d.name} ink={d.ink} is={`dirt-${i}`}>{d.left} m²</Row>)}
          </ul>
        </Part>
      </div>
      <div className={styles.during}><Foot keys={["Hold here", "Come home", "Land here"]} /></div>
      <div className={styles.after}><Next to="report" /></div>
    </>
  ),
  report: (
    <>
      <Head title="Ready to send"><p className={styles.quiet}>1,657 m² cleaned in 2 h 21 min.</p></Head>
      <div className={styles.body}>
        <Part title="In the pack">
          <ul className={`${styles.rows} ${styles.files}`}>
            <Row name="Before and after">8 photos</Row>
            <Row name="Debris map">4 sides</Row>
            <Row name="Timelapse">1:00</Row>
            <Row name="Report">4 pages</Row>
          </ul>
        </Part>
        <Part title="Walls and windows">
          <ul className={`${styles.rows} ${styles.files}`}>
            <Row name="Floors cleaned">8 of 8</Row>
            <Row name="Sides cleaned">4 of 4</Row>
            <Row name="Dirt before">39 of 100</Row>
            <Row name="Dirt after">4 of 100</Row>
            <Row name="Water">1,027 L</Row>
            <Row name="Balconies left out">971 m²</Row>
          </ul>
        </Part>
      </div>
      <Foot keys={["Open email"]} />
    </>
  ),
};

/** The pack the building manager gets, on the paper it is read on. Its pictures are drawn from the map itself. */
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
        {[["Floors cleaned", "8 of 8"], ["Area", "1,657 m²"], ["Time", "2 h 21 min"], ["Water", "1,027 L"], ["Balconies left out", "971 m²"]].map(([name, is]) => <div key={name}><dt>{name}</dt><dd>{is}</dd></div>)}
      </dl>
      <div className={styles.shot}>
        <span className={styles.film}><canvas data-shot="film" /><span data-i=""><span data-i="" data-live="film-bar" /></span></span>
        <p><b>Timelapse</b><span data-live="film-time">0:24 of 1:00</span></p>
      </div>
      <div className={styles.shot}>
        <span className={styles.levels}><canvas data-shot="map" /><b>7</b><b>G</b></span>
        <p className={styles.sides}>{SIDES.map((s) => <b key={s.id}>{s.name}</b>)}</p>
        <p><b>Debris map</b><span className={styles.key}>{[...DIRT].reverse().map((d) => <span key={d.name}><span data-i="" style={{ background: d.ink }} />{d.name}</span>)}<span><span data-i="" data-hatch="" />Left out</span></span></p>
      </div>
    </div>
  );
}

const SCENE: WindowScene = {
  tower: true,
  id: "block",
  name: ADDRESS,
  label: "Our software over an example apartment block, demo window",
  look: "Look around the building",
  cover: 4,
  north: 80,
  says: {
    find: "We type the address and the map goes to the building.",
    outline: "The border goes round the block, with every side measured.",
    detect: "The roof, driveway, trees and neighbours are picked out and named.",
    scan: "The drone flies four laps, low to high, and builds it in 3D.",
    clean: "The drone works down from the roof dock and goes round the balconies.",
    report: "The manager gets before and after, a map of each side and a timelapse.",
  },
  keys: {
    map: [{ name: "Building", ink: INK.building }, { name: "On the roof", ink: INK.plant }, { name: "Tree", ink: INK.tree }],
    model: [{ name: "Wall", ink: "#ccbba7" }, { name: "Glass", ink: "#66859e" }, { name: "Balcony", ink: "#f5f2ec" }, { name: "Tree", ink: "#5f7f45" }],
    dirt: [...DIRT, { name: "Clean", ink: "#dfe9e7" }, { name: "No-go", ink: "#ee5d5d" }],
  },
  found: FOUND,
  panels: PANELS,
  pack: <Pack />,
  note: "Model is illustrative: the walls and rooftop are drawn in. The software will render each building from its scan.",
  story: () => import("@/components/three/block/story").then((m) => m.APARTMENTS),
};

/** Our software over the example apartment block (/commercial, and the block's tab on /platform and /download). */
export const BlockWindow = (props: WindowProps) => <SoftwareWindow scene={SCENE} {...props} />;
