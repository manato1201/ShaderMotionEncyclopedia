// 水彩画風(Three.js)
// 元の絵を紙の上の水彩として描き直す: 輪郭のにじみ、水を多く含んだ所のぼけ、
// 色の段階、縁に溜まる顔料、濃さのむら、紙の目に沈む粒、塗り残した紙の余白。
// GLSL タブは同じ考えの最小形。uOn を 0 にすると比較の off(元の絵)になる。
import * as THREE from "three";
import { canvas, paintValley, pictureTexture } from "../../kit/scenery";

/** ループ秒数 */
export const LOOP = 8;

/** 紙の板と同じ縦横比(1.42)に切り抜く */
function subjectTexture(): THREE.CanvasTexture {
  const [out, c] = canvas(1420, 1000);
  c.drawImage(paintValley(1600, 1000), 90, 0, 1420, 1000, 0, 0, 1420, 1000);
  return pictureTexture(out, false);
}

export function createMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uMap: { value: subjectTexture() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uOn;
      uniform float uAmount;  // 効果の強さ
      varying vec2 vUv;

      const float TAU = 6.28318530718;
      const vec2 ASPECT = vec2(1.42, 1.0);
      const vec3 LUMA = vec3(0.299, 0.587, 0.114);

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
      float fbm(vec2 p) {
        return noise(p) * 0.55 + noise(p * 2.13 + 7.3) * 0.3 + noise(p * 4.37 + 3.1) * 0.15;
      }

      void main() {
        vec3 flat_ = texture2D(uMap, vUv).rgb;
        vec2 p = vUv * ASPECT;
        float amt = uAmount;
        // にじみ: 大きなうねりと細かい毛羽立ちで読む場所をずらす
        vec2 bleed = vec2(fbm(p * 11.0), fbm(p * 11.0 + 19.0)) - 0.5;
        bleed += (vec2(noise(p * 70.0), noise(p * 70.0 + 5.0)) - 0.5) * 0.35;
        vec2 uv = vUv + bleed * 0.022 * amt;
        vec3 col = textureLod(uMap, uv, 1.6).rgb;
        // 水を多く置いた所は、色が広がって形がゆるむ
        float wet = smoothstep(0.48, 0.72, fbm(p * 3.2 + 4.0));
        col = mix(col, textureLod(uMap, uv + bleed * 0.03, 3.6).rgb, wet * 0.75);
        // 色を数段の面にまとめる
        float l = dot(col, LUMA);
        float q = (floor(l * 6.0) + smoothstep(0.25, 0.75, fract(l * 6.0))) / 6.0 + 0.05;
        col *= clamp(q / max(l, 0.05), 0.8, 1.25);
        // 面の縁に顔料が溜まる
        float edge = length(textureLod(uMap, uv, 1.0).rgb - textureLod(uMap, uv, 3.4).rgb);
        col = pow(clamp(col, 0.0, 1.0), vec3(1.0 + smoothstep(0.04, 0.24, edge) * 0.9 * amt));
        // 濃さのむら
        float density = 1.0 + (fbm(p * 5.0 + 2.0) - 0.5) * 1.1 * amt;
        col -= (col - col * col) * (density - 1.0);
        col = mix(col, vec3(0.97, 0.95, 0.9), 0.1);
        // 紙の目の谷に顔料の粒が沈む
        float tooth = noise(p * 260.0) * 0.6 + noise(p * 120.0 + 9.0) * 0.4;
        col -= (col - col * col) * (tooth - 0.5) * 0.85 * amt;
        // 塗り残した余白と、乾きぎわの濃い縁
        float inset = min(min(p.x, ASPECT.x - p.x), min(p.y, 1.0 - p.y));
        float rim = inset - 0.05 - (fbm(p * 13.0) - 0.5) * 0.07 - (noise(p * 80.0) - 0.5) * 0.012;
        col -= (col - col * col) * (1.0 - smoothstep(0.0, 0.03, rim)) * 0.55;
        vec3 paper = vec3(0.955, 0.935, 0.885) * (1.0 + (tooth - 0.5) * 0.09);
        col = mix(paper, col, smoothstep(0.0, 0.004, rim));
        // 乾いていく紙のわずかな照り
        col *= 1.0 + 0.012 * sin(TAU * uTime / ${LOOP.toFixed(1)} + p.x * 3.0);
        col = mix(flat_, col, uOn);
        gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
      }
    `,
  });
}
