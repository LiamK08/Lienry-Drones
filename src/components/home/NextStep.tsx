// The press beat in the home page's coded stories: a "Next step" bar with its button, and a coded pointer
// that glides to the button and presses it. Both are decoration inside a panel that is one image to
// assistive technology (DemoPanels' Shell), so nothing here is a control or takes focus.

import type { PressPhase } from "@/components/home/useScenes";

/**
 * A coded pointer arrow in the palette's ink, its tip at the top left of its box. Its glide in (600ms,
 * GLIDE_MS), fade and press are CSS transitions, so the story's clock only sets the phase.
 */
function Pointer({ phase, className = "" }: { phase: PressPhase; className?: string }) {
  const off = phase === "off";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 19"
      width="14"
      height="19"
      // Off, it waits below and to the right with no transition, so a new scene starts it from there at once.
      style={{ translate: off ? "3.5rem 2.75rem" : "0 0" }}
      className={`pointer-events-none absolute z-10 overflow-visible drop-shadow-[0_1px_1.5px_rgb(20_30_40/0.3)] ${off ? "opacity-0" : `opacity-100 transition-[translate,opacity,scale] duration-[600ms,200ms,100ms] ease-instrument ${phase === "press" ? "scale-90" : ""}`} ${className}`}
    >
      <path d="M1 1v14.2l3.9-3.5 2.6 5.9 2.5-1.1-2.6-5.8h5.3L1 1Z" fill="var(--color-ink)" stroke="#fff" strokeWidth="1.25" strokeLinejoin="round" />
    </svg>
  );
}

function TickGlyph({ className = "size-3" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="m4 8.5 2.5 2.5L12 5.5" />
    </svg>
  );
}

/**
 * The bar: "Next step", what it is, and its button. Pressed, the button dips to 0.96 for 100ms and its
 * label swaps to its done state with a tick; the line beside it can move on too (`then`). Each swap keeps
 * the width of its widest wording, so nothing beside it moves. `pointer` shows the pointer (never under
 * reduced motion, where the bar stands in its done state).
 */
export function NextStep({ lead, then, action, done, phase, pointer = true, size = "card" }: { lead: string; then?: string; action: string; done: string; phase: PressPhase; pointer?: boolean; size?: "card" | "stage" }) {
  const finished = phase === "done";
  const stage = size === "stage";
  return (
    <span className={`relative flex items-center gap-2 rounded-[0.5rem] bg-paper ${stage ? "px-2.5 py-2 md:px-3 md:py-2.5" : "px-2 py-1.5"}`}>
      <span className={`flex shrink-0 items-center justify-center rounded-hard bg-white text-accent shadow-[0_0_0_1px_var(--color-line)] ${stage ? "size-6 md:size-7" : "size-6"}`}>
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 8h9m-3.5-3.5L12 8l-3.5 3.5" />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.6875rem] leading-none text-muted">Next step</span>
        <span className={`mt-1 grid font-medium leading-tight ${stage ? "text-[0.75rem] md:text-caption" : "text-[0.6875rem]"}`}>
          {/* The press swaps the line over 200ms; a story starting again resets it at once, so the two
              wordings never print over each other while the scene fades back in. */}
          <span className={`truncate [grid-area:1/1] ${finished ? "transition-opacity duration-200 motion-reduce:transition-none" : ""} ${then && finished ? "opacity-0" : ""}`}>{lead}</span>
          {then ? <span className={`truncate [grid-area:1/1] ${finished ? "transition-opacity duration-200 motion-reduce:transition-none" : "opacity-0"}`}>{then}</span> : null}
        </span>
      </span>
      <span className="relative shrink-0">
        <span
          className={`grid items-center rounded-pill font-medium leading-none transition-[background-color,color,scale] duration-[200ms,200ms,100ms] ease-instrument motion-reduce:transition-none ${stage ? "h-7 px-2.5 text-[0.75rem] md:h-8 md:px-3 md:text-caption" : "h-6 px-2.5 text-[0.6875rem]"} ${finished ? "bg-tint text-accent" : "bg-accent text-white"} ${phase === "press" ? "scale-[0.96]" : ""}`}
        >
          <span className={`inline-flex items-center justify-center gap-1 [grid-area:1/1] ${finished ? "invisible" : ""}`}>
            {action}
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 4 4 4-4 4" />
            </svg>
          </span>
          <span className={`inline-flex items-center justify-center gap-1 [grid-area:1/1] ${finished ? "" : "invisible"}`}>
            {done}
            <TickGlyph />
          </span>
        </span>
        {/* The pointer's tip lands right of the label's middle, so the label stays readable through the press. */}
        {pointer ? <Pointer phase={phase} className="left-[68%] top-[55%]" /> : null}
      </span>
    </span>
  );
}
