/** Ten years. */
export const YEARS = 10;

export const LEVEL = { wide: 0.33, phone: 0.48 } as const;

/**
 * Each year's height as a share of the chart's, for a yearly increase in per cent. The heights keep the years' true
 * proportions from a zero at the ground; only the scale gives way, so year ten climbs all the way as the increase
 * does, to the whole of it at twenty per cent. `level` is where the years stand with no increase at all: lower on the
 * wide chart, whose totals stand over the early years, than on a phone.
 */
export function skyline(rise: number, level: number = LEVEL.wide): number[] {
  const first = level - (rise * (level - 1 / 1.2 ** (YEARS - 1))) / 20;
  return Array.from({ length: YEARS }, (_, i) => Math.min(1, first * (1 + rise / 100) ** i));
}
