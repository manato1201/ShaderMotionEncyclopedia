/* スピードランプ(Three.js)
   再生倍率を途中で切り替える。見せ場の手前で滑らかにスローへ落とし、
   過ぎたら速く戻すと、速さの変化自体が演出になる。 */
import { lerp, smoothstep } from "../../kit/math";

export const RAMP_LOOP = 6;
/** スロー区間の倍率 */
export const SLOW_RATE = 0.16;

/** 時刻 t での再生倍率(on のとき)。中央の見せ場で落ちる */
export function rateAt(t: number, on: boolean): number {
  if (!on) return 1;
  const dip = smoothstep(1.7, 2.5, t) * (1 - smoothstep(3.9, 4.7, t));
  return lerp(1, SLOW_RATE, dip);
}

/** 倍率を積分した物語時間。数値積分で決定的に求める */
export function storyTime(t: number, on: boolean): number {
  const steps = 240;
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    sum += rateAt((t * (i + 0.5)) / steps, on);
  }
  return (sum / steps) * t;
}

