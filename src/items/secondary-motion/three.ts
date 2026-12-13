// 付随する部分の動き(Three.js)
// 本体は周期 6 秒で左右へ往復。アンテナは本体の加速度に比例して倒れ、ばねで戻る解析解で近似する。
export const LOOP = 6;
export const AMP_X = 0.9;

/** 本体の位置 x */
export function bodyX(t: number): number {
  return AMP_X * Math.sin((2 * Math.PI * t) / LOOP);
}

/** アンテナの倒れ(度)。本体の加速度 ∝ -sin に、遅れと減衰を付けた近似。on=false は 0 */
export function antennaDeg(t: number, on: boolean): number {
  if (!on) return 0;
  const w = (2 * Math.PI) / LOOP;
  // 加速度の山を 0.35 秒遅らせ、少しだけ 2 倍の周波数の揺れを重ねる
  return 24 * Math.sin(w * (t - 0.35)) + 4 * Math.sin(2 * w * (t - 0.35));
}
