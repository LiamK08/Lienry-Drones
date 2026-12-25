import { bands, light as lightOf } from "../survey/light";
import { noise, type SceneGlsl, type Shaders } from "../survey/shaders";
import { ACROSS, CELL, ROUTE, UP } from "./dirt";
import { MAT } from "./parts";
import { DEEP, LIFT, PANEL, POWER, RISE, ROWS, TABLE, TURN } from "./site";

const f = (n: number) => (Number.isInteger(n) ? `${n}.0` : n.toFixed(5));
const MANY = ROWS.length;
const LIGHT = lightOf(2048);

/** The rows' own frame, where each row lies, and when each half of it is washed. */
const rows = /* glsl */ `
vec2 toFrame(vec2 p) { return vec2(p.x * ${f(TURN.cos)} + p.y * ${f(TURN.sin)}, -p.x * ${f(TURN.sin)} + p.y * ${f(TURN.cos)}); }
/** Its west end, its low edge and its length. */
const vec3 ROW[${MANY}] = vec3[${MANY}](${ROWS.map((r) => `vec3(${f(r.u)}, ${f(r.v)}, ${f(r.long)})`).join(", ")});
/** The upper half of the slope from its east end, then the lower one from its west: when each starts and ends. */
const vec4 RUN[${MANY}] = vec4[${MANY}](${ROWS.map((_, i) => `vec4(${[...ROUTE[i * 2].t, ...ROUTE[i * 2 + 1].t].map(f).join(", ")})`).join(", ")});
uniform float uC;
/** How long ago the water passed a place along a row, on the upper half of its slope (1) or the lower one (0); below nothing, how long it still takes. */
float sinceOf(int row, float along, float half2) {
  float k = clamp(along / ROW[row].z, 0.0, 1.0);
  return uC - (half2 > 0.5 ? mix(RUN[row].y, RUN[row].x, k) : mix(RUN[row].z, RUN[row].w, k));
}`;

