import { leaf, noise, photo, type SceneGlsl, type Shaders } from "../survey/shaders";
import { ACROSS, CELL, FINE, FIRST, TOP, UP } from "./dirt";
import { BALCONIES } from "./plan";
import { DOCK, PANELS, UNITS } from "./roof";
import { G0, OUTLINE, ROOF, STOREY, TURN } from "./site";

const f = (n: number) => (Number.isInteger(n) ? `${n}.0` : String(n));

/** The block's own part in the shaders both scenes share. */
export const GLSL: SceneGlsl = {
  // What the scan finds stands where it is at once: the building goes up floor by floor as the laps climb.
  risen: /* glsl */ `float risen(float since, vec3 at) { return 1.0; }`,
  // From the ground up.
  outward: /* glsl */ `float outward(vec3 at) { return smoothstep(${f(G0)}, ${f(ROOF + 3)}, at.y); }`,
  tint: /* glsl */ `
vec4 tint(float kind, vec3 c) {
  if (kind < 0.5) return vec4(c * 0.86, 0.117);                                        // the ground
  if (kind < 1.5) return vec4(0.84, 0.85, 0.85, 0.108);                                // the roof
  if (kind < 2.5) return vec4(0.80, 0.735, 0.655, 0.1008);                             // brick
  if (kind < 3.5) return vec4(0.40, 0.52, 0.62, 0.099);                                // glass
  if (kind < 4.5) return vec4(leaf(c) * 1.3 + vec3(0.04, 0.05, 0.03), 0.1485);         // a tree
  if (kind < 5.5) return vec4(0.96, 0.95, 0.925, 0.0972);                              // render
  if (kind < 6.5) return vec4(0.42, 0.44, 0.47, 0.0855);                               // dark metal
  if (kind < 7.5) return vec4(0.25, 0.33, 0.47, 0.099);                                // solar panels
  return vec4(0.66, 0.64, 0.61, 0.1035);                                               // stone and paving
}`,
  // Paving loses its blotches and the building's own shade shows its grass: near by, the photo has both far too hard.
  land: /* glsl */ `
const float RIM = 0.5;
vec3 land(vec3 c, vec2 at, float in3d) {
  if (in3d <= 0.0) return c;
  const vec3 LIGHT = vec3(0.2126, 0.7152, 0.0722);
  vec3 wide = texture2D(uPhoto, onPhoto(at), 3.5).rgb;
  float light = dot(wide, LIGHT);
  float pale = smoothstep(0.40, 0.58, light) * (1.0 - smoothstep(0.02, 0.1, wide.g - max(wide.r, wide.b)));
  vec3 own = mix(c, mix(wide, vec3(light) * vec3(1.03, 1.0, 0.95), 0.4) * 0.94, 0.62 * pale);
  float dark = 1.0 - smoothstep(0.10, 0.27, light);
  own = mix(own, vec3(0.168, 0.196, 0.166) + (c - wide) * 1.3 + 0.05 * (blot(at * 2.3) - 0.5) + 0.03 * (blot(at * 9.0) - 0.5), 0.8 * dark);
  return mix(c, own, in3d);
}`,
};

/** The building's own frame, from the world's. */
const frame = /* glsl */ `
vec2 toFrame(vec2 p) { return vec2(p.x * ${TURN.cos.toFixed(7)} - p.y * ${TURN.sin.toFixed(7)}, p.x * ${TURN.sin.toFixed(7)} + p.y * ${TURN.cos.toFixed(7)}); }
vec3 toWorld(vec3 n) { return vec3(n.x * ${TURN.cos.toFixed(7)} + n.z * ${TURN.sin.toFixed(7)}, n.y, -n.x * ${TURN.sin.toFixed(7)} + n.z * ${TURN.cos.toFixed(7)}); }`;

/**
 * Light. The materials are worked out in linear light and only turned into the photo's own way of showing it at the end:
 * the sun with the shadows it throws, the sky as much of it as a place can see, and what the ground sends back up.
 */
const light = /* glsl */ `
uniform sampler2D uShade;
uniform mat4 uSun;
uniform vec3 uToSun;
const vec3 SUNLIGHT = vec3(2.70, 2.50, 2.20);
const vec3 SKYLIGHT = vec3(0.50, 0.61, 0.78);
const vec3 GROUNDLIGHT = vec3(0.34, 0.31, 0.26);
float sunOn(vec3 at, vec3 n) {
  vec3 p = (uSun * vec4(at + n * 0.05, 1.0)).xyz * 0.5 + 0.5;
  // Sixteen looks at what the sun sees, each weighed by where it falls: an edge as soft as the sun's own.
  const float size = 1160.0;
  vec2 g = p.xy * size - 0.5;
  vec2 i = floor(g);
  vec2 w = g - i;
  float sum = 0.0;
  for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) {
    vec2 k = vec2(float(x), float(y));
    vec2 near = max(vec2(0.0), 1.0 - abs(k - w) * 0.5);
    sum += near.x * near.y * step(p.z - 0.0005, texture2D(uShade, (i + k + 0.5) / size).r);
  }
  return clamp(sum / 4.0, 0.0, 1.0);
}
vec3 shown(vec3 c) { return pow(1.0 - exp(-1.06 * c), vec3(1.0 / 2.2)); }
/** A soft sky with a little cloud, and the line of trees a low window sees. */
vec3 sky(vec3 r, float high) {
  float up = clamp(r.y * 0.62 + 0.4, 0.0, 1.0);
  vec3 c = mix(vec3(0.74, 0.83, 0.92), vec3(0.20, 0.38, 0.66), pow(up, 0.85));
  vec2 at = r.xz / (abs(r.y) + 0.75) * 2.1;
  float cloud = smoothstep(0.42, 0.86, blot(at + 3.0) * 0.6 + blot(at * 2.3 + 11.0) * 0.4);
  c = mix(c, vec3(0.98, 0.98, 0.97), cloud * 0.62);
  float turn = atan(r.x, r.z) * 5.0;
  float trees = -0.46 + (10.0 - high) * 0.03 + 0.16 * blot(vec2(turn, 2.0)) + 0.07 * blot(vec2(turn * 4.0, 7.0));
  return mix(vec3(0.085, 0.11, 0.07), c, smoothstep(-0.05, 0.05, r.y - trees));
}`;

/**
 * The clean of a wall: when the drone washes each place, and how dirty it is till then. `side` counts from the north by
 * the east; places are in the building's own frame.
 */
