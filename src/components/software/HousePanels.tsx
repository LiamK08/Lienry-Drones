import type { ReactNode } from "react";
import { LOGO_LETTERS } from "@/components/ui/Wordmark";
import { ADDRESS, type StepId } from "@/components/three/house/steps";
import styles from "./HouseWindow.module.css";

/**
 * What the software shows beside and over the map, step by step. The words stand as each step's still has them;
 * play.ts writes every `data-live` part as the story runs.
 */
const Live = ({ is, children }: { is: string; children?: ReactNode }) => <span data-live={is}>{children}</span>;

function Head({ title, live, children }: { title: string; live?: string; children?: ReactNode }) {
  return (
    <div className={styles.head}>
      <p className={styles.now} data-live={live}>{title}</p>
      {children}
    </div>
  );
}
const Track = ({ is, share }: { is: string; share: number }) => (
  <p className={styles.done}>
    <span className={styles.track}><span data-i="" data-live={`${is}-track`} style={{ transform: `scaleX(${share / 100})` }} /></span>
    <span className={styles.share} data-live={`${is}-share`}>{share}%</span>
  </p>
);
const Num = ({ name, is, unit, wide, children }: { name: string; is: string; unit?: string; wide?: boolean; children: ReactNode }) => (
  <div className={wide ? styles.wide : undefined}>
    <dt>{name}</dt>
    <dd><b data-live={is}>{children}</b>{unit ? ` ${unit}` : null}</dd>
  </div>
);
const Row = ({ name, ink, is, children }: { name: string; ink?: string; is?: string; children: ReactNode }) => (
  <li data-live={is ? `${is}-row` : undefined}>
    {ink ? <span data-i="" style={{ background: ink }} /> : null}
    <span>{name}</span>
    <span data-live={is}>{children}</span>
  </li>
);
/** `spare`: left out where the panel is short of room. */
const Part = ({ title, spare, children }: { title?: string; spare?: boolean; children: ReactNode }) => (
  <div className={styles.part} data-spare={spare ? "" : undefined}>
    {title ? <p className={styles.sub}>{title}</p> : null}
    {children}
  </div>
);
const Foot = ({ keys }: { keys: string[] }) => <div className={styles.foot}>{keys.map((k) => <span key={k}>{k}</span>)}</div>;
/** The software's own way on, which works here too: the story goes to its next step. */
const Next = ({ to, is }: { to: string; is?: string }) => (
  <div className={styles.foot} data-live={is}>
    <button type="button" data-next="">Next: {to}</button>
  </div>
);

/** The colours of what is found on the map, and of the dirt, as the software has them. */
export const INK = { house: "#7cc0ff", water: "#3ddfe0", tree: "#9ed170" } as const;
export const DIRT = [
  { name: "Very dirty", ink: "#4a2b15", left: 107 },
  { name: "Dirty", ink: "#b1752f", left: 89 },
  { name: "A little", ink: "#ecc77a", left: 45 },
] as const;

/** `aside`: a small shape's name stands beside it on the map, this many pixels away, at the end of a thin line. */
const FOUND: { id: string; name: string; detail: string; ink: string; aside?: [number, number] }[] = [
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

export function Panel({ step }: { step: StepId }) {
  return (Object.keys(PANELS) as StepId[]).map((id) => (
    <div key={id} className={styles.sheet} hidden={id !== step} data-panel={id}>{PANELS[id]}</div>
  ));
}

/** The pack that comes out of the clean, on the paper it is read on. Its pictures are drawn from the map itself. */
export function Pack() {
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

const SIDE_LABELS = 16;
/** The names, lengths and marks that lie on the map. */
export function Overlay() {
  return (
    <svg className={styles.overlay} aria-hidden="true">
      <g data-live="pin" opacity="0"><circle r="15" fill="none" stroke="#3ddfe0" strokeWidth="1.5" /><circle r="4.5" fill="#3ddfe0" /></g>
      <g data-live="corners">{Array.from({ length: SIDE_LABELS }, (_, i) => <rect key={i} x="-3.5" y="-3.5" width="7" height="7" fill="#fff" stroke="#0d2a2c" strokeWidth="1.5" opacity="0" />)}</g>
      <g data-live="lengths">{Array.from({ length: SIDE_LABELS }, (_, i) => <text key={i} opacity="0" />)}</g>
      <text data-live="acres" className={styles.big} opacity="0" />
      <g data-live="names">{FOUND.map(({ id, name, detail, aside: [x, y] = [0, 0] }) => (
        <g key={id} opacity="0">
          {x ? <path d={`M0 0 ${x + 4} ${y}`} /> : null}
          <text x={x} y={y} className={x ? styles.end : undefined}><tspan x={x} dy="-0.5em">{name}</tspan><tspan x={x} dy="1.25em" className={styles.dim}>{detail}</tspan></text>
        </g>
      ))}</g>
      <text data-live="hover" opacity="0"><tspan x="0" /><tspan x="0" dy="1.250em" className={styles.dim} /></text>
    </svg>
  );
}
