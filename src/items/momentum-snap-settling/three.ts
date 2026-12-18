/* 慣性スクロールとスナップ(Three.js)
   指で弾いた勢い(初速)が摩擦で減衰しながら進み、止まる直前に
   きりのよい位置(カードの中心)へ吸着する。 */
import { clamp, ease } from "../../kit/math";

export const SNAP_LOOP = 8;
/** カードの間隔(刻み) */
export const PITCH = 1.72;
/** 弾いたときの初速 [単位/s] */
export const FLICK_VELOCITY = 4.6;
/** 摩擦の減衰率 [1/s] */
export const FRICTION = 1.9;

/**
 * 弾いてから u 秒後のスクロール量と速度。
 * on では減衰の終わりに最も近い刻みへ吸着し、off では離れた場所で止まる。
 */
export function scrollAt(u: number, on: boolean): { offset: number; velocity: number; snapped: boolean } {
  if (u <= 0) return { offset: 0, velocity: 0, snapped: false };
  // 指数減衰: 進む距離は v0/μ に漸近する
  const travel = (FLICK_VELOCITY / FRICTION) * (1 - Math.exp(-FRICTION * u));
  const velocity = FLICK_VELOCITY * Math.exp(-FRICTION * u);
  if (!on) return { offset: travel, velocity, snapped: false };
  const rest = FLICK_VELOCITY / FRICTION;
  const snapTarget = Math.round(rest / PITCH) * PITCH;
  // 速度が落ちてから吸着へ寄せる
  const k = ease.outCubic(clamp((u - 0.85) / 0.75));
  return { offset: travel + (snapTarget - rest) * k, velocity: velocity * (1 - k), snapped: k >= 1 };
}
