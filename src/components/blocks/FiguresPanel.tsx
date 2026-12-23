import type { ReactNode } from "react";
import type { Stat } from "@/content/stats";
import { Dock, Drawing, H1, Tap, hoseAt, hosePath } from "@/components/drawings/kit";
import { TextLink } from "@/components/ui/TextLink";

// 36 homes, 11 of them lit: the census share to its own decimal place. Scattered, as rented homes are.
const LIT = new Set([1, 4, 8, 11, 14, 18, 21, 23, 26, 30, 33]);
const COLS = 12;

function Home({ x, y, lit, kind }: { x: number; y: number; lit: boolean; kind: number }) {
  const wall = lit ? "var(--color-accent)" : "var(--d-face)";
  const line = lit ? "var(--color-accent)" : "var(--d-soft)";
  const pane = lit ? "var(--color-white)" : "var(--d-dull)";
  return (
    <g transform={`translate(${x} ${y})`} stroke={line} strokeWidth="1.25">
      {kind === 1 ? <path d="M22-29v-9h4v13" fill={wall} /> : null}
      <path d={kind === 2 ? "M2 0v-21L10-34h12l8 13V0z" : "M2 0v-20L16-34 30-20V0z"} fill={wall} />
      <path d={kind === 2 ? "M0-21h32" : "M-.5-17.5 16-34 32.5-17.5"} />
      <path d="M7-15h7v7H7z" fill={pane} stroke="none" />
      <path d="M19-15h6V0h-6z" fill={pane} stroke="none" />
    </g>
  );
}

/** Three streets of twelve homes, one above the other up a hill. */
function RentedStreet() {
  return (
    <Drawing viewBox="0 0 388 128" className="block w-full">
      {[0, 1, 2].map((r) => (
        <g key={r}>
          {r < 2 ? <path d={`M0 ${42 + r * 43}h388`} stroke="var(--d-soft)" strokeWidth="1" /> : null}
          {Array.from({ length: COLS }, (_, c) => (
            <Home key={c} x={c * 32.36} y={42 + r * 43} lit={LIT.has(r * COLS + c)} kind={(c * 2 + r) % 3} />
          ))}
        </g>
      ))}
    </Drawing>
  );
}

/** The dock at the left of the horizon, its lids open, and the drone on its hose on the way to the street. */
export function StreetDrone({ className = "" }: { className?: string }) {
  const at = { x: 262, y: 44, scale: 0.62, facing: "right" as const };
  return (
    <Drawing viewBox="0 0 384 200" className={className}>
      <path d={hosePath([84, 158], hoseAt(at), -40)} stroke="var(--d-water)" strokeWidth="2" />
      <Tap x={8} y={200} scale={1.1} />
      <path d="M24 176c6 16 0 23 12 23" stroke="var(--d-water)" strokeWidth="2" />
      <Dock x={92} y={200} scale={0.92} open />
      <H1 {...at} lance />
    </Drawing>
  );
}

/** Three houses, one with panels on its roof. */
function RoofStreet() {
  return (
    <Drawing viewBox="0 -26 400 132" className="block w-full">
      {[0, 1, 2].map((i) => {
        const solar = i === 1;
        return (
          <g key={i} transform={`translate(${i * 136} 106)`} stroke={solar ? "var(--d-line)" : "var(--d-soft)"}>
            <path d="M10 0v-40h76V0z" fill="var(--d-face)" />
            <path d="M0-40 16-78h70v38z" fill={solar ? "var(--d-face)" : "var(--d-dull)"} />
            {solar
              ? [0, 1].map((r) => [0, 1, 2].map((c) => <path key={`${r}${c}`} d={`M${21 + c * 18 - r * 6.3} ${-73 + r * 15}h16l-5.8 13.5h-16z`} fill="var(--color-accent)" stroke="var(--color-white)" strokeWidth="1" />))
              : null}
            <path d="M18-28h18v15H18zM46-28h18v15H46z" fill={solar ? "var(--d-glass)" : "var(--d-dull)"} />
            <path d="M74 0v-48L98-72l24 24V0z" fill="var(--d-face)" />
            <path d="M68-42 98-72l30 30" strokeWidth="2" />
            <path d="M84-30h28V0H84z" fill={solar ? "var(--d-glass)" : "var(--d-dull)"} />
            <path d="M98-30V0" />
          </g>
        );
      })}
    </Drawing>
  );
}

const drawings: Record<string, ReactNode> = { "abs-renting": <RentedStreet />, "cer-rooftop": <RoofStreet /> };

/**
 * Cited figures, each under the homes that draw it (the page hangs the drawings from 1024 on the horizon above
 * its band; below that each stands on its own rule). A figure: the drawing, the numeral, its label exactly, and
 * the source line with its index and a link to the primary source (new tab).
 */
export function StreetFigures({ items }: { items: readonly Stat[] }) {
  return (
    <ul className="contents">
      {items.map((stat, i) => (
        <li key={stat.id} className="relative">
          <div className="border-b border-accent/40 lg:absolute lg:inset-x-0 lg:bottom-[calc(100%+5.5rem)] lg:border-b-0">{drawings[stat.id]}</div>
          <p className="mt-6 font-display text-[clamp(3.5rem,2.5rem+3vw,5rem)] leading-none tracking-[-0.04em] text-fg lg:mt-0">{stat.value}</p>
          <p className="mt-4 max-w-[19rem] text-lead leading-[1.45] text-fg">{stat.label}</p>
          <p className="mt-3 text-small text-fg-muted">
            <sup className="mr-2 text-label">{i + 1}</sup>
            {stat.source}.{"\u00a0"}
            <TextLink external href={stat.sourceUrl}>
              Source
            </TextLink>
          </p>
        </li>
      ))}
    </ul>
  );
}
