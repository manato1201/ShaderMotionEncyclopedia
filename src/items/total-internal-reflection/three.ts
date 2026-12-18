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
      // 時刻はループ(8 秒)の整数周期にする
      vec2 waves(vec2 p, float ph) {
        vec2 g = vec2(0.0);
        g += vec2(0.8, 0.6) * cos(dot(p, vec2(0.8, 0.6)) * 3.1 + ph * 2.0);
        g += vec2(-0.5, 0.87) * cos(dot(p, vec2(-0.5, 0.87)) * 5.3 - ph * 3.0) * 0.6;
        g += vec2(0.2, -0.98) * cos(dot(p, vec2(0.2, -0.98)) * 9.7 + ph * 4.0) * 0.35;
        g += vec2(-0.95, -0.3) * cos(dot(p, vec2(-0.95, -0.3)) * 17.0 - ph * 5.0) * 0.2;
        return g;
      }
      void main() {
        float ph = uTime / 8.0 * 6.2831853;
        vec2 world = (vUv - 0.5) * vec2(13.0, 9.0);
        vec2 slope = waves(world, ph);
        vec2 p = vUv - 0.5 + slope * 0.012;
        float r = length(p) * 2.0;
        // スネルの窓: 半径の内側だけ空と太陽と雲が見える
        float window_ = smoothstep(0.43, 0.40, r);
        float cloud = sin(p.x * 23.0 + sin(p.y * 17.0 + ph)) * sin(p.y * 29.0 + sin(p.x * 13.0));
        vec3 sky = mix(vec3(0.16, 0.45, 0.82), vec3(0.62, 0.84, 0.98), smoothstep(0.1, 0.42, r));
        sky = mix(sky, vec3(0.95, 0.97, 1.0), smoothstep(0.25, 0.85, cloud) * 0.7);
        float sun = length(p - vec2(-0.09, 0.07));
        sky += vec3(1.0, 0.88, 0.55) * (smoothstep(0.045, 0.02, sun) + exp(-sun * 16.0) * 0.6);
        // 鏡の側: 深い水の色に、波で伸び縮みする底の景色の映り込み
        vec2 q = world + slope * 0.55;
        float band = sin(q.x * 2.3 + sin(q.y * 1.9) * 1.6) * sin(q.y * 2.7 + sin(q.x * 1.4) * 1.3);
        vec3 mirror = mix(vec3(0.005, 0.07, 0.10), vec3(0.04, 0.26, 0.29), smoothstep(-0.7, 0.8, band));
        float ridge = pow(clamp(1.0 - abs(slope.x + slope.y * 0.7) * 0.7, 0.0, 1.0), 6.0);
        mirror += vec3(0.25, 0.6, 0.62) * ridge * 0.35;
        vec3 col = mix(sky, mix(mirror, sky, window_), uOn);
        // 窓の縁は色が分かれた明るい輪
        vec3 rim = vec3(
          smoothstep(0.022, 0.0, abs(r - 0.428)),
          smoothstep(0.022, 0.0, abs(r - 0.415)),
          smoothstep(0.022, 0.0, abs(r - 0.402)));
        col += rim * 0.45 * uOn;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}
