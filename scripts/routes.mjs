// The routes the gates judge (check:a11y, check:layout, check:rules, perf:vitals): the site's pages, then
// one page per note, the notes read from src/content/notes.ts as the sitemap reads them: the module itself,
// compiled with the project's own TypeScript, and its exported `notes` list, so a note added there is
// judged by every gate whatever the file's formatting. A notes.ts the script cannot load, one that exports
// no notes list or lists no note, or a note without a slug a page could have, stops the gate (exit 2: the
// checks could not run) rather than leaving the notes unjudged.
import { createRequire } from "node:module";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// The site's own 404 page, served with status 404 (check:a11y, check:layout and check:rules judge it too).
export const NOT_FOUND = "/this-page-does-not-exist";

export const PAGES = ["/", "/platform", "/commercial", "/homes-and-rentals", "/solar", "/company", "/download", "/demo", "/register-interest", "/privacy", "/fit-check", "/calculator", "/notes"];

// A content module and what it imports ("@/..." and relative paths), compiled with the project's
// TypeScript to CommonJS; packages come from the project's node_modules.
function loadModule(file) {
  const require = createRequire(path.join(ROOT, "package.json"));
  const ts = require("typescript");
  const cache = new Map();
  const load = (f) => {
    if (cache.has(f)) return cache.get(f).exports;
    const js = ts.transpileModule(readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }, fileName: f }).outputText;
    const mod = { exports: {} };
    cache.set(f, mod);
    const localRequire = (spec) => {
      const base = spec.startsWith("@/") ? path.join(ROOT, "src", spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(f), spec) : null;
      if (base) for (const ext of ["", ".ts", ".tsx", "/index.ts"]) if (existsSync(base + ext) && statSync(base + ext).isFile()) return load(base + ext);
      return require(spec);
    };
    new Function("exports", "require", "module", "__filename", "__dirname", js)(mod.exports, localRequire, mod, f, path.dirname(f));
    return mod.exports;
  };
  return load(file);
}

export const NOTE_ROUTES = (() => {
  const file = path.join(ROOT, "src/content/notes.ts");
  const rel = path.relative(process.cwd(), file);
  const stop = (why) => {
    console.error(`routes: ${why}, so the note pages cannot be judged.`);
    process.exit(2);
  };
  let notes;
  try {
    ({ notes } = loadModule(file));
  } catch (err) {
    stop(`cannot load ${rel} (${String(err.message).split("\n")[0]})`);
  }
  if (!Array.isArray(notes)) stop(`${rel} exports no notes list`);
  if (!notes.length) stop(`${rel} lists no note`);
  const bad = notes.filter((n) => typeof n?.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n.slug));
  if (bad.length) stop(`${rel} lists ${bad.length} note${bad.length === 1 ? "" : "s"} without a page slug (${bad.map((n) => JSON.stringify(n?.slug)).join(", ")})`);
  return notes.map((n) => `/notes/${n.slug}`);
})();

/** Every page and note, without the 404 page. */
export const SITE_ROUTES = [...PAGES, ...NOTE_ROUTES];
