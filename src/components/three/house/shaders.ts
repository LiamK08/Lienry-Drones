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
uniform float uT;
uniform float uFade;
uniform float uAround;
uniform float uCovered;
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
  // Round the property the photo steps back; inside it, it dims where the scan has passed.
  float around = smoothstep(-0.2, 1.4, vEdge);
  float seen = smoothstep(0.0, 0.7, uT - vSeen) * (1.0 - around) * uCovered;
  c = mix(c, vec3(grey), max(around * 0.3, seen * 0.3));
  c *= mix(1.0, uAround * (1.0 - 0.45 * uFade), around) * mix(1.0, 0.56, seen);
  float gone = smoothstep(0.0, 13.0, vEdge) * uFade;
  vec2 rim = min(vAt - uCover.xz, uCover.yw - vAt);
  gone = max(gone, 1.0 - smoothstep(0.0, 5.0, min(rim.x, rim.y)));
  gl_FragColor = vec4(mix(c, uGround, gone), 1.0);
}`;

export const pointVertex = /* glsl */ `
${place}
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
  gl_PointSize = since < 0.0 ? 0.0 : clamp(size * uSize * uPx / -mv.z, 1.4, uMax);
  if (since < 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
export const pointFragment = /* glsl */ `
varying vec3 vColour;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  if (dot(d, d) > 0.25) discard;
  gl_FragColor = vec4(vColour, 1.0);
}`;

/** The solid bodies under the points, in the points' own colours a step darker: they hide what stands behind. */
export const bodyVertex = /* glsl */ `
${place}
/** How high it stands, when it is seen, its light; and its kind. */
attribute vec4 aStand;
varying float vSince;
varying vec2 vAt;
varying vec2 vLook;
void main() {
  float since = uT - aStand.y - 0.35;
  vSince = since;
  vAt = position.xz;
  vLook = aStand.zw;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, lie(position.y) + aStand.x * risen(since, position.xz) - 0.06, position.z, 1.0);
}`;
export const bodyFragment = /* glsl */ `
${photo}
${leaf}
uniform float uDeep;
varying float vSince;
varying vec2 vAt;
varying vec2 vLook;
void main() {
  if (vSince < 0.0) discard;
  vec3 c = texture2D(uPhoto, onPhoto(vAt)).rgb;
  if (vLook.y < 1.5) c = c * 1.02 + 0.03;
  else if (vLook.y < 2.5) c = vec3(0.905, 0.895, 0.87);
  else if (vLook.y < 3.5) c = vec3(0.25, 0.3, 0.345);
  else c = leaf(c) * 1.3 + vec3(0.04, 0.05, 0.03);
  gl_FragColor = vec4(c * vLook.x * uDeep, 1.0);
}`;

/** Lines of one width on the screen, whatever the view. aA and aB: x, the ground, z and the height over it, at each end. */
export const lineVertex = /* glsl */ `
${place}
attribute vec4 aA;
attribute vec4 aB;
attribute vec2 aRun;
attribute vec2 aLong;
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
  vRun = mix(aRun.x, aRun.y, position.x);
  vLong = mix(aLong.x, aLong.y, position.x);
  gl_Position = at;
}`;
export const lineFragment = /* glsl */ `
uniform float uT;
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
  gl_FragColor = vec4(uInk, a);
}`;
