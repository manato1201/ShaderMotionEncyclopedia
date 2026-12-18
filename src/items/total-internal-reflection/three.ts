/* 水中から見た水面(全反射とスネルの窓, Three.js)
   水中から水面を見上げると、臨界角の内側だけに空が見え(スネルの窓)、
   外側では水面が鏡になって水中の景色を映す。 */
import * as THREE from "three";

export const TIR_LOOP = 8;
/** 水の屈折率 */
export const WATER_IOR = 1.33;
/** 臨界角 [deg] */
export const CRITICAL_DEG = Math.asin(1 / WATER_IOR) * 57.2958;

/** 水面の素材。中心の窓は空、周りは鏡(水中の色) */
export function surfaceMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uOn: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOn;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 p = vUv - 0.5;
        // 波で境界が揺れる
        float wobble = sin(atan(p.y, p.x) * 9.0 + uTime * 1.57) * 0.012
                     + sin(length(p) * 60.0 - uTime * 2.36) * 0.006;
        float r = length(p) * 2.0 + wobble;
        // スネルの窓: 半径の内側だけ空と太陽が見える
        float window_ = smoothstep(0.44, 0.39, r);
        vec3 sky = mix(vec3(0.4, 0.66, 0.86), vec3(0.78, 0.9, 0.98), window_);
        float sun = smoothstep(0.16, 0.02, length(p - vec2(-0.1, 0.08)));
        sky += vec3(1.0, 0.9, 0.6) * sun * 0.75;
        // 鏡の側: 水中の岩や海藻の色を映す
        float caustic = pow(hash(floor(vUv * 90.0)), 6.0) * 0.5;
        vec3 mirror = mix(vec3(0.02, 0.16, 0.2), vec3(0.05, 0.32, 0.34), 0.5 + 0.5 * sin(vUv.x * 22.0 + uTime * 0.785));
        mirror += vec3(0.3, 0.6, 0.62) * caustic;
        vec3 col = mix(sky, mix(mirror, sky, window_), uOn);
        // 窓の縁の明るい輪
        col += vec3(0.7, 0.9, 1.0) * smoothstep(0.03, 0.0, abs(r - 0.42)) * 0.55 * uOn;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}