/** The farm's own part in the shaders every scene shares. */
export const GLSL: SceneGlsl = {
  // What the scan finds stands where it is at once.
  risen: /* glsl */ `float risen(float since, vec3 at) { return 1.0; }`,
  // Row by row, from the north to the south.
  outward: /* glsl */ `float outward(vec3 at) { return smoothstep(-42.0, 42.0, at.z); }`,
  tint: /* glsl */ `
vec4 tint(float kind, vec3 c) {
  if (kind < 0.5) return vec4(c * 0.80, 0.135);                                       // the grass, as the photo has it
  if (kind < 1.5) return vec4(0.375, 0.385, 0.285, 0.135);                            // the grass between the rows
  if (kind < 2.5) return vec4(0.90, 0.92, 0.94, 0.098);                               // the panels' frames
  if (kind < 3.5) return vec4(0.36, 0.50, 0.70, 0.10);                                // their glass
  if (kind < 4.5) return vec4(0.58, 0.60, 0.62, 0.088);                               // steel
  if (kind < 5.5) return vec4(0.93, 0.92, 0.88, 0.10);                                // the power unit
  if (kind < 6.5) return vec4(0.40, 0.43, 0.47, 0.092);                               // dark metal and rubber
  return vec4(0.72, 0.70, 0.66, 0.10);                                                // the slab
}`,
  /**
   * The photo has the rows painted flat on the ground, with their shadows. In 3D they stand over it, so what lies under
   * them is grass, cut at random from the photo's own open grass, with the shadows of the rows as they stand now.
   */
  land: /* glsl */ `
const float RIM = 0.6;
${rows}
${LIGHT}
/** One cut of the open grass round a corner of the net. */
vec3 cut(vec2 corner, vec2 off, vec2 dx, vec2 dy) {
  vec2 pick = vec2(chance2(corner + 0.37), chance2(corner * 1.31 + 7.7));
  return textureGrad(uPhoto, onPhoto(vec2(5.0, 29.6) + pick * vec2(12.0, 3.0) + off), dx, dy).rgb;
}
/** Grass without a seam or a pattern: three cuts laid over each other. */
vec3 grassAt(vec2 at) {
  const float SIZE = 1.5;
  vec2 dx = dFdx(onPhoto(at));
  vec2 dy = dFdy(onPhoto(at));
  vec2 s = vec2(at.x - at.y * 0.57735027, at.y * 1.15470054) / SIZE;
  vec2 i = floor(s);
  vec2 r = fract(s);
  bool low = r.x + r.y < 1.0;
  vec2 a = low ? i : i + 1.0;
  vec2 b = i + vec2(1.0, 0.0);
  vec2 d = i + vec2(0.0, 1.0);
  vec3 w = low ? vec3(1.0 - r.x - r.y, r.x, r.y) : vec3(r.x + r.y - 1.0, 1.0 - r.y, 1.0 - r.x);
  w = w * w * w;
  w /= w.x + w.y + w.z;
  const mat2 BACK = mat2(1.0, 0.0, 0.5, 0.8660254);
  vec3 sum = cut(a, at - BACK * a * SIZE, dx, dy) * w.x + cut(b, at - BACK * b * SIZE, dx, dy) * w.y + cut(d, at - BACK * d * SIZE, dx, dy) * w.z;
  const vec3 MEAN = vec3(0.733, 0.718, 0.542);
  return MEAN + (sum - MEAN) / sqrt(dot(w, w));
}
float boxed(vec2 p, vec2 a, vec2 b) { vec2 d = max(a - p, p - b); return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)); }
vec3 land(vec3 c, vec2 at, float tilted) {
  if (tilted <= 0.0) return c;
  if (vEdge > 0.6) return c * mix(1.0, 0.60, tilted * smoothstep(0.6, 3.5, vEdge));
  // The photo stays until the scan has found what stands there.
  float in3d = tilted * smoothstep(0.2, 0.6, uT - vSeen);
  if (in3d <= 0.0) return c;
  vec2 p = toFrame(at);
  // Where the photo has rows, the power unit or their shadows, a little uneven at its edge.
  float ragged = 0.7 * (blot(at * 0.9) - 0.5) + 0.5 * (blot(at * 2.7) - 0.5);
  float far = min(boxed(p, vec2(-34.0, -36.9), vec2(27.6, 26.6)), boxed(p, vec2(-34.0, 20.0), vec2(0.7, 39.4)));
  vec2 unit = at - vec2(${f(POWER.at[0])}, ${f(POWER.at[1])});
  vec2 q = vec2(dot(unit, vec2(${f(POWER.way[0])}, ${f(POWER.way[1])})), dot(unit, vec2(${f(-POWER.way[1])}, ${f(POWER.way[0])})));
  float yard = boxed(q, vec2(-6.2, -2.0), vec2(4.4, 2.0));
  float own = 1.0 - smoothstep(-0.1, 0.55, min(far, yard) + ragged);
  // The photo is softer than the view is close: elsewhere its colours stay, over the same grass; the track and the pits are its own.
  float bare = smoothstep(0.0, 1.5, min(at.x - 21.5, at.y - 25.0));
  float dusk = 1.0 - smoothstep(0.22, 0.44, dot(c, vec3(0.2126, 0.7152, 0.0722)));
  own = max(own, max(dusk, 0.55 * (1.0 - bare)));
  float grain = clamp(fwidth(at.x) * 7.0 + fwidth(at.y) * 7.0, 0.0, 1.0);
  float fine = mix(smoothstep(0.18, 0.82, blot(at * vec2(13.0, 9.0)) * 0.5 + blot(mat2(0.8, 0.6, -0.6, 0.8) * at * 27.0 + 5.0) * 0.5), 0.5, grain);
  if (own > 0.0) {
    vec3 g = grassAt(at);
    // Greener where the rain runs off a row, barer under it, paler where a mower turns.
    float wide = blot(at * 0.21 + 3.0) * 0.6 + blot(at * 0.62 + 11.0) * 0.4;
    float drip = 0.0;
    float under = 0.0;
    float wet = 0.0;
    int near = clamp(int(floor((p.y + 38.6) / 6.42)), 0, ${MANY - 1});
    for (int i = max(0, near - 1); i <= min(${MANY - 1}, near + 1); i++) {
      float ends = smoothstep(-0.5, 0.3, min(p.x - ROW[i].x, ROW[i].x + ROW[i].z - p.x));
      float d = p.y - ROW[i].y;
      drip = max(drip, ends * exp(-pow((d + 0.1) / 0.55, 2.0)));
      under = max(under, ends * smoothstep(0.2, 1.4, d) * (1.0 - smoothstep(${f(DEEP - 0.9)}, ${f(DEEP + 0.4)}, d)));
      // What runs off the glass drips in a line below its low edge.
      float since = sinceOf(i, p.x - ROW[i].x, 0.0);
      float upper = sinceOf(i, p.x - ROW[i].x, 1.0) ;
      wet = max(wet, ends * exp(-pow((d + 0.05 + 0.25 * (blot(at * 3.1) - 0.5)) / 0.34, 2.0)) * smoothstep(0.02, 0.5, since) * (0.55 + 0.45 * smoothstep(0.0, 0.4, upper)));
    }
    g *= mix(vec3(0.93, 0.93, 0.92), vec3(1.05, 1.02, 0.98), wide);
    g = mix(g, g * vec3(0.76, 0.87, 0.66), 0.75 * drip * smoothstep(0.25, 0.65, wide + 0.25 * fine) + 0.22 * smoothstep(0.45, 0.75, blot(at * 0.13 + 21.0)));
    g = mix(g, vec3(0.60, 0.52, 0.41) * (0.9 + 0.2 * fine), 0.5 * under * smoothstep(0.35, 0.7, blot(at * 0.8 + 31.0) * 0.6 + 0.4 * fine));
    g = mix(g, vec3(0.72, 0.665, 0.56), 0.5 * (1.0 - smoothstep(-1.4, 0.4, yard)));
    g *= 0.70 + 0.60 * fine;
    g *= 1.0 - 0.38 * wet;
    c = mix(c, g, own * in3d);
  } else c *= mix(1.0, 0.80 + 0.40 * fine, in3d);
  // The sun as it falls past what stands there now, and a tree's shade where the photo has one.
  float tree = dusk * smoothstep(0.0, 0.8, min(far, yard));
  float sun = sunOn(vec3(at.x, vHigh, at.y), vec3(0.0, 1.0, 0.0)) * (1.0 - 0.85 * tree);
  // How much of the sky the rows leave open over it.
  float shut = 0.0;
  int mid = int(floor((p.y + 36.55) / 6.42 + 0.5));
  for (int i = max(0, mid - 2); i <= min(${MANY - 1}, mid + 2); i++) {
    vec2 d = ROW[i].y - p.y + vec2(0.0, ${f(DEEP)});
    vec2 s = d / sqrt(d * d + vec2(${f(LIFT * LIFT)}, ${f((LIFT + RISE) ** 2)}));
    float a = p.x - ROW[i].x;
    float b = ROW[i].x + ROW[i].z - p.x;
    float h = 2.2 + min(abs(d.x), abs(d.y));
    shut += 0.5 * abs(s.y - s.x) * clamp(0.5 * (a / sqrt(a * a + h * h) + b / sqrt(b * b + h * h)), 0.0, 1.0);
  }
  float open = 1.0 - clamp(shut, 0.0, 0.95);
  // The power unit and the trailer stand on their own soft shade.
  open *= 1.0 - 0.6 * exp(-max(0.0, boxed(q, vec2(${f(-POWER.long / 2)}, ${f(-POWER.wide / 2)}), vec2(${f(POWER.long / 2)}, ${f(POWER.wide / 2)}))) / 0.55);
  vec3 falls = vec3(0.80, 0.775, 0.735) * sun + vec3(0.20, 0.225, 0.265) * (0.20 + 0.80 * open);
  return mix(c, c * pow(falls, vec3(0.4545)), in3d);
}`,
};

