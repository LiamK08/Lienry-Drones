/** The example property's shaders. Colours are written as they are shown (no tone mapping), like the photo's own. */

/** Every height is the ground's, which lies flat on the map and takes its shape as the view tilts, and what stands on it. */
const place = /* glsl */ `
uniform float uT;
uniform float uRelief;
uniform float uFlat;
uniform float uGrow;
float lie(float ground) { return uFlat + (ground - uFlat) * uRelief; }
/** What is found lies on the photo first; as the view tilts it stands up, the main house and then all round it. */
float risen(float since, vec2 at) {
  float k = clamp(since / 1.1, 0.0, 1.0);
  float g = clamp(uGrow * 1.5 - smoothstep(13.0, 48.0, length(at)) * 0.5, 0.0, 1.0);
  return (1.0 - pow(1.0 - k, 3.0)) * g * g * (3.0 - 2.0 * g);
}
`;
/** The points settle into faces from the middle of the main house outward. */
const settle = /* glsl */ `
uniform float uSettle;
float settled(vec2 at) { return smoothstep(0.0, 1.0, uSettle * 1.7 - smoothstep(0.0, 46.0, length(at)) * 0.7); }
`;
const photo = /* glsl */ `
uniform sampler2D uPhoto;
uniform vec4 uCover;
vec2 onPhoto(vec2 p) { return vec2((p.x - uCover.x) / (uCover.y - uCover.x), 1.0 - (p.y - uCover.z) / (uCover.w - uCover.z)); }
`;

/** Where a canopy reaches over paving the photo is pale, and in its own shade it is near black: a leaf's green there. */
const leaf = /* glsl */ `
vec3 leaf(vec3 c) {
  float pale = smoothstep(0.36, 0.56, dot(c, vec3(0.3, 0.6, 0.1))) * (1.0 - smoothstep(0.02, 0.1, c.g - max(c.r, c.b)));
  c = mix(c, vec3(0.27, 0.32, 0.2), pale);
  float deep = 1.0 - smoothstep(0.1, 0.27, dot(c, vec3(0.3, 0.6, 0.1)));
  return mix(c, vec3(0.13, 0.175, 0.105), deep * 0.8);
}`;

export const landVertex = /* glsl */ `
${place}
attribute float aSeen;
attribute float aEdge;
attribute float aSteep;
varying vec2 vAt;
varying float vSeen;
varying float vEdge;
varying float vSteep;
void main() {
  vSteep = aSteep * uRelief;
  vAt = position.xz;
  vSeen = aSeen;
  vEdge = aEdge;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, lie(position.y), position.z, 1.0);
}`;
export const landFragment = /* glsl */ `
${photo}
${settle}
uniform float uT;
uniform float uFade;
uniform float uAround;
uniform float uDim;
uniform float uShow;
uniform vec3 uGround;
varying vec2 vAt;
varying float vSeen;
varying float vEdge;
varying float vSteep;
void main() {
  vec3 c = texture2D(uPhoto, onPhoto(vAt)).rgb;
  // From above the photo has nothing of the garden's low stone walls: they take a stone's own colour.
  c = mix(c, vec3(0.47, 0.44, 0.4), smoothstep(0.35, 0.8, vSteep));
  float grey = dot(c, vec3(0.2126, 0.7152, 0.0722));
  // Round the property the photo steps back; inside it, it dims where the scan has passed, until the points settle.
  float around = smoothstep(-0.2, 1.4, vEdge);
  float seen = smoothstep(0.0, 0.7, uT - vSeen) * (1.0 - around) * (1.0 - settled(vAt));
  c = mix(c, vec3(grey), max(around * 0.3, seen * 0.3));
  c *= mix(1.0, uAround * (1.0 - 0.45 * uFade), around) * mix(1.0, 0.56, seen);
  c = mix(c, vec3(grey) * 0.46, uDim * (1.0 - around * 0.4));
  float gone = smoothstep(0.0, 13.0, vEdge) * uFade;
  vec2 rim = min(vAt - uCover.xz, uCover.yw - vAt);
  gone = max(gone, 1.0 - smoothstep(0.0, 16.0, min(rim.x, rim.y)));
  // The photo opens over the drawn map from the property outward.
  gone = max(gone, 1.0 - smoothstep(0.0, 1.0, uShow * 1.5 - smoothstep(-20.0, 90.0, vEdge) * 0.5));
  gl_FragColor = vec4(c, 1.0 - gone);
}`;

/** The drawn suburb under the photo, in its own flat colours. */
export const mapVertex = /* glsl */ `
uniform float uFlat;
attribute vec3 aInk;
varying vec3 vInk;
void main() {
  vInk = aInk;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, uFlat, position.z, 1.0);
}`;
export const mapFragment = /* glsl */ `
uniform float uOn;
uniform vec3 uGround;
varying vec3 vInk;
void main() { gl_FragColor = vec4(mix(uGround, vInk, uOn), 1.0); }`;

