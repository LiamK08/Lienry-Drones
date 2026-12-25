import { makeFlight } from "../survey/flight";
import { groundAt } from "./site";

/** The round court, where the drone takes off and lands. */
export const PAD = [2.2, groundAt(2.2, 20.2), 20.2] as const;

/** Up from the round court, two laps inside the border at two heights, two metres and more from it all the way round, and back down. */
export const FLIGHT = makeFlight({
  track: [[2.2, 20.2], [-6.5, 23.2], [-15.5, 18.6], [-18.6, 8.8], [-15.4, -2], [-9.2, -10.2], [-2.4, -19.4], [3.4, -27.4], [12, -27.6], [20.6, -21.6], [26, -11.6], [27.2, 0.4], [22.4, 11.2], [13, 18.2]],
  middle: [3.2, -3],
  heights: [12, 17],
  base: PAD[1],
  home: [PAD[0], 0, PAD[2]],
  up: [0.1, 1.15],
  fly: [0.95, 7.8],
  down: [7.7, 9.2],
  done: 7.95,
  coming: "Coming home to the pad",
  points: 1_284_600,
  battery: [96, 9],
});
