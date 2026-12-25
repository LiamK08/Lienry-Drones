import { leaf, lit, noise, photo, type SceneGlsl, type Shaders } from "../survey/shaders";
import { STRIPS } from "./dirt";

/** The house's own part in the shaders every scene shares. */
export const GLSL: SceneGlsl = {
  // What is found lies on the photo first; as the view tilts it stands up, the main house first and then all round it.
  risen: /* glsl */ `
float risen(float since, vec3 at) {
  float k = clamp(since / 1.1, 0.0, 1.0);
  float g = clamp(uGrow * 1.5 - smoothstep(13.0, 48.0, length(at.xz)) * 0.5, 0.0, 1.0);
  return (1.0 - pow(1.0 - k, 3.0)) * (g * g * (3.0 - 2.0 * g));
}`,
  // From the middle of the main house outward.
  outward: /* glsl */ `float outward(vec3 at) { return smoothstep(0.0, 46.0, length(at.xz)); }`,
  tint: /* glsl */ `
vec4 tint(float kind, vec3 c) {
  if (kind < 0.5) return vec4(c * 0.86, 0.13);                                        // the ground
  if (kind < 1.5) return vec4(c * 1.02 + 0.03, 0.12);                                 // a roof
  if (kind < 2.5) return vec4(0.905, 0.895, 0.87, 0.115);                             // a wall
  if (kind < 3.5) return vec4(0.45, 0.53, 0.6, 0.11);                                 // glass
  if (kind < 4.5) return vec4(leaf(c) * 1.3 + vec3(0.04, 0.05, 0.03), 0.165);         // a tree
  if (kind < 5.5) return vec4(0.95, 0.95, 0.94, 0.105);                               // a roof's edges
  return vec4(0.72, 0.69, 0.63, 0.115);                                               // a garden wall
}`,
};

/** The solid bodies under the points: in the points' own colours a step darker while they lie on them, then clean
 *  faces in the sun of the photo, with the shadows it casts. */