const washing = /* glsl */ `
/** The clean's clock, and how much of the dirt shows as the map's colours. */
uniform float uC;
uniform float uHeat;
/** How strongly each side's part of the map shows, and how much heavier the dirt itself is drawn close by. */
uniform vec4 uFocus;
uniform float uGrime;
/** Each cell's score, and when its strip starts and ends. */
uniform sampler2D uScore;
uniform sampler2D uTimes;
const vec4 OPEN[${BALCONIES.length}] = vec4[${BALCONIES.length}](${BALCONIES.map(({ u, v }) => `vec4(${[...u, ...v].map(f).join(", ")})`).join(", ")});
/** The balconies are left out, with their edges and their rails, and the walls and the doors that look out on them. */
bool open3(vec3 p) {
  for (int i = 0; i < ${BALCONIES.length}; i++) if (p.x > OPEN[i].x - 0.06 && p.x < OPEN[i].y + 0.06 && p.z > OPEN[i].z - 0.06 && p.z < OPEN[i].w + 0.06) return true;
  return false;
}
bool leftOut(vec3 p, float side) {
  vec3 out3 = side < 0.5 ? vec3(0.0, 0.0, -1.0) : side < 1.5 ? vec3(1.0, 0.0, 0.0) : side < 2.5 ? vec3(0.0, 0.0, 1.0) : vec3(-1.0, 0.0, 0.0);
  return open3(p) || open3(p + out3 * 0.4);
}
float sideOf(vec3 n) { return abs(n.x) > 0.5 ? (n.x > 0.0 ? 1.0 : 3.0) : (n.z > 0.0 ? 2.0 : 0.0); }
float alongOf(float side, vec3 p) { return mod(side, 2.0) > 0.5 ? p.z : p.x; }
/** How long ago the water passed; below nothing, how long it still takes. */
float sinceOf(float side, vec3 p) {
  vec2 t = texelFetch(uTimes, ivec2(int(clamp((alongOf(side, p) - (${f(FIRST)})) / ${f(FINE)}, 0.0, ${f((ACROSS * CELL) / FINE - 1)})), int(side + 0.5)), 0).rg;
  return uC - mix(t.x, t.y, clamp((${f(TOP)} - p.y) / ${f(TOP - G0)}, 0.0, 1.0));
}
vec2 cellOf(float side, vec3 p) { return vec2((alongOf(side, p) - (${f(FIRST)})) / ${f(CELL)}, clamp((p.y - ${f(G0)}) / ${f(CELL)}, 0.0, ${f(UP - 0.01)})); }
float scoreAt(float side, vec2 cell) { return texelFetch(uScore, ivec2(clamp(int(cell.x), 0, ${ACROSS - 1}), int(side + 0.5) * ${UP} + clamp(int(cell.y), 0, ${UP - 1})), 0).r; }
float softScore(float side, vec2 cell) {
  vec2 q = cell - 0.5;
  vec2 i = floor(q);
  vec2 k = smoothstep(0.0, 1.0, q - i);
  return mix(mix(scoreAt(side, max(i, 0.0)), scoreAt(side, max(i + vec2(1.0, 0.0), 0.0)), k.x), mix(scoreAt(side, max(i + vec2(0.0, 1.0), 0.0)), scoreAt(side, max(i + 1.0, 0.0)), k.x), k.y);
}
/** The map's own colours, each running softly into the next. */
vec3 band(float s) {
  vec3 c = mix(vec3(0.874, 0.914, 0.906), vec3(0.925, 0.78, 0.478), smoothstep(0.13, 0.17, s));
  c = mix(c, vec3(0.694, 0.459, 0.184), smoothstep(0.31, 0.39, s));
  return mix(c, vec3(0.29, 0.168, 0.082), smoothstep(0.55, 0.63, s));
}
/** The map's colours come down over the building from the top. */
float heatAt(float y) { return clamp((uHeat * 1.3 - (${f(TOP)} - y) / ${f(TOP - G0)}) / 0.3, 0.0, 1.0); }
vec3 mapped(float side, vec3 p) { return band(softScore(side, cellOf(side, p))); }
/** How much of the map shows over what it lies on: the wall still reads through it. */
float overlay(float side, vec3 p) { return 0.74 * heatAt(p.y) * uFocus[int(side + 0.5)]; }
/** Dark runs of water that go down ahead of the wash. */
float runs(float side, vec3 p, float since) {
  float along = alongOf(side, p);
  float far = 0.05 + 0.13 * blot(vec2(along * 3.7, 2.0));
  return smoothstep(-far, 0.0, since) * step(since, 0.0) * smoothstep(0.42, 0.62, blot(vec2(along * 6.5, p.y * 0.18 + 3.0)));
}
/** The drone's own shadow. */
uniform vec4 uDrone;
float under(vec3 at) {
  vec3 d = uDrone.xyz - at;
  float s = dot(d, uToSun);
  return 1.0 - uDrone.w * 0.5 * step(0.0, s) * (1.0 - smoothstep(0.35, 1.05, length(d - uToSun * s)));
}`;

/** The scan's clock on a face, and its light. */
export const solidVertex = ({ place }: Shaders) => /* glsl */ `
${place}
${frame}
attribute vec4 aNormal;
/** What it is made of, the side it is on, its floor, and a chance of its own. */
attribute vec4 aLook;
attribute float aSeen;
uniform sampler2D uDay;
uniform float uGain;
varying float vSince;
varying vec3 vAt;
varying vec3 vIn;
varying vec3 vOut;
varying vec4 vLook;
varying vec2 vDay;
void main() {
  vSince = uT - aSeen - 0.3;
  vAt = position;
  vec2 p = toFrame(position.xz);
  vIn = vec3(p.x, position.y, p.y);
  vOut = aNormal.xyz;
  vLook = aLook;
  vDay = texelFetch(uDay, ivec2(gl_VertexID % 256, gl_VertexID / 256), 0).rg * uGain;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`;

