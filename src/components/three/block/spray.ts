import { seeded } from "../survey/random";

export const SPRAY = 128;

/** One spray of leaves, drawn once: how far inside a leaf each place is (0.5 at its edge) and how light that leaf is. */
export function sprayOf(): Uint8Array {
  const data = new Uint8Array(SPRAY * SPRAY * 4);
  const rnd = seeded(7);
  const all = Array.from({ length: 74 }, (_, i) => {
    const [turn, far] = [i * 2.39996 + rnd() * 0.5, 0.45 * Math.sqrt((i + 0.5) / 74)];
    const way = turn + (rnd() - 0.5) * 2.4;
    return { x: 0.5 + Math.cos(turn) * far, y: 0.5 + Math.sin(turn) * far, cos: Math.cos(way), sin: Math.sin(way), long: 0.04 + rnd() * 0.02, wide: 0.017 + rnd() * 0.008, tone: rnd() };
  });
  for (let j = 0; j < SPRAY; j++) {
    for (let i = 0; i < SPRAY; i++) {
      const [x, y] = [(i + 0.5) / SPRAY, (j + 0.5) / SPRAY];
      let [best, tone] = [0, 0.5];
      for (const l of all) {
        const [dx, dy] = [x - l.x, y - l.y];
        const a = (dx * l.cos + dy * l.sin) / l.long;
        if (Math.abs(a) >= 1) continue;
        const b = (dy * l.cos - dx * l.sin) / l.wide;
        // Pointed at both ends, with a rib down the middle.
        const inside = 1 - Math.abs(b) / Math.max(0.001, 1 - a * a);
        if (inside < -1) continue;
        const k = 0.5 + inside * 0.5;
        if (k > best) [best, tone] = [k, l.tone * (0.82 + 0.18 * Math.min(1, Math.abs(b) * 4))];
      }
      data.set([tone * 255, 0, 0, Math.min(1, best) * 255], (j * SPRAY + i) * 4);
    }
  }
  return data;
}