/**
 * The clean of a table: its dirt, cell by cell, and when the drone washes each place. `row` counts from the north,
 * `along` from the west end of the row, `up` from its low edge.
 */
const washing = /* glsl */ `
${rows}
/** How much of the dirt shows as the map's colours, and how much heavier the dirt itself is drawn close by. */
uniform float uHeat;
uniform float uGrime;
uniform sampler2D uScore;
float scoreAt(int row, vec2 cell) { return texelFetch(uScore, ivec2(clamp(int(cell.x), 0, ${ACROSS - 1}), row * ${UP} + clamp(int(cell.y), 0, ${UP - 1})), 0).r; }
float softScore(int row, vec2 at) {
  vec2 q = at / vec2(${f(CELL[0])}, ${f(CELL[1])}) - 0.5;
  vec2 i = floor(q);
  vec2 k = smoothstep(0.0, 1.0, q - i);
  return mix(mix(scoreAt(row, max(i, 0.0)), scoreAt(row, max(i + vec2(1.0, 0.0), 0.0)), k.x), mix(scoreAt(row, max(i + vec2(0.0, 1.0), 0.0)), scoreAt(row, max(i + 1.0, 0.0)), k.x), k.y);
}
${bands}
/** The map's colours come down over the farm from the north. */
float heatAt(float z) { return clamp((uHeat * 1.3 - (z + 40.0) / 80.0) / 0.3, 0.0, 1.0); }
/** The drone's own shadow. */
uniform vec4 uDrone;
float under(vec3 at) {
  vec3 d = uDrone.xyz - at;
  float s = dot(d, uToSun);
  return 1.0 - uDrone.w * 0.5 * step(0.0, s) * (1.0 - smoothstep(0.35, 1.05, length(d - uToSun * s)));
}`;

