/* 明るい所から現れる出現=輝度キー(Three.js)
   絵のテクスチャの輝度をキーにして、しきい値を下げていく。月や灯籠のような明るい所から
   順に現れ、霧、山、松の影が最後に出る。現れる境目は細く発光し、ノイズで少し揺らす。
   on = 明るい所から順に / off = 全体が一様に。どんな絵(写真・ロゴ・UI)にも掛けられる。 */
import * as THREE from "three";

export const LOOP = 10;

export function createLuminanceMaterial(map: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: map },
      uProgress: { value: 0 }, // 0=不在, 1=完全出現
      uOn: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uProgress;
      uniform float uOn;
      varying vec2 vUv;

      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      // 見た目の明るさ(sRGB 相当)で比べる
      float luma(vec3 linear) {
        return dot(pow(linear, vec3(1.0 / 2.2)), vec3(0.2126, 0.7152, 0.0722));
      }

      void main() {
        vec3 col = texture2D(uMap, vUv).rgb;
        float lum = luma(col);
        // しきい値は 1.05 → -0.05。境目が等高線のままにならないよう少し揺らす
        float wobble = (noise(vUv * vec2(26.0, 16.0)) - 0.5) * 0.09
                     + (noise(vUv * vec2(90.0, 56.0)) - 0.5) * 0.04;
        float threshold = mix(1.05, -0.05, uProgress);
        float key = lum + wobble * (1.0 - uProgress);
        float alphaOn = smoothstep(threshold - 0.1, threshold + 0.13, key);
        float ghost = 0.05 * step(0.02, uProgress); // 未出現部にごく薄い下絵を残す
        // off は見た目の明るさが一様に上がるように、線形の値へ直してから混ぜる
        float reveal = mix(pow(uProgress, 2.2), max(alphaOn, ghost), uOn);
        vec3 backdrop = vec3(0.0015, 0.002, 0.006);
        vec3 shown = mix(backdrop, col, reveal);
        // 出たばかりの明るい所はにじむ(粗いミップを足す)
        shown += texture2D(uMap, vUv, 5.0).rgb * alphaOn * 0.12 * uOn * (1.0 - uProgress);
        // 境目の細い発光
        float rim = pow(clamp(1.0 - abs(key - threshold) / 0.075, 0.0, 1.0), 2.0);
        shown += vec3(0.25, 0.5, 1.0) * rim * 0.75 * uOn
               * step(0.02, uProgress) * step(uProgress, 0.98);
        gl_FragColor = vec4(shown, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}