export const bodyVertex = ({ place }: Shaders) => /* glsl */ `
${place}
/** How high it stands, when it is seen, its light; and its kind. */
attribute vec4 aStand;
/** The sun on it, and whether the drone washes it. */
attribute vec2 aFace;
uniform mat4 uSun;
varying float vSince;
varying vec3 vAt;
varying vec4 vLook;
varying vec3 vSunAt;
void main() {
  float since = uT - aStand.y - 0.35;
  vSince = since;
  vAt = vec3(position.x, position.y + aStand.x, position.z);
  vLook = vec4(aStand.zw, aFace);
  vSunAt = (uSun * vec4(vAt, 1.0)).xyz * 0.5 + 0.5;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, lie(position.y) + aStand.x * risen(since, vAt) - 0.06, position.z, 1.0);
}`;
export const bodyFragment = ({ settle }: Shaders) => /* glsl */ `
${photo}
${leaf}
${settle}
${noise}
${lit}
uniform float uDeep;
/** The wash: its clock, how much of the dirt shows as the map's colours, each strip's ends and times, and where the strips lie. */
uniform float uC;
uniform float uHeat;
uniform vec4 uRoute[${STRIPS}];
uniform vec2 uStrip;
uniform vec4 uTiles;
uniform sampler2D uScore;
varying float vSince;
varying vec3 vAt;
varying vec4 vLook;

vec3 band(float s) {
  return s >= 0.6 ? vec3(0.29, 0.168, 0.082) : s >= 0.35 ? vec3(0.694, 0.459, 0.184) : s >= 0.15 ? vec3(0.925, 0.78, 0.478) : vec3(0.874, 0.914, 0.906);
}
/** The roof before and after the drone has passed. */
vec3 washed(vec3 slate) {
  float u = (vAt.x + vAt.z) * 0.70710678;
  float v = (vAt.z - vAt.x) * 0.70710678;
  int n = int(clamp((u - uStrip.x) / uStrip.y, 0.0, ${STRIPS}.0 - 0.01));
  vec4 r = uRoute[n];
  float since = uC - mix(r.z, r.w, clamp((v - r.x) / (r.y - r.x), 0.0, 1.0));
  vec2 tile = (vec2(u, v) - uTiles.xy) / uTiles.z;
  float soft = texture2D(uScore, tile / uTiles.w).r;
  float hard = texture2D(uScore, (floor(tile) + 0.5) / uTiles.w).r;
  vec3 dirty = slate * mix(vec3(0.86, 0.84, 0.8), vec3(0.42, 0.33, 0.22), smoothstep(0.08, 0.75, soft));
  vec2 seam = abs(fract(tile) - 0.5);
  vec3 heat = band(hard) * (0.66 + 0.4 * vLook.z) * (1.0 - 0.13 * smoothstep(0.44, 0.49, max(seam.x, seam.y)));
  dirty = mix(dirty, heat, uHeat);
  if (since < 0.0) return dirty;
  vec3 wet = mix(slate * 0.82, vec3(0.306, 0.639, 0.878), 0.62);
  // Clean slate keeps its own grey, even in full sun.
  vec3 dry = slate * 1.02;
  dry *= 0.7 / max(0.7, max(dry.r, max(dry.g, dry.b)));
  vec3 c = mix(wet, dry, smoothstep(0.12, 0.8, since));
  return mix(vec3(0.93, 0.97, 1.0), c, smoothstep(0.0, 0.05, since));
}
/** Courses of cut stone with a paler top, the same on every wall. */
vec3 stone() {
  vec3 n = normalize(cross(dFdx(vAt), dFdy(vAt)));
  if (abs(n.y) > 0.7) return vec3(0.8, 0.775, 0.72) * (0.95 + 0.1 * blot(vAt.xz * 2.2));
  vec2 p = vec2(abs(n.x) > abs(n.z) ? vAt.z : vAt.x, vAt.y) / vec2(0.62, 0.3);
  p.x += chance2(vec2(floor(p.y), 3.0)) * 7.0;
  vec2 seam = abs(fract(p) - 0.5);
  float far = clamp(max(fwidth(p.x), fwidth(p.y)) * 1.3, 0.0, 1.0);
  float joint = max(smoothstep(0.42, 0.5, seam.y), smoothstep(0.46, 0.5, seam.x)) * (1.0 - far);
  return vec3(0.7, 0.665, 0.6) * (0.9 + 0.2 * mix(chance2(floor(p)), 0.5, far * 0.6)) * (1.0 - 0.3 * joint);
}
void main() {
  if (vSince < 0.0) discard;
  float kind = vLook.y;
  vec3 c = texture2D(uPhoto, onPhoto(vAt.xz)).rgb;
  if (kind < 0.5) { }
  else if (kind < 1.5) c = c * 1.02 + 0.03;
  else if (kind < 2.5) c = vec3(0.905, 0.895, 0.87);
  else if (kind < 3.5) c = vec3(0.25, 0.3, 0.345);
  else if (kind < 5.5) c = vec3(0.95, 0.95, 0.94);
  else c = stone();
  vec3 found = c * vLook.x * uDeep;
  float s = settled(vAt);
  if (s > 0.0) {
    vec3 clean;
    if (kind < 0.5) clean = c;
    else if (kind < 1.5) {
      // Rows of slate, each a hand high; from far off they run together.
      float row = vAt.y * 6.6;
      float far = clamp(fwidth(row) * 1.4, 0.0, 1.0);
      clean = c * (1.0 - 0.13 * (1.0 - far) * smoothstep(0.62, 0.98, fract(row)));
      if (vLook.w > 0.5) clean = washed(clean);
    } else {
      vec3 light = vec3(0.47, 0.51, 0.56) + vec3(0.66, 0.62, 0.55) * vLook.z * lit(0.0022);
      if (kind < 2.5) clean = vec3(0.925, 0.91, 0.88) * light;
      else if (kind < 3.5) clean = mix(vec3(0.13, 0.17, 0.21), vec3(0.42, 0.52, 0.6), smoothstep(0.35, 0.65, sin((vAt.x + vAt.z) * 0.5 + vAt.y * 0.9) * 0.5 + 0.5) * 0.45 + 0.1) * (0.6 + 0.5 * light.r);
      else if (kind < 5.5) clean = vec3(0.97, 0.97, 0.965) * light;
      else clean = c * light;
    }
    found = mix(found, clean, s);
  }
  gl_FragColor = vec4(found, 1.0);
}`;

