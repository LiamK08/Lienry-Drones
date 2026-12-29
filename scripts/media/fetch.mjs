// Read the assets listed in manifest.json (our own renders, kept in scripts/media/masters and listed as
// repo: sources, or a file on a host this script knows) and write optimised web assets into public/media.
// Images become AVIF + WebP at the listed widths plus a 24px blur placeholder; videos become H.264 MP4 +
// VP9 WebM under the size budget, with a poster taken from the first frame.
//
// Usage: node scripts/media/fetch.mjs [--only=id,id] [--force] [--soft]
// Needs: node 20+, sharp (dependency). Video needs ffmpeg: ffmpeg-static (dev dependency)
// or a system ffmpeg.
//
// Raw downloads and finished output are cached in .next/cache/lienry-media (override with
// LIENRY_MEDIA_CACHE). Vercel keeps .next/cache between builds, so the prebuild step only
// downloads and encodes each asset once; later builds restore it from the cache.
//
// The full list of what was made stays off the site: in scripts/media/made.json (git-ignored) for the
// files in public/media, and in the cache for the files there. Every entry records the source URL it
// was made from. An entry is only reused while the manifest still points at that URL, so swapping a
// generation (same id, new URL) refetches and re-encodes the asset instead of restoring the old files
// from the cache. Files in public/media that no current entry lists are deleted at the end of a run.
// The list in public/media/index.json travels in the pages' scripts, so it holds only what a page reads.
//
// Every still and film also gets the house grade (scripts/media/grade.mjs). An entry records the
// key of the grade it was made with, so changing the grade re-processes instead of restoring. A film
// with `gradeFrom` in the manifest is graded with the measurements of that still, which it was made
// from, so the two match.

