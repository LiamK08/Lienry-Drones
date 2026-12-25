/** Where the things on the roof stand, for the shaders that draw their tops: u and v of the first, and the way to the next. */
export const UNITS = { u: -12.4, v: [-5.35, -3.15], step: 1.55, wide: 1.02, deep: 0.86, count: 4 } as const;
export const PANELS = { u: 7.35, v: -5.95, step: [2.12, 1.08], long: 1.66, wide: 1.05, up: 0.3, rows: 4, each: 6 } as const;
/** The dock's deck, and the place on it the drone stands on. */
export const DOCK = { u: [-0.9, 1.9], v: [9.1, 11.9], home: [0.5, 10.5] } as const;
