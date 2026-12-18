/* 明るい所から現れる出現=輝度キー(Three.js)
   大きな満月を背にした人物の絵を板のシェーダーで描く。on では絵の明るい所
   (月・顔・帯・ランタン・月明かりの地面)から順に現れ、暗い所は背景の闇に
   溶けて消える。月と重なった人物の上半身はシルエットとして読め、月の縁を
   越えた腕や暗部の脚は消える途中状態になる。境目は発光する。
   off は全体が一様に現れる。出現と消失をループで往復する。 */
import * as THREE from "three";

export const LOOP = 10;

export function createLuminanceMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uProgress: { value: 0 },
      uOn: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uProgress; // 0=不在, 1=完全出現
      uniform float uOn;
      varying vec2 vUv;

      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      // 線分までの距離(p は縦横比を直した座標)
      float segDist(vec2 p, vec2 a, vec2 b) {
        vec2 pa = p - a, ba = b - a;
        float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
        return length(pa - ba * h);
      }

      // 満月を背にした人物: 月・顔・帯・ランタンが明部、髪・ドレス・脚が暗部
      vec3 painting(vec2 uv) {
        vec2 p = vec2(uv.x * 1.6, uv.y);
        // 夜空(地平線側がやや明るい)
        vec3 col = mix(vec3(0.16, 0.24, 0.42), vec3(0.05, 0.08, 0.20),
                       smoothstep(0.15, 0.95, uv.y));
        vec2 sp = floor(uv * vec2(220.0, 140.0));
        col += step(0.992, hash(sp)) * smoothstep(0.5, 0.9, uv.y) * 0.85;
        // 大きな満月(人物の上半身と重なる明部)
        vec2 moonC = vec2(0.64, 0.60);
        float moonD = length(p - moonC);
        col += vec3(0.35, 0.36, 0.42) * exp(-moonD * 3.2) * 0.55;
        float moon = smoothstep(0.365, 0.355, moonD);
        vec3 moonCol = vec3(1.0, 0.96, 0.86);
        moonCol *= 0.96 + 0.04 * hash(floor(p * 40.0));   // 月面のまだら
        col = mix(col, moonCol, moon);
        // 丘と地面
        float hill = 0.20 + 0.045 * sin(uv.x * 9.0 + 0.7);
        col = mix(col, vec3(0.04, 0.07, 0.13), step(uv.y, hill));
        // 月明かりの地面(明るい楕円。脚と猫がその上にシルエットになる)
        float pool = length((uv - vec2(0.40, 0.09)) / vec2(0.27, 0.06));
        col = mix(col, vec3(0.52, 0.60, 0.72), smoothstep(1.0, 0.82, pool) * 0.9);

        vec3 dark = vec3(0.07, 0.05, 0.09);       // 髪・靴・猫
        vec3 dress = vec3(0.42, 0.10, 0.16);      // ドレス(暗部)
        vec3 skin = vec3(0.92, 0.72, 0.55);       // 顔と腕(明部)
        // 髪(頭の後ろと両脇へ落ちる)
        float hair = smoothstep(0.09, 0.082, length(p - vec2(0.64, 0.785)));
        hair = max(hair, smoothstep(0.04, 0.034, segDist(p, vec2(0.555, 0.77), vec2(0.53, 0.56))));
        hair = max(hair, smoothstep(0.04, 0.034, segDist(p, vec2(0.725, 0.77), vec2(0.75, 0.56))));
        col = mix(col, dark, hair);
        // 脚(ドレスの裾から月明かりの地面へ)
        float legs = smoothstep(0.03, 0.024, segDist(p, vec2(0.59, 0.18), vec2(0.575, 0.045)));
        legs = max(legs, smoothstep(0.03, 0.024, segDist(p, vec2(0.69, 0.18), vec2(0.72, 0.045))));
        col = mix(col, vec3(0.16, 0.12, 0.16), legs);
        float shoes = smoothstep(0.045, 0.04, length((uv - vec2(0.355, 0.035)) / vec2(1.0, 0.45)));
        shoes = max(shoes, smoothstep(0.045, 0.04, length((uv - vec2(0.455, 0.035)) / vec2(1.0, 0.45))));
        col = mix(col, dark, shoes);
        // ドレス(裾が広がる台形)と金の帯
        float hw = mix(0.165, 0.058, clamp((uv.y - 0.16) / 0.38, 0.0, 1.0));
        float dressShape = step(abs(uv.x - 0.40), hw) * step(0.16, uv.y) * step(uv.y, 0.54);
        col = mix(col, dress, dressShape);
        float sash = step(abs(uv.x - 0.40), 0.062) * step(0.50, uv.y) * step(uv.y, 0.545);
        col = mix(col, vec3(0.95, 0.70, 0.25), sash);
        // 肩と胸元
        float chest = step(abs(uv.x - 0.40), 0.085) * step(0.545, uv.y) * step(uv.y, 0.63);
        col = mix(col, dress, chest);
        // 右腕: 月の縁を越えて高く上げる(越えた先は暗部で消える)
        float armR = smoothstep(0.027, 0.022, segDist(p, vec2(0.745, 0.63), vec2(1.06, 0.85)));
        col = mix(col, skin, armR);
        float sleeveR = smoothstep(0.04, 0.034, segDist(p, vec2(0.735, 0.625), vec2(0.88, 0.725)));
        col = mix(col, dress, sleeveR);
        col = mix(col, skin, smoothstep(0.04, 0.034, length(p - vec2(1.06, 0.85))));
        // 左腕: ランタンへ下ろす
        float armL = smoothstep(0.027, 0.022, segDist(p, vec2(0.535, 0.63), vec2(0.35, 0.40)));
        col = mix(col, skin, armL);
        float sleeveL = smoothstep(0.04, 0.034, segDist(p, vec2(0.545, 0.625), vec2(0.45, 0.53)));
        col = mix(col, dress, sleeveL);
        // 顔(明部)と髪の上部
        col = mix(col, skin, smoothstep(0.078, 0.072, length(p - vec2(0.64, 0.74))));
        float hairTop = smoothstep(0.088, 0.082, length(p - vec2(0.64, 0.815)))
                      * step(0.78, uv.y);
        col = mix(col, dark, hairTop);
        // 目と口(暗部なので顔の上に闇の点として残る)
        float eyes = smoothstep(0.011, 0.008, length(p - vec2(0.605, 0.735)));
        eyes = max(eyes, smoothstep(0.011, 0.008, length(p - vec2(0.675, 0.735))));
        eyes = max(eyes, smoothstep(0.009, 0.006, length((p - vec2(0.64, 0.70)) * vec2(1.0, 1.8))));
        col = mix(col, dark, eyes);
        // ランタン(月の外にある明部。先に現れる)
        vec2 lant = vec2(0.35, 0.315);
        col += vec3(0.9, 0.6, 0.25) * exp(-length(p - lant) * 12.0) * 0.35;
        float lantFrame = step(abs(uv.x - 0.22), 0.026) * step(0.27, uv.y) * step(uv.y, 0.36);
        col = mix(col, vec3(0.30, 0.18, 0.10), lantFrame);
        float lantCore = smoothstep(0.04, 0.035, length(p - lant));
        col = mix(col, vec3(1.2, 0.85, 0.4), lantCore);
        // 足元の猫(月明かりの地面の上のシルエット)
        float cat = smoothstep(0.045, 0.04, length((uv - vec2(0.555, 0.06)) / vec2(1.0, 0.62)));
        cat = max(cat, smoothstep(0.03, 0.026, length(p - vec2(0.945, 0.11))));
        cat = max(cat, smoothstep(0.015, 0.011, segDist(p, vec2(0.93, 0.125), vec2(0.922, 0.168))));
        cat = max(cat, smoothstep(0.015, 0.011, segDist(p, vec2(0.962, 0.125), vec2(0.97, 0.168))));
        cat = max(cat, smoothstep(0.013, 0.009, segDist(p, vec2(0.97, 0.045), vec2(1.05, 0.135))));
        col = mix(col, dark, cat);
        return col;
      }

      void main() {
        vec3 col = painting(vUv);
        float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
        // on: 輝度の高い所から現れる。しきい値が 1.05→-0.05 と下がる
        float threshold = mix(1.05, -0.05, uProgress);
        float alphaOn = smoothstep(threshold - 0.06, threshold + 0.04, lum);
        // 未出現部は背景の闇に溶ける(ごく薄い下絵だけ残す)。
        // 月と重なった暗部は闇のシルエットとして月の上に残り、
        // 月の外の暗部は闇と同化して消える
        float ghost = 0.05 * step(0.02, uProgress);
        float reveal = mix(uProgress, max(alphaOn, ghost), uOn);
        vec3 backdrop = vec3(0.015, 0.02, 0.045);
        vec3 shown = mix(backdrop, col, reveal);
        // 出現の境目は発光し、月の縁や月明かりの縁など輝度しきい値の
        // 境界線をなぞる
        float rim = pow(clamp(1.0 - abs(lum - threshold) / 0.22, 0.0, 1.0), 3.0);
        shown += vec3(0.5, 0.75, 1.0) * rim * 1.2 * uOn
               * step(0.02, uProgress) * step(uProgress, 0.98);
        gl_FragColor = vec4(pow(clamp(shown, 0.0, 1.0), vec3(2.2)), 1.0);
      }
    `,
  });
}
