import { isCapture } from "@/lib/clock";
import { FLAT, isTall, pixelsIn, viewAt } from "@/components/three/house/camera";
import { DIRTY, STRIPS, WASH, washReading } from "@/components/three/house/dirt";
import { clamp, glide, smooth } from "@/components/three/house/ease";
import { scanReading } from "@/components/three/house/flight";
import { ITEMS } from "@/components/three/house/items";
import type { HouseStage } from "@/components/three/house/stage";
import { ADDRESS, AROUND, DIP, END, FOUND, FROM, LEAVE, SIDES, STEPS, outlineAt, playedOf, pointsAt, sideRun, stepAt, typedAt } from "@/components/three/house/story";

const PHOTO = "/software/example-property.webp";
const whole = (n: number) => Math.round(n).toLocaleString("en-AU");

export type Player = {
  /** Goes to a step: from its start and on, or to its still. */
  go: (step: number) => void;
  pause: (on: boolean) => void;
  dispose: () => void;
};
export type PlayerOptions = {
  /** Six stills to step through: no 3D and no clock. */
  still: boolean;
  onStep: (step: number) => void;
  /** The live view starts to play. */
  onReady?: () => void;
  /** There is no 3D here after all. */
  onFail?: () => void;
};

/** Runs the story in the window: one clock for the map, the panel, the labels and the line under each step's name. */
export function play(root: HTMLElement, { still, onStep, onReady, onFail }: PlayerOptions): Player {
  const view = root.querySelector<HTMLElement>("[data-view]")!;
  const live = new Map([...root.querySelectorAll<HTMLElement | SVGElement>("[data-live]")].map((el) => [el.dataset.live!, el]));
  const part = (name: string) => live.get(name) as HTMLElement;
  const say = (name: string, words: string) => {
    const el = part(name);
    if (el && el.textContent !== words) el.textContent = words;
  };
  const style = (name: string, key: "opacity" | "transform" | "width" | "clipPath" | "left", words: string) => {
    const el = part(name);
    if (el && el.style[key] !== words) el.style[key] = words;
  };
  const show = (name: string, on: number) => style(name, "opacity", on.toFixed(3));
  const track = (name: string, share: number) => {
    style(`${name}-track`, "transform", `scaleX(${share.toFixed(4)})`);
    say(`${name}-share`, `${Math.round(share * 100)}%`);
  };
  const fills = [...root.querySelectorAll<HTMLElement>("[data-fill]")];
  const corners = [...part("corners").children] as SVGElement[];
  const lengths = [...part("lengths").children] as SVGElement[];
  const names = [...part("names").children] as SVGElement[];
  const put = (el: SVGElement, at: readonly [number, number] | null, on: number) => {
    const seen = at ? on : 0;
    el.setAttribute("opacity", seen.toFixed(3));
    if (seen && at) el.setAttribute("transform", `translate(${at[0].toFixed(1)} ${at[1].toFixed(1)})`);
  };

  let stage: HouseStage | null = null;
  let size = { width: view.clientWidth, height: view.clientHeight };
  let t = 0;
  let step = -1;

  /* ---- what the panel, the tools and the labels say at a moment ---- */

  const aspect = () => size.width / size.height;
  const paint = () => {
    const now = stepAt(t);
    if (now !== step) onStep((step = now));
    fills.forEach((el, i) => (el.style.transform = `scaleX(${still ? (i === now ? 1 : 0) : playedOf(i, t).toFixed(4)})`));

    const typed = typedAt(t);
    say("address", ADDRESS.slice(0, typed));
    show("caret", t < FOUND + 0.3 ? 1 : 0);
    show("match", t < FOUND ? 0 : 1);
    say("photo", t < 2.7 ? "Loading" : "Ready");
    show("find-foot", t < 2.7 ? 0.55 : 1);

    const o = t - FROM.outline;
    const line = outlineAt(o);
    say("outline-title", line.done ? "Border drawn" : "Drawing the border");
    track("outline", line.done ? 1 : line.around / AROUND);
    say("area", whole(line.area));
    say("around", whole(line.around));
    const drawn = (from: number, to: number) => SIDES.reduce((s, side, i) => s + (i < from || i > to ? 0 : i < line.side ? side.length : i === line.side ? side.length * line.part : 0), 0);
    say("side-street", `${drawn(0, 0).toFixed(1)} m`);
    say("side-south", `${drawn(1, 1).toFixed(1)} m`);
    say("side-water", `${drawn(2, SIDES.length - 2).toFixed(1)} m`);
    say("side-north", `${drawn(SIDES.length - 1, SIDES.length - 1).toFixed(1)} m`);
    show("outline-foot", line.done ? 1 : 0.55);

    const d = t - FROM.detect;
    const seen = ITEMS.filter((item) => d >= item.at).length;
    say("detect-count", seen ? `${seen} found, sizes on the ground` : "Looking");
    for (const item of ITEMS) {
      const on = smooth(d, item.at, item.at + 0.22);
      show(`item-${item.id}-row`, on > 0 ? 0.8 + 0.2 * on : 0); // never too faint to read
      part(`item-${item.id}-row`).toggleAttribute("data-on", hovered?.id === item.id);
      style(`item-${item.id}-row`, "transform", on < 1 ? `translateY(${((1 - on) * 6).toFixed(2)}px)` : "none");
    }
    show("detect-foot", seen === ITEMS.length ? 1 : 0.55);

    const s = Math.max(0, t - FROM.scan);
    const scan = scanReading(s);
    say("scan-title", scan.title);
    track("scan", scan.share);
    say("height", scan.height.toFixed(1));
    say("battery", String(scan.battery));
    say("points", whole(pointsAt(s)));

    const c = t - FROM.clean;
    const wash = washReading(c);
    say("clean-title", c < DIRTY[0] ? "Building the 3D map" : c < WASH[0] ? "Dirt found on the roof" : c < WASH[1] ? `Cleaning strip ${wash.strip} of ${STRIPS}` : "Clean finished");
    track("clean", wash.share);
    root.toggleAttribute("data-done", c < 0 ? scan.done : c >= WASH[1]);
    say("cleaned", whole(wash.area));
    say("minutes", whole(wash.minutes));
    say("litres", whole(wash.litres));
    wash.left.forEach((m, i) => say(`dirt-${i}`, `${whole(m)} m²`));

    const r = t - FROM.report;
    const into = glide(r, 0.15, 1.35) * (1 - glide(t, ...LEAVE));
    const tall = isTall(aspect());
    style("pack", "transform", into >= 1 ? "none" : `translate${tall ? "Y" : "X"}(${((1 - into) * 102).toFixed(2)}%)`);
    part("pack").style.visibility = into > 0 && stage ? "visible" : "hidden";
    const split = 90 - 40 * glide(r, 1, 2.6);
    style("after", "clipPath", `inset(0 0 0 ${split.toFixed(2)}%)`);
    style("split", "left", `${split.toFixed(2)}%`);
    const film = clamp((r - 0.9) / 2.6);
    style("film-bar", "transform", `scaleX(${film.toFixed(4)})`);
    say("film-time", `0:${String(Math.min(59, Math.round(film * 60))).padStart(2, "0")} of 1:00`);
    frame(film);

    const at = viewAt(t, aspect());
    const north = ((at.az + (stage?.turned.az ?? 0) * at.tilt) * 180) / Math.PI;
    style("north", "transform", `rotate(${north.toFixed(2)}deg)`);
    // The pack comes in over the north point on a wide view.
    show("compass", r > 0 && !tall && (still || into > 0.02) ? 0 : 1);
    const three = at.tilt > 0.12;
    part("tool-map").toggleAttribute("data-on", !three);
    part("tool-3d").toggleAttribute("data-on", three);
    // The scale: 20 metres over the house, longer over the suburb.
    const near = pixelsIn(at, size.height);
    const metres = [20, 50, 100, 200].find((m) => m * near > 64) ?? 200;
    say("scale-of", `${metres} m`);
    style("scale-bar", "width", `${(metres * near).toFixed(1)}px`);
    show("scale", 1 - clamp(at.tilt * 14));
    show("keys-map", smooth(d, 0.3, 0.6) * (1 - smooth(s, 0.1, 0.6)) * (t > FROM.detect ? 1 : 0));
    show("keys-model", clamp((at.tilt - 0.1) * 6) * (1 - smooth(c, 0.4, 0.9)));
    show("keys-dirt", smooth(c, DIRTY[0], DIRTY[1]) * (1 - smooth(r, 0, 0.4)));
    show("hint", stage && !looked ? clamp((at.tilt - 0.9) * 10) * (1 - smooth(r, 0, 0.4)) : 0);
    show("cover", still ? 0 : Math.max(1 - smooth(t, 0, DIP), smooth(t, END - DIP, END), jump));
    if (stage) label(o, d, s, line, tall);
  };

  /** A name never lies under the key at the foot of the view, nor against an edge. */
  const clear = ([x, y]: readonly [number, number]) => x > 24 && x < size.width - 24 && y > 24 && y < size.height - (x < 250 ? 60 : 24);
  const label = (o: number, d: number, s: number, line: ReturnType<typeof outlineAt>, tall: boolean) => {
    put(part("pin") as unknown as SVGElement, stage!.place(0, 1), smooth(t, FOUND, FOUND + 0.15) * (1 - smooth(t, 2.3, 2.75)));
    const drawing = o > 0 ? 1 - smooth(d, -0.15, 0.25) : 0;
    const near = Math.hypot(...minus(stage!.place(10, 0), stage!.place(0, 0))) / 10;
    corners.forEach((el, i) => {
      const [t0] = sideRun(i);
      put(el, drawing ? stage!.place(...SIDES[i].a) : null, drawing * smooth(o, t0, t0 + 0.05));
    });
    lengths.forEach((el, i) => {
      const { a, b, length } = SIDES[i];
      const now = i < line.side || line.done ? 1 : i === line.side ? line.part : 0;
      if (!drawing || !now || length * near < (tall ? 60 : 38)) return put(el, null, 0);
      const words = `${(length * now).toFixed(1)} m`;
      if (el.textContent !== words) el.textContent = words;
      // Beside the middle of what is drawn, on the outside.
      const [p, q] = [stage!.place(...a), stage!.place(a[0] + (b[0] - a[0]) * now, a[1] + (b[1] - a[1]) * now)];
      const [dx, dy] = minus(q, p);
      const l = Math.hypot(dx, dy) || 1;
      let turn = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (turn > 90 || turn < -90) turn += 180;
      const at = [(p[0] + q[0]) / 2 - (dy / l) * 13, (p[1] + q[1]) / 2 + (dx / l) * 13] as const;
      el.setAttribute("opacity", clear(at) ? (drawing * smooth(now, 0, 0.25)).toFixed(3) : "0");
      el.setAttribute("transform", `translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${turn.toFixed(2)})`);
    });
    const acres = part("acres");
    const words = `${whole(line.area)} m²`;
    if (acres.textContent !== words) acres.textContent = words;
    put(acres as unknown as SVGElement, stage!.place(-10, 26.4), drawing * smooth(line.area, 40, 500));
    names.forEach((el, i) => {
      const item = ITEMS[i];
      const at = stage!.place(...item.label);
      const small = tall && ["garage", "small pool", "hedge"].includes(item.id);
      const lit = smooth(d, item.at + 0.08, item.at + 0.3) * (1 - smooth(s, -0.1, 0.35));
      // What the pointer is on has its own name up; the rest step back.
      put(el, at, small || hovered?.id === item.id || !clear(at) ? 0 : lit * (hovered ? 0.4 : 1));
    });
    const tip = part("hover");
    if (!hovered) return put(tip as unknown as SVGElement, null, 0);
    const [name, detail] = [...tip.children];
    if (name.textContent !== hovered.name) name.textContent = hovered.name;
    if (detail.textContent !== hovered.detail) detail.textContent = hovered.detail;
    const lift = hovered.id === "border" ? pointer : stage!.point(hovered.at);
    put(tip as unknown as SVGElement, [clamp(lift[0], 70, size.width - 70), clamp(lift[1], 26, size.height - 40)], 1);
  };

  /* ---- the pictures in the pack, drawn once from the map itself ---- */

  const shots = new Map([...root.querySelectorAll<HTMLCanvasElement>("[data-shot]")].map((el) => [el.dataset.shot!, el]));
  const FRAMES = 20;
  const film: HTMLCanvasElement[] = [];
  let shown = -1;
  const frame = (k: number) => {
    const i = Math.min(film.length - 1, Math.floor(k * (FRAMES - 1)));
    if (i < 0 || i === shown) return;
    shown = i;
    const to = shots.get("film")!;
    to.getContext("2d")!.drawImage(film[i], 0, 0, to.width, to.height);
  };
  const jobs: (() => void)[] = [];
  const prepare = () => {
    const sharp = Math.min(2, window.devicePixelRatio);
    for (const el of shots.values()) {
      el.width = Math.max(2, Math.round(el.clientWidth * sharp));
      el.height = Math.max(2, Math.round(el.clientHeight * sharp));
    }
    const wide = shots.get("before")!;
    const close = { x: -1.6, z: 2.4, y: 31.2, dist: wide.width / wide.height > 2 ? 52 : 57, pol: 0.68, az: 1 };
    const above = { x: -1.6, z: 1.8, y: FLAT, dist: 74, pol: 0.0012, az: 0 };
    const lapse = { x: -1.4, z: 1.8, y: 30.6, dist: 62, pol: 0.5, az: 0.7 };
    jobs.push(
      () => stage!.picture(wide, close, 1.3, 0, 0),
      () => stage!.picture(shots.get("after")!, close, 9, 0, 0),
      () => stage!.picture(shots.get("map")!, above, 1.3, 1, 0),
    );
    const to = shots.get("film")!;
    for (let i = 0; i < FRAMES; i++) {
      jobs.push(() => {
        const c = document.createElement("canvas");
        [c.width, c.height] = [to.width, to.height];
        stage!.picture(c, lapse, WASH[0] - 0.02 + ((WASH[1] - WASH[0] + 0.5) * i) / (FRAMES - 1), 0, 20);
        film.push(c);
      });
    }
  };

  /* ---- the clock ---- */

  let raf = 0;
  let last = 0;
  let gone = false;
  let near = false;
  let visible = true;
  let started = false;
  let looked = false;
  let paused = false;
  let dragging = false;
  let look = 0;
  let jump = 0;
  let dirty = true;
  let slow = 0;
  let frames = 0;
  let hovered: ReturnType<HouseStage["over"]> = null;
  let pointer: [number, number] = [0, 0];

  const draw = () => {
    stage!.show(t);
    paint();
  };
  const tick = (now: number) => {
    raf = 0;
    if (gone || !stage) return;
    const dt = Math.min(64, now - last) / 1000;
    last = now;
    const held = paused || dragging || hovered !== null || now < look;
    if (!held) {
      t += dt;
      if (t >= END) t = 0;
    }
    jump = Math.max(0, jump - dt / 0.3);
    if (!dragging && now >= look) {
      const { turned } = stage;
      const ease = Math.exp(-dt * 3.4);
      turned.az = Math.abs(turned.az) < 0.0005 ? 0 : turned.az * ease;
      turned.pol = Math.abs(turned.pol) < 0.0005 ? 0 : turned.pol * ease;
      if (turned.az || turned.pol) dirty = true;
      if (slider.value !== degrees()) slider.value = degrees();
    }
    if (!held || dirty || jump) {
      dirty = false;
      if (frames > 4 && jobs.length && (frames % 3 === 0 || t > FROM.clean)) jobs.shift()!();
      draw();
      pace(dt);
    }
    run();
  };
  /** A machine that cannot keep up gets fewer pixels, not fewer frames. */
  const pace = (dt: number) => {
    frames++;
    if (frames < 20 || jobs.length) return;
    slow = slow * 0.95 + (dt > 0.024 ? 0.05 : 0);
    if (slow > 0.6 && stage!.ease()) slow = 0;
  };
  const run = () => {
    if (raf || gone || !stage || !near || !visible || isCapture()) return;
    raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    dirty = true;
    if (!raf) last = performance.now();
    if (stage && near && !started) {
      started = true;
      onReady?.();
    }
    run();
  };

  /* ---- the visitor's hand ---- */

  const tilted = () => viewAt(t, aspect()).tilt > 0.9;
  const slider = root.querySelector<HTMLInputElement>("[data-look]")!;
  const degrees = () => String(Math.round((stage!.turned.az * 180) / Math.PI));
  const turn = (dx: number, dy: number) => {
    looked = true;
    stage!.turned.az = clamp(stage!.turned.az + dx, -1.25, 1.25);
    stage!.turned.pol = clamp(stage!.turned.pol + dy, -0.7, 0.32);
  };
  const place = (e: PointerEvent): [number, number] => {
    const box = view.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top];
  };
  const hover = (at: [number, number] | null) => {
    const was = hovered;
    if (at) pointer = at;
    hovered = at ? stage!.over(...at) : null;
    if (!at) stage!.outline([]);
    if (was?.id !== hovered?.id || hovered?.id === "border") wake();
  };
  let from: [number, number] | null = null;
  let moved = false;
  const down = (e: PointerEvent) => {
    if (!stage || e.button) return;
    from = [e.clientX, e.clientY];
    moved = false;
  };
  const move = (e: PointerEvent) => {
    if (!stage) return;
    if (from && tilted() && (dragging || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 4)) {
      if (!dragging) {
        dragging = moved = true;
        view.setPointerCapture(e.pointerId);
        view.toggleAttribute("data-dragging", true);
        hover(null);
      }
      turn(-(e.clientX - from[0]) * 0.0052, e.pointerType === "mouse" ? -(e.clientY - from[1]) * 0.004 : 0);
      from = [e.clientX, e.clientY];
      return wake();
    }
    if (e.pointerType === "mouse") hover((e.target as Element).closest("[data-live='pack']") ? null : place(e));
  };
  let tap = 0;
  const up = (e: PointerEvent) => {
    if (!stage) return;
    if (dragging) {
      dragging = false;
      look = performance.now() + 900;
      view.toggleAttribute("data-dragging", false);
      wake();
    } else if (from && !moved && e.pointerType !== "mouse" && e.type === "pointerup") {
      hover(place(e));
      window.clearTimeout(tap);
      tap = window.setTimeout(() => hover(null), 2600);
    }
    from = null;
  };
  // A finger leaves the moment it lifts; what it tapped stays named until the timer above.
  const leave = (e: PointerEvent) => {
    if (stage && !dragging && e.pointerType === "mouse") hover(null);
  };
  const slide = () => {
    if (!stage) return;
    looked = true;
    stage.turned.az = (slider.valueAsNumber * Math.PI) / 180;
    look = performance.now() + 2600;
    wake();
  };
  const listen: [string, (e: never) => void][] = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["pointerleave", leave], ["input", slide]];

  /* ---- starting and stopping ---- */

  const fit = new ResizeObserver(() => {
    size = { width: view.clientWidth, height: view.clientHeight };
    view.toggleAttribute("data-tall", isTall(aspect()));
    stage?.resize(size.width, size.height);
    if (still || (stage && !raf)) paint();
  });
  fit.observe(view);
  // The story starts from the top when a good part of the view is on screen, and then runs while any of it is.
  const seen = new IntersectionObserver((list) => {
    const { isIntersecting, intersectionRatio } = list[list.length - 1];
    near = isIntersecting && (started || intersectionRatio >= 0.35);
    if (near) wake();
  }, { threshold: [0, 0.35] });
  const tab = () => {
    visible = document.visibilityState === "visible";
    if (visible) wake();
  };

  if (still) {
    paint();
  } else {
    seen.observe(view);
    document.addEventListener("visibilitychange", tab);
    for (const [name, fn] of listen) view.addEventListener(name, fn as EventListener);
    (async () => {
      const { HouseStage: Stage } = await import("@/components/three/house/stage");
      if (gone) return;
      const canvas = view.querySelector("canvas")!;
      const made = new Stage(canvas, { dpr: Math.min(2, window.devicePixelRatio), density: window.innerWidth < 768 ? 0.5 : 1, photo: PHOTO });
      made.resize(size.width, size.height);
      canvas.addEventListener("webglcontextlost", () => onFail?.());
      try {
        await made.load();
      } catch {
        made.dispose();
        if (!gone) onFail?.();
        return;
      }
      if (gone) return made.dispose();
      stage = made;
      prepare();
      if (isCapture()) {
        while (jobs.length) jobs.shift()!();
        Object.assign(window, { __house: { show: (at: number) => { t = at; looked = true; draw(); } } });
        return onReady?.();
      }
      // One frame under the still, so everything is on the graphics card before the story starts.
      stage.show(0);
      wake();
    })().catch(() => onFail?.());
  }

  return {
    go(to) {
      t = still ? STEPS[to].still : STEPS[to].from + (to ? 0.001 : 0);
      if (still) return paint();
      if (stage) {
        near = true;
        stage.turned.az = stage.turned.pol = 0;
        hover(null);
      }
      look = 0;
      jump = to ? 1 : 0;
      wake();
    },
    pause(on) {
      paused = on;
      wake();
    },
    dispose() {
      gone = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(tap);
      fit.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", tab);
      for (const [name, fn] of listen) view.removeEventListener(name, fn as EventListener);
      stage?.dispose();
    },
  };
}

const minus = (a: readonly [number, number], b: readonly [number, number]): [number, number] => [a[0] - b[0], a[1] - b[1]];
