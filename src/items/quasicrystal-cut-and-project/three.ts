/* 準結晶タイル(10回対称の模様)(Three.js)
   芯の計算: 5方向の余弦波の重ね合わせによる準結晶模様。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 10;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type QuasicrystalCutAndProject = { group: THREE.Group; update(t: number, on: boolean): void };

const FRAGMENT = `
uniform float uTime;
uniform float uLoop;
uniform float uOn;
varying vec2 vUv;
void main() {
  vec2 p = (vUv - 0.5) * vec2(7.1, 4.0);
  float ph = fract(uTime / uLoop);
  float sum = 0.0;
  for (int i = 0; i < 5; i++) {
    float a = float(i) * 6.28318530718 / 5.0;
    sum += cos(dot(p, vec2(cos(a), sin(a))) * 4.0 - ph * 6.28318530718);
  }
  float quasi = 0.5 + 0.5 * sum / 5.0;
  float grid = 0.5 + 0.25 * (cos(p.x * 4.0 - ph * 6.28318530718) + cos(p.y * 4.0 - ph * 6.28318530718));
  float v = mix(grid, quasi, uOn);
  vec3 col = mix(vec3(0.10, 0.14, 0.28), vec3(0.85, 0.72, 0.42), smoothstep(0.35, 0.85, v));
  col = mix(col, vec3(0.95, 0.92, 0.85), smoothstep(0.86, 0.97, v));
  gl_FragColor = vec4(col, 1.0);
}
`;

export function createQuasicrystalCutAndProject(): QuasicrystalCutAndProject {
  const group = new THREE.Group();
  const uniforms = { uTime: { value: 0 }, uLoop: { value: LOOP }, uOn: { value: 1 } };
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 3.85),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: FRAGMENT,
    }),
  );
  panel.position.y = 1.95;
  group.add(panel);
  return {
    group,
    update(t, on) {
      uniforms.uTime.value = t;
      uniforms.uOn.value = on ? 1 : 0;
    },
  };
}
