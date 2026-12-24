import * as THREE from "three";
import { HOSE_FROM } from "../trailer";
import type { TrailerPlace } from "./Trailer";

const UP = new THREE.Vector3(0, 1, 0);

/** Where the hose leaves a placed trailer's reel. */
export function reelOf(place: TrailerPlace): THREE.Vector3 {
  return HOSE_FROM.clone().multiplyScalar(place.scale).applyAxisAngle(UP, place.turn).add(new THREE.Vector3(place.x, 0, place.z));
}

/** The far corners of a placed trailer on the ground and over its reel, for the camera to keep in frame. */
export function trailerBounds(place: TrailerPlace): THREE.Vector3[] {
  return [
    [-1.3, 0, 0.95],
    [2.05, 0, 0.95],
    [2.05, 0, -0.95],
    [-1.3, 1.7, 0.5],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z).multiplyScalar(place.scale).applyAxisAngle(UP, place.turn).add(new THREE.Vector3(place.x, 0, place.z)));
}

/** Draws the hose through the points given, `run` of the way along them (0 reeled in, 1 on the drone). */
export function drawHose(mesh: THREE.Mesh, points: THREE.Vector3[], run: number, radius: number): void {
  const count = Math.max(2, Math.ceil(points.length * run));
  mesh.visible = run > 0.02;
  if (!mesh.visible) return;
  const curve = new THREE.CatmullRomCurve3(points.slice(0, count), false, "centripetal");
  const old = mesh.geometry;
  mesh.geometry = new THREE.TubeGeometry(curve, Math.max(8, Math.round(72 * run)), radius, 6, false);
  old.dispose();
}

const smooth = (v: number, a: number, b: number) => THREE.MathUtils.smoothstep(v, a, b);

/** The drone's way between the trailer and its route, from the window's `home` (1 down beside the trailer, 0 on the route). */
export function flightOf(home: number): { down: number; hose: number } {
  // The hose runs out first, then the drone lifts off; on the way back it lands, then the hose is reeled in.
  return { down: smooth(home, 0, 0.88), hose: 1 - smooth(home, 0.88, 1) };
}
