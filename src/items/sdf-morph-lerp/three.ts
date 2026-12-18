/* 距離場モーフ(溶け合う形)(Three.js)
   球・トーラス・立方体の符号付き距離場を補間し、レイマーチングで描く最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 10;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

const FRAGMENT = `
uniform float uTime;
uniform float uLoop;
uniform float uOn;
varying vec2 vUv;
float sdfScene(vec3 q, float ph, float on) {
  float seg = ph * 3.0;
  float k = fract(seg);
  k = k * k * (3.0 - 2.0 * k);
  float dSphere = length(q) - 0.85;
  vec2 tq = vec2(length(vec2(q.x, q.z)) - 0.72, q.y);
  float dTorus = length(tq) - 0.34;
  vec3 bq = abs(q) - vec3(0.68);
  float dBox = length(max(bq, 0.0)) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
  float dA = seg < 1.0 ? dSphere : (seg < 2.0 ? dTorus : dBox);
  float dB = seg < 1.0 ? dTorus : (seg < 2.0 ? dBox : dSphere);
  return on > 0.5 ? mix(dA, dB, k) : (k < 0.5 ? dA : dB);
}
void main() {
  float ph = fract(uTime / uLoop);
  vec3 ro = vec3(sin(ph * 6.2831853) * 0.7, 0.55, 3.4);
  vec3 rd = normalize(vec3((vUv.x - 0.5) * 1.7, (vUv.y - 0.5) * 1.05, -1.3));
  float t = 0.0;
  float hit = 0.0;
  for (int i = 0; i < 80; i++) {
    float d = sdfScene(ro + rd * t, ph, uOn);
    if (d < 0.0015) { hit = 1.0; break; }
    t += max(d * 0.85, 0.004);
    if (t > 9.0) break;
  }
  vec3 col = mix(vec3(0.10, 0.12, 0.20), vec3(0.35, 0.45, 0.62), vUv.y);
  if (hit > 0.5) {
    vec3 q = ro + rd * t;
    float e = 0.002;
    vec3 grad = vec3(
      sdfScene(q + vec3(e, 0.0, 0.0), ph, uOn) - sdfScene(q - vec3(e, 0.0, 0.0), ph, uOn),
      sdfScene(q + vec3(0.0, e, 0.0), ph, uOn) - sdfScene(q - vec3(0.0, e, 0.0), ph, uOn),
      sdfScene(q + vec3(0.0, 0.0, e), ph, uOn) - sdfScene(q - vec3(0.0, 0.0, e), ph, uOn));
    vec3 nrm = normalize(grad);
    float ndl = max(dot(nrm, normalize(vec3(-0.45, 0.8, 0.55))), 0.0);
    col = vec3(0.85, 0.50, 0.35) * (0.25 + 0.9 * ndl);
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

export type SdfMorphLerp = { group: THREE.Group; update(t: number, on: boolean): void };

export function createSdfMorphLerp(): SdfMorphLerp {
  const group = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uLoop: { value: LOOP }, uOn: { value: 1 } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: FRAGMENT,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.8), mat);
  plane.position.y = 1.1;
  group.add(plane);
  return {
    group,
    update(t, on) {
      mat.uniforms.uTime!.value = t;
      mat.uniforms.uOn!.value = on ? 1 : 0;
    },
  };
}
