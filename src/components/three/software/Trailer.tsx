"use client";

import { useEffect, useMemo } from "react";
import { REEL_AT, buildTrailer, type TrailerFinish } from "../trailer";
import { surfaces } from "./materials";

const DRESS: Record<TrailerFinish, keyof typeof surfaces> = { shell: "shell", dark: "charcoal", metal: "galvanised", light: "lip" };

/** Where a trailer stands on the ground, how it is turned and how large it is drawn. */
export type TrailerPlace = { x: number; z: number; turn: number; scale: number };

/** Our trailer on the ground, in the software's own materials: the reel at its tail, the pump and the batteries under the frame. */
export function Trailer({ place }: { place: TrailerPlace }) {
  const built = useMemo(() => buildTrailer(), []);
  useEffect(
    () => () => {
      Object.values(built.parts).forEach((g) => g.dispose());
      built.coil.dispose();
    },
    [built],
  );
  return (
    <group position={[place.x, 0, place.z]} rotation={[0, place.turn, 0]} scale={place.scale}>
      {(Object.keys(DRESS) as TrailerFinish[]).map((finish) => (
        <mesh key={finish} geometry={built.parts[finish]} material={surfaces[DRESS[finish]]} />
      ))}
      <mesh geometry={built.coil} material={surfaces.line} position={REEL_AT} />
    </group>
  );
}
