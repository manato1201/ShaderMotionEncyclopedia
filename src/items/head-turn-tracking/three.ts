// 頭だけ振り向く(Three.js)
// 相手は左右へ往復する。頭の角度は相手への角度を 0.18 秒遅らせ、±55 度で切り取る。
export const LOOP = 6;
export const LIMIT = 55;
export const LAG = 0.18;

/** 相手の位置 x(左右 ±1.8、奥行き 1.2 の先) */
export function targetX(t: number): number {
  return 1.8 * Math.sin((2 * Math.PI * t) / LOOP);
}

/** 頭のヨー(度)。on=false は正面のまま */
export function headYaw(t: number, on: boolean): number {
  if (!on) return 0;
  const raw = (Math.atan2(targetX(t - LAG), 1.2) * 180) / Math.PI;
  return Math.min(LIMIT, Math.max(-LIMIT, raw));
}
