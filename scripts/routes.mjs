// The routes the gates judge (check:a11y, check:layout, check:rules, perf:vitals): the site's pages, then
// one page per note, its slug read from src/content/notes.ts as the sitemap reads it, so a note added there
// is judged by every gate. A notes.ts the script cannot read, or one that lists no slug, stops the gate
// (exit 2: the checks could not run) rather than leaving the notes unjudged.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// The site's own 404 page, served with status 404 (check:a11y, check:layout and check:rules judge it too).
export const NOT_FOUND = "/this-page-does-not-exist";

export const PAGES = ["/", "/platform", "/commercial", "/homes-and-rentals", "/solar", "/company", "/download", "/register-interest", "/privacy", "/fit-check", "/calculator", "/notes"];

export const NOTE_ROUTES = (() => {
  const file = path.join(ROOT, "src/content/notes.ts");
  let slugs = [];
  try {
    slugs = [...readFileSync(file, "utf8").matchAll(/^\s*slug:\s*"([^"]+)"/gm)].map((m) => m[1]);
  } catch (err) {
    console.error(`routes: cannot read ${path.relative(process.cwd(), file)} (${String(err.message).split("\n")[0]}), so the note pages cannot be judged.`);
    process.exit(2);
  }
  if (!slugs.length) {
    console.error(`routes: ${path.relative(process.cwd(), file)} lists no note slug, so the note pages cannot be judged.`);
    process.exit(2);
  }
  return slugs.map((s) => `/notes/${s}`);
})();

/** Every page and note, without the 404 page. */
export const SITE_ROUTES = [...PAGES, ...NOTE_ROUTES];
