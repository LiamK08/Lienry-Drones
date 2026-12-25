import { leaf, noise, photo, type Shaders } from "./shaders";

/**
 * What a finished scene is lit and washed with: the sun, the sky and the ground's own light, leaves, the drone at its
 * true size, and its water. The house's points and lines need none of it.
 */

/**
 * Light. The materials are worked out in linear light and only turned into the photo's own way of showing it at the end:
 * the sun with the shadows it throws, the sky as much of it as a place can see, and what the ground sends back up.
 * `texels`: how fine the sun's shadows are looked at, over the whole of what they are drawn over.
 */
export const light = (texels = 1160) => /* glsl */ `
uniform sampler2D uShade;
uniform mat4 uSun;
uniform vec3 uToSun;
const vec3 SUNLIGHT = vec3(2.70, 2.50, 2.20);
const vec3 SKYLIGHT = vec3(0.50, 0.61, 0.78);
const vec3 GROUNDLIGHT = vec3(0.34, 0.31, 0.26);
float sunOn(vec3 at, vec3 n) {
  vec3 p = (uSun * vec4(at + n * 0.05, 1.0)).xyz * 0.5 + 0.5;
  // Sixteen looks at what the sun sees, each weighed by where it falls: an edge as soft as the sun's own.
  const float size = ${texels.toFixed(1)};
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

/** One look at the building from one way: whether each corner can see out that way, added up over many. */
/** `toWorld`: how a scene's own frame turns into the world's. */
export const dayVertex = (toWorld = "vec3 toWorld(vec3 n) { return n; }") => /* glsl */ `
${toWorld}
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
export const craftFragment = (lit: string) => /* glsl */ `
${noise}
${lit}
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
export const sprayFragment = (lit: string) => /* glsl */ `
${photo}
${leaf}
${noise}
${lit}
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

/** The water: a flat fan from the nozzle to the strip being washed. */
export const fanVertex = /* glsl */ `
/** Across the fan and along it. */
uniform vec3 uFrom;
uniform vec3 uA;
uniform vec3 uB;
/** The way its sheets part, and how far it arches. */
uniform vec3 uPart;
uniform float uArch;
varying vec2 vFan;
void main() {
  vFan = position.xy;
  vec3 at = mix(uFrom, mix(uA, uB, position.x), position.y);
  // Three sheets that part on the way, so it has some body.
  at += uPart * 0.34 * position.z * position.y;
  at.y += uArch * position.y * (1.0 - position.y);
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
/** The spray that stands off a face where the water meets it. */
export const mistVertex = /* glsl */ `
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uOff;
uniform vec3 uPart;
varying vec2 vMist;
void main() {
  vMist = position.xy;
  vec3 at = mix(uA, uB, position.x * 1.16 - 0.08) + uOff * (0.1 + 0.32 * position.z);
  at += uPart * position.y * (position.y > 0.0 ? 0.55 : 1.1);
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

/** The dirt map's own colours, each running softly into the next. */
export const bands = /* glsl */ `
vec3 band(float s) {
  vec3 c = mix(vec3(0.874, 0.914, 0.906), vec3(0.925, 0.78, 0.478), smoothstep(0.13, 0.17, s));
  c = mix(c, vec3(0.694, 0.459, 0.184), smoothstep(0.31, 0.39, s));
  return mix(c, vec3(0.29, 0.168, 0.082), smoothstep(0.55, 0.63, s));
}`;
