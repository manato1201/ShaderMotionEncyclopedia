// 油絵風(Three.js)
// 元の絵を「筆の跡」の集まりとして描き直す。升目ごとに 1 本の筆跡を置き、
// 向きは絵の輪郭に沿わせ、毛筋と盛り上がりの明暗を付ける。大きな筆で全体を塗り、
// 色が細かく変わる所にだけ細い筆を重ねる。GLSL タブは同じ考えの最小形。
// uOn を 0 にすると比較の off(元の絵)になる。
import * as THREE from "three";
import { paintDusk, pictureTexture } from "../../kit/scenery";

export const OIL_LOOP = 6;

/** 絵の縦横比(額の板と合わせる) */
const ASPECT = 1.48;

export function createOilPaintingMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uIntensity: { value: 1 },
      uMap: { value: pictureTexture(paintDusk(1480, 1000, { ground: "lake", sun: [0.66, 0.45] }), false) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uOn;
      uniform float uIntensity;  // 筆の大きさと盛り上がりの強さ
      varying vec2 vUv;

      const float TAU = 6.28318530718;
      const vec2 ASPECT = vec2(${ASPECT.toFixed(2)}, 1.0);
      const vec3 LUMA = vec3(0.299, 0.587, 0.114);

      vec4 hash4(vec2 p) {
        vec4 p4 = fract(p.xyxy * vec4(0.1031, 0.1030, 0.0973, 0.1099));
        p4 += dot(p4, p4.wzxy + 33.33);
        return fract((p4.xxyz + p4.yzzw) * p4.zywx);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash4(i).x, hash4(i + vec2(1.0, 0.0)).x, f.x),
                   mix(hash4(i + vec2(0.0, 1.0)).x, hash4(i + vec2(1.0, 1.0)).x, f.x), f.y);
      }
      float lum(vec2 uv) { return dot(textureLod(uMap, uv, 3.0).rgb, LUMA); }

      // 1 段ぶんの筆跡を col の上に重ねる。cells は縦方向の升の数
      void strokes(vec2 uv, float cells, float seed, float mask, inout vec3 col) {
        if (mask <= 0.0) return;
        vec2 grid = uv * ASPECT * cells;
        vec2 id = floor(grid);
        float best = -1.0;
        float cover = 0.0;
        vec3 paint = col;
        vec2 lightDir = normalize(vec2(-0.6 + 0.35 * sin(TAU * uTime / ${OIL_LOOP.toFixed(1)}), 0.75));
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 cell = id + vec2(float(i), float(j));
            vec4 r = hash4(cell + seed);
            vec2 center = cell + r.xy;
            vec2 cuv = center / (ASPECT * cells);
            // 向き: 明るさの勾配に直角(輪郭に沿う)。平らな面はゆるい流れに従う
            vec2 e = 1.2 / (ASPECT * cells);
            vec2 g = vec2(lum(cuv + vec2(e.x, 0.0)) - lum(cuv - vec2(e.x, 0.0)),
                          lum(cuv + vec2(0.0, e.y)) - lum(cuv - vec2(0.0, e.y)));
            float flow = (vnoise(cuv * vec2(3.0, 4.0)) - 0.5) * 2.4;
            vec2 dir = vec2(cos(flow), sin(flow));
            float steep = length(g);
            if (steep > 0.001) {
              vec2 edge = vec2(-g.y, g.x) / steep;
              if (dot(edge, dir) < 0.0) edge = -edge;
              dir = normalize(mix(dir, edge, smoothstep(0.02, 0.14, steep)));
            }
            vec2 nrm = vec2(-dir.y, dir.x);
            vec2 d = grid - center;
            float a = dot(d, dir) / 1.3;
            float b = (dot(d, nrm) + (r.z - 0.5) * 0.35 * a * a) / 0.56;
            // ほつれた縁
            float ragged = (vnoise(vec2(a * 2.0, b * 7.0) + r.xy * 31.0) - 0.5) * 0.5;
            float inside = 1.0 - smoothstep(0.82, 1.02, length(vec2(a * a * a, b)) + ragged);
            float priority = r.w;
            if (inside > 0.05 && priority > best) {
              best = priority;
              cover = inside;
              vec3 c = textureLod(uMap, cuv, log2(1000.0 / cells) - 1.0).rgb;
              c *= 1.0 + (r.z - 0.5) * 0.16;                       // 絵の具の混ざりむら
              c.rb += (vec2(r.x, r.y) - 0.5) * 0.05;
              float bristle = vnoise(vec2(b * 9.0, a * 2.2) + r.xy * 17.0);
              float relief = dot(nrm, lightDir) * b * 0.16 + (bristle - 0.5) * 0.24
                           + pow(max(0.0, 1.0 - abs(b - 0.45 * sign(dot(nrm, lightDir))) * 2.2), 2.0) * 0.07;
              paint = c * (1.0 + relief * clamp(uIntensity, 0.2, 2.0));
            }
          }
        }
        col = mix(col, paint, cover * mask);
      }

      void main() {
        vec3 flat_ = texture2D(uMap, vUv).rgb;
        vec3 col = textureLod(uMap, vUv, 4.0).rgb;
        float size = 0.4 + 0.6 * clamp(uIntensity, 0.2, 2.0);
        // 下塗りの大きな筆 → 中の筆 → 細部だけの細い筆
        strokes(vUv, 22.0 / size, 3.0, 1.0, col);
        strokes(vUv, 46.0 / size, 11.0, 0.92, col);
        float contrast = length(textureLod(uMap, vUv, 1.0).rgb - textureLod(uMap, vUv, 4.0).rgb);
        strokes(vUv, 100.0 / size, 29.0, smoothstep(0.05, 0.16, contrast), col);
        // キャンバスの織り目
        vec2 weave = vUv * ASPECT * 190.0;
        col *= 1.0 + 0.035 * sin(weave.x * TAU) * sin(weave.y * TAU);
        col = mix(flat_, col, uOn);
        gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
      }
    `,
  });
}
