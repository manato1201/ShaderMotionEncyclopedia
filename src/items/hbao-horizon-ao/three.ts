/* 隅に溜まる陰(HBAO)(Three.js)
   深度場を各方向へ辿って地平線角度を求め、遮蔽率を推定する最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

const FRAGMENT = `
uniform float uTime;
uniform float uLoop;
uniform float uOn;
varying vec2 vUv;
float depthAt(vec2 q) {
  float d = 1.0;
  if (q.x < 0.30) d = 0.55;
  if (q.y > 0.68 && q.x > 0.45) d = 0.62;
  float box = length(max(abs(q - vec2(0.72, 0.30)) - vec2(0.16, 0.20), 0.0));
  if (box < 0.001) d = 0.45;
  return d;
}
void main() {
  float ph = fract(uTime / uLoop);
  float radius = 0.16;
  float d0 = depthAt(vUv);
  float occ = 0.0;
  for (int dirI = 0; dirI < 8; dirI++) {
    float ang = float(dirI) / 8.0 * 6.2831853 + ph * 0.4;
    vec2 dir = vec2(cos(ang), sin(ang));
    float horizon = 0.0;
    for (int stepI = 1; stepI <= 6; stepI++) {
      float dist = radius * float(stepI) / 6.0;
      float ds = depthAt(vUv + dir * dist);
      float elev = atan(max(d0 - ds, 0.0) * 1.4, dist);
      horizon = max(horizon, elev);
    }
    occ += sin(horizon);
  }
  occ /= 8.0;
  float ao = uOn > 0.5 ? clamp(1.0 - occ * 1.15, 0.25, 1.0) : 1.0;
  vec3 base = mix(vec3(0.72, 0.68, 0.62), vec3(0.88, 0.85, 0.80), vUv.y);
  if (d0 < 0.6) base *= 0.82;
  gl_FragColor = vec4(base * ao, 1.0);
}
`;

export type HbaoHorizonAo = { group: THREE.Group; update(t: number, on: boolean): void };

export function createHbaoHorizonAo(): HbaoHorizonAo {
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
