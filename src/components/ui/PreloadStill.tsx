"use client";

import { preload } from "react-dom";

/**
 * Asks for a first-screen picture from the head, ahead of the styles and scripts and of the markup that names it: the
 * same files and sizes as its `<source>`, so the browser fetches one of them once. A client component on purpose: a
 * page that is only prefetched from a link never asks for its picture.
 */
export function PreloadStill({ files, sizes, media, type = "image/avif" }: { files: string; sizes: string; media?: string; type?: "image/avif" | "image/webp" }) {
  if (files) preload(files.split(" ")[0], { as: "image", type, imageSrcSet: files, imageSizes: sizes, fetchPriority: "high", media });
  return null;
}
