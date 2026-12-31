// The software window's stills: one of the view for each of its six steps, wide and tall, into public/software.
//   node scripts/software-stills.mjs http://localhost:3000 [step|block|farm]
// For every example property, the house (step-*), the apartment block (block-*) and the solar farm (farm-*), or for the one that is named.
// They are the window's own frames, taken from the page as it runs (`?capture=1`), so run this again after a change to
// a scene (src/components/three/house, block or farm), its labels or its pack. A still stands in the window until the story plays,
// and in its place under reduced motion, with Save-Data on and where there is no 3D.
import { createRequire } from "node:module";
import sharp from "sharp";

const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] ?? "http://localhost:3000";
const out = "public/software";
/** Each property's own page: the only window on it. */
const SCENES = { step: "/homes-and-rentals", block: "/commercial", farm: "/solar" };
const STEPS = ["find", "outline", "detect", "scan", "clean", "report"];
const only = process.argv[3];
// The window at 1440 and at 390, both at two pixels to one. The tall still of the clean is a phone's largest
// picture on two pages, so it is the lightest (checks 38 and 42).
const SIZES = [
  { width: 1440, height: 1000, files: [{ name: "2160", width: 2160, quality: 74 }, { name: "1200", width: 1200, quality: 76 }] },
  { width: 390, height: 844, files: [{ name: "tall", width: 780, quality: 68 }] },
];

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
await Promise.all(Object.entries(SCENES).filter(([name]) => !only || name === only).flatMap(([name, route]) => SIZES.map(async ({ width, height, files }) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  await page.addInitScript(() => sessionStorage.setItem("lienry:intro-seen", "1"));
  // The window keeps its stills on a small machine: this one may be small, and the frames are wanted all the same.
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "hardwareConcurrency", { get: () => 8 }));
  await page.goto(`${base}${route}?capture=1`, { waitUntil: "load" });
  await page.locator("[data-software-preview]").scrollIntoViewIfNeeded();
  await page.waitForSelector("[data-live-view]", { timeout: 90000 });
  // The window lays its own keys, north point, scale and hint over a still; the bar would cover the view's top.
  await page.addStyleTag({ content: "header:not([data-band]), [data-live^='keys'], [data-live='scale'], [data-live='hint'], span:has(> [data-live='north']), nextjs-portal { display: none !important } [data-software-preview] * { transition: none !important }" });
  await page.waitForTimeout(600);
  const view = page.locator("[data-view]").first();
  for (const [i, id] of STEPS.entries()) {
    // The story says which moment of each step is its still (src/components/three/survey/steps.ts).
    await page.evaluate((n) => window.__scene.show(window.__scene.stills[n]), i);
    await page.waitForTimeout(80);
    const shot = await view.screenshot({ type: "png" });
    for (const f of files) {
      const first = f.name === "tall" && id === "clean";
      const { size } = await sharp(shot).resize({ width: first ? 700 : f.width }).webp({ quality: first ? 58 : f.quality, effort: 6, smartSubsample: true }).toFile(`${out}/${name}-${id}-${f.name}.webp`);
      console.log(`${name}-${id}-${f.name}.webp`, `${Math.round(size / 1024)} KB`);
    }
  }
})));
await browser.close();
