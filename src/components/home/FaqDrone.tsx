"use client";

import { Dock, Drawing, Drone } from "@/components/drawings/kit";

// Client drawings, like every large one: their lines are sent once, in the HTML.

/** The dock at the column's foot, twice the kit's size. `front` is its front alone, to stand over the drone's feet. */
export function FaqDock({ front = false }: { front?: boolean }) {
  return (
    <Drawing viewBox="-76 -114 152 116" className="absolute bottom-0 left-0 hidden h-[232px] w-[304px] lg:block" style={front ? { clipPath: "inset(79% 0 0)" } : undefined}>
      <Dock open />
    </Drawing>
  );
}

/** The drone, at the size it parks in the dock. */
export function FaqDrone({ scale }: { scale: number }) {
  return (
    <Drawing rest viewBox="-152 -35 304 72" className="absolute inset-0 size-full">
      <Drone scale={scale} lance={false} />
    </Drawing>
  );
}