export const solidFragment = ({ settle }: Shaders) => /* glsl */ `
${settle}
${noise}
${frame}
${light}
${washing}
varying float vSince;
varying vec3 vAt;
varying vec3 vIn;
varying vec3 vOut;
varying vec4 vLook;
varying vec2 vDay;

/** How dirty the wall is there: under every slab, where it splashes up from the ground, and more on the shaded sides. */
float grime(vec2 p, float y) {
  float under = ${f(STOREY)} * (1.0 - fract((y - ${f(G0)} + 0.3) / ${f(STOREY)}));
  float run = smoothstep(0.46, 0.8, blot(vec2(p.x * 2.6, y * 0.12 + 4.0)) * 0.62 + blot(vec2(p.x * 7.0, y * 0.3)) * 0.38);
  float splash = exp(-max(0.0, y - ${f(G0)}) / 1.1);
  float cloud = blot(vec2(p.x * 0.35, y * 0.28 + 9.0));
  return clamp(run * (1.0 - smoothstep(0.0, 2.2, ${f(STOREY)} - under)) * 0.34 + splash * (0.28 + 0.3 * cloud) + cloud * cloud * 0.16, 0.0, 1.0);
}
/** Bricks in half bond with a recessed joint; from far off they run together into their own middle tone. */
vec3 brick(vec2 p, out vec2 tip) {
  vec2 size = vec2(0.24, 0.0857);
  vec2 q = p / size;
  float row = floor(q.y);
  q.x += 0.5 * mod(row, 2.0);
  vec2 cell = vec2(floor(q.x), row);
  vec2 in2 = fract(q);
  vec2 wide = fwidth(p / size);
  float far = smoothstep(0.17, 0.46, max(wide.x, wide.y));
  vec2 gap = vec2(0.02, 0.058);
  vec2 soft = max(wide * 0.75, vec2(0.012, 0.03));
  vec2 edge = smoothstep(gap - soft, gap + soft, in2) * smoothstep(gap - soft, gap + soft, 1.0 - in2);
  float face = edge.x * edge.y;
  float a = chance2(cell + 0.5);
  float b = chance2(cell * 1.7 + 9.1);
  vec3 warm = vec3(0.300, 0.232, 0.172);
  vec3 c = warm * (0.80 + 0.36 * a);
  c = mix(c, vec3(0.190, 0.160, 0.135), step(0.8, b) * 0.75);
  c = mix(c, vec3(0.385, 0.300, 0.218), step(b, 0.16) * 0.6);
  c *= 0.93 + 0.14 * blot(p * 70.0) * (1.0 - far);
  vec3 mortar = vec3(0.36, 0.335, 0.295);
  vec3 near = mix(mortar * 0.74, c, face);
  // The joint is set back: its edges turn a little toward and away from the light.
  tip = (1.0 - far) * vec2(smoothstep(gap.x + 0.03, gap.x - 0.01, in2.x) - smoothstep(gap.x + 0.03, gap.x - 0.01, 1.0 - in2.x), smoothstep(gap.y + 0.08, gap.y - 0.02, in2.y) - smoothstep(gap.y + 0.08, gap.y - 0.02, 1.0 - in2.y));
  // Darker and lighter bricks still gather in patches when they are too small to see one by one.
  float patch3 = blot(p / vec2(0.5, 0.36)) * 0.6 + blot(p / vec2(1.5, 1.1) + 7.0) * 0.4;
  vec3 middle = vec3(0.292, 0.228, 0.171) * (0.94 + 0.12 * patch3);
  // The courses show for as long as there is a pixel to show them in.
  middle *= 1.0 - 0.1 * (1.0 - face) * (1.0 - smoothstep(0.5, 0.95, wide.y));
  return mix(near, middle, far);
}
/** A line every \`step\` metres, \`wide\` across, that thins out from far off. */
float seam(float x, float step1, float wide) {
  float w = fwidth(x);
  float d = abs(fract(x / step1 + 0.5) - 0.5) * step1;
  return (1.0 - smoothstep(wide * 0.5, wide * 0.5 + w, d)) * min(1.0, wide / max(w, 0.0001) + 0.12);
}
void main() {
  if (vSince < 0.0) discard;
  float mat = floor(vLook.x + 0.5);
  float seed = floor(vLook.w + 0.5) / 256.0;
  vec3 n = normalize(vOut);
  // Along the face and up it, in metres.
  vec2 p = abs(n.y) > 0.7 ? vIn.xz : vec2(abs(n.x) > 0.7 ? vIn.z : vIn.x, vIn.y);
  vec3 c = vec3(0.4);
  vec2 tip = vec2(0.0);
  float shine = 0.0;
  float dirt = 0.0;
  if (mat < 0.5) { c = brick(p, tip); dirt = grime(p, vIn.y); }
  else if (mat < 1.5) {
    c = vec3(0.560, 0.545, 0.510) * (0.95 + 0.07 * blot(p * 2.2) + 0.05 * blot(p * 9.0) * (1.0 - clamp(fwidth(p.x) * 6.0, 0.0, 1.0)));
    dirt = 0.18 * blot(vec2(p.x * 1.7, 3.0)) + 0.1 * blot(p * 0.6);
  }
  else if (mat < 2.5) { c = vec3(0.028, 0.030, 0.033); shine = 0.35; }
  else if (mat < 3.5) c = vec3(0.265, 0.258, 0.245) * (0.94 + 0.12 * chance2(floor(p / 0.6))) * (1.0 - 0.4 * max(seam(p.x, 0.6, 0.008), seam(p.y, 0.6, 0.008)));
  else if (mat < 4.5) {
    // The membrane: laps every metre, and rings where water has stood.
    float pond = smoothstep(0.5, 0.68, blot(p * 0.32 + 5.0));
    float rim = pond * (1.0 - smoothstep(0.68, 0.8, blot(p * 0.32 + 5.0)));
    c = vec3(0.315, 0.320, 0.322) * (0.95 + 0.08 * blot(p * 1.3)) * (1.0 - 0.13 * pond - 0.1 * rim) * (1.0 - 0.2 * seam(p.y, 1.05, 0.02));
    c = mix(c, vec3(0.20, 0.182, 0.155), 0.35 * smoothstep(0.55, 0.9, blot(p * 0.9 + 20.0)));
  }
  else if (mat < 5.5) c = vec3(0.285, 0.272, 0.250) * (0.9 + 0.2 * chance2(floor(p / vec2(0.6, 0.4)))) * (1.0 - 0.5 * max(seam(p.x, 0.6, 0.012), seam(p.y, 0.4, 0.012))) * (0.9 + 0.2 * blot(p * 0.7));
  else if (mat < 6.5) { c = vec3(0.44, 0.44, 0.43); shine = 0.12; if (abs(n.y) < 0.3) c *= 1.0 - 0.42 * seam(p.y, 0.055, 0.02); }
  else if (mat < 7.5) {
    c = vec3(0.43, 0.43, 0.42);
    if (n.y > 0.7) {
      // The fan behind its round grille.
      vec2 q = vec2(mod(vIn.x - (${f(UNITS.u)}), ${f(UNITS.step)}) - ${f(UNITS.wide / 2)}, (vIn.z < ${f((UNITS.v[0] + UNITS.v[1] + UNITS.deep) / 2)} ? vIn.z - (${f(UNITS.v[0])}) : vIn.z - (${f(UNITS.v[1])})) - ${f(UNITS.deep / 2)});
      float r = length(q);
      float w = fwidth(r);
      float hole = 1.0 - smoothstep(0.36 - w, 0.36 + w, r);
      float blade = 0.5 + 0.5 * sin(atan(q.y, q.x) * 5.0 + r * 5.0 + seed * 6.0);
      c = mix(c, vec3(0.05) + 0.10 * blade, hole * (1.0 - 0.5 * seam(r, 0.045, 0.01)));
      c = mix(c, vec3(0.2), hole * (1.0 - smoothstep(0.07, 0.07 + w, r)));
    } else c = vec3(0.17) * (1.0 - 0.6 * seam(p.y, 0.08, 0.035));
  }
  else if (mat < 8.5) {
    vec2 q = vec2(mod(vIn.x - ${f(PANELS.u)}, ${f(PANELS.step[0])}) / ${f(PANELS.long)}, mod(vIn.z - (${f(PANELS.v)}), ${f(PANELS.step[1])}) / ${f(PANELS.wide)});
    vec2 cell = q * vec2(10.0, 6.0);
    vec2 w = fwidth(cell);
    vec2 d = abs(fract(cell + 0.5) - 0.5);
    float line = max(1.0 - smoothstep(0.012, 0.012 + w.x, d.x), 1.0 - smoothstep(0.012, 0.012 + w.y, d.y)) * clamp(0.3 / max(w.x, w.y), 0.12, 1.0);
    vec2 rim = min(q, 1.0 - q) * vec2(${f(PANELS.long)}, ${f(PANELS.wide)});
    float edge = 1.0 - smoothstep(0.028, 0.028 + fwidth(rim.x) + fwidth(rim.y), min(rim.x, rim.y));
    c = mix(vec3(0.012, 0.018, 0.040), vec3(0.25, 0.28, 0.33), line * 0.5);
    c = mix(c, vec3(0.36), edge);
    shine = 0.9 * (1.0 - edge);
  }
  else if (mat < 9.5) {
    // The ground floor: long split blocks of dark stone.
    vec2 q = p / vec2(0.6, 0.2);
    q.x += 0.37 * floor(q.y);
    float far = clamp(fwidth(q.y) * 1.4, 0.0, 1.0);
    c = vec3(0.165, 0.152, 0.138) * (0.78 + 0.44 * mix(chance2(floor(q)), 0.5, far)) * (0.9 + 0.2 * blot(p * 14.0) * (1.0 - far));
    c *= 1.0 - 0.55 * max(seam(p.y, 0.2, 0.012), seam((q.x) * 0.6, 0.6, 0.01));
    dirt = grime(p, vIn.y) * 0.8;
  }
  else if (mat < 10.5) { c = vec3(0.30, 0.31, 0.315) * (n.y > 0.7 ? 0.58 + 0.1 * blot(p * 0.8) : 1.0); c *= 1.0 - 0.35 * seam(p.x, 0.42, 0.03) + 0.12 * seam(p.x + 0.03, 0.42, 0.02); shine = 0.18; dirt = 0.4 * smoothstep(0.5, 0.9, blot(vec2(p.x * 3.0, p.y * 0.3))); }
  else if (mat < 11.5) { c = vec3(0.44, 0.45, 0.455); shine = 0.4; }
  else if (mat < 12.5) c = vec3(0.36, 0.345, 0.32) * (0.9 + 0.2 * blot(p * 8.0));
  else if (mat < 13.5) {
    c = vec3(0.215, 0.222, 0.23);
    if (n.y > 0.7) {
      vec2 q = vIn.xz - vec2(${f(DOCK.home[0])}, ${f(DOCK.home[1])});
      float r = length(q);
      float w = fwidth(r);
      c *= 1.0 - 0.25 * max(seam(q.x, 0.35, 0.02), 0.0);
      c = mix(c, vec3(0.62, 0.64, 0.65), (1.0 - smoothstep(0.03, 0.03 + w, abs(r - 0.98))) + (1.0 - smoothstep(0.03, 0.03 + w, abs(r - 0.3))));
    }
  }
  else if (mat < 14.5) c = vec3(0.065, 0.05, 0.036) * (0.7 + 0.6 * blot(p * 26.0));
  else if (mat < 15.5) { c = vec3(0.175, 0.18, 0.187); shine = 0.3; }
  else c = vec3(0.20, 0.168, 0.135) * (0.6 + 0.8 * blot(vec2(vIn.x * 9.0 + vIn.z * 9.0, vIn.y * 1.6)));

  vec3 found = pow(c, vec3(0.4545)) * mix(0.34, 0.5, max(0.0, dot(toWorld(n), uToSun))) * (0.55 + 0.45 * min(1.0, vDay.x * 1.6 + vDay.y));
  float s = settled(vAt);
  if (s > 0.0) {
    float side = floor(vLook.y + 0.5);
    float since = -100.0;
    float hot = 0.0;
    // The outside walls with all that is in them, and the parapet's own outside.
    bool ours = side < 3.5 && !leftOut(vIn, side) && !(vLook.z > 7.5 && mat > 0.5 && mat < 1.5);
    if (ours) {
      since = sinceOf(side, vIn);
      float left = 1.0 - smoothstep(0.0, 0.05, since);
      float film = softScore(side, cellOf(side, vIn));
      float run = blot(vec2(p.x * 2.6, p.y * 0.16));
      dirt = min(1.0, dirt * (1.2 + 0.9 * uGrime) + 0.85 * smoothstep(0.1, 0.8, film) * (0.35 + 1.1 * run) + uGrime * smoothstep(0.22, 0.6, film) * (0.25 + 0.75 * smoothstep(0.3, 0.7, blot(vec2(p.x * 5.5, p.y * 0.35 + 7.0))))) * left;
      c *= mix(1.0 + 0.13 * smoothstep(${f(TOP)}, ${f(TOP - 0.7)}, vIn.y), 1.0, left);
      float wet = smoothstep(0.0, 0.04, since) * (1.0 - smoothstep(0.3, 1.25, since + 0.35 * blot(p * 0.8)));
      wet = max(wet, 0.8 * runs(side, vIn, since));
      c *= 1.0 - 0.42 * wet;
      shine = max(shine, 0.34 * wet);
      // The frames keep their own colour, so every window still reads.
      hot = overlay(side, vIn) * left * (mat > 1.5 && mat < 2.5 ? 0.25 : mat > 14.5 && mat < 15.5 ? 0.0 : 1.0);
    }
    c *= mix(vec3(1.0), mix(vec3(0.42, 0.385, 0.315), vec3(0.27, 0.24, 0.185), uGrime), dirt);
    vec3 bent = n;
    if (mat < 0.5) bent = normalize(n + (abs(n.x) > 0.7 ? vec3(0.0, tip.y, tip.x) : vec3(tip.x, tip.y, 0.0)) * vec3(0.5, -0.55, 0.5));
    vec3 out3 = toWorld(bent);
    vec3 flat3 = toWorld(n);
    float sun = max(0.0, dot(out3, uToSun)) * smoothstep(0.0, 0.08, dot(flat3, uToSun)) * sunOn(vAt, flat3) * under(vAt);
    float day = 0.06 + 0.94 * vDay.x;
    vec3 sum = SUNLIGHT * sun + SKYLIGHT * day + GROUNDLIGHT * (0.10 + vDay.y);
    vec3 lit3 = c * sum;
    if (shine > 0.0) {
      vec3 look = normalize(vAt - cameraPosition);
      vec3 back = reflect(look, flat3);
      float glance = shine * (0.06 + 0.94 * pow(1.0 - max(0.0, dot(-look, flat3)), 5.0));
      lit3 = mix(lit3, sky(back, vIn.y - ${f(G0)}) * (0.35 + 0.65 * min(1.0, vDay.x * 2.0)), glance);
      lit3 += SUNLIGHT * sun * shine * 0.6 * pow(max(0.0, dot(back, uToSun)), 60.0);
    }
    vec3 seen3 = shown(lit3);
    if (hot > 0.0) {
      float lightness = dot(shown(vec3(0.42) * sum), vec3(0.3333));
      vec3 map = mapped(side, vIn) * (0.62 + 0.52 * lightness) * (1.0 - 0.25 * runs(side, vIn, since));
      seen3 = mix(seen3, map, hot);
    }
    found = mix(found, seen3, s);
  }
  gl_FragColor = vec4(found, 1.0);
}`;

