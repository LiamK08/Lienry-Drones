import type { ReactNode } from "react";
import type { StepId } from "@/components/three/survey/steps";
import styles from "./SoftwareWindow.module.css";

/**
 * What the software shows beside and over the map, step by step. The words stand as each step's still has them;
 * play.ts writes every `data-live` part as the story runs.
 */
export const Live = ({ is, children }: { is: string; children?: ReactNode }) => <span data-live={is}>{children}</span>;

export function Head({ title, live, children }: { title: string; live?: string; children?: ReactNode }) {
  return (
    <div className={styles.head}>
      <p className={styles.now} data-live={live}>{title}</p>
      {children}
    </div>
  );
}
export const Track = ({ is, share }: { is: string; share: number }) => (
  <p className={styles.done}>
    <span className={styles.track}><span data-i="" data-live={`${is}-track`} style={{ transform: `scaleX(${share / 100})` }} /></span>
    <span className={styles.share} data-live={`${is}-share`}>{share}%</span>
  </p>
);
export const Num = ({ name, is, unit, wide, children }: { name: string; is: string; unit?: string; wide?: boolean; children: ReactNode }) => (
  <div className={wide ? styles.wide : undefined}>
    <dt>{name}</dt>
    <dd><b data-live={is}>{children}</b>{unit ? ` ${unit}` : null}</dd>
  </div>
);
export const Row = ({ name, ink, is, children }: { name: string; ink?: string; is?: string; children: ReactNode }) => (
  <li data-live={is ? `${is}-row` : undefined}>
    {ink ? <span data-i="" style={{ background: ink }} /> : null}
    <span>{name}</span>
    <span data-live={is}>{children}</span>
  </li>
);
/** `spare`: left out where the panel is short of room. */
export const Part = ({ title, spare, children }: { title?: string; spare?: boolean; children: ReactNode }) => (
  <div className={styles.part} data-spare={spare ? "" : undefined}>
    {title ? <p className={styles.sub}>{title}</p> : null}
    {children}
  </div>
);
export const Foot = ({ keys }: { keys: string[] }) => <div className={styles.foot}>{keys.map((k) => <span key={k}>{k}</span>)}</div>;
/** The software's own way on, which works here too: the story goes to its next step. */
export const Next = ({ to, is }: { to: string; is?: string }) => (
  <div className={styles.foot} data-live={is}>
    <button type="button" data-next="">Next: {to}</button>
  </div>
);

/** `aside`: a small shape's name stands beside it on the map, this many pixels away, at the end of a thin line. */
export type Found = { id: string; name: string; detail: string; ink: string; aside?: [number, number] };

export function Panel({ step, panels }: { step: StepId; panels: Record<StepId, ReactNode> }) {
  return (Object.keys(panels) as StepId[]).map((id) => (
    <div key={id} className={styles.sheet} hidden={id !== step} data-panel={id}>{panels[id]}</div>
  ));
}

const SIDE_LABELS = 16;
/** The names, lengths and marks that lie on the map. */
export function Overlay({ found }: { found: readonly Found[] }) {
  return (
    <svg className={styles.overlay} aria-hidden="true">
      <g data-live="pin" opacity="0"><circle r="15" fill="none" stroke="#3ddfe0" strokeWidth="1.5" /><circle r="4.5" fill="#3ddfe0" /></g>
      <g data-live="corners">{Array.from({ length: SIDE_LABELS }, (_, i) => <rect key={i} x="-3.5" y="-3.5" width="7" height="7" fill="#fff" stroke="#0d2a2c" strokeWidth="1.5" opacity="0" />)}</g>
      <g data-live="lengths">{Array.from({ length: SIDE_LABELS }, (_, i) => <text key={i} opacity="0" />)}</g>
      <text data-live="acres" className={styles.big} opacity="0" />
      <g data-live="names">{found.map(({ id, name, detail, aside: [x, y] = [0, 0] }) => (
        <g key={id} opacity="0">
          {x ? <path d={`M0 0 ${x - Math.sign(x) * 4} ${y}`} /> : null}
          <text x={x} y={y} className={x < 0 ? styles.end : x ? styles.start : undefined}><tspan x={x} dy="-0.5em">{name}</tspan><tspan x={x} dy="1.25em" className={styles.dim}>{detail}</tspan></text>
        </g>
      ))}</g>
      <text data-live="hover" opacity="0"><tspan x="0" /><tspan x="0" dy="1.250em" className={styles.dim} /></text>
    </svg>
  );
}
