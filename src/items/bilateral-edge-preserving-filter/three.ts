/* エッジを残すぼかし=バイラテラルフィルタ(Three.js)
   粒の粗い風景画(空・太陽・山・湖・家・木)を板のシェーダーで描き、左右分割で比べる。
   左右は太陽・家・木の位置まで完全に同じ構図(同じ粒の並び)で、左半分は
   処理前の粗い粒のまま、右半分にだけぼかしを掛ける。
   off=ふつうのガウシアンぼかし(輪郭まで滲む)/ on=色の近い画素だけを平均する
   バイラテラル(面の内側の粒は消え、境目は締まったまま)。強さはループで往復する。 */
import * as THREE from "three";

export const LOOP = 10;

export function createBilateralMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uRadius: { value: 3.0 },
      uRange: { value: 0.16 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOn;
      uniform float uRadius;  // ぼかしの広がり(画素)
      uniform float uRange;   // 色差の許容(これより違う色とは混ぜない)
      varying vec2 vUv;

      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
                   mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }

      // 元の絵: 粒の粗い風景。uv は左右どちらも同じ半分の中の座標(0..1)で、
      // 太陽・家・木・粒の並びまで左右で完全に一致する。面の中はノイズで
      // ざらつき、境目ははっきりしている
      vec3 painting(vec2 uv) {
        float grain = (hash(floor(uv * vec2(192.0, 240.0))) - 0.5) * 0.21;
        float mottle = (noise(uv * 14.0) - 0.5) * 0.04;
        vec3 col;
        float ridge = 0.58 + 0.09 * sin(uv.x * 7.0 + 1.2) + 0.04 * sin(uv.x * 17.0);
        float ridge2 = 0.44 + 0.06 * sin(uv.x * 5.0 + 4.0);
        if (uv.y > ridge) {
          col = mix(vec3(0.98, 0.62, 0.34), vec3(0.24, 0.38, 0.68), smoothstep(ridge, 1.0, uv.y));
          float sun = smoothstep(0.145, 0.138, length((uv - vec2(0.72, 0.81)) * vec2(0.8, 1.0)));
          col = mix(col, vec3(1.0, 0.92, 0.72), sun);
        } else if (uv.y > ridge2) {
          col = vec3(0.30, 0.36, 0.52);              // 遠くの山
          col += smoothstep(0.05, 0.0, ridge - uv.y) * 0.35; // 雪の稜線
        } else if (uv.y > 0.30) {
          col = vec3(0.16, 0.34, 0.30);              // 森の斜面
        } else {
          col = mix(vec3(0.10, 0.30, 0.44), vec3(0.55, 0.62, 0.66), uv.y / 0.30); // 湖
        }
        // 湖畔の家(左右とも中央に同じ1軒)
        float cx = 0.5;
        float houseBody = step(abs(uv.x - cx), 0.17) * step(0.30, uv.y) * step(uv.y, 0.47);
        float roof = step(abs(uv.x - cx), 0.23 - max(uv.y - 0.47, 0.0) * 1.9)
                   * step(0.47, uv.y) * step(uv.y, 0.575);
        float door = step(abs(uv.x - cx), 0.045) * step(0.30, uv.y) * step(uv.y, 0.40);
        float win = step(abs(abs(uv.x - cx) - 0.105), 0.032) * step(0.40, uv.y) * step(uv.y, 0.45);
        col = mix(col, vec3(0.93, 0.88, 0.78), houseBody);
        col = mix(col, vec3(0.78, 0.20, 0.14), roof);
        col = mix(col, vec3(0.25, 0.16, 0.10), door);
        col = mix(col, vec3(0.98, 0.78, 0.30), win);
        // 手前の木の影(家を挟んで左右に1本ずつ)
        for (int i = 0; i < 2; i++) {
          float fx = i == 0 ? 0.11 : 0.89;
          float trunk = step(abs(uv.x - fx), 0.02) * step(uv.y, 0.36);
          float crown = smoothstep(0.135, 0.126, length((uv - vec2(fx, 0.44)) * vec2(0.8, 1.0)));
          col = mix(col, vec3(0.07, 0.13, 0.10), max(trunk, crown));
        }
        return clamp(col + grain + mottle, 0.0, 1.0);
      }

      void main() {
        // 左右で同じ半分の座標を使うので、構図も粒の並びも完全に一致する
        vec2 luv = vec2(fract(vUv.x * 2.0), vUv.y);
        vec3 center = painting(luv);
        vec3 acc = vec3(0.0);
        float wsum = 0.0;
        // 9x9 の近傍。空間重みは共通、on では色差の重みが境目を守る
        for (int j = -4; j <= 4; j++) {
          for (int i = -4; i <= 4; i++) {
            vec2 off = vec2(float(i), float(j));
            vec2 uv = luv + off * uRadius / vec2(768.0, 960.0);
            vec3 c = painting(uv);
            float ws = exp(-dot(off, off) / 12.0);
            float dc = length(c - center);
            float wr = exp(-dc * dc / (2.0 * uRange * uRange));
            float w = ws * mix(1.0, wr, uOn);
            acc += c * w;
            wsum += w;
          }
        }
        vec3 filtered = acc / max(wsum, 1e-4);
        // 左右分割: 左は処理前(粗い粒のまま)、右は処理後。中央に継ぎ目
        vec3 col = vUv.x < 0.5 ? center : filtered;
        col = mix(col, vec3(0.08), step(abs(vUv.x - 0.5), 0.0022));
        gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
      }
    `,
  });
}
