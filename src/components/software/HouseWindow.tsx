"use client";

import type { ReactNode } from "react";
import { LOGO_LETTERS } from "@/components/ui/Wordmark";
import type { StepId } from "@/components/three/survey/steps";
import { Foot, Head, Live, Next, Num, Part, Row, Track, type Found } from "./panel";
import { SoftwareWindow, type WindowProps, type WindowScene } from "./SoftwareWindow";
import styles from "./SoftwareWindow.module.css";

const ADDRESS = "Example property, Sydney";
/** The colours of what is found on the map, and of the dirt, as the software has them. */
const INK = { house: "#7cc0ff", water: "#3ddfe0", tree: "#9ed170" } as const;
const DIRT = [
  { name: "Very dirty", ink: "#4a2b15", left: 107 },
  { name: "Dirty", ink: "#b1752f", left: 89 },
  { name: "A little", ink: "#ecc77a", left: 45 },
] as const;

const FOUND: Found[] = [
  { id: "main", name: "Main house", detail: "448 m²", ink: INK.house },
  { id: "second", name: "Second house", detail: "316 m²", ink: INK.house },
  { id: "pool house", name: "Pool house", detail: "77 m²", ink: INK.house },
  { id: "garage", name: "Garage", detail: "49 m²", ink: INK.house },
  { id: "pool", name: "Pool", detail: "26 m²", ink: INK.water, aside: [-46, -22] },
  { id: "small pool", name: "Small pool", detail: "8 m²", ink: INK.water, aside: [-40, 6] },
  { id: "trees", name: "Trees", detail: "40", ink: INK.tree },
  { id: "hedge", name: "Hedge", detail: "61 m", ink: INK.tree, aside: [-34, -14] },
];

const PANELS: Record<StepId, ReactNode> = {
  find: (
    <>
      <Head title="Find the property">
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
          <Num name="Area" is="area" unit="m²">4,708</Num>
          <Num name="All the way round" is="around" unit="m">305</Num>
        </dl>
        <Part title="Sides">
          <ul className={styles.rows}>
            <Row name="Street side" is="side-street">27.1 m</Row>
            <Row name="South side" is="side-south">103.1 m</Row>
            <Row name="Water side" is="side-water">67.1 m</Row>
            <Row name="North side" is="side-north">108.0 m</Row>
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
          <Num name="Height" is="height" unit="m">17.0</Num>
          <Num name="Battery" is="battery" unit="%">87</Num>
          <Num name="Points" is="points" wide>1,284,600</Num>
        </dl>
        <Part title="This flight">
          <ul className={styles.rows}>
            <Row name="Laps">2, at 12 m and 17 m</Row>
            <Row name="Inside the border">4,708 m²</Row>
            <Row name="Hose">Not connected</Row>
          </ul>
        </Part>
        <Part spare><p className={styles.quiet}>Hold here stops the scan and holds where the drone is. The pilot&rsquo;s mode switch takes over at any time.</p></Part>
      </div>
      <div className={`${styles.body} ${styles.after}`}>
        <dl className={styles.nums}>
          <Num name="Points" is="total" wide>1,284,600</Num>
          <div className={styles.phone}><dt>Flight time</dt><dd><b>4:10</b> min</dd></div>
          <div className={styles.phone}><dt>Battery</dt><dd><b>87</b> %</dd></div>
        </dl>
        <Part>
          <ul className={styles.rows}>
            <Row name="Flight time">4 min 10 s</Row>
            <Row name="Stops for obstacles">0</Row>
            <Row name="Laps left out">0</Row>
            <Row name="Battery left">87%</Row>
          </ul>
        </Part>
        <Part spare><p className={styles.quiet}>The scan stays with this property. The next step turns its points into walls, roofs and windows.</p></Part>
      </div>
      <div className={styles.during}><Foot keys={["Hold here", "Come home", "Land here"]} /></div>
      <div className={styles.after}><Next to="3D map" /></div>
    </>
  ),
  clean: (
    <>
      <Head title="Cleaning strip 4 of 7" live="clean-title"><Track is="clean" share={46} /></Head>
      <div className={styles.body}>
        <dl className={`${styles.nums} ${styles.three}`}>
          <Num name="Area cleaned" is="cleaned" unit="of 484 m²" wide>221</Num>
          <Num name="Time" is="minutes" unit="min">19</Num>
          <Num name="Water" is="litres" unit="L">137</Num>
        </dl>
        <Part title="Dirt left">
          <ul className={styles.rows}>
            {DIRT.map((d, i) => <Row key={d.name} name={d.name} ink={d.ink} is={`dirt-${i}`}>{d.left} m²</Row>)}
          </ul>
        </Part>
        <Part title="Main house, roof" spare>
          <ul className={styles.rows}>
            <Row name="Roof, with its slope">484 m²</Row>
            <Row name="Pressure">Low, for slate</Row>
            <Row name="Route">7 strips</Row>
          </ul>
        </Part>
      </div>
      <div className={styles.during}><Foot keys={["Hold here", "Come home", "Land here"]} /></div>
      <div className={styles.after}><Next to="report" /></div>
    </>
  ),
  report: (
    <>
      <Head title="Ready to send"><p className={styles.quiet}>484 m² cleaned in 41 min.</p></Head>
      <div className={styles.body}>
        <Part title="In the pack">
          <ul className={`${styles.rows} ${styles.files}`}>
            <Row name="Before and after">2 photos</Row>
            <Row name="Debris map">1 page</Row>
            <Row name="Timelapse">1:00</Row>
            <Row name="Report">2 pages</Row>
          </ul>
        </Part>
        <Part title="Main house, roof">
          <ul className={styles.rows}>
            <Row name="Dirt before">46 of 100</Row>
            <Row name="Dirt after">3 of 100</Row>
            <Row name="Water">300 L</Row>
          </ul>
        </Part>
      </div>
      <Foot keys={["Open email"]} />
    </>
  ),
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
  id: "step",
  name: ADDRESS,
  label: "Our software over an example house, demo window",
  look: "Look around the house",
  // The clean, half done.
  cover: 4,
  north: 63.97,
  says: {
    find: "We type the address and the map goes to the house.",
    outline: "The border goes round the block, with every side measured.",
    detect: "The houses, pools and trees are picked out and named.",
    scan: "The drone flies two laps and builds the house in 3D.",
    clean: "The map shows where the dirt is, and the drone washes it strip by strip.",
    report: "You get the pack: before and after, the debris map and a timelapse.",
  },
  keys: {
    map: [{ name: "House", ink: INK.house }, { name: "Pool", ink: INK.water }, { name: "Tree", ink: INK.tree }],
    model: [{ name: "Roof", ink: "#a5a2ae" }, { name: "Wall", ink: "#e2e0da" }, { name: "Window", ink: "#6b879e" }, { name: "Tree", ink: "#5f7f45" }],
    dirt: [...DIRT, { name: "Clean", ink: "#dfe9e7" }],
  },
  found: FOUND,
  panels: PANELS,
  pack: <Pack />,
  note: "Model is illustrative. The software will render each property from its scan.",
  story: () => import("@/components/three/house/story").then((m) => m.HOUSE),
};

/** Our software over the example house (/homes-and-rentals, /solar, and the house's tab on /platform and /download). */
export const HouseWindow = (props: WindowProps) => <SoftwareWindow scene={SCENE} {...props} />;