/** The windows: panes that reflect a soft sky, with a blind behind some of them and a dark room behind the rest. */
export const glassVertex = ({ place }: Shaders) => /* glsl */ `
${place}
${frame}
attribute vec4 aNormal;
/** Along the window and up it in metres, and its size. */
attribute vec4 aPane;
/** A chance of its own, its kind, its floor and how many panes it is divided into. */
attribute vec4 aLook;
attribute float aSeen;
varying float vSince;
varying vec3 vAt;
varying vec3 vOut;
varying vec4 vPane;
varying vec4 vLook;
varying vec3 vIn;
varying vec3 vWay;
void main() {
  vSince = uT - aSeen - 0.3;
  vAt = position;
  vec2 own = toFrame(position.xz);
  vIn = vec3(own.x, position.y, own.y);
  vWay = aNormal.xyz;
  vOut = toWorld(aNormal.xyz);
  vPane = aPane;
  vLook = aLook;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`;
export const glassFragment = ({ settle }: Shaders) => /* glsl */ `
${settle}
${noise}
${light}
${washing}
varying float vSince;
varying vec3 vAt;
varying vec3 vOut;
varying vec4 vPane;
varying vec4 vLook;
varying vec3 vIn;
varying vec3 vWay;
void main() {
  if (vSince < 0.0) discard;
  vec3 found = vec3(0.13, 0.17, 0.21);
  float s = settled(vAt);
  if (s > 0.0) {
    float side = sideOf(vWay);
    bool ours = !leftOut(vIn, side);
    float since = ours ? sinceOf(side, vIn) : -100.0;
    float left = 1.0 - smoothstep(0.0, 0.05, since);
    float whole = floor(vLook.x + 0.5);
    float seed = whole / 256.0;
    float kind = floor(vLook.y + 0.5);
    vec3 n = normalize(vOut);
    vec3 look = normalize(vAt - cameraPosition);
    float part = floor(vPane.x / vPane.z * floor(vLook.w + 0.5));
    float level = floor(vLook.z + 0.5);
    // Each pane sits a hair differently in its frame, and none is quite flat.
    vec3 across = vec3(n.z, 0.0, -n.x);
    float a = chance2(vec2(part + whole, level + 1.0)) - 0.5;
    float b = chance2(vec2(part + whole, level + 25.0)) - 0.5;
    float wave = blot(vec2(vPane.x * 1.3 + seed * 40.0, vPane.y * 0.9)) - 0.5;
    vec3 m = normalize(n + across * (a * 0.045 + wave * 0.022) + vec3(0.0, b * 0.05 + wave * 0.016, 0.0));
    vec3 back = reflect(look, m);
    float straight = max(0.02, -dot(look, n));
    // What stands a hand's width behind the glass, moved as the eye moves.
    vec2 q = vPane.xy + vec2(dot(look, across), look.y) / straight * 0.11;
    float shade = sunOn(vAt, n) * max(0.0, dot(n, uToSun));
    float room = 0.55 + 0.45 * smoothstep(0.0, 1.2, q.y);
    vec3 behind = vec3(0.016, 0.018, 0.021) * room;
    float w = fwidth(q.y);
    vec3 day = SKYLIGHT * 0.34 + SUNLIGHT * shade * 0.5;
    if (kind < 1.5) {
      float pick = fract(seed * 7.31);
      // How far the blind is down: most of the way, half, a little, or not at all.
      float down = pick < 0.24 ? 0.0 : pick < 0.44 ? 0.22 : pick < 0.66 ? 0.48 : pick < 0.84 ? 0.72 : 1.02;
      if (kind > 0.5) down = pick < 0.5 ? 0.0 : down;
      // In a wide window each blind has its own height.
      if (vLook.w > 1.5) down *= 0.8 + 0.35 * chance2(vec2(part, whole + 40.0));
      float foot = vPane.w * (1.0 - down);
      float cloth = smoothstep(foot - w, foot + w, q.y);
      vec3 fabric = mix(vec3(0.50, 0.475, 0.43), vec3(0.36, 0.365, 0.36), step(0.6, fract(seed * 3.7)));
      fabric *= 0.93 + 0.07 * sin(q.y * 150.0) * (1.0 - clamp(w * 60.0, 0.0, 1.0));
      fabric *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.03, abs(q.y - foot - 0.018)));
      behind = mix(behind, fabric * day, cloth * step(0.01, down));
      // Curtains drawn to the sides of the doors.
      if (kind > 0.5 && pick < 0.5 && pick > 0.12) {
        float side = min(q.x, vPane.z - q.x);
        float drawn = 0.28 + 0.5 * fract(seed * 11.0);
        float fold = 0.72 + 0.28 * sin(q.x * 52.0 + 2.0 * sin(q.x * 9.0));
        behind = mix(behind, vec3(0.50, 0.48, 0.44) * fold * day * 0.8, 1.0 - smoothstep(drawn - 0.02, drawn + 0.02, side));
      }
    } else if (kind < 2.5) {
      // The stair behind its tall window: the edges of the landings.
      float way = fract(seed * 5.7);
      float step1 = abs(q.y - 0.5 - 1.7 * way - (q.x - 0.5) * (way > 0.5 ? 0.62 : -0.62));
      behind = mix(behind, vec3(0.20, 0.20, 0.19) * (SKYLIGHT * 0.22 + SUNLIGHT * shade * 0.2), 0.7 * step(0.35, fract(seed * 3.3)) * (1.0 - smoothstep(0.07, 0.1, step1)));
    } else behind = mix(vec3(0.05, 0.046, 0.04), vec3(0.10, 0.092, 0.08), smoothstep(1.6, 0.0, q.y)) * day * 1.2;
    float glance = 0.13 + 0.87 * pow(1.0 - straight, 5.0);
    vec3 c = mix(behind, sky(back, vAt.y - ${f(G0)}) * 0.92, glance * 1.35);
    c += SUNLIGHT * shade * 0.5 * pow(max(0.0, dot(back, uToSun)), 220.0);
    // A little dust along the foot and in the corners.
    float edge = min(min(vPane.x, vPane.z - vPane.x), min(vPane.y * 0.7, vPane.w - vPane.y));
    float dust = (1.0 - smoothstep(0.0, 0.34, edge)) * 0.5 + 0.35 * smoothstep(0.5, 0.95, blot(vec2(vPane.x * 5.0 + seed * 60.0, vPane.y * 0.7)));
    float film = ours ? softScore(side, cellOf(side, vIn)) : 0.2;
    c = mix(c, vec3(0.34, 0.32, 0.28) * (SKYLIGHT * 0.4 + SUNLIGHT * shade * 0.7), (dust * (0.16 + 0.3 * uGrime) + 0.2 * film * film + 0.34 * uGrime * film) * left);
    // Water runs down a pane in its own ripples while it is wet.
    float wet = smoothstep(0.0, 0.04, since) * (1.0 - smoothstep(0.2, 0.9, since));
    c *= 1.0 + wet * 0.7 * (blot(vec2(vPane.x * 9.0, vPane.y * 1.4 + since * 7.0)) - 0.35);
    vec3 seen3 = shown(c);
    if (ours) {
      float lightness = dot(shown(vec3(0.42) * (SKYLIGHT * 0.75 + SUNLIGHT * shade)), vec3(0.3333));
      // The map lies thinner over glass: the windows stay windows.
      seen3 = mix(seen3, mapped(side, vIn) * (0.5 + 0.46 * lightness), 0.72 * overlay(side, vIn) * left);
    }
    found = mix(found, seen3, s);
  }
  gl_FragColor = vec4(found, 1.0);
}`;

