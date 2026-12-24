/**
 * Whether the page runs for a recording (`?capture=1`): the software window then draws only the moments it is asked
 * for, so every frame is exact however slowly it is drawn (scripts/software-stills.mjs).
 */
export const isCapture = () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("capture");