/** What the software finds on the block: the photo at its full light inside each outline, over a dimmed map. */
export const patchVertex = /* glsl */ `
uniform float uFlat;
/** When it lights up, and its kind. */
attribute vec2 aWhen;
varying vec2 vAt;
varying vec2 vWhen;
void main() {
  vAt = position.xz;
  vWhen = aWhen;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, uFlat + 0.2, position.z, 1.0);
}`;
const inks = /* glsl */ `
vec3 inkOf(float kind) { return kind < 0.5 ? vec3(0.486, 0.753, 1.0) : kind < 1.5 ? vec3(0.24, 0.874, 0.878) : vec3(0.62, 0.82, 0.44); }`;
export const patchFragment = /* glsl */ `
${photo}
${inks}
uniform float uD;
uniform float uOn;
varying vec2 vAt;
varying vec2 vWhen;
void main() {
  float since = uD - vWhen.x;
  if (since < 0.0) discard;
  vec3 c = texture2D(uPhoto, onPhoto(vAt)).rgb * 1.04;
  float flash = 1.0 - smoothstep(0.05, 0.6, since);
  gl_FragColor = vec4(mix(c, inkOf(vWhen.y), 0.13 + 0.5 * flash), uOn * smoothstep(0.0, 0.1, since));
}`;

export const pointVertex = /* glsl */ `
${place}
${settle}
${photo}
/** position: x, the ground, z. aInfo: how high it stands, when it is seen, its light, its kind and a random part. */
attribute vec4 aInfo;
${leaf}
uniform float uPx;
uniform float uMax;
uniform float uSize;
varying vec3 vColour;
void main() {
  float kind = floor(aInfo.w);
  float chance = fract(aInfo.w);
  float since = uT - aInfo.y - chance * 0.3;
  vec3 p = vec3(position.x, lie(position.y) + aInfo.x * risen(since, position.xz), position.z);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vec3 c = texture2D(uPhoto, onPhoto(position.xz)).rgb;
  float size = 0.12;
  if (kind < 0.5) { c *= 0.86; size = 0.13; }                              // the ground
  else if (kind < 1.5) { c = c * 1.02 + 0.03; }                            // a roof
  else if (kind < 2.5) { c = vec3(0.905, 0.895, 0.87); size = 0.115; }     // a wall
  else if (kind < 3.5) { c = vec3(0.45, 0.53, 0.6); size = 0.11; }        // glass
  else if (kind < 4.5) { c = leaf(c) * 1.3 + vec3(0.04, 0.05, 0.03); size = 0.165; } // a tree
  else { c = vec3(0.95, 0.95, 0.94); size = 0.105; }                        // a roof's edges
  c *= aInfo.z;
  // Seen this moment: white, then its own colour.
  vColour = mix(vec3(1.0), c, smoothstep(0.02, 0.55, since));
  // The leaves stay as they are; every other point sinks into the face it lies on.
  float stay = kind > 3.5 && kind < 4.5 ? 1.0 : 1.0 - smoothstep(chance * 0.5, chance * 0.5 + 0.5, settled(position.xz));
  gl_PointSize = since < 0.0 ? 0.0 : clamp(size * uSize * uPx / -mv.z, 1.4, uMax) * stay;
  if (since < 0.0 || stay < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
export const pointFragment = /* glsl */ `
varying vec3 vColour;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  if (dot(d, d) > 0.25) discard;
  gl_FragColor = vec4(vColour, 1.0);
}`;

/** The solid bodies under the points: in the points' own colours a step darker while they lie on them, then clean
 *  faces in the sun of the photo, with the shadows it casts. */
export const bodyVertex = /* glsl */ `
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
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, lie(position.y) + aStand.x * risen(since, position.xz) - 0.06, position.z, 1.0);
}`;
export const bodyFragment = /* glsl */ `
${photo}
${leaf}
${settle}
uniform float uDeep;
uniform sampler2D uShade;
/** The wash: its clock, how much of the dirt shows as the map's colours, each strip's ends and times, and where the strips lie. */
uniform float uC;
uniform float uHeat;
uniform vec4 uRoute[STRIPS];
uniform vec2 uStrip;
uniform vec4 uTiles;
uniform sampler2D uScore;
varying float vSince;
varying vec3 vAt;
varying vec4 vLook;
varying vec3 vSunAt;