/** The rails' glass: nearly clear, a little green at its edges, with the sky in it. */
export const railVertex = ({ place }: Shaders) => /* glsl */ `
${place}
${frame}
attribute vec4 aNormal;
attribute vec4 aPane;
attribute float aSeen;
varying float vSince;
varying vec3 vAt;
varying vec3 vOut;
varying vec4 vPane;
void main() {
  vSince = uT - aSeen - 0.3;
  vAt = position;
  vOut = toWorld(aNormal.xyz);
  vPane = aPane;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`;
export const railFragment = ({ settle }: Shaders) => /* glsl */ `
${settle}
${noise}
${light}
varying float vSince;
varying vec3 vAt;
varying vec3 vOut;
varying vec4 vPane;
void main() {
  if (vSince < 0.0) discard;
  float s = settled(vAt);
  vec3 look = normalize(vAt - cameraPosition);
  vec3 n = normalize(vOut);
  if (dot(look, n) > 0.0) n = -n;
  float each = vPane.z / max(1.0, floor(vPane.z / 1.15 + 0.5));
  float part = floor(vPane.x / each);
  float in1 = abs(fract(vPane.x / each + 0.5) - 0.5) * each;
  float w = fwidth(vPane.x);
  if (in1 < 0.009 && w < 0.02) discard;
  float edge = max(1.0 - smoothstep(0.014, 0.014 + w, in1), 1.0 - smoothstep(0.012, 0.012 + fwidth(vPane.y), vPane.w - vPane.y)) * clamp(0.02 / w, 0.0, 1.0);
  vec3 m = normalize(n + vec3((chance2(vec2(part, vPane.z)) - 0.5) * 0.03, 0.0, 0.0));
  float glance = 0.10 + 0.9 * pow(1.0 - max(0.0, -dot(look, n)), 5.0);
  vec3 c = sky(reflect(look, m), vAt.y - ${f(G0)});
  float lit1 = sunOn(vAt, n) * max(0.0, dot(n, uToSun));
  // Rain leaves its marks low on the glass.
  float dust = 0.10 * smoothstep(0.5, 0.9, blot(vec2(vAt.x * 6.0 + vAt.z * 6.0, vPane.y * 2.0))) + 0.10 * (1.0 - smoothstep(0.0, 0.3, vPane.y));
  vec3 haze = vec3(0.40, 0.40, 0.37) * (SKYLIGHT * 0.5 + SUNLIGHT * lit1 * 0.7);
  float a = glance + dust * 0.7 + 0.03;
  c = (c * glance + haze * dust * 0.7 + vec3(0.02, 0.05, 0.045) * 0.03) / a;
  c = mix(c, vec3(0.25, 0.40, 0.36) * (SKYLIGHT * 0.7 + SUNLIGHT * lit1), edge * 0.7);
  a = mix(a, 0.75, edge);
  gl_FragColor = vec4(mix(vec3(0.5, 0.58, 0.62), shown(c), s), a * mix(0.35, 1.0, s));
}`;

