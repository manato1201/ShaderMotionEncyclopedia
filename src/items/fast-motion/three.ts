// ファストモーション(Three.js)
// 時間の流れを速める。走り手・時計・景色の全部に同じ倍率を掛けるので、
// 「動きが速い」のではなく「時間そのものが速い」と伝わる。
import { clamp } from "../../kit/math";

/** ループ秒数 */
export const FAST_MOTION_LOOP = 6;

export type FastMotionState = {
  /** 速さの倍率 */
  scale: number;
  /** 歩行の位相(ラジアン) */
  gaitPhase: number;
  /** 時計の分針の角度(ラジアン) */
  minuteAngle: number;
  /** 時計の時針の角度(ラジアン) */
  hourAngle: number;
  /** 景色が流れた距離(m) */
  distance: number;
  /** 1 秒あたりの歩数 */
  stepsPerSecond: number;
};

export function fastMotionState(
  t: number,
  on: boolean,
  speedScale = 4,
): FastMotionState {
  const ph = ((t % FAST_MOTION_LOOP) + FAST_MOTION_LOOP) % FAST_MOTION_LOOP / FAST_MOTION_LOOP;
  const scale = on ? clamp(speedScale, 1, 8) : 1;
  // 通常時はループで 3 歩行周期(=6歩、1歩/秒)。倍率を掛けても整数周期のまま
  const cycles = 3 * scale;
  return {
    scale,
    gaitPhase: ph * Math.PI * 2 * cycles,
    minuteAngle: -ph * Math.PI * 2 * scale,
    hourAngle: -ph * Math.PI * 2 * scale / 12,
    distance: ph * 9 * scale,
    stepsPerSecond: (cycles * 2) / FAST_MOTION_LOOP,
  };
}
