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
