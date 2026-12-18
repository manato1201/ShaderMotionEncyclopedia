// 水しぶき(Three.js)
// 石の落下・冠状の膜・水滴 140 個の弾道・波紋を、すべて時刻 t の関数として決める。
// 1 ループ 4 秒: 落下 0–0.7 / 着水と水しぶき 0.7–2.2 / 波紋の余韻 / 石の浮上 3.2–4.0 で頭に戻る。
import * as THREE from "three";
import { clamp, fract, hash1, smoothstep } from "../../kit/math";

export const SPLASH_LOOP = 4;
export const IMPACT_T = 0.7;
export const DROPLETS = 140;
export const GRAVITY = 9.8;

export type SplashState = {
  stoneY: number;
  /** 空中にいる水滴の数 */
  airborne: number;
  /** 水滴の最高到達点(m) */
  maxHeight: number;
  crownScale: number;
  crownOpacity: number;
  rippleRadius: number;
};

/** 水滴 i の初速(方向・速さ・大きさ)。中心ほど速く高く飛ぶ */
export function dropletSeed(i: number): { vx: number; vy: number; vz: number; size: number; delay: number } {
  const ang = hash1(i, 31) * Math.PI * 2;
  const spread = 0.25 + hash1(i, 37) * 0.75;          // 中心からの離れ具合
  const speed = 1.2 + (1 - spread) * 1.4 + hash1(i, 41) * 0.4;
  const tilt = 0.35 + spread * 0.75;                  // 外側の水滴ほど寝た角度で飛ぶ
  return {
    vx: Math.cos(ang) * Math.sin(tilt) * speed,
    vy: Math.cos(tilt) * speed * 1.35,
    vz: Math.sin(ang) * Math.sin(tilt) * speed,
    size: 0.016 + hash1(i, 43) * 0.03,
    delay: hash1(i, 47) * 0.12,
  };
}

/** 時刻 t の石の高さ。落下→沈む→ゆっくり浮上してループの頭に戻る */
export function stoneY(t: number): number {
  const lt = fract(t / SPLASH_LOOP) * SPLASH_LOOP;
  if (lt < IMPACT_T) {
    const u = lt / IMPACT_T;
    return 2.3 - 1.95 * u * u;                        // 加速して落ちる
  }
  if (lt < 3.2) return 0.35 - 0.18 * smoothstep(IMPACT_T, 1.6, lt); // 水中に沈む
  const u = (lt - 3.2) / 0.8;
  return 0.17 + (2.3 - 0.17) * (u * u * (3 - 2 * u)); // 浮上して頭に戻る
}

export function splashState(t: number, on: boolean): SplashState {
  const lt = fract(t / SPLASH_LOOP) * SPLASH_LOOP;
  const dt = lt - IMPACT_T;
  let airborne = 0;
  let maxHeight = 0;
  if (on && dt > 0) {
    for (let i = 0; i < DROPLETS; i++) {
      const s = dropletSeed(i);
      const age = dt - s.delay;
      if (age <= 0) continue;
      const y = 0.35 + s.vy * age - 0.5 * GRAVITY * age * age;
      if (y > 0.35) {
        airborne++;
        maxHeight = Math.max(maxHeight, y - 0.35);
      }
    }
  }
  const crownU = clamp(dt / 0.55);
  return {
    stoneY: stoneY(t),
    airborne,
    maxHeight,
    crownScale: on && dt > 0 ? 0.25 + crownU * 0.85 : 0,
    crownOpacity: on && dt > 0 ? 0.55 * (1 - crownU) * smoothstep(0, 0.06, dt) : 0,
    rippleRadius: on && dt > 0 ? 0.2 + clamp(dt / 2.6) * 1.3 : 0,
  };
}

/** 水滴 i の位置(水面 y=0.35 から飛ぶ)。空中にいなければ null */
export function dropletPos(i: number, t: number): THREE.Vector3 | null {
  const lt = fract(t / SPLASH_LOOP) * SPLASH_LOOP;
  const s = dropletSeed(i);
  const age = lt - IMPACT_T - s.delay;
  if (age <= 0) return null;
  const y = 0.35 + s.vy * age - 0.5 * GRAVITY * age * age;
  if (y < 0.35) return null;
  return new THREE.Vector3(s.vx * age, y, s.vz * age);
}