/** Where water runs down again and again it leaves a mark: under the ends of a sill, off a slab's edge, below a parapet. */
export const streakVertex = ({ place }: Shaders) => /* glsl */ `
${place}
${frame}
/** Across it and down it, a chance of its own and how heavy it is. */
attribute vec4 aSpot;
attribute vec4 aNormal;
varying vec4 vSpot;
varying vec3 vAt;
varying vec3 vIn;
varying vec3 vWay;
void main() {
  vSpot = aSpot;
  vAt = position;
  vec2 own = toFrame(position.xz);
  vIn = vec3(own.x, position.y, own.y);
  vWay = aNormal.xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`;
export const streakFragment = ({ settle }: Shaders) => /* glsl */ `
${settle}
${noise}
uniform vec3 uToSun;
${washing}
varying vec4 vSpot;
varying vec3 vAt;
varying vec3 vIn;
varying vec3 vWay;
void main() {
  float s = settled(vAt);
  float wall = sideOf(vWay);
  if (!leftOut(vIn, wall)) {
    s *= (1.0 - smoothstep(0.0, 0.05, sinceOf(wall, vIn))) * (1.0 - overlay(wall, vIn));
  }
  vec2 p = vSpot.xy;
  float side = 1.0 - smoothstep(0.25, 1.0, abs(p.x * 2.0 - 1.0));
  // How wide it is on the wall sets how many runs there are in it.
  float lane = (vAt.x - vAt.z) * 9.0 + vSpot.z * 57.0;
  float run = smoothstep(0.2, 0.8, blot(vec2(lane, p.y * 0.9)) * 0.6 + blot(vec2(lane * 2.7, p.y * 1.6)) * 0.4);
  float down = (1.0 - smoothstep(0.1, 1.0, p.y + 0.3 * blot(vec2(p.x * 9.0 + vSpot.z * 33.0, 1.0)))) * smoothstep(0.0, 0.03, p.y + 0.02);
  float a = side * mix(0.3, 1.0, run) * down * vSpot.w * s;
  gl_FragColor = vec4(mix(vec3(1.0), mix(vec3(0.56, 0.52, 0.46), vec3(0.42, 0.385, 0.33), uGrime), a * 0.85), 1.0);
}`;

