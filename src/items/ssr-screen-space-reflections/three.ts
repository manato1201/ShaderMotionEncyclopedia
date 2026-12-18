/* スクリーンスペース反射(SSR)(Three.js)
   反射方向へ画面内の深度を辿り、当たった場所の色を映り込みにする最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 5;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

const FRAGMENT = `
uniform float uTime;
uniform float uLoop;
uniform float uOn;
varying vec2 vUv;
vec3 sceneColor(vec2 q) {
  vec3 col = mix(vec3(0.05, 0.06, 0.12), vec3(0.12, 0.14, 0.26), q.y);
  for (int k = 0; k < 4; k++) {
    vec2 c = vec2(0.16 + float(k) * 0.23, 0.72);
    float signMask = step(abs(q.x - c.x), 0.075) * step(abs(q.y - c.y), 0.13);
    vec3 neon = k == 0 ? vec3(1.0, 0.30, 0.55) : (k == 1 ? vec3(0.25, 0.85, 1.0) : (k == 2 ? vec3(1.0, 0.75, 0.25) : vec3(0.45, 1.0, 0.55)));
    col = mix(col, neon, signMask);
  }
  return col;
}
float sceneDepth(vec2 q) {
  float d = 1.0;
  for (int k = 0; k < 4; k++) {
    vec2 c = vec2(0.16 + float(k) * 0.23, 0.72);
    if (abs(q.x - c.x) < 0.075 && abs(q.y - c.y) < 0.13) d = 0.55;
  }
  return d;
}
void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = sceneColor(vUv);
  if (vUv.y < 0.42) {
    vec3 floorCol = vec3(0.08, 0.09, 0.14);
    vec3 refl = vec3(0.0);
    float hit = 0.0;
    if (uOn > 0.5) {
      vec2 rayPos = vUv;
      vec2 rayDir = vec2(0.0, 0.035);
      float rayDepth = 0.42 + (0.42 - vUv.y) * 0.9;
      for (int stepI = 0; stepI < 24; stepI++) {
        rayPos += rayDir;
        rayDepth -= 0.028;
        if (rayPos.y > 1.0) break;
        if (rayDepth < sceneDepth(rayPos)) {
          refl = sceneColor(rayPos);
          hit = 1.0;
          break;
        }
      }
    }
    float ripple = 0.85 + 0.15 * sin(vUv.x * 90.0 + ph * 6.2831853);
    col = floorCol + refl * hit * 0.75 * ripple;
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

export type SsrScreenSpaceReflections = { group: THREE.Group; update(t: number, on: boolean): void };

export function createSsrScreenSpaceReflections(): SsrScreenSpaceReflections {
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