/** The glass of the panels, and the frames that hold it. */
export const glassVertex = ({ place }: Shaders) => /* glsl */ `
${place}
attribute vec3 aOut;
/** Along its table and up it in metres, its row, and which table of the row it is. */
attribute vec4 aPane;
attribute float aSeen;
/** The ground under it: while the land still lies flat on the map, it stands as much lower. */
attribute float aFoot;
varying float vSince;
varying vec3 vAt;
varying vec3 vOut;
varying vec2 vPane;
flat varying vec2 vRow;
void main() {
  vSince = uT - aSeen - 0.3;
  vAt = position;
  vOut = aOut;
  vPane = aPane.xy;
  vRow = aPane.zw;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.y + lie(aFoot) - aFoot, position.z, 1.0);
}`;
export const glassFragment = ({ settle }: Shaders) => /* glsl */ `
${settle}
${noise}
${LIGHT}
${washing}
varying float vSince;
varying vec3 vAt;
varying vec3 vOut;
varying vec2 vPane;
flat varying vec2 vRow;
void main() {
  if (vSince < 0.0) discard;
  int row = int(vRow.x + 0.5);
  const vec2 SIZE = vec2(${f(PANEL.wide)}, ${f(PANEL.long)});
  vec2 which = clamp(floor(vPane / SIZE), vec2(0.0), vec2(26.0, 1.0));
  vec2 in2 = vPane - which * SIZE;
  vec2 rim2 = min(in2, SIZE - in2);
  vec2 w = max(fwidth(vPane), vec2(0.00001));
  // Its frame, with the dark gap between it and the next.
  vec2 wide = vec2(0.036, 0.040);
  vec2 thin = clamp(wide / w, 0.0, 1.0);
  vec2 line = (1.0 - smoothstep(wide - w * 0.5, wide + w * 0.5, rim2)) * mix(thin, vec2(1.0), step(1.0, wide / w));
  float frame = max(line.x, line.y);
  float gap = max((1.0 - smoothstep(0.009, 0.009 + w.x, rim2.x)) * clamp(0.018 / w.x, 0.0, 1.0), (1.0 - smoothstep(0.011, 0.011 + w.y, rim2.y)) * clamp(0.022 / w.y, 0.0, 1.0) * step(0.05, vPane.y) * step(vPane.y, ${f(TABLE.up - 0.05)}));
  float s = settled(vAt);
  vec3 found = mix(vec3(0.085, 0.115, 0.17), vec3(0.30, 0.325, 0.36), frame * 0.8);
  if (s > 0.0) {
    float whole = vRow.x * 2.0 + vRow.y;
    vec2 own = which + vec2(whole * 31.0, whole * 7.0);
    float a = chance2(own + 0.31);
    float b = chance2(own * 1.7 + 4.1);
    // The cells: dark blue, cut at their corners, the pale back between them.
    vec2 cell = (in2 - vec2(0.05, 0.055)) / (SIZE - vec2(0.10, 0.11)) * vec2(6.0, 12.0);
    vec2 cw = fwidth(cell);
    float blur = max(cw.x, cw.y);
    vec2 d = abs(fract(cell + 0.5) - 0.5);
    float grid = max((1.0 - smoothstep(0.013, 0.013 + cw.x, d.x)) * clamp(0.030 / cw.x, 0.0, 1.0), (1.0 - smoothstep(0.013, 0.013 + cw.y, d.y)) * clamp(0.030 / cw.y, 0.0, 1.0));
    float cut2 = (1.0 - smoothstep(0.105 - blur * 0.5, 0.105 + blur, d.x + d.y)) * clamp(0.16 / blur, 0.0, 1.0);
    float side = 1.0 - step(0.0, min(min(cell.x, 6.0 - cell.x), min(cell.y, 12.0 - cell.y)));
    vec3 c = vec3(0.0075, 0.0165, 0.042) * (0.78 + 0.44 * a) * mix(0.88 + 0.24 * chance2(floor(cell) + own * 13.0), 1.0, clamp(blur * 2.0, 0.0, 1.0));
    c = mix(c, vec3(0.30, 0.32, 0.35), max(max(grid * 0.72, cut2 * 0.9), side * 0.8) * mix(1.0, 0.52, smoothstep(0.05, 0.5, blur)));
    c = mix(c, vec3(0.53, 0.54, 0.55), frame);
    c = mix(c, vec3(0.04), gap * 0.75);
    // The clamps that hold two panels at once.
    float hold = (1.0 - smoothstep(0.03, 0.03 + w.x, rim2.x)) * (1.0 - smoothstep(0.045, 0.045 + w.y, min(abs(in2.y - 0.42), abs(in2.y - 1.52)))) * (1.0 - smoothstep(0.03, 0.12, w.x));
    c = mix(c, vec3(0.62), hold);

    float along = vRow.y * ${f(TABLE.step)} + vPane.x;
    float half2 = step(${f(PANEL.long)}, vPane.y);
    float since = sinceOf(row, along + 0.07 * (blot(vec2(vPane.y * 6.0, along)) - 0.5), half2);
    float left = 1.0 - smoothstep(0.0, 0.03, since);
    // The water of the upper half runs down over the lower one before its own turn.
    float down = half2 > 0.5 ? -1.0 : sinceOf(row, along, 1.0);
    float score = softScore(row, vec2(along, vPane.y));
    // The dust: a film in soft patches, thick where it dries along the lower frame, in runs down the slope, and in spots.
    vec2 g = vec2(along, vPane.y + vRow.x * 7.3);
    float cloud = blot(g * vec2(0.9, 0.55) + 3.0) * 0.55 + blot(g * vec2(2.7, 1.5) + 17.0) * 0.45;
    float run = blot(vec2(g.x * 8.5, g.y * 0.55 + b * 9.0)) * 0.6 + blot(vec2(g.x * 21.0, g.y * 0.9)) * 0.4;
    float film = smoothstep(0.05, 0.85, score) * (0.46 + 0.62 * cloud) * (0.78 + 0.44 * run);
    film += (0.25 + 0.9 * score) * (0.62 * exp(-max(0.0, in2.y - 0.04) / 0.055) + 0.26 * exp(-in2.y / 0.24)) * (0.6 + 0.7 * run);
    film += 0.12 * exp(-rim2.x / 0.03) * score;
    float grit = mix(smoothstep(0.62, 0.95, blot(g * 26.0)), 0.18, clamp(max(w.x, w.y) * 26.0, 0.0, 1.0));
    film += 0.16 * grit * score;
    film = clamp(film * mix(0.92, 1.12, uGrime), 0.0, 1.0);
    // Dark runs of water down through the dust ahead of the drone.
    float streak = down < 0.0 ? 0.0 : smoothstep(0.42, 0.62, blot(vec2(along * 7.0, 2.0)) * 0.7 + 0.3 * blot(vec2(along * 19.0, vPane.y * 0.6))) * smoothstep(0.0, 0.35, down - (${f(PANEL.long)} - vPane.y) * 0.12);
    film = film * (1.0 - 0.62 * streak) * left;
    // A few droppings, each on its own panel.
    vec2 spot = vec2(0.2 + 0.6 * chance2(own + 8.8), 0.3 + 1.4 * chance2(own + 5.5));
    vec2 off2 = in2 - spot;
    float drop = step(0.93, b) * (1.0 - smoothstep(0.03, 0.05 + w.x, length(off2 * vec2(1.0, off2.y < 0.0 ? 0.35 : 1.0)) + 0.03 * blot(in2 * 40.0))) * (1.0 - smoothstep(0.03, 0.075, w.x)) * left;

    float wet = smoothstep(0.0, 0.03, since) * (1.0 - smoothstep(0.45, 1.5, since + 0.7 * (blot(g * vec2(1.1, 0.8)) - 0.3)));
    wet = max(wet, 0.8 * streak * left);
    vec3 n = normalize(vOut);
    vec3 look = normalize(vAt - cameraPosition);
    // No two panels lie quite alike, so each has its own piece of the sky; water on them ripples it.
    vec3 bent = normalize(n + vec3((a - 0.5) * 0.020, 0.0, (b - 0.5) * 0.020) + wet * 0.10 * vec3(blot(vec2(along * 5.0, vPane.y * 2.2 + since * 3.0)) - 0.5, 0.0, blot(vec2(along * 11.0, vPane.y * 3.0 + since * 5.0)) - 0.5));
    float sun = max(0.0, dot(n, uToSun)) * sunOn(vAt, n) * under(vAt);
    vec3 sum = SUNLIGHT * sun + SKYLIGHT * 0.94 + GROUNDLIGHT * 0.05;
    vec3 back = reflect(look, bent);
    float straight = max(0.02, -dot(look, n));
    float glass = (1.0 - frame) * (1.0 - film);
    // What the glass shows of the sky: open blue between a few high clouds, and they drift over the rows as the view moves.
    vec2 up2 = vAt.xz + back.xz / max(0.25, back.y) * 420.0;
    float veil = smoothstep(0.34, 0.80, blot(up2 * 0.017 + 4.0) * 0.62 + blot(up2 * 0.041 + 19.0) * 0.38);
    float glance = (0.042 + 0.958 * pow(1.0 - straight, 5.0)) * mix(0.25, 1.0, glass) * (1.0 + 0.35 * wet);
    vec3 lit3 = c * sum * (1.0 - 0.25 * wet);
    lit3 = mix(lit3, sky(back, 14.0) * mix(vec3(0.50, 0.72, 0.86), vec3(1.55, 1.75, 1.80), veil), clamp(glance, 0.0, 1.0));
    // The sun in the glass, spread a little by what is left on it.
    float shine = max(0.0, dot(back, uToSun));
    lit3 += SUNLIGHT * sun * glass * (1.6 * pow(shine, 900.0) + 0.10 * pow(shine, 40.0));
    vec3 dust = vec3(0.256, 0.224, 0.160) * (0.86 + 0.28 * cloud) * sum;
    lit3 = mix(lit3, dust, film * mix(0.80, 0.42, frame));
    lit3 = mix(lit3, vec3(0.62, 0.61, 0.56) * sum, drop * 0.85);
    vec3 seen3 = shown(lit3);
    // The dirt map over it: the frames still read through.
    float hot = 0.86 * heatAt(vAt.z) * left * (1.0 - 0.62 * frame) * (1.0 - 0.35 * streak);
    if (hot > 0.0) {
      float lightness = dot(shown(vec3(0.42) * sum), vec3(0.3333));
      seen3 = mix(seen3, band(score) * (0.60 + 0.50 * lightness) * (0.95 + 0.1 * a), hot);
    }
    found = mix(found, seen3, s);
  }
  gl_FragColor = vec4(found, 1.0);
}`;

