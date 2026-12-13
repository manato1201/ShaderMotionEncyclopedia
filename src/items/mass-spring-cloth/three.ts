// 質点とばねの布(Three.js)
// 布を 9×7 の質点格子で表し、上端を固定する。揺れは波として下へ伝わるので、
// 奥行きは z = A · (行の割合) · sin(1.8·x − ω·t − 遅れ·行) と書ける(行が下ほど遅れて大きく振れる)。
// 本物の質点ばねの数値積分ではなく、伝播の見た目を閉じた式で写したもの。
export const CLOTH_COLS = 9;
export const CLOTH_ROWS = 7;

export type Cloth = {
  /** 質点の間隔 */
  spacing: number;
  /** 最大振幅(最下段) */
  amp: number;
  /** 行ごとの位相の遅れ(ラジアン) */
  lag: number;
  /** ループ秒数 */
  loop: number;
};

/** 列 col・行 row(0 が固定した上端)の質点の位置。wave = false なら板のように一体で揺れる */
export function clothPoint(
  col: number,
  row: number,
  t: number,
  c: Cloth,
  wave = true,
): [number, number, number] {
  const x = (col - (CLOTH_COLS - 1) / 2) * c.spacing;
  const y = -row * c.spacing;
  const w = (2 * Math.PI * 3) / c.loop; // 6 秒で 3 周期
  const depth = row / (CLOTH_ROWS - 1);
  const phase = wave ? 1.8 * x - c.lag * row : 0;
  const z = c.amp * depth * Math.sin(phase - w * t);
  // 垂れ: 中央が少し下がる
  const sag = 0.05 * depth * (1 - Math.pow(x / ((CLOTH_COLS - 1) / 2 * c.spacing), 2));
  return [x, y - sag, z];
}
