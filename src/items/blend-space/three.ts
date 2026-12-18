// ブレンドスペース(Three.js)
// 止まる・歩く・走るを速度で混ぜる。速度はループの中で 0 → 最高 → 0 と往復し、
// 重み(三角形の配分)で歩幅・腕の振り・上下動・傾きを補間する。
// off は速度を段階に量子化した切り替え式で、境目で姿勢が跳ぶ。
import { clamp } from "../../kit/math";

/** ループ秒数 */
export const BLEND_SPACE_LOOP = 8;

export type BlendSpaceState = {
  /** 速度(m/s) */
  speed: number;
  /** 重み: 止まる・歩く・走る(合計 1) */
  weights: { idle: number; walk: number; run: number };
  /** 脚の振り幅(ラジアン) */
  legSwing: number;
  /** 腕の振り幅(ラジアン) */
  armSwing: number;
  /** 上下動の大きさ(m) */
  bob: number;
  /** 前傾(ラジアン) */
  lean: number;
  /** 歩行の位相(ラジアン) */
  gaitPhase: number;
  /** 進んだ距離(m)。地面の流れと同期させる */
  distance: number;
};

export function blendSpaceState(
  t: number,
  on: boolean,
  maxSpeed = 3.2,
  blendWidth = 0.9,
): BlendSpaceState {
  const ph = ((t % BLEND_SPACE_LOOP) + BLEND_SPACE_LOOP) % BLEND_SPACE_LOOP / BLEND_SPACE_LOOP;
  const speedN = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
  const speed = speedN * maxSpeed;
  // off: 速度を 3 段階に量子化する(切り替え式)
  const quantized = speedN < 0.28 ? 0 : speedN < 0.72 ? 0.45 : 1;
  const blendN = on ? speedN : quantized;
  // 重み: 歩きを中心に三角形で配る。blendWidth が混ざる範囲の広さ
  const walkCenter = 0.45;
  const wWalk = clamp(1 - Math.abs(blendN - walkCenter) / (blendWidth * 0.62), 0, 1);
  const wRun = clamp((blendN - walkCenter) / (blendWidth * 0.62), 0, 1);
  const wIdle = clamp(1 - wWalk - wRun, 0, 1);
  const sum = wIdle + wWalk + wRun || 1;
  return {
    speed,
    weights: { idle: wIdle / sum, walk: wWalk / sum, run: wRun / sum },
    legSwing: blendN * 0.95,
    armSwing: blendN * 0.85,
    bob: blendN * 0.075,
    lean: blendN * 0.30,
    // 位相は速度が速いほど速く進む(積分の形で書くので t だけで決まる)
    gaitPhase: ph * 8 * Math.PI * 2 - 3.3 * Math.sin(ph * Math.PI * 2),
    // 距離 = 速度の積分(平均速度 maxSpeed/2 × ループ秒数)
    distance: (maxSpeed / 2) * BLEND_SPACE_LOOP * ph
      - (maxSpeed * BLEND_SPACE_LOOP / (Math.PI * 4)) * Math.sin(ph * Math.PI * 2),
  };
}
