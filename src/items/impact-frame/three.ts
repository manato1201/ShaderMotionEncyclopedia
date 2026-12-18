// インパクトフレーム(Three.js)
export const LOOP = 6;
export type ImpactPose = { punch: number; bodyX: number; freeze: boolean; debris: number; ring: number };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
/** 6 秒: 構える 2.2s → 打つ 0.35s → 静止 0.55s(on のみ) → 破片が落ちて戻る */
export function impactPose(t: number, on: boolean): ImpactPose {
  const x = ((t % LOOP) + LOOP) % LOOP;
  const wind = clamp01(x / 2.2);
  const strike = easeOut(clamp01((x - 2.2) / 0.35));
  const freeze = on && x >= 2.55 && x < 3.10;
  const recover = clamp01((x - (on ? 3.10 : 2.55)) / 1.6);
  const punch = x < 2.2 ? -wind * 0.7 : strike * (1 - recover * 0.85);
  return {
    punch,
    bodyX: -0.55 + strike * 0.45 - recover * 0.45 + wind * 0.1 * (x < 2.2 ? 1 : 0),
    freeze,
    debris: easeOut(clamp01((x - (on ? 3.10 : 2.55)) / 1.1)),
    ring: freeze ? clamp01((x - 2.55) / 0.55) : 0,
  };
}
