// アトラクターとリペラー(Three.js)
// 粒子を引き寄せる点(アトラクター)と、押しのける点(リペラー)。
// ここでは 300 個の粒子が渦を巻きながら中心へ吸い寄せられ、
// 次に一気に外へ弾き飛ばされて、また元の軌道へ戻る。
// 位置は番号のハッシュと時間だけで決まる解析的な式で、物理シミュレーションはしない。
// 比較用の off は、粒子が格子に並んで止まっている状態。
import * as THREE from "three";
import { TAU, hash1, lerp, smoothstep } from "../../kit/math";

export const LOOP = 6;
/** 粒子の数 */
export const PARTICLES = 300;

export type AttractorState = {
  mode: "引き寄せ" | "中心で渦巻く" | "弾き飛ばす" | "軌道へ戻る" | "格子で静止";
  /** 半径の倍率(1 が元の軌道) */
  radiusScale: number;
};

/** 時刻 t の半径の倍率と状態。0–2s 引き寄せ、2–3s 渦、3–4.5s 反発、4.5–6s 戻る */
export function attractorState(t: number, on: boolean): AttractorState {
  const x = ((t % LOOP) + LOOP) % LOOP;
  if (!on) return { mode: "格子で静止", radiusScale: 1 };
  if (x < 2) return { mode: "引き寄せ", radiusScale: lerp(1, 0.32, smoothstep(0, 2, x)) };
  if (x < 3) return { mode: "中心で渦巻く", radiusScale: 0.32 };
  if (x < 4.5) return { mode: "弾き飛ばす", radiusScale: lerp(0.32, 1.65, smoothstep(3, 4.5, x)) };
  return { mode: "軌道へ戻る", radiusScale: lerp(1.65, 1, smoothstep(4.5, 6, x)) };
}

/** 粒子 i の位置。on = 渦巻いて吸い寄せ・反発 / off = 格子 */
export function particlePos(i: number, t: number, on: boolean): THREE.Vector3 {
  if (!on) {
    const gx = i % 10;
    const gy = Math.floor(i / 10) % 6;
    const gz = Math.floor(i / 60);
    return new THREE.Vector3(-2.25 + gx * 0.5, 0.35 + gy * 0.42, -1.0 + gz * 0.5);
  }
  const phase = (((t % LOOP) + LOOP) % LOOP) / LOOP;
  const seed = hash1(i, 71);
  const seed2 = hash1(i, 72);
  const { radiusScale } = attractorState(t, true);
  const baseR = 0.55 + seed * 1.85;
  const r = baseR * radiusScale;
  // 回転は 2 周/ループ。中心に近いほど速く回る(角速度を半径で割る近似を位相に足す)
  const angle = seed2 * TAU + phase * TAU * 2 + (1 - radiusScale) * 1.6;
  const y = 1.45 + Math.sin(phase * TAU * 3 + seed * TAU) * 0.28 * radiusScale + (seed2 - 0.5) * 0.5;
  return new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r * 0.82);
}
