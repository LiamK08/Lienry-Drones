#!/usr/bin/env node
/**
 * The software window's figures stand in its served page as text (src/components/software/HouseWindow.tsx,
 * BlockWindow.tsx and FarmWindow.tsx), so the panel reads right before its story plays. This holds each of them to the numbers the story
 * itself works out (src/components/three): a change to a scene's flight, border or dirt that leaves one behind fails.
 *
 * Usage: npm run check:window -- [base url]   (default http://localhost:3000; the site has to be served there)
 */
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

// The scenes' own files, read as they are: their imports carry no ending.
registerHooks({
  resolve(to, from, next) {
    const file = /^\.{1,2}\//.test(to) && !/\.\w+$/.test(to) ? new URL(`${to}.ts`, from.parentURL) : null;
    return next(file && existsSync(fileURLToPath(file)) ? file.href : to, from);
  },
});
const three = (file) => import(new URL(`../src/components/three/${file}.ts`, import.meta.url).href);
const [{ HOUSE }, { APARTMENTS }, { FARM }, steps, { BANDS, bandOf }, dirt, site, rows, farm] = await Promise.all(["house/story", "block/story", "farm/story", "survey/steps", "survey/dirt", "block/dirt", "block/site", "farm/dirt", "farm/site"].map(three));

const base = process.argv[2] ?? "http://localhost:3000";
const whole = (n) => Math.round(n).toLocaleString("en-AU");
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
let failed = 0;
const fail = (route, what) => {
  failed++;
  console.log(`  FAIL ${route}: ${what}`);
};

