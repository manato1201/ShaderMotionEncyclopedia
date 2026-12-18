/* 行ごとに過去を映すスリットスキャン(Three.js)
   道路を走る車の映像。on では画面を水平8帯に分け、帯ごとに段階的に過去の時刻を
   表示するため、車体・屋根・車輪・街灯・ビルの窓が帯の境界で段差になってずれる。
   off は全行が同じ時刻のふつうの映像。車は左右に往復してループが閉じる。 */
import * as THREE from "three";

export const LOOP = 10;

export function createSlitScanMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uDelay: { value: 2.2 }, // 画面の上から下までの時間のずれ(秒)
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOn;
      uniform float uDelay;
      varying vec2 vUv;

      float sdRoundBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }

      // 時刻 tt の絵: 空・山・道路・柱・走る車
      vec3 frame(vec2 uv, float tt) {
        vec3 col = mix(vec3(0.85, 0.72, 0.55), vec3(0.42, 0.62, 0.85), smoothstep(0.42, 1.0, uv.y));
        float ridge = 0.52 + 0.06 * sin(uv.x * 11.0 + 2.0);
        col = mix(col, vec3(0.30, 0.38, 0.48), smoothstep(ridge, ridge - 0.01, uv.y) * step(0.40, uv.y));
        // 道路
        col = mix(col, vec3(0.16, 0.16, 0.18), step(uv.y, 0.40));
        float lane = step(abs(uv.y - 0.20), 0.012) * step(0.5, fract(uv.x * 9.0 - tt * 0.9));
        col = mix(col, vec3(0.95, 0.9, 0.75), lane);
        // ビル群(窓の格子が帯ごとの段差を読みやすくする)
        float bld = step(0.46, uv.y) * step(uv.y, 0.88)
          * step(0.30, fract(uv.x * 5.0 - tt * 0.18));
        col = mix(col, vec3(0.22, 0.27, 0.38), bld);
        float win = bld * step(0.55, fract(uv.x * 40.0 - tt * 1.44))
          * step(0.45, fract(uv.y * 16.0));
        col = mix(col, vec3(1.0, 0.82, 0.5), win * 0.85);
        // 街灯の柱(流れる背景)
        float poleX = fract(uv.x * 3.0 - tt * 0.30);
        float pole = step(abs(poleX - 0.5), 0.026) * step(0.40, uv.y) * step(uv.y, 0.78);
        col = mix(col, vec3(0.12, 0.13, 0.16), pole);
        float lamp = smoothstep(0.035, 0.03, length((vec2(poleX, uv.y) - vec2(0.5, 0.80)) * vec2(0.55, 1.0)));
        col = mix(col, vec3(1.0, 0.85, 0.55), lamp);

        // 車: 左右に往復する(10 秒で 2 往復。速いほど行ごとのずれが伸びになる)
        float ph = fract(tt / ${LOOP}.0);
        float cx = 0.5 + sin(ph * 12.56636) * 0.32;
        float dir = cos(ph * 12.56636) >= 0.0 ? 1.0 : -1.0;
        vec2 p = vec2((uv.x - cx) * dir, uv.y);
        // 車体と屋根
        float body = sdRoundBox(p - vec2(0.0, 0.30), vec2(0.20, 0.065), 0.04);
        float cabin = sdRoundBox(p - vec2(-0.015, 0.40), vec2(0.11, 0.052), 0.035);
        float window_ = sdRoundBox(p - vec2(-0.015, 0.405), vec2(0.095, 0.038), 0.02);
        col = mix(col, vec3(0.85, 0.22, 0.18), smoothstep(0.004, -0.004, body));
        col = mix(col, vec3(0.75, 0.18, 0.15), smoothstep(0.004, -0.004, cabin));
        col = mix(col, vec3(0.65, 0.85, 0.95), smoothstep(0.004, -0.004, window_));
        // 車輪(回転するスポーク)
        for (int i = 0; i < 2; i++) {
          vec2 wc = vec2(i == 0 ? -0.105 : 0.105, 0.245);
          float d = length(p - wc);
          col = mix(col, vec3(0.08), smoothstep(0.052, 0.048, d));
          float ang = atan(p.y - wc.y, p.x - wc.x) + tt * 9.0 * dir;
          float spoke = step(0.75, abs(sin(ang * 3.0))) * step(d, 0.036);
          col = mix(col, vec3(0.85), spoke);
        }
        // ヘッドライト
        float hl = smoothstep(0.028, 0.02, length(p - vec2(0.175, 0.315)));
        col = mix(col, vec3(1.0, 0.95, 0.75), hl);
        return col;
      }

      void main() {
        // 水平8帯ごとに過去を表示: 帯の中は同じ時刻、境界で時刻が跳ぶ
        float band = floor(vUv.y * 8.0) / 8.0;
        float rowDelay = (1.0 - band) * uDelay * uOn;
        vec3 col = frame(vUv, uTime - rowDelay);
        // 帯の境界の継ぎ目と、帯ごとのわずかな明暗差で段差を際立たせる
        float seam = step(fract(vUv.y * 8.0), 0.05) * uOn;
        col *= 1.0 - seam * 0.5;
        col *= 1.0 + (mod(floor(vUv.y * 8.0), 2.0) - 0.5) * 0.07 * uOn;
        gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
      }
    `,
  });
}
