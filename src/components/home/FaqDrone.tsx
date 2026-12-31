"use client";

import { Drawing, Drone, Trailer } from "@/components/drawings/kit";

// Client drawings, like every large one: their lines are sent once, in the HTML.

/** Our trailer at the column's foot, twice the kit's size, over the end of the drone's hose: the ground under its
 *  boards is the band's own, so the hose ends at the reel. */
export function FaqTrailer() {
  return (
    <Drawing viewBox="-64 -86 168 88" className="absolute bottom-0 left-0 hidden h-[176px] w-[336px] lg:block">
      <path d="M-62-22h22V2h-22z" fill="var(--color-paper)" stroke="none" />
      <path d="M-64 0H104" stroke="var(--d-line)" />
      <Trailer load="out" />
    </Drawing>
  );
}

/** The drone, at the size it rides on the trailer. */
export function FaqDrone({ scale }: { scale: number }) {
  return (
    <Drawing rest viewBox="-152 -35 304 72" className="absolute inset-0 size-full">
      <Drone scale={scale} facing="right" lance={false} />
    </Drawing>
  );
}
