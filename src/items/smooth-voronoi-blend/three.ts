/* 溶け合うセル模様(スムーズボロノイ)(Three.js)
   芯の計算: 距離による重み付けでセルの境界を溶かす。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type SmoothVoronoiBlend = { group: THREE.Group; update(t: number, on: boolean): void };

const FRAGMENT = `
uniform float uTime;
uniform float uLoop;
uniform float uOn;
varying vec2 vUv;
float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 p = (vUv - 0.5) * vec2(1.78, 1.0);
  float ph = fract(uTime / uLoop);
  vec2 gp = p * 3.2 + vec2(0.0, ph * 0.5);
  vec2 cell = floor(gp);
  float best = 10.0;
  vec3 hardCol = vec3(0.0);
  vec3 sumCol = vec3(0.0);
  float sumW = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 c = cell + vec2(float(i), float(j));
      vec2 seed = c + vec2(hash21(c), hash21(c + 23.0));
      float d = length(gp - seed);
      vec3 tint = mix(vec3(0.30, 0.55, 0.75), vec3(0.92, 0.68, 0.38), hash21(c + 5.0));
      float w = exp(-7.0 * d);
      sumCol += tint * w;
      sumW += w;
      if (d < best) { best = d; hardCol = tint; }
    }
  }
  vec3 col = mix(hardCol, sumCol / sumW, uOn);
  gl_FragColor = vec4(col * (0.82 + 0.18 * vUv.y), 1.0);
}
`;

export function createSmoothVoronoiBlend(): SmoothVoronoiBlend {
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
