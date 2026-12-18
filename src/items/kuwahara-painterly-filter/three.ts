/* 絵画調フィルタ(桑原)(Three.js)
   描き込んだ風景画に、8 方向の扇に分ける一般化桑原フィルタを掛ける。
   各扇の平均と色のばらつきを調べ、ばらつきの小さい扇ほど重くして混ぜる。
   GLSL タブは 4 象限の基本形。uOn を 0 にすると比較の off(元の絵)になる。 */
import * as THREE from "three";
import { paintValley, pictureTexture } from "../../kit/scenery";

export const KUWAHARAPAINTERLYFILTER_LOOP = 4;

export function createKuwaharaPainterlyFilterMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 4 },
      uOn: { value: 1 },
      uRadius: { value: 0.015 }, // 扇の半径(UV の横幅に対して)
      uMap: { value: pictureTexture(paintValley(1280, 800), false) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uLoop;
      uniform float uOn;
      uniform float uRadius;
      varying vec2 vUv;

      const float TAU = 6.28318530718;

      void main() {
        // ゆっくり寄って戻る(整数周期)
        float ph = TAU * uTime / uLoop;
        vec2 uv = 0.5 + (vUv - 0.5) * (0.965 + 0.025 * cos(ph)) + vec2(0.008 * sin(ph), 0.0);
        vec3 original = texture2D(uMap, uv).rgb;
        if (uOn < 0.5) {
          gl_FragColor = vec4(pow(original, vec3(2.2)), 1.0);
          return;
        }
        vec3 mean[8];
        vec3 square[8];
        float weight[8];
        for (int k = 0; k < 8; k++) { mean[k] = vec3(0.0); square[k] = vec3(0.0); weight[k] = 0.0; }
        vec2 step_ = vec2(1.0, 1.6) * uRadius / 6.0;
        for (int y = -6; y <= 6; y++) {
          for (int x = -6; x <= 6; x++) {
            vec2 o = vec2(float(x), float(y)) / 6.0;
            float r2 = dot(o, o);
            if (r2 > 1.05) continue;
            vec3 c = textureLod(uMap, uv + vec2(float(x), float(y)) * step_, 0.0).rgb;
            float g = exp(-2.2 * r2);
            if (x == 0 && y == 0) {
              for (int k = 0; k < 8; k++) { mean[k] += c * 0.125; square[k] += c * c * 0.125; weight[k] += 0.125; }
              continue;
            }
            // 隣り合う 2 つの扇に割り振ると、境目が目立たない
            float s = mod(atan(o.y, o.x) / TAU * 8.0, 8.0);
            int a = int(floor(s));
            int b = (a + 1) % 8;
            float f = smoothstep(0.0, 1.0, fract(s));
            mean[a] += c * g * (1.0 - f);
            square[a] += c * c * g * (1.0 - f);
            weight[a] += g * (1.0 - f);
            mean[b] += c * g * f;
            square[b] += c * c * g * f;
            weight[b] += g * f;
          }
        }
        vec3 sum = vec3(0.0);
        float total = 0.0;
        for (int k = 0; k < 8; k++) {
          vec3 m = mean[k] / weight[k];
          vec3 v = abs(square[k] / weight[k] - m * m);
          float w = 1.0 / (1.0 + pow(sqrt(v.r + v.g + v.b) * 12.0, 8.0)) + 1e-5;
          sum += m * w;
          total += w;
        }
        vec3 col = sum / total;
        // 絵の具らしく彩度を少し上げる
        col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, 1.14);
        gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
      }
    `,
  });
}
