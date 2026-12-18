/* 着地の衝撃吸収(Three.js)
   落下・沈み込み・復帰の位相と膝の曲げ(最大118°)の芯。デモの人物と台は demo.ts が組む。 */

export const LOOP = 6;
export const PLATFORM_HEIGHT = 1.56;
export const KNEE_MAX_DEG = 118;

export type LandingState = { footY: number; crouch: number; kneeDeg: number };

/** 1回の跳び降り u(0..1)。on は深く沈み込んで吸収し、off は硬く跳ね返る */
export function landingState(u: number, on: boolean): LandingState {
  let footY: number;
  let crouch: number;
  if (u < 0.38) {
    const k = u / 0.38;
    footY = PLATFORM_HEIGHT * (1 - k * k) + 0.14 * k * k;
    crouch = 0;
  } else if (u < 0.72) {
    const k = (u - 0.38) / 0.34;
    footY = 0.14;
    crouch = Math.sin(k * Math.PI) * (on ? 1 : 0.12);
  } else {
    const k = (u - 0.72) / 0.28;
    footY = 0.14 + (PLATFORM_HEIGHT - 0.14) * k + Math.sin(k * Math.PI) * 0.85;
    crouch = (1 - k) * 0.3 * (on ? 1 : 0);
  }
  return { footY, crouch, kneeDeg: crouch * KNEE_MAX_DEG };
}
