"use client";

import type { ReactNode } from "react";
import { LOGO_LETTERS } from "@/components/ui/Wordmark";
import type { StepId } from "@/components/three/survey/steps";
import { Foot, Head, Live, Next, Num, Part, Row, Track, type Found } from "./panel";
import { SoftwareWindow, type WindowProps, type WindowScene } from "./SoftwareWindow";
import styles from "./SoftwareWindow.module.css";

const ADDRESS = "Example apartment block, Sydney";
/** The colours of what is found on the map, and of the dirt, as the software has them. */
const INK = { building: "#7cc0ff", plant: "#f2c46b", tree: "#9ed170", road: "#ccccd4" } as const;
const DIRT = [
  { name: "Very dirty", ink: "#4a2b15" },
  { name: "Dirty", ink: "#b1752f" },
  { name: "A little", ink: "#ecc77a" },
] as const;

const FOUND: Found[] = [
  { id: "roof", name: "Roof", detail: "403 m²", ink: INK.building },
  { id: "lift", name: "Lift room", detail: "38 m²", ink: INK.building },
  { id: "air", name: "Air conditioning", detail: "8 units", ink: INK.plant },
  { id: "solar", name: "Solar panels", detail: "24", ink: INK.plant },
  { id: "drive", name: "Driveway", detail: "113 m²", ink: INK.road },
  { id: "trees", name: "Trees", detail: "19", ink: INK.tree },
];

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
      <Head title="What is on the block"><p className={styles.quiet} data-live="detect-count">6 found, sizes on the ground</p></Head>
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
          <Num name="Height" is="height" unit="m">26.5</Num>
          <Num name="Battery" is="battery" unit="%">66</Num>
          <Num name="Points" is="points" wide>4,962,300</Num>
        </dl>
        <Part title="This flight">
          <ul className={styles.rows}>
            <Row name="Laps">4, from 6 m up to 27 m</Row>
            <Row name="Floors a lap">2</Row>
            <Row name="Hose">Not connected</Row>
          </ul>
        </Part>
        <Part spare><p className={styles.quiet}>Hold here stops the scan and holds where the drone is. The pilot&rsquo;s mode switch takes over at any time.</p></Part>
      </div>
      <div className={`${styles.body} ${styles.after}`}>
        <dl className={styles.nums}>
          <Num name="Points" is="total" wide>4,962,300</Num>
          <div className={styles.phone}><dt>Flight time</dt><dd><b>11:20</b> min</dd></div>
          <div className={styles.phone}><dt>Battery</dt><dd><b>66</b> %</dd></div>
        </dl>
        <Part>
          <ul className={styles.rows}>
            <Row name="Flight time">11 min 20 s</Row>
            <Row name="Floors found">8</Row>
            <Row name="Laps left out">0</Row>
            <Row name="Battery left">66%</Row>
          </ul>
        </Part>
        <Part spare><p className={styles.quiet}>The scan stays with this building. The next step turns its points into walls, glass and balconies.</p></Part>
      </div>
      <div className={styles.during}><Foot keys={["Hold here", "Come home", "Land here"]} /></div>
      <div className={styles.after}><Next to="3D map" /></div>
    </>
  ),
  clean: <Head title="Building the 3D map" live="clean-title"><Track is="clean" share={0} /></Head>,
  report: <Head title="Ready to send" />,
};

/** The pack that comes out of the clean, on the paper it is read on. Its pictures are drawn from the map itself. */
function Pack() {
  return (
    <div className={styles.pack} data-live="pack">
      <div className={styles.packHead}>
        <svg viewBox="0 0 4895 740" fill="currentColor" aria-hidden="true">{LOGO_LETTERS.slice(0, 6).map((d) => <path key={d.slice(0, 12)} d={d} />)}</svg>
        <p className={styles.packTitle}>Your clean</p>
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
      <div className={styles.shot}>
        <canvas data-shot="map" />
        <p><b>Debris map</b><span>Before the clean</span></p>
      </div>
      <div className={styles.shot}>
        <span className={styles.film}><canvas data-shot="film" /><span data-i=""><span data-i="" data-live="film-bar" /></span></span>
        <p><b>Timelapse</b><span data-live="film-time">0:24 of 1:00</span></p>
      </div>
    </div>
  );
}

const SCENE: WindowScene = {
  id: "block",
  name: ADDRESS,
  label: "Our software over an example apartment block, demo window",
  look: "Look around the building",
  cover: 4,
  north: 80,
  says: {
    find: "We type the address and the map goes to the building.",
    outline: "The border goes round the block, with every side measured.",
    detect: "The roof, what stands on it, the driveway and the trees are picked out and named.",
    scan: "The drone flies four laps, from low to high, and builds the building in 3D.",
    clean: "The map shows where the dirt is on each side, and the drone washes one side at a time.",
    report: "The building manager gets the pack: before and after, the debris map and a timelapse.",
  },
  keys: {
    map: [{ name: "Building", ink: INK.building }, { name: "On the roof", ink: INK.plant }, { name: "Tree", ink: INK.tree }],
    model: [{ name: "Wall", ink: "#ccbba7" }, { name: "Glass", ink: "#66859e" }, { name: "Balcony", ink: "#f5f2ec" }, { name: "Tree", ink: "#5f7f45" }],
    dirt: [...DIRT, { name: "Clean", ink: "#dfe9e7" }],
  },
  found: FOUND,
  panels: PANELS,
  pack: <Pack />,
  note: "Model is illustrative: the walls and what stands on the roof are drawn in. The software will render each building from its scan.",
  story: () => import("@/components/three/block/story").then((m) => m.APARTMENTS),
};

/** Our software over the example apartment block. */
export const BlockWindow = (props: WindowProps) => <SoftwareWindow scene={SCENE} {...props} />;
