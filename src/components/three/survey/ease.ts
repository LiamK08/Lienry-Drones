export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Slow away, steady through the middle, and a long soft arrival. */
export const glide = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a)) ** 1.12;
  return t * t * t * (t * (t * 6 - 15) + 10);
};
/** A smooth way through values at given moments, still before the first and after the last. */
export function through(keys: readonly (readonly [at: number, value: number])[], t: number): number {
  const n = keys.findIndex(([at]) => t < at);
  if (n === 0) return keys[0][1];
  if (n < 0) return keys[keys.length - 1][1];
  const slope = (i: number) => (i <= 0 || i >= keys.length - 1 ? 0 : (keys[i + 1][1] - keys[i - 1][1]) / (keys[i + 1][0] - keys[i - 1][0]));
  const [[a, p], [b, q]] = [keys[n - 1], keys[n]];
  const [h, k] = [b - a, (t - a) / (b - a)];
  return p * (1 + 2 * k) * (1 - k) ** 2 + slope(n - 1) * h * k * (1 - k) ** 2 + q * k * k * (3 - 2 * k) + slope(n) * h * k * k * (k - 1);
}
