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

/** Smooth chance, flat and in space. */
const noise = /* glsl */ `
float chance2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float blot(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(chance2(i), chance2(i + vec2(1.0, 0.0)), f.x), mix(chance2(i + vec2(0.0, 1.0)), chance2(i + vec2(1.0, 1.0)), f.x), f.y);
}
float clump(vec3 p) {
  float z = floor(p.z);
  float f = fract(p.z);
  f = f * f * (3.0 - 2.0 * f);
  return mix(blot(p.xy + z * 17.13), blot(p.xy + (z + 1.0) * 17.13), f);
}`;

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
varying vec2 vAt;
varying float vSeen;
varying float vEdge;
void main() {
  vAt = position.xz;
  vSeen = aSeen;
  vEdge = aEdge;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, lie(position.y), position.z, 1.0);
}`;
export const landFragment = /* glsl */ `
${photo}
${settle}
${noise}
uniform float uT;
uniform float uFade;
uniform float uAround;
uniform float uDim;
uniform float uShow;
uniform float uRim;
uniform float uClean;
/** The middle of the laps and the bearing they start on, and how much of the first one is flown past its end. */
uniform vec3 uFirst;
uniform float uJoin;
varying vec2 vAt;
varying float vSeen;
varying float vEdge;
void main() {
  // Past the photo's own edges it runs on in a mirror, far out of focus.
  vec2 past = max(uCover.xz - vAt, vAt - uCover.yw);
  vec3 c = texture2D(uPhoto, onPhoto(vAt), 5.5 * smoothstep(-7.0, 3.0, max(past.x, past.y))).rgb;
  float grey = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float clean = settled(vAt);
  // Round the property the photo steps back; inside it, it dims where the scan has passed, until the points settle.
  float around = smoothstep(-0.2, 1.4, vEdge);
  float seen = smoothstep(0.0, 0.7, uT - vSeen) * (1.0 - around) * (1.0 - clean);
  if (seen > 0.0 && uJoin < 1.0) {
    // The first lap opens softly, so the dimmed ground never has a straight edge.
    vec2 d = vAt - uFirst.xy;
    float turn = fract((atan(d.x, -d.y) - uFirst.z) / 6.2831853);
    seen *= mix(smoothstep(0.0, 0.1, turn), 1.0, uJoin);
  }
  c = mix(c, vec3(grey), max(around * 0.3, seen * 0.3));
  c *= mix(1.0, uAround * (1.0 - 0.45 * uFade), around) * mix(1.0, 0.56, seen);
  c = mix(c, vec3(grey) * 0.46, uDim * (1.0 - around * 0.4));
  // In 3D the scan stands alone; once it is clean its surroundings come back, faint, and run out into the dark.
  float gone = mix(smoothstep(0.0, 13.0, vEdge), smoothstep(4.0, 62.0, vEdge), uClean) * uFade;
  // On the map the photo ends unevenly, well away from the property.
  if (uRim > 0.0 && vEdge > 40.0) gone = max(gone, smoothstep(62.0, 92.0, vEdge + 26.0 * (blot(vAt * 0.035) - 0.5)) * uRim);
  // The photo opens over the drawn map from the property outward.
  gone = max(gone, 1.0 - smoothstep(0.0, 1.0, uShow * 1.5 - smoothstep(-20.0, 90.0, vEdge) * 0.5));
  if (gone >= 1.0) discard;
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
  else if (kind < 5.5) { c = vec3(0.95, 0.95, 0.94); size = 0.105; }        // a roof's edges
  else { c = vec3(0.72, 0.69, 0.63); size = 0.115; }                       // a garden wall
  c *= aInfo.z;
  // Seen this moment: white, then its own colour.
  vColour = mix(vec3(1.0), c, smoothstep(0.02, 0.55, since));
  // Every point sinks into the face it lies on.
  float stay = 1.0 - smoothstep(chance * 0.5, chance * 0.5 + 0.5, settled(position.xz));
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

/** How much of the sun reaches a place: nine looks at what the sun sees. */
const lit = /* glsl */ `
uniform sampler2D uShade;
varying vec3 vSunAt;
float lit(float slack) {
  float sum = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) sum += step(vSunAt.z - slack, texture2D(uShade, vSunAt.xy + vec2(float(i), float(j)) * 0.00055).r);
  return sum / 9.0;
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
${noise}
${lit}
uniform float uDeep;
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
  float s = settled(vAt.xz);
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

/** The leaves: a dark core inside the points while they lie on it, then a canopy in the photo's own greens, clump by
 *  clump, in the same sun and shadow as the walls. */
export const leafVertex = /* glsl */ `
${place}
${settle}
attribute vec4 aStand;
attribute vec3 aCore;
attribute vec3 aOut;
uniform mat4 uSun;
varying float vSince;
varying vec3 vAt;
varying vec3 vOut;
varying float vLight;
varying float vLow;
varying vec3 vSunAt;
void main() {
  float since = uT - aStand.y - 0.35;
  vSince = since;
  vec3 p = vec3(position.x, position.y + aStand.x, position.z);
  vAt = p;
  vOut = aOut;
  vLight = aStand.z;
  vLow = aStand.w;
  vSunAt = (uSun * vec4(p, 1.0)).xyz * 0.5 + 0.5;
  vec3 in3 = aCore * (1.0 - settled(position.xz));
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x + in3.x, lie(position.y) + (aStand.x + in3.y) * risen(since, position.xz) - 0.06, position.z + in3.z, 1.0);
}`;
export const leafFragment = /* glsl */ `
${photo}
${leaf}
${settle}
${noise}
${lit}
uniform float uDeep;
uniform vec3 uToSun;
varying float vSince;
varying vec3 vAt;
varying vec3 vOut;
varying float vLight;
varying float vLow;
void main() {
  if (vSince < 0.0) discard;
  vec3 found = (leaf(texture2D(uPhoto, onPhoto(vAt.xz)).rgb) * 1.3 + vec3(0.04, 0.05, 0.03)) * vLight * uDeep;
  float s = settled(vAt.xz);
  if (s > 0.0) {
    vec3 n = normalize(vOut);
    float large = clump(vAt * 1.05);
    float small = clump(vAt * 3.1 + 9.0);
    // Leaves: too small to see from far off, where they would only glitter.
    vec3 leafy = vAt * 7.5;
    float fade = clamp(length(fwidth(leafy)) * 0.8, 0.0, 1.0);
    float fine = mix(clump(leafy + 4.0), 0.5, fade);
    float grain = mix(clump(leafy * 2.1 + 31.0), 0.5, clamp(fade * 2.1, 0.0, 1.0));
    // The edge of a canopy is leaves, not a line.
    float face = dot(n, normalize(cameraPosition - vAt));
    if (abs(face) < (0.08 + 0.34 * fine + 0.12 * small) * s * 1.1 - 0.02) discard;
    // Its own colour from the photo, softly: the sides look a little further in for theirs, so nothing runs in streaks.
    vec3 c = leaf(texture2D(uPhoto, onPhoto(vAt.xz - n.xz * 0.9), 3.0).rgb);
    c = mix(c, vec3(0.205, 0.245, 0.15), 0.55) * 1.2;
    vec3 bent = normalize(n + (vec3(large, clump(vAt.yzx * 1.3), clump(vAt.zxy * 1.2)) - 0.5) * 0.9);
    float sun = max(0.0, dot(bent, uToSun)) * lit(0.0036);
    vec3 light = vec3(0.52, 0.57, 0.57) * (0.74 + 0.26 * bent.y) + vec3(0.98, 0.92, 0.74) * sun;
    // Between the clumps it is deeper, and lower down.
    float deep = mix(0.6, 1.08, smoothstep(0.25, 0.7, large * 0.45 + small * 0.55)) * (1.0 + (fine - 0.5) * 0.62 + (grain - 0.5) * 0.55) * mix(1.0, 0.76, vLow);
    // Through a gap one sees the shade inside.
    if (face < 0.0) deep *= 0.7;
    found = mix(found, c * light * deep, s);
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
