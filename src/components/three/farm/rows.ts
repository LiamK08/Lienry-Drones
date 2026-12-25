import { BANDS, bandOf } from "../survey/dirt";
import { ACROSS, CELL, UP, scoreAt } from "./dirt";
import { ROWS, TABLE } from "./site";

/** The dirt map of the farm, drawn flat from above: every row in its place, each panel in its band's colour. */
export function drawRows(into: HTMLCanvasElement) {
  const g = into.getContext("2d")!;
  const [west, east] = [Math.min(...ROWS.map((r) => r.u)), Math.max(...ROWS.map((r) => r.u + r.long))];
  /** A row's own height on the picture, wider than from above so its cells can be read. */
  const [pitch, high] = [into.height / (ROWS.length + 0.5), (into.height / (ROWS.length + 0.5)) * 0.74];
  const k = Math.min((into.width * 0.97) / (east - west), Infinity);
  const left = (into.width - (east - west) * k) / 2;
  g.fillStyle = "#fbfcfc";
  g.fillRect(0, 0, into.width, into.height);
  ROWS.forEach(({ u, long }, row) => {
    const top = pitch * (row + 0.38);
    // Whole panels, two up the slope: what a reader can tell apart at this size.
    const [panel, half] = [CELL[0] * 2, UP / 2];
    for (let i = 0; i < ACROSS / 2; i++) {
      const along = i * panel;
      if (along >= long - 0.05) break;
      const [x0, x1] = [left + (u + along - west) * k, left + (u + Math.min(long, along + panel) - west) * k];
      for (let j = 0; j < 2; j++) {
        let score = 0;
        for (let n = 0; n < half * 2; n++) score += scoreAt(row, along + CELL[0] * ((n % 2) + 0.5), (j * half + Math.floor(n / 2) + 0.5) * CELL[1]) / (half * 2);
        g.fillStyle = BANDS[bandOf(score)].ink;
        // The high edge of a row lies to the south.
        const [y0, y1] = [top + (high * j) / 2, top + (high * (j + 1)) / 2];
        g.fillRect(x0, y0, x1 - x0 + 0.5, y1 - y0 + 0.5);
      }
    }
    g.fillStyle = "rgb(27 36 43 / 0.32)";
    g.fillRect(left + (u - west) * k, top + high / 2 - 0.4, long * k, 0.8);
    if (long > TABLE.long) g.fillRect(left + (u + TABLE.long - west) * k, top, 1, high);
  });
}