float lit() {
  float sum = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) sum += step(vSunAt.z - 0.0022, texture2D(uShade, vSunAt.xy + vec2(float(i), float(j)) * 0.00055).r);
  return sum / 9.0;
}
vec3 band(float s) {
  return s >= 0.6 ? vec3(0.29, 0.168, 0.082) : s >= 0.35 ? vec3(0.694, 0.459, 0.184) : s >= 0.15 ? vec3(0.925, 0.78, 0.478) : vec3(0.874, 0.914, 0.906);
}
/** The roof before and after the drone has passed. */
vec3 washed(vec3 slate) {
  float u = (vAt.x + vAt.z) * 0.70710678;
  float v = (vAt.z - vAt.x) * 0.70710678;
  int n = int(clamp((u - uStrip.x) / uStrip.y, 0.0, float(STRIPS) - 0.01));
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
  vec3 dry = slate * 1.14 + 0.012;
  vec3 c = mix(wet, dry, smoothstep(0.12, 0.8, since));
  return mix(vec3(0.93, 0.97, 1.0), c, smoothstep(0.0, 0.05, since));
}
void main() {
  if (vSince < 0.0) discard;
  float kind = vLook.y;
  vec3 c = texture2D(uPhoto, onPhoto(vAt.xz)).rgb;
  if (kind < 1.5) c = c * 1.02 + 0.03;
  else if (kind < 2.5) c = vec3(0.905, 0.895, 0.87);
  else if (kind < 3.5) c = vec3(0.25, 0.3, 0.345);
  else if (kind < 4.5) c = leaf(c) * 1.3 + vec3(0.04, 0.05, 0.03);
  else c = vec3(0.95, 0.95, 0.94);
  vec3 found = c * vLook.x * uDeep;
  float s = kind > 3.5 && kind < 4.5 ? 0.0 : settled(vAt.xz);
  if (s > 0.0) {
    vec3 clean;
    if (kind < 1.5) {
      // Rows of slate, each a hand high; from far off they run together.
      float row = vAt.y * 6.6;
      float far = clamp(fwidth(row) * 1.4, 0.0, 1.0);
      clean = c * (1.0 - 0.13 * (1.0 - far) * smoothstep(0.62, 0.98, fract(row)));
      if (vLook.w > 0.5) clean = washed(clean);
    } else {
      vec3 light = vec3(0.47, 0.51, 0.56) + vec3(0.66, 0.62, 0.55) * vLook.z * lit();
      if (kind < 2.5) clean = vec3(0.925, 0.91, 0.88) * light;
      else if (kind < 3.5) clean = mix(vec3(0.13, 0.17, 0.21), vec3(0.42, 0.52, 0.6), smoothstep(0.35, 0.65, sin((vAt.x + vAt.z) * 0.5 + vAt.y * 0.9) * 0.5 + 0.5) * 0.45 + 0.1) * (0.6 + 0.5 * light.r);
      else clean = vec3(0.97, 0.97, 0.965) * light;
    }
    found = mix(found, clean, s);
  }
  gl_FragColor = vec4(found, 1.0);
}`;

/** The same bodies as the sun sees them. */
export const shadeVertex = /* glsl */ `
attribute vec4 aStand;
uniform mat4 uSun;
void main() { gl_Position = uSun * vec4(position.x, position.y + aStand.x, position.z, 1.0); }`;
export const shadeFragment = /* glsl */ `void main() { gl_FragColor = vec4(1.0); }`;

/** Lines of one width on the screen, whatever the view. aA and aB: x, the ground, z and the height over it, at each end. */
export const lineVertex = /* glsl */ `
${place}
attribute vec4 aA;
attribute vec4 aB;
attribute vec2 aRun;
attribute vec2 aLong;
attribute float aKind;
varying float vKind;
uniform vec2 uView;
uniform float uWide;
varying float vRun;
varying float vLong;
void main() {
  mat4 m = projectionMatrix * viewMatrix;
  vec4 a = m * vec4(aA.x, lie(aA.y) + aA.w, aA.z, 1.0);
  vec4 b = m * vec4(aB.x, lie(aB.y) + aB.w, aB.z, 1.0);
  vec2 along = (b.xy / b.w - a.xy / a.w) * uView;
  float l = max(length(along), 0.0001);
  along /= l;
  vec4 at = mix(a, b, position.x);
  vec2 out2 = vec2(-along.y, along.x) * position.y + along * (position.x * 2.0 - 1.0) * 0.5;
  at.xy += out2 * uWide / uView * 2.0 * at.w;
  vKind = aKind;
  vRun = mix(aRun.x, aRun.y, position.x);
  vLong = mix(aLong.x, aLong.y, position.x);
  gl_Position = at;
}`;
export const lineFragment = /* glsl */ `
${inks}
uniform float uT;
uniform float uKinds;
varying float vKind;
uniform vec3 uInk;
uniform float uOn;
uniform float uDash;
uniform float uTrail;
varying float vRun;
varying float vLong;
void main() {
  float a = uOn;
  if (uDash > 0.0 && fract(vLong / uDash) > 0.5) discard;
  if (uTrail > 0.0) {
    if (vRun > uT) discard;
    a *= mix(0.3, 1.0, smoothstep(uT - uTrail, uT, vRun));
  }
  gl_FragColor = vec4(uKinds > 0.5 ? inkOf(vKind) : uInk, a);
}`;
