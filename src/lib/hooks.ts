"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const noop = () => () => {};

/** Media query as an external store: correct on the server, no setState in effects. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}

/** True once the page has scrolled past `px`. Reads scrollY only when the browser fires a scroll event. */
export function useScrolledPast(px: number): boolean {
  return useSyncExternalStore(subscribeScroll, () => window.scrollY > px, () => false);
}

const headerFoot = () => document.querySelector("body > header")?.getBoundingClientRect().bottom ?? 0;

/**
 * Whether the first element matching `selector` still shows below the header bar: true while any of it
 * reaches under the bar's foot. An IntersectionObserver reports each crossing, so nothing runs per scroll
 * event; the answer itself is read from the layout, so it is right from the first client render on a
 * page restored part-way down. A new page's <main> is picked up from <body>'s child list. `server` is
 * the answer the server renders (the top of the page).
 */
export function useShowsBelowHeader(selector: string, server: boolean): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      let io: IntersectionObserver | null = null;
      let seen: Element | null = null;
      const watch = () => {
        const el = document.querySelector(selector);
        if (el === seen) return;
        io?.disconnect();
        seen = el;
        io = el ? new IntersectionObserver(onChange, { rootMargin: `-${Math.round(headerFoot())}px 0px 0px 0px` }) : null;
        if (el) io?.observe(el);
      };
      watch();
      const swapped = new MutationObserver(() => {
        watch();
        onChange();
      });
      swapped.observe(document.body, { childList: true });
      return () => {
        swapped.disconnect();
        io?.disconnect();
      };
    },
    [selector],
  );
  return useSyncExternalStore(
    subscribe,
    () => {
      const el = document.querySelector(selector);
      // At or past the foot, as the observer counts it: an element whose foot meets the bar's exactly is
      // still "intersecting" to it, so no later crossing is reported on the way back up.
      return !!el && el.getBoundingClientRect().bottom >= headerFoot();
    },
    () => server,
  );
}

/** Whether an element is on screen, with an optional margin; with `minRatio`, only while at least that
 *  share of it shows. IntersectionObserver only. */
export function useOnScreen<T extends HTMLElement>(margin = "0px", minRatio = 0): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // One callback can carry several queued entries (two thresholds crossed between deliveries): the
    // last is the current one.
    const io = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      setOn(entry.isIntersecting && entry.intersectionRatio >= minRatio * 0.99);
    }, {
      rootMargin: margin,
      threshold: minRatio ? [0.01, minRatio] : 0.01,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [margin, minRatio]);
  return [ref, on];
}

let capability: boolean | null = null;
function compute3d() {
  if (capability !== null) return capability;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  const cores = navigator.hardwareConcurrency ?? 4;
  const saveData = nav.connection?.saveData === true;
  const memory = nav.deviceMemory ?? 8;
  let webgl = false;
  try {
    const c = document.createElement("canvas");
    webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    webgl = false;
  }
  capability = cores >= 4 && !saveData && memory >= 4 && webgl;
  return capability;
}

/** Whether this device should get the WebGL building instead of the fallback. */
export function useCanRender3d(): boolean {
  const wide = useMediaQuery("(min-width: 768px)");
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  // The probe creates a WebGL context, so it only runs where the answer can matter: from 768 with
  // motion allowed. On phones and under reduced motion no context is ever created.
  const capable = useSyncExternalStore(noop, wide && !reduce ? compute3d : never, never);
  return wide && !reduce && capable;
}

const never = () => false;

/** A fine pointer that can hover: where hover clips may play. */
export const useHoverCapable = () => useMediaQuery("(hover: hover) and (pointer: fine)");

export const usePrefersReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

const saveDataOn = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** The visitor asked for less data (Save-Data). */
export const useSaveData = () => useSyncExternalStore(noop, saveDataOn, () => false);

/** False in the server render and through hydration, true once the client has taken over the page. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, never);

type IdleWindow = Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };

/**
 * Runs `cb` once the page has loaded (the load event) and the main thread is next idle, so work
 * that is not part of the first screen never competes with it. Returns a cancel function.
 */
export function afterLoadIdle(cb: () => void, timeout = 2000): () => void {
  const w = window as IdleWindow;
  let idle = 0;
  let timer = 0;
  let done = false;
  const run = () => {
    if (done) return;
    if (w.requestIdleCallback) idle = w.requestIdleCallback(() => !done && cb(), { timeout });
    else timer = window.setTimeout(() => !done && cb(), 1);
  };
  const onLoad = () => run();
  if (document.readyState === "complete") run();
  else window.addEventListener("load", onLoad, { once: true });
  return () => {
    done = true;
    window.removeEventListener("load", onLoad);
    if (idle) w.cancelIdleCallback?.(idle);
    window.clearTimeout(timer);
  };
}

const onVisibility = (cb: () => void) => {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};

/** Whether the tab is visible: false on the server, so hydration never starts a scene early. */
export function usePageVisible(): boolean {
  return useSyncExternalStore(onVisibility, () => document.visibilityState === "visible", () => false);
}
