// 節ごとに遅れて動く(Three.js)
// 根元の角度は周期 6 秒の往復。節 i は同じ式を 0.12*i 秒遅らせて当てるだけ。
export const LOOP = 6;
export const LINKS = 5;
export const DELAY = 0.12;
export const AMP = 45;

/** 節 i の時刻 t の角度(度)。on=false は遅れなし(一律) */
export function linkAngle(i: number, t: number, on: boolean): number {
  const lag = on ? DELAY * i : 0;
  return AMP * Math.sin((2 * Math.PI * (t - lag)) / LOOP);
}
