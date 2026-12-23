import { BLOBS, H } from "./world";

// The scan story's shaders. Colours are the palette's own (globals.css), written as display values: the
// renderer draws them as they are, so what the page shows is the token.
const PALETTE = /* glsl */ `
  const vec3 NIGHT = vec3(0.067, 0.102, 0.133);
  const vec3 ACCENT = vec3(0.173, 0.443, 0.647);
  const vec3 WATER = vec3(0.290, 0.561, 0.753);
  const vec3 SKY = vec3(0.612, 0.792, 0.933);
  const vec3 AMBER = vec3(0.816, 0.541, 0.227);
  const vec3 WHITE = vec3(0.96, 0.98, 1.0);
`;

const NOISE = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
`;

/** Every layer is drawn with its colour already multiplied by its cover, so light can add and glass can cover in one blend. */
export const cloudVertex = /* glsl */ `
  attribute vec4 aData; // kind, when the scan reaches it, its own seed
  uniform float uScan, uTime, uPx, uMax, uModel, uCloud, uStreet, uBandY, uBand, uFog, uNear;
  varying vec4 vC;
  ${PALETTE}
  void main() {
    float kind = aData.x, at = aData.y, seed = aData.z;
    float building = step(kind, 2.5) + step(4.5, kind);
    float r = smoothstep(at, at + 0.035, uScan);
    float d = uScan - at;
    float flash = step(0.0, d) * exp(-d * d * 900.0) * step(uScan, 0.995);
    vec3 p = position;
    // Before the scan reaches it a point is loose dust, drifting off the surface.
    float loose = (1.0 - r) * building;
    vec3 dir = normalize(vec3(sin(seed * 91.7), cos(seed * 47.3), sin(seed * 23.1)));
    float swirl = loose * (0.45 + seed * 0.8) + uTime * 0.05 * loose;
    float cs = cos(swirl), sn = sin(swirl);
    p.xz = mat2(cs, -sn, sn, cs) * p.xz;
    p += dir * loose * (1.6 + seed * 5.0);
    p.y += loose * 1.4 * sin(uTime * 0.4 + seed * 40.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float dist = -mv.z;
    float a = kind < 0.5 ? 0.6 : kind < 1.5 ? 0.95 : kind < 2.5 ? 0.42 : kind < 3.5 ? 0.85 : kind < 4.5 ? 0.6 : 0.85;
    vec3 c = kind < 0.5 ? WATER : kind < 1.5 ? mix(SKY, vec3(1.0), 0.45) : kind < 2.5 ? ACCENT * 1.2 : kind < 3.5 ? ACCENT * 1.15 : kind < 4.5 ? WATER * 0.85 : WHITE;
    c *= 0.8 + seed * 0.45;
    // The second scan passes back up the building as a band of light.
    float band = uBand * building * exp(-pow((position.y - uBandY) * 0.75, 2.0));
    flash = max(flash * building, band * 0.8);
    c = mix(c, vec3(0.86, 0.95, 1.0), flash);
    a = mix(a * mix(0.03, 1.0, r), a * (0.34 + 0.66 * r), 1.0 - building);
    a = max(a, flash);
    float mote = loose * step(seed, 0.16);
    a += mote * (0.35 + 0.65 * smoothstep(0.10, 0.16, seed));
    c = mix(c, WATER, loose * 0.6);
    // Once the model stands, its glass takes over from the points on the glass.
    a *= 1.0 - uModel * building * (kind < 0.5 ? 0.84 : kind < 1.5 ? 0.52 : 0.25);
    a *= 1.0 - uNear * building * 0.5;
    a *= mix(uStreet, uCloud, building);
    a *= 1.0 - smoothstep(uFog, uFog + 95.0, dist);
    vC = vec4(c, a);
    float size = (kind < 0.5 ? 0.12 : kind < 1.5 ? 0.125 : kind > 4.5 ? 0.12 : kind > 2.5 ? 0.17 : 0.13) * (0.75 + seed * 0.5) * (1.0 - uNear * building * 0.6) + flash * 0.15 + mote * 0.09;
    gl_PointSize = clamp(size * uPx / dist, 1.0, uMax);
    if (a < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

export const cloudFragment = /* glsl */ `
  varying vec4 vC;
  void main() {
    vec2 q = gl_PointCoord - 0.5;
    float d = dot(q, q);
    if (d > 0.25) discard;
    float a = vC.a * smoothstep(0.25, 0.02, d);
    gl_FragColor = vec4(vC.rgb * a, a * 0.55);
  }
`;

export const paneVertex = /* glsl */ `
  attribute vec4 iCentre; // xyz, zone
  attribute vec4 iAlong;  // xyz, width
  attribute vec4 iUp;     // xyz, height
  attribute vec4 iCell;   // record x, record y, shown in the record, seed
  attribute vec4 iWash;   // the upper pass at its left and right edge, then the lower
  attribute vec4 iFace;   // face, left edge and foot on it in metres, debris at its middle
  uniform float uFold;
  uniform vec4 uMap;      // the record in view space: x, y, cell size, depth
  varying vec2 vUv;
  varying vec4 vWash;
  varying vec3 vWorld, vNormal, vPlace;
  varying float vFold, vShow, vSeed, vDebris, vZone;
  void main() {
    vUv = uv; vWash = iWash; vSeed = iCell.w; vDebris = iFace.w; vZone = iCentre.w;
    vec3 world = iCentre.xyz + iAlong.xyz * position.x * iAlong.w + iUp.xyz * position.y * iUp.w;
    vWorld = world;
    vNormal = normalize(cross(iAlong.xyz, iUp.xyz));
    vPlace = vec3(iFace.x, iFace.y + uv.x * iAlong.w, iFace.z + uv.y * iUp.w);
    vec3 view = (viewMatrix * vec4(world, 1.0)).xyz;
    // The record: from the top of the building down, each pane swings flat and slides into its cell.
    float start = clamp((1.0 - iCentre.y / ${H.toFixed(1)}) * 0.45 + iCell.w * 0.12, 0.0, 0.6);
    float f = smoothstep(start, start + 0.4, uFold);
    vFold = f;
    vec2 cell = vec2(uMap.z, uMap.z * 1.2);
    vec3 flat3 = vec3(uMap.xy + (iCell.xy + position.xy * 0.86) * cell, -uMap.w);
    vec3 v = mix(view, flat3, f);
    v.z += sin(f * 3.14159) * 4.0;
    vShow = mix(1.0, iCell.z, smoothstep(0.0, 0.5, uFold));
    gl_Position = projectionMatrix * vec4(v, 1.0);
  }
`;

const blob = (b: (typeof BLOBS)[number]) =>
  `if (abs(face - ${b.face === "N" ? "0.0" : "1.0"}) < 0.5) { vec2 q = (at - vec2(${b.u.toFixed(2)}, ${b.v.toFixed(2)})) / vec2(${b.ru.toFixed(2)}, ${b.rv.toFixed(2)}); a += ${b.strength.toFixed(2)} * exp(-dot(q, q) * 1.6); }`;

export const paneFragment = /* glsl */ `
  uniform float uModel, uWash, uTime, uDebris, uRescanY, uFlow;
  uniform vec4 uZone;
  uniform vec3 uSun;
  varying vec2 vUv;
  varying vec4 vWash;
  varying vec3 vWorld, vNormal, vPlace;
  varying float vFold, vShow, vSeed, vDebris, vZone;
  ${PALETTE}
  ${NOISE}
  float debrisAt(float face, vec2 at) {
    float a = 0.0;
    ${BLOBS.map(blob).join("\n    ")}
    return min(a, 1.0);
  }
  // The sky the clean glass holds: night at the foot, the palette's sky above, soft cloud and a low sun.
  vec3 sky(vec3 r) {
    vec3 c = mix(NIGHT * 1.5, ACCENT, smoothstep(-0.3, 0.12, r.y));
    c = mix(c, SKY, smoothstep(0.0, 0.7, r.y) * 0.9);
    c += SKY * 0.26 * smoothstep(0.48, 0.86, noise(r.xz / (abs(r.y) + 0.3) * 1.7 + 3.0)) * smoothstep(-0.1, 0.25, r.y);
    float s = max(dot(r, uSun), 0.0);
    return c + vec3(1.0, 0.97, 0.92) * (pow(s, 260.0) * 1.3 + pow(s, 14.0) * 0.2);
  }
  void main() {
    // The model rises over the scan from the top down.
    float reveal = mix(${(H + 5).toFixed(1)}, -5.0, uModel);
    float standing = smoothstep(reveal, reveal + 3.0, vWorld.y);
    float shown = max(standing, vFold) * vShow;
    if (shown < 0.004) discard;
    vec3 eye = normalize(cameraPosition - vWorld);
    float facing = dot(eye, vNormal);
    float front = smoothstep(-0.05, 0.3, facing);

    float lower = step(vUv.y, 0.5);
    float at = mix(mix(vWash.x, vWash.y, vUv.x), mix(vWash.z, vWash.w, vUv.x), lower);
    float since = uWash - at + (noise(vPlace.yz * 2.6) - 0.5) * 0.0035;
    float washed = smoothstep(0.0, 0.0035, since);
    float wet = washed * exp(-max(since, 0.0) * 34.0) * uFlow;

    // Dust: a dull, speckled film that hides the sky.
    float film = 0.72 + 0.34 * noise(vPlace.yz * 1.1 + vSeed * 7.0) + 0.22 * (noise(vPlace.yz * 9.0) - 0.5);
    vec3 dusty = mix(ACCENT * 0.52, vec3(0.42, 0.50, 0.57), 0.62) * film;
    float dustyA = 0.44;
    // Clean: the sky, stronger at a glance, over the glass's own blue.
    vec3 r = reflect(-eye, vNormal);
    // Seen from above, plain glass would hold the street; lifting it a little lets it hold the sky.
    r = normalize(r + vec3(0.0, 0.46, 0.0) + (noise(vPlace.yz * 0.35 + vSeed) - 0.5) * 0.05);
    float glance = 0.55 + 0.45 * pow(1.0 - clamp(facing, 0.0, 1.0), 2.0);
    vec3 clear = sky(r) * glance + ACCENT * 0.26;
    float clearA = 0.78 + 0.16 * glance;
    vec3 c = mix(dusty, clear, washed);
    float a = mix(dustyA, clearA, washed);

    // The water behind the drone: a bright leading edge, then runs of it down the glass.
    float runs = smoothstep(0.50, 0.82, noise(vec2(vPlace.y * 5.0, vPlace.z * 0.9 + uTime * 1.6)));
    c += vec3(0.80, 0.93, 1.0) * wet * (0.22 + 0.62 * runs);
    a = max(a, wet * 0.9);

    // A zone taking its place in the plan.
    float lit = vZone < -0.5 ? 0.0 : vZone < 0.5 ? uZone.x : vZone < 1.5 ? uZone.y : vZone < 2.5 ? uZone.z : uZone.w;
    c = mix(c, SKY * 0.92, lit * 0.42);
    a = mix(a, 0.8, lit * 0.6);

    // The second scan shades where debris has built up, as its band of light passes.
    float per = debrisAt(vPlace.x, vPlace.yz) + (noise(vPlace.yz * 3.2) - 0.5) * 0.26;
    float hot = smoothstep(0.14, 0.62, mix(per, vDebris * 1.2, vFold)) * uDebris * max(smoothstep(uRescanY + 0.6, uRescanY - 0.6, vWorld.y), vFold);
    c = mix(c, AMBER * (0.86 + 0.3 * noise(vPlace.yz * 6.0)), hot);
    a = mix(a, 0.9, hot);

    vec2 e = min(vUv, 1.0 - vUv);
    float edge = 1.0 - smoothstep(0.0, 0.05, min(e.x, e.y * 1.6));
    c = mix(c, mix(SKY, vec3(1.0), 0.25), edge * mix(0.42, 0.18, washed) * (1.0 + lit));
    a = max(a, edge * 0.45);
    float rise = exp(-pow((vWorld.y - reveal - 1.5) * 0.7, 2.0)) * (1.0 - smoothstep(0.98, 1.0, uModel));
    c += SKY * rise * 0.7;
    a *= mix(0.12, 1.0, front);

    // In the record a pane is a plain cell, as the software's map draws it.
    vec3 map = mix(vec3(0.30, 0.37, 0.44), mix(ACCENT, WATER, 0.35 + 0.65 * vUv.y), washed);
    map = mix(map, AMBER, hot);
    c = mix(c, map, vFold);
    a = mix(a, 1.0, vFold);
    vec2 box = abs(vUv - 0.5) - 0.5 + 0.14;
    float corner = length(max(box, 0.0)) - 0.14;
    a *= mix(1.0, 1.0 - smoothstep(-0.02, 0.02, corner), vFold);

    a *= shown;
    gl_FragColor = vec4(c * a, a * mix(0.92, 1.0, vFold));
  }
`;

export const lightVertex = /* glsl */ `
  attribute float aLight;
  varying float vLight; varying vec2 vUv;
  void main() { vLight = aLight; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

/** The scan's curtain: a hot line with a soft skirt of light above and below it. */
export const curtainFragment = /* glsl */ `
  uniform float uOn; varying float vLight; varying vec2 vUv;
  ${PALETTE}
  void main() {
    float y = vUv.y - 0.5;
    float line = exp(-pow(y * 58.0, 2.0)), glow = exp(-pow(y * 9.0, 2.0)), skirt = exp(-pow(y * 2.8, 2.0));
    gl_FragColor = vec4((mix(SKY, vec3(1.0), 0.55) * line * 0.95 + SKY * (glow * 0.26 + skirt * 0.07)) * uOn, 0.0);
  }
`;

/** The fan of light from the drone's scanner to the face it reads. */
export const fanFragment = /* glsl */ `
  uniform float uOn; varying float vLight; varying vec2 vUv;
  ${PALETTE}
  void main() { gl_FragColor = vec4(SKY * (0.04 + vLight * vLight * 0.5) * uOn, 0.0); }
`;

/** The model's frame lines, rising with its glass. */
export const frameVertex = /* glsl */ `
  attribute float aLight; varying float vLight, vY;
  void main() { vLight = aLight; vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
export const frameFragment = /* glsl */ `
  uniform float uModel, uOn; varying float vLight, vY;
  ${PALETTE}
  void main() {
    float reveal = mix(${(H + 5).toFixed(1)}, -5.0, uModel);
    float a = smoothstep(reveal, reveal + 3.0, vY) * vLight * uOn * 0.62;
    if (a < 0.004) discard;
    gl_FragColor = vec4(mix(SKY, vec3(1.0), 0.3) * a, a * 0.8);
  }
`;

/** The planned route, dashed, drawing itself on with a bright head. */
export const routeVertex = /* glsl */ `
  attribute vec2 aRun; varying vec2 vRun;
  void main() { vRun = aRun; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
export const routeFragment = /* glsl */ `
  uniform float uRoute, uOn; varying vec2 vRun;
  ${PALETTE}
  void main() {
    if (vRun.x > uRoute) discard;
    float dash = smoothstep(0.62, 0.55, fract(vRun.x * vRun.y / 1.5));
    float head = exp(-(uRoute - vRun.x) * 42.0);
    float a = (dash * 0.62 + head) * uOn;
    gl_FragColor = vec4(mix(SKY, vec3(1.0), 0.35 + head * 0.6) * a, a * 0.6);
  }
`;

/** The drone, the tether and the spray. */
export const bodyVertex = /* glsl */ `
  attribute vec4 aTone; varying vec4 vTone; varying vec3 vN, vW;
  void main() {
    vTone = aTone; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
export const bodyFragment = /* glsl */ `
  uniform float uOn; varying vec4 vTone; varying vec3 vN, vW;
  ${PALETTE}
  void main() {
    vec3 n = normalize(vN), eye = normalize(cameraPosition - vW);
    float key = dot(n, normalize(vec3(0.35, 0.85, 0.45))) * 0.5 + 0.5;
    float rim = pow(1.0 - max(dot(n, eye), 0.0), 2.6);
    float spec = pow(max(dot(reflect(-eye, n), normalize(vec3(0.35, 0.85, 0.45))), 0.0), 36.0);
    vec3 c = vTone.rgb * mix(0.30, 1.06, key) + SKY * rim * 0.42 + vec3(1.0) * spec * 0.35;
    c = mix(c, vTone.rgb, vTone.a);
    gl_FragColor = vec4(c * uOn, uOn);
  }
`;
export const rotorVertex = /* glsl */ `
  varying vec2 vP;
  void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
export const rotorFragment = /* glsl */ `
  uniform float uOn, uSpin; varying vec2 vP;
  ${PALETTE}
  void main() {
    float r = length(vP) / 0.46;
    if (r > 1.0) discard;
    float a = atan(vP.y, vP.x) + uSpin;
    float blade = pow(abs(cos(a)), 14.0) * 0.28;
    float disc = 0.10 + 0.16 * smoothstep(0.6, 0.98, r) + blade * smoothstep(0.08, 0.25, r);
    float k = disc * smoothstep(1.0, 0.95, r) * uOn;
    gl_FragColor = vec4(SKY * k, k * 0.35);
  }
`;
export const tetherVertex = /* glsl */ `
  attribute float aRun; varying float vRun;
  void main() { vRun = aRun; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }
`;
export const tetherFragment = /* glsl */ `
  uniform float uOn, uTime; varying float vRun;
  ${PALETTE}
  void main() {
    // Power and water, running up the line to the drone.
    float pulse = pow(0.5 + 0.5 * cos((vRun * 3.0 - uTime * 0.8) * 6.28318), 24.0);
    float a = uOn * (0.72 + 0.28 * pulse);
    gl_FragColor = vec4(mix(SKY * 0.82, vec3(1.0), pulse) * a, a);
  }
`;
export const sprayVertex = /* glsl */ `
  attribute vec3 aSeed;
  uniform vec3 uFrom, uTo; uniform float uTime, uPx, uOn, uReach;
  varying float vA;
  void main() {
    float life = fract(aSeed.x + uTime * (1.1 + aSeed.z * 0.5));
    vec3 dir = uTo - uFrom;
    vec3 n = normalize(dir), side = normalize(cross(n, vec3(0.0, 1.0, 0.0)));
    float hit = 0.7;
    float k = min(life / hit, 1.0);
    vec2 spread = (aSeed.yz - 0.5) * k * uReach;
    vec3 p = uFrom + dir * k + vec3(0.0, 1.0, 0.0) * spread.x * 1.15 + side * spread.y * 0.34;
    // Past the glass it turns to a little mist that hangs and falls.
    float after = max(life - hit, 0.0) / (1.0 - hit);
    p += -n * after * (0.25 + aSeed.y * 0.9) * uReach * 0.6 + vec3(0.0, -1.0, 0.0) * after * after * uReach * 0.8 + side * (aSeed.z - 0.5) * after * uReach * 0.9;
    vec4 mv = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vA = uOn * mix(mix(0.85, 0.5, k), 0.0, after) * smoothstep(0.0, 0.05, life);
    gl_PointSize = clamp((0.05 + after * 0.12) * uPx / -mv.z, 1.0, 14.0);
  }
`;
export const sprayFragment = /* glsl */ `
  varying float vA;
  ${PALETTE}
  void main() {
    vec2 q = gl_PointCoord - 0.5; float d = dot(q, q);
    if (d > 0.25) discard;
    float a = vA * smoothstep(0.25, 0.0, d);
    gl_FragColor = vec4(mix(SKY, vec3(1.0), 0.6) * a, a * 0.25);
  }
`;
