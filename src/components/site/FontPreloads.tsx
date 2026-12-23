"use client";

// The three files every first screen draws with: the same addresses as in globals.css.
const files = [
  new URL("../../fonts/pt-serif-regular.woff2", import.meta.url),
  new URL("../../fonts/pt-serif-italic.woff2", import.meta.url),
  new URL("../../fonts/inter-text.woff2", import.meta.url),
];

/**
 * Asks for the fonts from the head. As links they stand after the styles and the page's own picture (next/font puts
 * them first): on a good connection all of them come together, and on a slow one the styles and the picture go ahead,
 * so the page shows sooner, in the fonts' stand-ins of the same width and height until they arrive.
 */
export function FontPreloads() {
  return files.map((url) => <link key={url.href} rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href={url.href} />);
}
