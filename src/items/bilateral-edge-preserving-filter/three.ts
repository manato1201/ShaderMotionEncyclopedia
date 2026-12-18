/* エッジを残すぼかし=バイラテラルフィルタ(Three.js)
   風景画(雲・太陽・山・湖・家・木・花畑)に粒を足して板のシェーダーで処理し、左右分割で比べる。
   左右は太陽・家・木の位置まで完全に同じ構図(同じ粒の並び)で、左半分は
   処理前の粗い粒のまま、右半分にだけぼかしを掛ける。
   off=ふつうのガウシアンぼかし(輪郭まで滲む)/ on=色の近い画素だけを平均する
   バイラテラル(面の内側の粒は消え、境目は締まったまま)。強さはループで往復する。 */
import * as THREE from "three";
import { canvas, paintValley, pictureTexture } from "../../kit/scenery";

export const LOOP = 10;

/** 風景のうち、家と針葉樹と太陽が入る 4:5 の切り抜き。比較は見た目の値で行う */
function subjectTexture(): THREE.CanvasTexture {
  const [out, c] = canvas(640, 800);
  c.drawImage(paintValley(1600, 1000), 700, 0, 800, 1000, 0, 0, 640, 800);
  return pictureTexture(out, false);
}

export function createBilateralMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uRadius: { value: 3.0 },
      uRange: { value: 0.16 },
      uMap: { value: subjectTexture() },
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
      uniform sampler2D uMap; // 元の絵
      varying vec2 vUv;

      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      // 元の絵に粒を足す。uv は左右どちらも同じ半分の中の座標(0..1)で、
      // 構図と粒の並びまで左右で完全に一致する
      vec3 painting(vec2 uv) {
        float grain = (hash(floor(uv * vec2(192.0, 240.0))) - 0.5) * 0.21;
        return clamp(texture2D(uMap, uv).rgb + grain, 0.0, 1.0);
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
