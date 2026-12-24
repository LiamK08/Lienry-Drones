import type { ZoneId } from "@/content/software";


export type Layers = { scan: boolean; wash: boolean; debris: boolean; zones: boolean };

export type HoverInfo = {
  zone: string;
  surface: string;
  pressure: string;
  lastWashed: string;
  debris: number;
} | null;

/**
 * The live link between the app window (React state) and the scene (per-frame reads).
 * The window writes; the scene reads every frame, so nothing re-renders while the model runs.
 */
export type SceneControl = {
  /** Wash progress along the planned route, 0 to 1. */
  wash: number;
  /** Where the array's drone is between its trailer and the route: 1 down beside the trailer, 0 on the route (hose.ts flightOf). */
  home: number;
  layers: Layers;
  selected: ZoneId | null;
  /** A camera move the scene should start; it clears the field once it has begun. */
  flyTo: ZoneId | "overview" | null;
  /** When the scan layer was last switched on (clock ms), so the sweep plays once. */
  scanStartedAt: number | null;
  /** Keep rendering: on screen, tab visible and motion allowed. */
  active: boolean;
  /** The window is live and on screen. A change that is still settling draws only while this holds. */
  visible: boolean;
  /** Written by the scene each frame so the window can show live counts without re-rendering the model. */
  stats: { completed: number; total: number };
  /** Where the drone is, written by the scene each frame (used by the recorder's close-up check). */
  drone: { x: number; y: number; z: number };
  /** Each facade-map cell's washed share (0, 0.5 after one pass, 1), by dims.ts cellIndex. Written by the scene each frame. */
  cells: Float32Array;
  /** The leg of the route the drone is on, written by the scene each frame; null until it has drawn. */
  activity: { zone: ZoneId; floor: number; pass: number; moving: boolean } | null;
  /** Where each zone's washing starts and ends along the route (0 to 1), written once by the scene. */
  spans: Partial<Record<ZoneId, [number, number]>> | null;
  /** The camera's azimuth about the building in radians (0 looks at the north face), written by the scene each frame; NaN until it has drawn. */
  azimuth: number;
  /** Set by the scene: request one frame when nothing else is animating. */
  requestFrame: () => void;
  onHover: (info: HoverInfo, x: number, y: number) => void;
};

export const DEFAULT_LAYERS: Layers = { scan: false, wash: true, debris: true, zones: false };

/** `cells` is the model's cell count: the facade map's panels, or the array map's. */
export function createControl(cellCount: number): SceneControl {
  return {
    wash: 0,
    home: 1,
    layers: { ...DEFAULT_LAYERS },
    selected: null,
    flyTo: null,
    scanStartedAt: null,
    active: false,
    visible: false,
    stats: { completed: 0, total: 0 },
    drone: { x: 0, y: 0, z: 0 },
    cells: new Float32Array(cellCount),
    activity: null,
    spans: null,
    azimuth: NaN,
    requestFrame: () => {},
    onHover: () => {},
  };
}
