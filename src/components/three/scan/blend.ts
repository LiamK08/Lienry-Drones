import { CustomBlending, OneFactor, OneMinusSrcAlphaFactor } from "three";

/** One blend for every layer: colours arrive already multiplied by their cover, so a layer with no cover adds light. */
export const premultiplied = {
  transparent: true,
  depthWrite: false,
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcAlphaFactor,
} as const;