/** What the laps have closed off so far. A laser going round a building sees the edge of each floor and nothing further in: a few points along the walls, and the dark. */
export const capVertex = ({ place }: Shaders) => /* glsl */ `
${place}
${frame}
attribute float aSeen;
varying float vSince;
varying vec3 vIn;
void main() {
  vSince = uT - aSeen - 0.35;
  vec2 p = toFrame(position.xz);
  vIn = vec3(p.x, position.y, p.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`;
export const capFragment = /* glsl */ `
${noise}
varying float vSince;
varying vec3 vIn;
const vec2 RING[${OUTLINE.length}] = vec2[${OUTLINE.length}](${OUTLINE.map(([u, v]) => `vec2(${f(u)}, ${f(v)})`).join(", ")});
float inside(vec2 p) {
  float best = 99.0;
  for (int i = 0; i < ${OUTLINE.length}; i++) {
    vec2 a = RING[i];
    vec2 way = RING[(i + 1) % ${OUTLINE.length}] - a;
    best = min(best, length(p - a - way * clamp(dot(p - a, way) / dot(way, way), 0.0, 1.0)));
  }
  return best;
}
void main() {
  vec2 q = vIn.xz / 0.26;
  vec2 cell = floor(q);
  // It closes point by point, never along a line.
  if (vSince < 0.7 * chance2(cell + vIn.y)) discard;
  float d = inside(vIn.xz);
  vec2 off = 0.3 * (vec2(chance2(cell + 3.1), chance2(cell + 8.7)) - 0.5);
  float point = 1.0 - smoothstep(0.17, 0.3, length(fract(q) - 0.5 - off));
  float many = 0.7 * exp(-max(0.0, d - 0.25) / 0.75) + 0.05 * exp(-d / 4.0);
  vec3 c = mix(vec3(0.158, 0.163, 0.172), vec3(0.108, 0.112, 0.12), smoothstep(0.0, 3.2, d));
  c = mix(c, vec3(0.60, 0.585, 0.56), 0.85 * point * step(chance2(cell + 17.0), many) * step(${f(G0 + 1)}, vIn.y));
  gl_FragColor = vec4(c, 1.0);
}`;
/** One look at the building from one way: whether each corner can see out that way, added up over many. */
export const dayVertex = /* glsl */ `
${frame}
attribute vec4 aNormal;
uniform mat4 uEye;
uniform sampler2D uDepth;
uniform vec3 uWay;
uniform vec2 uSize;
varying vec4 vGive;
void main() {
  gl_PointSize = 1.0;
  gl_Position = vec4((vec2(float(gl_VertexID % 256), float(gl_VertexID / 256)) + 0.5) / uSize * 2.0 - 1.0, 0.0, 1.0);
  vec3 p = (uEye * vec4(position, 1.0)).xyz * 0.5 + 0.5;
  float open = step(p.z - 0.0012, texture2D(uDepth, p.xy).r);
  float w = max(0.0, dot(normalize(toWorld(aNormal.xyz)), uWay)) * open;
  vGive = uWay.y > 0.0 ? vec4(w, 0.0, 0.0, 1.0) : vec4(0.0, w, 0.0, 1.0);
}`;
export const dayFragment = /* glsl */ `
varying vec4 vGive;
void main() { gl_FragColor = vGive; }`;

/** The drone and its hose, in the same light. */
export const craftVertex = /* glsl */ `
attribute vec3 aInk;
varying vec3 vInk;
varying vec3 vAt;
varying vec3 vOut;
void main() {
  vInk = aInk;
  vec4 p = modelMatrix * vec4(position, 1.0);
  vAt = p.xyz;
  vOut = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * p;
}`;
export const craftFragment = /* glsl */ `
${noise}
${light}
uniform float uOn;
varying vec3 vInk;
varying vec3 vAt;
varying vec3 vOut;
void main() {
  vec3 n = normalize(vOut);
  if (!gl_FrontFacing) n = -n;
  float sun = max(0.0, dot(n, uToSun)) * sunOn(vAt, uToSun * 6.0);
  vec3 look = normalize(vAt - cameraPosition);
  vec3 c = vInk * (SUNLIGHT * sun + SKYLIGHT * (0.55 + 0.45 * n.y) + GROUNDLIGHT * (0.5 - 0.5 * n.y));
  c += SUNLIGHT * sun * 0.25 * pow(max(0.0, dot(reflect(look, n), uToSun)), 30.0);
  c = mix(c, sky(reflect(look, n), 20.0), 0.05 + 0.3 * pow(1.0 - max(0.0, -dot(look, n)), 4.0));
  gl_FragColor = vec4(shown(c), uOn);
}`;
/** Leaves, in sprays that open as the points settle. */
export const sprayVertex = ({ place, settle }: Shaders) => /* glsl */ `
${place}
${settle}
attribute vec3 aCorner;
attribute vec3 aOut;
attribute vec4 aSpray;
attribute float aSeen;
varying vec4 vSpray;
varying vec3 vAt;
varying vec3 vOut;
varying vec3 vFace;
varying float vSince;
void main() {
  vSince = uT - aSeen - 0.4;
  vSpray = aSpray;
  vAt = position + aCorner * settled(position);
  vOut = aOut;
  vFace = aCorner;
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}`;
export const sprayFragment = /* glsl */ `
${photo}
${leaf}
${noise}
${light}
uniform sampler2D uSpray;
varying vec4 vSpray;
varying vec3 vAt;
varying vec3 vOut;
varying float vSince;
void main() {
  if (vSince < 0.0) discard;
  vec4 spray = texture2D(uSpray, vSpray.xy);
  // From far off a leaf is smaller than a pixel: what is kept keeps the spray as full as it is near by.
  float edge = fwidth(spray.a);
  float a = clamp((spray.a - mix(0.5, 0.15, clamp(edge * 1.8, 0.0, 1.0))) / max(edge, 0.0001) + 0.5, 0.0, 1.0);
  if (a < 0.3) discard;
  vec3 look = normalize(vAt - cameraPosition);
  vec3 face = normalize(cross(dFdx(vAt), dFdy(vAt)));
  if (dot(face, look) > 0.0) face = -face;
  vec3 n = normalize(vOut * 1.25 + face * 0.75);
  float sun = max(0.0, dot(n, uToSun)) * sunOn(vAt + uToSun * 0.5, uToSun);
  // Sun behind a leaf comes through it, yellower.
  float through = max(0.0, -dot(face, uToSun)) * sunOn(vAt + uToSun * 0.5, uToSun) * 0.35;
  vec3 own = leaf(texture2D(uPhoto, onPhoto(vAt.xz - vOut.xz * 0.9), 3.0).rgb);
  vec3 c = pow(mix(own, vec3(0.215, 0.270, 0.145), 0.5), vec3(2.2)) * mix(vec3(0.72, 0.84, 0.8), vec3(1.2, 1.14, 0.92), vSpray.z) * (0.45 + 0.9 * spray.r);
  float open = mix(1.0, 0.42, vSpray.w) * (0.55 + 0.45 * smoothstep(0.25, 0.7, clump(vAt * 1.05)));
  vec3 lit3 = c * 1.12 * (SUNLIGHT * sun + SUNLIGHT * vec3(1.1, 1.25, 0.5) * through + SKYLIGHT * (0.5 + 0.5 * n.y) * open + GROUNDLIGHT * 0.3 * open);
  // A leaf shines a little.
  lit3 += SUNLIGHT * sun * 0.02 * pow(max(0.0, dot(reflect(look, face), uToSun)), 6.0);
  gl_FragColor = vec4(shown(lit3), a);
}`;
/** The turning blades: a thin disc with a slow shimmer in it, and two still blades at rest. */
export const bladeVertex = /* glsl */ `
varying vec2 vDisc;
void main() {
  vDisc = position.xz;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`;
