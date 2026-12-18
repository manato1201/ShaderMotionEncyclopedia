// 溶け合うメタボール・滑らかな和 smin(Three.js)
// 液体金属の玉が 2 つ近づく。on は滑らかな和(smin)で、触れる前から
// 橋が架かって溶け合う。off は通常の和(min)で、触れた所に鋭い稜が残る。
// 形はレイマーチングで距離場をそのまま描く。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 6;
export const K_ON = 0.48;
export type BlobState = { dist: number; k: number; bridged: boolean };
export function blobState(t: number, on: boolean): BlobState {
  const c = 0.5 - 0.5 * Math.cos(phase(t, LOOP) * TAU);
  const half = 1.3 - c * 0.72;
  return { dist: half * 2, k: on ? K_ON : 0, bridged: on && half * 2 < 0.78 + 0.58 + K_ON };
}

const VERT = /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
uniform float uHalf;
uniform float uK;
uniform float uBob;
varying vec3 vW;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / max(k, 1e-4), 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float map(vec3 p) {
  vec3 c1 = vec3(-uHalf, 1.35 + uBob, 0.0);
  vec3 c2 = vec3(uHalf, 1.35 - uBob * 0.7, 0.0);
  float d1 = length(p - c1) - 0.78;
  float d2 = length(p - c2) - 0.58;
  float d = uK > 0.001 ? smin(d1, d2, uK) : min(d1, d2);
  // 小さな雫が上から落ちて合流する
  vec3 c3 = vec3(0.0, 2.55 - abs(uBob) * 1.1, 0.25);
  float d3 = length(p - c3) - 0.3;
  d = uK > 0.001 ? smin(d, d3, uK * 0.8) : min(d, d3);
  return d;
}
vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.002, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)));
}
void main() {
  vec3 ro = cameraPosition;
  vec3 rd = normalize(vW - ro);
  float t = 0.0;
  float hit = -1.0;
  for (int i = 0; i < 80; i++) {
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < 0.0015) { hit = t; break; }
    t += d * 0.85;
    if (t > 14.0) break;
  }
  if (hit < 0.0) discard;
  vec3 p = ro + rd * hit;
  vec3 n = calcNormal(p);
  vec3 L = normalize(vec3(-0.45, 0.8, 0.55));
  vec3 V = normalize(ro - p);
  float diff = max(dot(n, L), 0.0);
  float spec = pow(max(dot(reflect(-L, n), V), 0.0), 60.0);
  float fres = pow(1.0 - max(dot(n, V), 0.0), 3.0);
  vec3 base = mix(vec3(0.05, 0.35, 0.42), vec3(0.35, 0.85, 0.8), diff);
  vec3 col = base * (0.3 + 0.85 * diff) + spec * 0.9 + fres * vec3(0.3, 0.6, 0.65);
  gl_FragColor = vec4(col, 1.0);
}`;

export function createMetaballs() {
  const group = new THREE.Group();
  const uniforms = {
    uHalf: { value: 1.3 },
    uK: { value: K_ON },
    uBob: { value: 0 },
  };
  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 4.2),
    new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true,
    }),
  );
  quad.position.set(0, 1.55, 0);
  group.add(quad);
  return {
    group,
    update(t: number, on: boolean) {
      const c = 0.5 - 0.5 * Math.cos(phase(t, LOOP) * TAU);
      uniforms.uHalf.value = 1.3 - c * 0.72;
      uniforms.uK.value = on ? K_ON : 0;
      uniforms.uBob.value = Math.sin(phase(t, LOOP) * TAU) * 0.16;
    },
  };
}
