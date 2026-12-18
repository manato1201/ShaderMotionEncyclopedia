/* タイムラプス(1日を8秒に圧縮)(Three.js)
   撮影間隔30秒・圧縮率10800倍の時刻変換と太陽の位置の芯。
   デモの街と時計塔は demo.ts が組む。 */

export const LOOP = 8;
export const INTERVAL_SEC = 30;
export const COMPRESSION = 10800; // 86400秒 / 8秒
export const FRAMES_PER_DAY = 86400 / INTERVAL_SEC; // 2880枚

export type DayState = { dayPhase: number; hour: number; sunAngleDeg: number; daylight: number };

/** 位相 ph(0..1)から時刻と太陽の角度。off は実時間でほぼ止まって見える */
export function dayState(ph: number, on: boolean): DayState {
  const dayPhase = on ? ph : (ph * LOOP) / 86400;
  const sunAngleDeg = (dayPhase - 0.25) * 360;
  const daylight = Math.min(1, Math.max(0, Math.sin((sunAngleDeg * Math.PI) / 180) * 1.6 + 0.25));
  return { dayPhase, hour: dayPhase * 24, sunAngleDeg, daylight };
}
