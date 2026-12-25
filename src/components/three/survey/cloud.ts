import type { Land } from "./land";
import { seeded } from "./random";

export type Cloud = { position: Float32Array; info: Float32Array; count: number };

/** Gathers the points of a scan. `kind`: what the shader colours it as; `seen`: the moment the LiDAR passes over it. */
export class Points {
  private readonly position: number[] = [];
  private readonly info: number[] = [];
  readonly rnd = seeded(11);
  constructor(private readonly land: Land, private readonly seen: (x: number, y: number, z: number, rnd: () => number) => number) {}
  put(x: number, y: number, z: number, kind: number, light: number) {
    // The chance of the lap is drawn before that of the point's own part.
    const seen = this.seen(x, y, z, this.rnd);
    const ground = this.land.at(x, z);
    this.position.push(x, ground, z);
    this.info.push(y - ground, seen, light, kind + this.rnd() * 0.98);
  }
  done(): Cloud {
    return { position: new Float32Array(this.position), info: new Float32Array(this.info), count: this.position.length / 3 };
  }
}

/** Some of the points in the order they are seen, for the beams: time, x, ground, z, height. */
export function hitsOf(cloud: Cloud): Float32Array {
  const list: number[][] = [];
  for (let i = 0; i < cloud.count; i += 41) list.push([cloud.info[i * 4 + 1] + (cloud.info[i * 4 + 3] % 1) * 0.3, cloud.position[i * 3], cloud.position[i * 3 + 1], cloud.position[i * 3 + 2], cloud.info[i * 4]]);
  list.sort((p, q) => p[0] - q[0]);
  return new Float32Array(list.flat());
}
