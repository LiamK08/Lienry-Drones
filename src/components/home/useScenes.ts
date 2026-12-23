"use client";

import { useSyncExternalStore } from "react";

const onVisibility = (cb: () => void) => {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};

/** Whether the tab is visible: false on the server, so hydration never starts a scene early. */
export function usePageVisible() {
  return useSyncExternalStore(onVisibility, () => document.visibilityState === "visible", () => false);
}