/** Everything else that is solid: frames, posts, the power unit and the trailer. */
export const solidVertex = ({ place }: Shaders) => /* glsl */ `
${place}
attribute vec4 aNormal;
/** What it is made of, and a chance of its own. */
attribute vec4 aLook;
attribute float aSeen;
attribute float aFoot;
uniform sampler2D uDay;
uniform float uGain;
varying float vSince;
varying vec3 vAt;
varying vec3 vOut;
flat varying vec2 vLook;
varying vec2 vDay;
void main() {
  vSince = uT - aSeen - 0.3;
  vAt = position;
  vOut = aNormal.xyz;
  vLook = aLook.xw;
  vDay = texelFetch(uDay, ivec2(gl_VertexID % 256, gl_VertexID / 256), 0).rg * uGain;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.y + lie(aFoot) - aFoot, position.z, 1.0);
}`;
export const solidFragment = ({ settle }: Shaders) => /* glsl */ `
${settle}
${noise}
${LIGHT}
varying float vSince;
varying vec3 vAt;
varying vec3 vOut;
flat varying vec2 vLook;
varying vec2 vDay;
/** A line every step1 metres, wide across, that thins out from far off. */
float seam(float x, float step1, float wide) {
  float w = fwidth(x);
  float d = abs(fract(x / step1 + 0.5) - 0.5) * step1;
  return (1.0 - smoothstep(wide * 0.5, wide * 0.5 + w, d)) * min(1.0, wide / max(w, 0.0001) + 0.05);
}
void main() {
  if (vSince < 0.0) discard;
  float mat = floor(vLook.x + 0.5);
  float seed = vLook.y / 256.0;
  vec3 n = normalize(vOut);
  if (!gl_FrontFacing) n = -n;
  // Along the face and up it, in metres.
  vec3 way = abs(n.y) > 0.9 ? vec3(0.7071, 0.0, -0.7071) : normalize(vec3(-n.z, 0.0, n.x));
  vec2 p = abs(n.y) > 0.9 ? vec2(dot(vAt, way), dot(vAt, vec3(way.z, 0.0, -way.x))) : vec2(dot(vAt, way), vAt.y);
  vec3 c = vec3(0.4);
  float shine = 0.0;
  float ground = 1.0;
  if (mat < ${f(MAT.rim + 0.5)}) { c = vec3(0.50, 0.51, 0.52); shine = 0.3; }
  else if (mat < ${f(MAT.back + 0.5)}) { c = vec3(0.46, 0.47, 0.48); ground = 0.42; }
  else if (mat < ${f(MAT.steel + 0.5)}) { c = vec3(0.30, 0.31, 0.32) * (0.82 + 0.30 * blot(p * vec2(7.0, 5.0) + seed * 40.0)); shine = 0.22; ground = 0.55; }
  else if (mat < ${f(MAT.cabinet + 0.5)}) {
    c = vec3(0.50, 0.505, 0.49) * (0.95 + 0.07 * blot(p * vec2(0.8, 2.0)));
    if (abs(n.y) < 0.3) {
      // Folded sheets, and the rain that has run down them.
      c *= 1.0 - 0.5 * seam(p.x, 1.14, 0.018) - 0.10 * seam(p.x, 0.19, 0.02);
      c *= 1.0 - 0.18 * smoothstep(0.55, 0.85, blot(vec2(p.x * 5.0, p.y * 0.5 + 3.0)));
    }
    shine = 0.12;
  }
  else if (mat < ${f(MAT.louvre + 0.5)}) { c = vec3(0.24) * (1.0 - 0.75 * seam(p.y, 0.075, 0.034)); }
  else if (mat < ${f(MAT.slab + 0.5)}) c = vec3(0.36, 0.345, 0.315) * (0.88 + 0.18 * blot(p * 1.1) + 0.08 * blot(p * 9.0)) * (1.0 - 0.3 * seam(p.x, 2.05, 0.012));
  else if (mat < ${f(MAT.rubber + 0.5)}) c = vec3(0.022, 0.022, 0.023);
  else if (mat < ${f(MAT.board + 0.5)}) { c = vec3(0.030, 0.052, 0.078); shine = 0.4; }
  else if (mat < ${f(MAT.hose + 0.5)}) {
    // The hose on its reel, turn beside turn.
    float turn3 = abs(fract(dot(vAt, vec3(0.3146, 0.0, -0.9492)) / 0.034) - 0.5);
    c = mix(vec3(0.030, 0.060, 0.092), vec3(0.085, 0.20, 0.32), smoothstep(0.42, 0.18, turn3));
    shine = 0.25;
  }
  else if (mat < ${f(MAT.battery + 0.5)}) { c = vec3(0.050, 0.054, 0.060); shine = 0.2; }
  else if (mat < ${f(MAT.plate + 0.5)}) { c = vec3(0.23, 0.235, 0.24) * (0.85 + 0.25 * chance2(floor(p / 0.05)) * (1.0 - clamp(fwidth(p.x) * 24.0, 0.0, 1.0))); shine = 0.25; }
  else if (mat < ${f(MAT.pump + 0.5)}) { c = vec3(0.075, 0.082, 0.09); shine = 0.25; }
  else { c = vec3(0.42, 0.43, 0.44); shine = 0.35; }
  vec3 found = pow(c, vec3(0.4545)) * mix(0.36, 0.5, max(0.0, dot(n, uToSun))) * (0.55 + 0.45 * min(1.0, vDay.x * 1.6 + vDay.y));
  float s = settled(vAt);
  if (s > 0.0) {
    float sun = max(0.0, dot(n, uToSun)) * sunOn(vAt, n);
    // Close to the grass there is less light, and it is the grass's own.
    vec3 sum = SUNLIGHT * sun + SKYLIGHT * (0.05 + 0.95 * vDay.x) + GROUNDLIGHT * vec3(1.02, 1.0, 0.82) * ground * (0.10 + vDay.y);
    vec3 lit3 = c * sum;
    if (shine > 0.0) {
      vec3 look = normalize(vAt - cameraPosition);
      vec3 back = reflect(look, n);
      float glance = shine * (0.06 + 0.94 * pow(1.0 - max(0.0, dot(-look, n)), 5.0));
      lit3 = mix(lit3, sky(back, 14.0) * (0.3 + 0.7 * min(1.0, vDay.x * 2.0)), glance);
      lit3 += SUNLIGHT * sun * shine * 0.6 * pow(max(0.0, dot(back, uToSun)), 50.0);
    }
    found = mix(found, shown(lit3), s);
  }
  gl_FragColor = vec4(found, 1.0);
}`;

/** Tufts of grass, blade by blade, up as the points settle. */
export const turfVertex = ({ place, settle }: Shaders) => /* glsl */ `
${place}
${settle}
attribute vec4 aBlade;
attribute vec2 aInfo;
varying vec3 vInk;
void main() {
  float up = settled(position) * step(aInfo.y + 0.4, uT);
  float tip = step(0.001, aBlade.y);
  vec3 c = mix(vec3(0.770, 0.715, 0.520), vec3(0.500, 0.555, 0.300), aBlade.w) * mix(0.66, 1.10, tip);
  vInk = c * pow(vec3(0.80, 0.775, 0.735) * aInfo.x + vec3(0.20, 0.225, 0.265) * mix(0.5, 1.0, aInfo.x), vec3(0.4545));
  gl_Position = projectionMatrix * viewMatrix * vec4(position + aBlade.xyz * up, 1.0);
}`;
export const turfFragment = /* glsl */ `
varying vec3 vInk;
void main() { gl_FragColor = vec4(vInk, 1.0); }`;