async function check(route, story, more) {
  const page = (await (await fetch(base + route)).text()).replace(/<!-- -->/g, "");
  const from = page.indexOf("data-software-preview");
  if (from < 0) return fail(route, "no software window in the served page");
  const served = page.slice(from);
  const sheets = Object.fromEntries(served.split(/<div[^>]*data-panel="/).slice(1).map((s) => [s.slice(0, s.indexOf('"')), s]));
  const live = (sheet, name) => sheets[sheet].match(new RegExp(`data-live="${name}"[^>]*>([^<]*)<`))?.[1];
  const still = Object.fromEntries(steps.STEPS.map(({ id }, i) => [id, story.clock.still[i] - steps.FROM[id]]));
  let read = 0;
  const same = (sheet, name, words) => {
    read++;
    const stands = live(sheet, name);
    if (stands !== undefined && stands !== words) fail(route, `${sheet}, ${name}: the page says "${stands}", the story "${words}"`);
  };
  const bar = (sheet, name, share) => {
    const stands = sheets[sheet].match(new RegExp(`data-live="${name}-track" style="transform:\\s*scaleX\\(([\\d.]+)\\)`))?.[1];
    read++;
    if (stands !== undefined && Math.abs(stands - share) > 0.006) fail(route, `${sheet}, ${name}: its bar stands at ${stands}, the story's at ${share.toFixed(3)}`);
    same(sheet, `${name}-share`, `${Math.round(share * 100)}%`);
  };
  const says = (sheet, words) => {
    read++;
    if (!text(sheets[sheet]).includes(words)) fail(route, `${sheet}: "${words}" is not there`);
  };

  const { border, items, flight } = story;
  same("outline", "area", whole(border.area));
  same("outline", "around", whole(border.around));
  for (const { id, from: a, to: b } of story.sides) same("outline", `side-${id}`, `${border.sides.slice(a, b + 1).reduce((s, side) => s + side.length, 0).toFixed(1)} m`);
  same("detect", "detect-count", `${items.length} found, sizes on the ground`);
  for (const item of items) same("detect", `item-${item.id}`, item.detail);
  const scan = flight.read(still.scan);
  for (const [name, words] of [["scan-title", scan.title], ["height", scan.height.toFixed(1)], ["battery", String(scan.battery)], ["flown", whole(scan.flown)], ["points", whole(scan.points)], ["total", whole(scan.points)]]) same("scan", name, words);
  story.clean(still.clean, { say: (name, words) => same("clean", name, words), track: (name, share) => bar("clean", name, share), show() {} });

  // What the whole clean comes to, in the panel's total and the report's lines.
  const done = {};
  story.clean(story.wash[1] + 1, { say: (name, words) => (done[name] = words), track() {}, show() {} });
  const [h, m] = done.minutes.includes(":") ? done.minutes.split(":") : [0, done.minutes];
  says("clean", `of ${done.cleaned} m²`);
  says("report", `${done.cleaned} m² cleaned in ${Number(h) ? `${h} h ` : ""}${Number(m)} min.`);
  says("report", `${done.litres} L`);
  more?.({ sheets, says, bad: (what) => fail(route, what) });
  console.log(`${route}: ${read} figures read against the story`);
}

await check("/homes-and-rentals", HOUSE);
await check("/commercial", APARTMENTS, ({ sheets, says, bad }) => {
  const { FLOOR_DIRT, KEEP_OUT, ORDER, ROUTE, TOP } = dirt;
  // Every floor of every side, in its dirt's own colour, from the ground up.
  const inks = [...sheets.clean.matchAll(/style="background:\s*(#[0-9a-f]{6})"><span data-i="" data-live="floor-(\d)-(\d)-track"/g)];
  if (inks.length !== ORDER.length * FLOOR_DIRT[0].length) bad(`clean: ${inks.length} floors stand in the panel`);
  for (const [, ink, side, floor] of inks) {
    const { ink: due, name } = BANDS[bandOf(FLOOR_DIRT[side][floor])];
    if (ink !== due) bad(`clean: floor ${floor} of side ${side} stands in ${ink}, its dirt is "${name}" (${due})`);
  }
  const wide = (r) => Math.abs(r.to - r.from);
  const mean = ROUTE.reduce((s, r) => s + wide(r) * FLOOR_DIRT[r.side].reduce((a, b) => a + b, 0) / FLOOR_DIRT[r.side].length, 0) / ROUTE.reduce((s, r) => s + wide(r), 0);
  says("report", `Dirt before ${Math.round(mean)} of 100`);
  says("report", `Balconies left out ${whole(KEEP_OUT.reduce((s, k) => s + k.to - k.from, 0) * (TOP - site.G0))} m²`);
  says("report", `Floors cleaned ${site.FLOORS} of ${site.FLOORS}`);
});
await check("/solar", FARM, ({ sheets, says, bad }) => {
  const { ROW_DIRT } = rows;
  // Every row in its dirt's own colour, from the north, and as long as it stands.
  const bars = [...sheets.clean.matchAll(/<span data-i=""( data-short="")? style="background:\s*(#[0-9a-f]{6})"><span data-i="" data-live="row-(\d+)-track"/g)];
  if (bars.length !== ROW_DIRT.length) bad(`clean: ${bars.length} rows stand in the panel`);
  for (const [, short, ink, row] of bars) {
    const { ink: due, name } = BANDS[bandOf(ROW_DIRT[row])];
    if (ink !== due) bad(`clean: row ${Number(row) + 1} stands in ${ink}, its dirt is "${name}" (${due})`);
    if (Boolean(short) !== farm.ROWS[row].tables.length < 2) bad(`clean: row ${Number(row) + 1} is not drawn as long as it stands`);
  }
  const long = farm.ROWS.reduce((s, r) => s + r.long, 0);
  says("report", `Dirt before ${Math.round(ROW_DIRT.reduce((s, d, i) => s + d * farm.ROWS[i].long, 0) / long)} of 100`);
  says("report", `Rows cleaned ${farm.ROWS.length} of ${farm.ROWS.length}`);
});
console.log(failed ? `check:window: ${failed} figure${failed > 1 ? "s" : ""} left behind` : "check:window: PASS");
process.exit(failed ? 1 : 0);
