import type { Cloud } from "./cloud";
import type { Garden } from "./garden";
import { Land, type LandMesh } from "./land";
import type { Marks } from "./marks";
import type { Drawn } from "./suburb";

/** What every scene's stage draws, as plain lists of numbers: made beside the page, in a worker, and handed over. */
export type Built = {
  land: { xs: number[]; zs: number[]; y: Float32Array };
  mesh: LandMesh;
  cloud: Cloud;
  garden: Garden;
  marks: Marks;
  suburb: Drawn;
  /** Some of the points in the order they are seen, for the beams. */
  hits: Float32Array;
};

/** What can be handed over without a copy: every list of numbers in it. */
export function handed(of: unknown): Transferable[] {
  if (ArrayBuffer.isView(of)) return [of.buffer as ArrayBuffer];
  return of && typeof of === "object" ? Object.values(of).flatMap(handed) : [];
}

/** Builds a scene in a worker; in the page itself where there is none. `stop`: nobody waits for it any more. */
export async function beside<T>(worker: () => Worker, here: () => Promise<T>, density: number, stop: AbortSignal): Promise<T> {
  stop.throwIfAborted();
  try {
    return await new Promise<T>((done, failed) => {
      const at = worker();
      stop.addEventListener("abort", () => {
        at.terminate();
        failed(stop.reason);
      }, { once: true });
      at.onmessage = (e: MessageEvent<T>) => {
        done(e.data);
        at.terminate();
      };
      at.onerror = (e) => {
        at.terminate();
        failed(e);
      };
      at.postMessage(density);
    });
  } catch {
    stop.throwIfAborted();
    return here();
  }
}
export const landIn = (built: Built) => new Land(built.land.xs, built.land.zs, built.land.y);
