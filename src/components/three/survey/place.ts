import type { BufferGeometry, Camera as Eye, Mesh, Object3D, WebGLRenderer } from "three";
import type { Border } from "./border";
import type { Built } from "./build";
import type { Camera, Shot, View } from "./camera";
import type { Flight } from "./flight";
import type { Tree } from "./garden";
import type { Land } from "./land";
import type { Bit, Line } from "./lines";
import type { Item } from "./marks";
import type { Hit } from "./pick";
import type { SceneGlsl, Shaders } from "./shaders";
import type { Clock } from "./steps";
import type { P3 } from "./shapes";

/** What the page itself needs of a scene: its words, its numbers and its views. No 3D is loaded with it. */
export type Story = {
  /** What it is called, as it is typed into the search. */
  address: string;
  photo: string;
  /** The height that lies still while the land takes its shape. */
  flat: number;
  clock: Clock;
  camera: Camera;
  border: Border;
  /** The panel's rows for the border: which of its sides each one adds up. */
  sides: readonly { id: string; from: number; to: number }[];
  /** Where the area is written on the map. */
  acres: readonly [x: number, z: number];
  items: readonly Item[];
  /** What the sizes in the panel are. */
  sizes: string;
  /** Names a narrow view leaves out. */
  minor: readonly string[];
  flight: Flight;
  /** The clean, in its own seconds: when the dirt shows and when it is washed. */
  dirty: readonly [number, number];
  wash: readonly [number, number];
  /** What the panel says at a moment of the clean. */
  clean: (c: number, panel: Panel) => void;
  /** The pictures of the pack: the building before and after, its debris map, and the frames of the timelapse from its start to its end. */
  pack: { close: (wide: boolean) => Look; /** Seen from here, or drawn by the scene itself. */ map: Look | ((into: HTMLCanvasElement) => void); lapse: (share: number) => Look };
  /** The 3D itself, fetched when the window is near. */
  place: () => Promise<Place>;
};
export type Look = Omit<Shot, "sx" | "sy">;
/** What a scene may write in the panel. */
export type Panel = { say: (name: string, words: string) => void; show: (name: string, on: number) => void; track: (name: string, share: number) => void };

/** A moment of the story as each step's own clock has it. */
export type Moment = { find: number; outline: number; detect: number; scan: number; clean: number; heat: number; /** How wide the drone's marker is, in pixels. */ drone: number; lines: boolean };
export type Frame = { view: View; /** How much of the tilt is made. */ k: number; relief: number; settle: number; /** Pixels in a metre, a metre away. */ px: number; dpr: number; eye: Eye };
/** Where the drone is: x, its height over the flight's base, z, and the way it looks. */
export type Flying = { x: number; h: number; z: number; heading: number };

type Uniform<T = unknown> = { value: T };
/** What the stage gives a scene to build its own model with. */
export type Kit = {
  renderer: WebGLRenderer;
  land: Land;
  density: number;
  glsl: Shaders;
  /** The clocks every shader reads. */
  shared: Record<"uT" | "uRelief" | "uFlat" | "uGrow" | "uSettle", Uniform<number>>;
  photo: { uPhoto: Uniform; uCover: Uniform };
  sun: { uSun: Uniform; uShade: Uniform; uToSun: Uniform };
  add: (object: Object3D, order: number) => void;
  shape: (parts: Record<string, [ArrayLike<number>, number]>) => BufferGeometry;
  line: (bits: Bit[], hex: string, wide: number, order: number, more?: { dash?: number; trail?: number; own?: boolean; kinds?: boolean; over?: boolean }) => Line;
  path: (points: { x: number; h: number; z: number; t: number }[]) => Bit[];
};
export type Model = {
  /** What throws shadows besides the leaves, drawn once as the sun sees it. */
  shadows: Mesh[];
  /** Called once the shadows are drawn; it stops where it is when nobody waits for it any more. */
  lit?: (stop: AbortSignal) => Promise<void> | void;
  show: (m: Moment, frame: Frame) => void;
  /** Where the drone is while it washes; nothing at any other time. */
  washing: (m: Moment) => Flying | null;
  /** How far down the drone's shadow falls there, where it is not the ground. */
  under?: (x: number, z: number) => number | undefined;
  /** Called with where the drone is, once it is known. */
  fly?: (m: Moment, frame: Frame, at: Flying & { y: number; seen: number }) => void;
  dispose?: () => void;
};

/** A scene's 3D. */
export type Place = {
  story: Story;
  cover: { x0: number; x1: number; z0: number; z1: number };
  /** Toward the sun when the photo was taken. */
  sun: P3;
  /** What the sun's shadows are drawn over: a middle, how far round it, and how far off the sun's eye stands. */
  sunlit: { middle: P3; half: number; far: number; deep: number };
  /** How far outside the border a place is. */
  edgeAt: (x: number, z: number) => number;
  glsl: SceneGlsl;
  /** When what is found stands up out of the photo, in the scan's own seconds. */
  grow: [number, number];
  /** When the points settle into faces, in the clean's. */
  settle: [number, number];
  /** How much of a point's height its beam reaches for. */
  beam: number;
  /** How many times finer the pack's pictures are drawn before they are made as small as they are; once where nothing is said. */
  fine?: number;
  /** How wide the drone's marker is as the view tilts, 1 on the map. */
  marker: (k: number) => number;
  trees: readonly Tree[];
  build: (density: number, stop: AbortSignal) => Promise<Built>;
  model: (kit: Kit, built: Built) => Model;
  over: (o: P3, d: P3, ground: (x: number, z: number) => number, t: number) => Hit | null;
};
