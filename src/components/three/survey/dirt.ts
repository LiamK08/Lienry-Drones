import { smooth } from "./ease";

export const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Soft patches between 0 and 1, the same ones every time. */
export function noise(x: number, y: number): number {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [a, b] = [smooth(x - i, 0, 1), smooth(y - j, 0, 1)];
  const top = hash(i, j) * (1 - a) + hash(i + 1, j) * a;
  return top * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}

/** The bands of a dirt score the software names, from its own key. */
export const BANDS = [
  { name: "Very dirty", from: 60, ink: "#4a2b15" },
  { name: "Dirty", from: 35, ink: "#b1752f" },
  { name: "A little", from: 15, ink: "#ecc77a" },
  { name: "Clean", from: 0, ink: "#dfe9e7" },
] as const;
export const bandOf = (score: number) => BANDS.findIndex((b) => score >= b.from);
