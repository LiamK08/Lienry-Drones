import { AddEquation, type BufferGeometry, CustomBlending, DepthTexture, DoubleSide, HalfFloatType, Matrix4, Mesh, NearestFilter, OneFactor, OrthographicCamera, Points, RGBAFormat, Scene, ShaderMaterial, Vector2, Vector3, type WebGLRenderer, WebGLRenderTarget } from "three";
import { dayFragment, dayVertex } from "./light";
import type { P3 } from "./shapes";

/** How many ways each place looks out for its daylight. */
const LOOKS = { full: 72, light: 32 } as const;

export type Day = { picture: WebGLRenderTarget; /** What its numbers are multiplied by. */ gain: number };
/**
 * How much of the sky and of the lit ground each corner of a solid thing sees: looked at from all round, once.
 * `lookouts`: the same corners again, each as one place to look out from; `half`: how far round its middle it reaches.
 */
export async function daylight(renderer: WebGLRenderer, { solid, lookouts, corners, middle, half, shade, toWorld, density }: {
  solid: BufferGeometry; lookouts: BufferGeometry; corners: number; middle: P3; half: number; shade: { vertexShader: string; fragmentShader: string }; toWorld?: string; density: number;
}, stop: AbortSignal): Promise<Day | null> {
  const { extensions } = renderer;
  if (!extensions.has("EXT_color_buffer_float") && !extensions.has("EXT_color_buffer_half_float")) return null;
  const value = <T>(v: T) => ({ value: v });
  const size = new Vector2(256, Math.ceil(corners / 256));
  const day = new WebGLRenderTarget(size.x, size.y, { type: HalfFloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false });
  const fine = half > 30 ? 1024 : 640;
  const view = new WebGLRenderTarget(fine, fine, { depthTexture: new DepthTexture(fine, fine), minFilter: NearestFilter, magFilter: NearestFilter });
  const far = half * 1.73;
  const eye = new OrthographicCamera(-half, half, half, -half, 1, far * 2);
  const at = new Vector3(...middle);
  const uEye = value(new Matrix4());
  const uWay = value(new Vector3());
  const dark = new ShaderMaterial({ side: DoubleSide, uniforms: { uSun: uEye }, ...shade, colorWrite: false });
  const cast = new Mesh(solid, dark);
  const probes = new Points(lookouts, new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, uniforms: { uEye, uWay, uSize: value(size), uDepth: value(view.depthTexture) }, vertexShader: dayVertex(toWorld), fragmentShader: dayFragment }));
  const [outside, inside] = [new Scene(), new Scene()];
  cast.frustumCulled = probes.frustumCulled = false;
  outside.add(cast);
  inside.add(probes);
  const looks = density < 1 ? LOOKS.light : LOOKS.full;
  const clear = renderer.autoClear;
  for (let i = 0; i < looks && !stop.aborted; i++) {
    // Even ways all round, up and down.
    const y = 1 - (2 * i + 1) / looks;
    const flat = Math.sqrt(1 - y * y);
    uWay.value.set(Math.cos(i * 2.399963) * flat, y, Math.sin(i * 2.399963) * flat);
    eye.position.copy(at).addScaledVector(uWay.value, far);
    eye.lookAt(at);
    eye.updateMatrixWorld();
    uEye.value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    renderer.setRenderTarget(view);
    renderer.render(outside, eye);
    renderer.setRenderTarget(day);
    renderer.autoClear = i === 0;
    renderer.render(inside, eye);
    renderer.autoClear = clear;
    renderer.setRenderTarget(null);
    // The page breathes between a few looks and the next.
    if (i % 8 === 7) await new Promise((done) => setTimeout(done, 0));
  }
  lookouts.dispose();
  (probes.material as ShaderMaterial).dispose();
  dark.dispose();
  view.depthTexture?.dispose();
  view.dispose();
  return { picture: day, gain: 4 / looks };
}