export const bladeFragment = /* glsl */ `
uniform float uOn;
uniform float uTurn;
uniform float uSpin;
varying vec2 vDisc;
void main() {
  float r = length(vDisc);
  float a = atan(vDisc.y, vDisc.x);
  float sweep = 0.55 + 0.45 * cos(a * 2.0 + uTurn);
  float turning = (0.10 + 0.20 * sweep * sweep + 0.25 * smoothstep(0.9, 1.0, r)) * (1.0 - smoothstep(0.985, 1.0, r));
  float still = (1.0 - smoothstep(0.055, 0.075, abs(vDisc.x * 0.8 + vDisc.y * 0.6))) * (1.0 - smoothstep(0.93, 0.96, r));
  gl_FragColor = vec4(vec3(0.16, 0.17, 0.18), uOn * mix(still, turning, uSpin));
}`;

/** The no-go areas: a thin hatch over the open side of every balcony, with a line round it. */
export const hatchVertex = /* glsl */ `
/** Along it and up it in metres, and its size. */
attribute vec4 aPane;
/** The way it looks out, and its side. */
attribute vec3 aOut;
uniform vec4 uFocus;
varying vec4 vPane;
varying float vShow;
void main() {
  vPane = aPane;
  // Only where it is seen from outside, and stepped back with its side.
  vShow = smoothstep(0.05, 0.3, dot(aOut.xy, normalize(cameraPosition.xz - position.xz))) * uFocus[int(aOut.z + 0.5)];
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`;
export const hatchFragment = /* glsl */ `
uniform float uOn;
varying vec4 vPane;
varying float vShow;
void main() {
  // It comes down over the building with the map's own colours.
  float on = clamp((uOn * 1.3 - 1.0 + vPane.y / vPane.w) / 0.3, 0.0, 1.0) * vShow;
  float d = (vPane.x + vPane.y) * 0.7071;
  float w = fwidth(d);
  float line = 1.0 - smoothstep(0.025, 0.025 + w * 1.2, abs(fract(d / 1.2 + 0.5) - 0.5) * 1.2);
  vec2 rim = min(vPane.xy, vPane.zw - vPane.xy);
  vec2 e = fwidth(vPane.xy);
  float edge = max(1.0 - smoothstep(0.02, 0.02 + e.x * 1.4, rim.x), 1.0 - smoothstep(0.02, 0.02 + e.y * 1.4, rim.y));
  gl_FragColor = vec4(vec3(0.933, 0.365, 0.365), on * max(0.34 * line * clamp(0.15 / w, 0.0, 1.0), 0.6 * edge));
}`;

/** A thin ring round the drone while it scans, one size on the screen: beside a building at its true size it is easily lost. */
export const ringVertex = /* glsl */ `
uniform vec3 uAt;
uniform float uSize;
varying vec2 vRing;
void main() {
  vRing = position.xy;
  vec4 mv = viewMatrix * vec4(uAt, 1.0);
  mv.xy += position.xy * uSize;
  gl_Position = projectionMatrix * mv;
}`;
export const ringFragment = /* glsl */ `
uniform float uOn;
varying vec2 vRing;
void main() {
  float r = length(vRing);
  float w = fwidth(r);
  float light = 1.0 - smoothstep(0.05, 0.05 + w, abs(r - 0.84));
  float dark = 1.0 - smoothstep(0.14, 0.14 + w * 1.5, abs(r - 0.84));
  gl_FragColor = vec4(mix(vec3(0.05, 0.055, 0.06), vec3(1.0), light), uOn * max(light, 0.5 * dark));
}`;

/** The water: a flat fan from the nozzle to the strip on the wall. */
export const fanVertex = /* glsl */ `
/** Across the fan and along it. */
uniform vec3 uFrom;
uniform vec3 uA;
uniform vec3 uB;
varying vec2 vFan;
void main() {
  vFan = position.xy;
  vec3 at = mix(uFrom, mix(uA, uB, position.x), position.y);
  // Three sheets that part on the way, so it has some body.
  at.y += 0.3 * position.y * (1.0 - position.y) + position.z * 0.34 * position.y;
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
}`;
export const fanFragment = /* glsl */ `
${noise}
uniform float uOn;
uniform float uC;
varying vec2 vFan;
void main() {
  float ray = 0.5 * blot(vec2(vFan.x * 34.0, vFan.y * 2.2 - uC * 40.0)) + 0.5 * blot(vec2(vFan.x * 90.0, vFan.y * 5.0 - uC * 70.0));
  float side = smoothstep(0.0, 0.05, vFan.x) * smoothstep(0.0, 0.05, 1.0 - vFan.x);
  float a = side * mix(0.5, 0.24, vFan.y) * (0.35 + 1.0 * smoothstep(0.3, 0.75, ray));
  gl_FragColor = vec4(vec3(0.90, 0.955, 0.99), uOn * clamp(a, 0.0, 1.0));
}`;
/** The spray that stands off the wall where the water meets it. */
export const mistVertex = /* glsl */ `
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uOff;
varying vec2 vMist;
void main() {
  vMist = position.xy;
  vec3 at = mix(uA, uB, position.x * 1.16 - 0.08) + uOff * (0.1 + 0.32 * position.z);
  at.y += position.y * (position.y > 0.0 ? 0.55 : 1.1);
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
}`;
export const mistFragment = /* glsl */ `
${noise}
uniform float uOn;
uniform float uC;
varying vec2 vMist;
void main() {
  float cloud = 0.55 * blot(vec2(vMist.x * 5.0, vMist.y * 1.6 - uC * 9.0)) + 0.45 * blot(vec2(vMist.x * 19.0, vMist.y * 4.0 - uC * 22.0));
  float side = smoothstep(0.0, 0.12, vMist.x) * smoothstep(0.0, 0.12, 1.0 - vMist.x);
  float up = exp(-vMist.y * vMist.y * 4.0) * (1.0 - smoothstep(0.75, 1.0, abs(vMist.y)));
  gl_FragColor = vec4(vec3(0.93, 0.965, 0.985), uOn * side * up * smoothstep(-0.1, 0.8, cloud) * 0.62);
}`;