import { cpSync, createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import { gradedSharp, gradeFor, gradeKey, tableFor, writeCube } from "./grade.mjs";

const ROOT = path.resolve(new URL("../..", import.meta.url).pathname);
const CACHE_DIR = process.env.LIENRY_MEDIA_CACHE
  ? path.resolve(process.env.LIENRY_MEDIA_CACHE)
  : path.join(ROOT, ".next", "cache", "lienry-media");
const SRC_DIR = path.join(CACHE_DIR, "src");
const CACHE_OUT = path.join(CACHE_DIR, "out");
const OUT_DIR = path.join(ROOT, "public", "media");
const MANIFEST = path.join(ROOT, "scripts", "media", "manifest.json");
const MADE = path.join(ROOT, "scripts", "media", "made.json");
const VIDEO_BUDGET_BYTES = 4 * 1024 * 1024;
// A film may carry its own size budget (`budgetMB`) and WebM quality (`webmCrf`, VP9 CRF, lower is finer):
// the 15 s home hero film keeps the 8 s film's bitrate and grain that way. The defaults are 4 MB and 34.
const encodeKey = (asset) => `${asset.budgetMB ?? 4}/${asset.webmCrf ?? 34}`;
// A still may carry art-directed crops (`variants`), each the part of it one frame shows: the frame's shape, where it
// looks (percentages across and down, as object-position reads them), how close, and its widths. A phone downloads
// the part of a hero it shows, at the full picture's own sharpness, and none of the rest. An entry records the crops
// it was made with, so changing one re-encodes the still.
const cropsKey = (asset) => (asset.variants ? JSON.stringify(asset.variants) : "");

const args = process.argv.slice(2);
const only = (args.find((a) => a.startsWith("--only="))?.split("=")[1] ?? "").split(",").filter(Boolean);
const force = args.includes("--force");
// --soft: never fail the process (used as a prebuild step): the site keeps an empty frame where an
// asset could not be made.
const soft = args.includes("--soft");

for (const dir of [SRC_DIR, CACHE_OUT, OUT_DIR]) mkdirSync(dir, { recursive: true });

function readIndex(file) {
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

// An index entry is usable when it was made from the manifest's current source URL with the
// current grade and every file it lists exists in the given directory. Entries without a recorded
// source or grade predate these checks and are treated as stale.
function complete(entry, dir, asset) {
  return (
    entry?.source === asset.url &&
    entry?.grade === gradeKey(gradeFor(asset), asset.gradeFrom) &&
    (asset.kind !== "video" || (entry?.encode ?? "4/34") === encodeKey(asset)) &&
    (entry?.crops ?? "") === cropsKey(asset) &&
    Array.isArray(entry?.files) &&
    entry.files.length > 0 &&
    entry.files.every((f) => existsSync(path.join(dir, f)))
  );
}

// What a page reads of an entry (src/lib/media.ts): a still's size, the widths of its files and crops, and its blur.
function forPages({ kind, width, height, widths, placeholder, variants }) {
  const crops = variants && Object.fromEntries(Object.entries(variants).map(([name, crop]) => [name, { widths: crop.widths }]));
  return { kind, width, height, widths, placeholder, variants: crops };
}

// Short fingerprint of a source URL, used to name raw downloads so a new generation under an
// existing id never reuses the previous download.
function sourceKey(url) {
  return createHash("sha1").update(url).digest("hex").slice(0, 10);
}

// Remove files in a directory that no current index entry lists (index.json stays).
function prune(dir, entries) {
  const keep = new Set(["index.json"]);
  for (const entry of entries) for (const f of entry.files ?? []) keep.add(f);
  for (const f of readdirSync(dir)) {
    if (!keep.has(f) && statSync(path.join(dir, f)).isFile()) {
      rmSync(path.join(dir, f));
      console.log(`prune ${path.relative(ROOT, path.join(dir, f))}`);
    }
  }
}

async function ffmpegPath() {
  try {
    // ffmpeg-static is a dev dependency; fall back to a system ffmpeg.
    const mod = "ffmpeg-static";
    const p = (await import(mod)).default;
    if (p && existsSync(p)) return p;
  } catch {}
  return "ffmpeg";
}

// A source the repository carries itself, written "repo:<path from the repository root>": an
// owner-supplied render kept in scripts/media/masters, which has no CDN URL. Its file name carries a
// version (…-v2.mp4), so a new render is a new URL and re-encodes, like a new generation.
const REPO_SOURCE = "repo:";
function repoPath(url) {
  const file = path.resolve(ROOT, url.slice(REPO_SOURCE.length));
  if (!file.startsWith(path.join(ROOT, "scripts", "media", "masters") + path.sep)) throw new Error(`A repo: source must be in scripts/media/masters: ${url}`);
  return file;
}

// The hosts a source may be downloaded from. A new one is added here, by hand, before the manifest can name it.
const SOURCE_HOSTS = new Set(["d8j0ntlcm91z4.cloudfront.net"]);
function remoteSource(url) {
  const address = URL.canParse(url) ? new URL(url) : null;
  if (address?.protocol !== "https:" || !SOURCE_HOSTS.has(address.host)) throw new Error(`A source must be an https address on a host this script knows: ${url}`);
  return address;
}

async function download(url, dest) {
  const from = url.startsWith(REPO_SOURCE) ? repoPath(url) : remoteSource(url);
  if (existsSync(dest) && !force) return dest;
  if (typeof from === "string") {
    if (!existsSync(from)) throw new Error(`No file for ${url}`);
    cpSync(from, dest);
    return dest;
  }
  const res = await fetch(from, { redirect: "error" });
  if (!res.ok) throw new Error(`Download failed ${res.status} for ${url}`);
  const part = `${dest}.part`;
  await pipeline(Readable.fromWeb(res.body), createWriteStream(part));
  renameSync(part, dest);
  return dest;
}

/** One width of a still, as AVIF and WebP. The AVIFs are tuned for SSIM, so they keep the size and the look they have had. */
async function encodeStill(input, width, name) {
  await sharp(input).resize({ width, withoutEnlargement: true }).avif({ quality: 55, effort: 4, tune: "ssim" }).toFile(path.join(OUT_DIR, `${name}.avif`));
  await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(path.join(OUT_DIR, `${name}.webp`));
  return [`${name}.avif`, `${name}.webp`];
}

/** The part of a `width` by `height` still that a frame of this shape shows, covered, at this point and zoom. */
function cropBox({ frame, at, zoom = 1 }, width, height) {
  const wide = Math.min(width, (height * frame[0]) / frame[1]) / zoom;
  const tall = (wide * frame[1]) / frame[0];
  return {
    left: Math.round(((width - wide) * at[0]) / 100),
    top: Math.round(((height - tall) * at[1]) / 100),
    width: Math.floor(wide),
    height: Math.floor(tall),
  };
}

async function processImage(asset, src) {
  const image = sharp(src, { failOn: "none" });
  const meta = await image.metadata();
  const grade = gradeFor(asset);
  const table = grade ? await tableFor(src, grade) : null;
  const graded = await (await gradedSharp(src, table)).png({ compressionLevel: 1 }).toBuffer();
  const widths = (asset.widths ?? [640, 1280, 2048]).filter((w) => w <= (meta.width ?? 99999));
  if (widths.length === 0) widths.push(meta.width ?? 1280);
  const written = [];
  for (const w of widths) written.push(...(await encodeStill(graded, w, `${asset.id}-${w}`)));
  const variants = {};
  for (const [name, crop] of Object.entries(asset.variants ?? {})) {
    const box = cropBox(crop, meta.width, meta.height);
    const part = await sharp(graded).extract(box).png({ compressionLevel: 1 }).toBuffer();
    // Never wider than the part itself: the widest file is the crop at the still's own pixels.
    const own = [...new Set(crop.widths.map((w) => Math.min(w, box.width)))];
    const files = [];
    for (const w of own) files.push(...(await encodeStill(part, w, `${asset.id}--${name}-${w}`)));
    variants[name] = { width: box.width, height: box.height, widths: own, files };
    written.push(...files);
  }
  // Tiny blur placeholder as a data URI for the blur-up while the real file loads.
  const blur = await sharp(graded).resize({ width: 24 }).webp({ quality: 40 }).toBuffer();
  const placeholder = `data:image/webp;base64,${blur.toString("base64")}`;
  return {
    width: meta.width,
    height: meta.height,
    widths,
    files: written,
    placeholder,
    ...(asset.variants ? { variants, crops: cropsKey(asset) } : null),
    grade: gradeKey(grade),
    points: table?.points,
  };
}

function run(bin, argv) {
  execFileSync(bin, argv, { stdio: ["ignore", "inherit", "inherit"] });
}

async function processVideo(asset, src, ffmpeg) {
  const ffprobe = ffmpeg.replace(/ffmpeg(\.exe)?$/, "ffprobe$1");
  let duration = 8;
  try {
    duration = Number(execFileSync(ffprobe, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], { encoding: "utf8" }).trim()) || 8;
  } catch {
    // ffmpeg-static ships no ffprobe; assume the manifest length.
    duration = asset.duration ?? 8;
  }
  const height = asset.height ?? 1080;
  const budget = asset.budgetMB ? asset.budgetMB * 1024 * 1024 : VIDEO_BUDGET_BYTES;
  const targetBits = Math.floor((budget * 8 * 0.9) / duration);
  const mp4 = path.join(OUT_DIR, `${asset.id}.mp4`);
  const webm = path.join(OUT_DIR, `${asset.id}.webm`);
  const poster = path.join(OUT_DIR, `${asset.id}-poster.webp`);
  const posterJpg = path.join(OUT_DIR, `${asset.id}-poster.jpg`);
  // The grade is measured on the still the film was made from (`gradeFrom`), or else on the film's
  // own first frame, and applied to every frame and the poster through one 3D colour table.
  const grade = gradeFor(asset);
  let table = null;
  const cube = path.join(CACHE_DIR, `${asset.id}.cube`);
  if (grade) {
    let measureFrom = gradeSource(asset.gradeFrom);
    if (!measureFrom) {
      measureFrom = path.join(CACHE_DIR, `${asset.id}-measure.png`);
      run(ffmpeg, ["-y", "-loglevel", "error", "-i", src, "-vf", "select=eq(n\\,0)", "-frames:v", "1", "-update", "1", measureFrom]);
    }
    table = await tableFor(measureFrom, grade);
    writeCube(table, cube);
  }
  const vf = [`scale=-2:${height}:flags=lanczos`, table ? `format=rgb24,lut3d=file=${cube}:interp=tetrahedral,format=yuv420p` : ""].filter(Boolean).join(",");
  const mp4Bits = Math.min(targetBits, 3_200_000);
  const webmBits = Math.min(Math.floor(targetBits * 0.8), 2_400_000);
  run(ffmpeg, ["-y", "-i", src, "-an", "-vf", vf, "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p", "-b:v", `${mp4Bits}`, "-maxrate", `${mp4Bits}`, "-bufsize", "6000k", "-movflags", "+faststart", mp4]);
  run(ffmpeg, ["-y", "-i", src, "-an", "-vf", vf, "-c:v", "libvpx-vp9", "-b:v", `${webmBits}`, "-crf", `${asset.webmCrf ?? 34}`, "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", webm]);
  run(ffmpeg, ["-y", "-i", src, "-vf", `select=eq(n\\,0),${vf}`, "-frames:v", "1", "-update", "1", posterJpg]);
  await sharp(posterJpg).webp({ quality: 74 }).toFile(poster);
  const sizes = { mp4: statSync(mp4).size, webm: statSync(webm).size };
  if (sizes.mp4 > budget) console.warn(`WARNING ${asset.id}.mp4 is ${(sizes.mp4 / 1e6).toFixed(2)} MB, over its ${(budget / 1048576).toFixed(0)} MB budget`);
  return { encode: encodeKey(asset), duration, files: [`${asset.id}.mp4`, `${asset.id}.webm`, `${asset.id}-poster.webp`, `${asset.id}-poster.jpg`], sizes, grade: gradeKey(grade, asset.gradeFrom), points: table?.points };
}

const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
// The files are made from these, so every asset has a plain name and a whole height.
for (const { id, height = 0, variants = {} } of manifest.assets) {
  if (![id ?? "", ...Object.keys(variants)].every((name) => /^[a-z0-9-]+$/.test(name)) || !Number.isInteger(height)) throw new Error(`An asset needs a plain name and a whole height: ${id}`);
}

// The downloaded source of a manifest still, for a film graded from it (null when not on disk).
function gradeSource(id) {
  const still = id && manifest.assets.find((a) => a.id === id && a.kind === "image");
  if (!still) return null;
  const ext = path.extname(new URL(still.url).pathname).slice(1) || "png";
  const file = path.join(SRC_DIR, `${still.id}-${sourceKey(still.url)}.${ext}`);
  return existsSync(file) ? file : null;
}
const published = readIndex(MADE);
const cached = readIndex(path.join(CACHE_OUT, "index.json"));
const results = {};
let ffmpeg = null;
let skipped = 0;

for (const asset of manifest.assets) {
  if (only.length && !only.includes(asset.id)) {
    if (published[asset.id]) results[asset.id] = published[asset.id];
    continue;
  }
  if (!force) {
    if (complete(published[asset.id], OUT_DIR, asset)) {
      results[asset.id] = published[asset.id];
      console.log(`keep ${asset.id}`);
      continue;
    }
    if (complete(cached[asset.id], CACHE_OUT, asset)) {
      for (const f of cached[asset.id].files) cpSync(path.join(CACHE_OUT, f), path.join(OUT_DIR, f));
      results[asset.id] = cached[asset.id];
      console.log(`restore ${asset.id} (from cache)`);
      continue;
    }
  }
  const ext = asset.kind === "video" ? "mp4" : path.extname(new URL(asset.url).pathname).slice(1) || "png";
  const src = path.join(SRC_DIR, `${asset.id}-${sourceKey(asset.url)}.${ext}`);
  console.log(`fetch ${asset.id}`);
  try {
    await download(asset.url, src);
    if (asset.kind === "video") {
      ffmpeg ??= await ffmpegPath();
      results[asset.id] = { kind: "video", ...(await processVideo(asset, src, ffmpeg)) };
    } else {
      results[asset.id] = { kind: "image", ...(await processImage(asset, src)) };
    }
    results[asset.id].source = asset.url;
    results[asset.id].placement = asset.placement;
    console.log(`done ${asset.id}`);
  } catch (err) {
    skipped += 1;
    if (!soft) throw err;
    console.warn(`skip ${asset.id}: ${err.message ?? err}`);
  }
}

const pages = Object.fromEntries(Object.entries(results).map(([id, entry]) => [id, forPages(entry)]));
writeFileSync(path.join(OUT_DIR, "index.json"), `${JSON.stringify(pages, null, 2)}\n`);
writeFileSync(MADE, `${JSON.stringify(results, null, 2)}\n`);
// Refresh the cache with everything that is now in public/media, then drop files that no
// current entry lists from both places so retired generations do not linger.
for (const entry of Object.values(results)) {
  for (const f of entry.files ?? []) {
    const src = path.join(OUT_DIR, f);
    const dst = path.join(CACHE_OUT, f);
    if (existsSync(src)) cpSync(src, dst);
  }
}
writeFileSync(path.join(CACHE_OUT, "index.json"), `${JSON.stringify(results, null, 2)}\n`);
if (!only.length) {
  prune(OUT_DIR, Object.values(results));
  prune(CACHE_OUT, Object.values(results));
}
console.log(`wrote ${path.relative(ROOT, path.join(OUT_DIR, "index.json"))}: ${Object.keys(results).length} assets ready, ${skipped} skipped`);
