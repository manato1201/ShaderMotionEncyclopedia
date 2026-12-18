/* フリックの慣性スクロール(Three.js)
   離した瞬間の速度を初速として引き継ぎ、摩擦で指数減衰させる芯。
   デモのカード列は demo.ts が組む。 */

export const LOOP = 10;
export const RELEASE_T = 1.6; // 指を離す時刻 [s]
export const FLICK_VELOCITY = 3.4; // 離した瞬間の速度 [/s]
export const FIXED_VELOCITY = 0.55; // off で落ちる決まった遅い速度 [/s]
export const FRICTION = 0.85; // 減衰係数 [/s]

export type ScrollState = { offset: number; velocity: number };

/** 時刻 t のスクロール量と速度。on=false は初速を引き継がない */
export function scrollState(t: number, on: boolean): ScrollState {
  const dragEnd = 1.15;
  if (t < RELEASE_T) { const u = t / RELEASE_T; return { offset: dragEnd * u * u, velocity: (2 * dragEnd * u) / RELEASE_T }; }
  const dt = t - RELEASE_T;
  const v0 = on ? FLICK_VELOCITY : FIXED_VELOCITY;
  return {
    offset: dragEnd + (v0 / FRICTION) * (1 - Math.exp(-FRICTION * dt)),
    velocity: v0 * Math.exp(-FRICTION * dt),
  };
}
