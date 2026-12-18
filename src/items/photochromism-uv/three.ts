/* 調光レンズ(フォトクロミズム, Three.js)
   紫外線を受けるとレンズの分子が変化して暗くなり、室内では徐々に透明へ戻る。
   暗くなる速さより、戻る速さのほうが遅い。 */

export const PHOTOCHROMIC_LOOP = 6;
/** 透明なときの可視光透過率 */
export const CLEAR_TRANSMITTANCE = 0.88;
/** 暗くなったときの可視光透過率 */
export const DARK_TRANSMITTANCE = 0.18;

/** ループ中の紫外線の強さ 0..1(屋外と室内を行き来する) */
export function uvLevel(u: number): number {
  // 前半は屋外(強い)、後半は室内(弱い)。境目は滑らかに移る
  const s = Math.sin(u * Math.PI * 2);
  return Math.min(1, Math.max(0, 0.5 + s * 0.85));
}

/**
 * レンズの暗さ 0..1。紫外線への追従は、暗くなる方向が速く戻る方向が遅い。
 * 周期解を近似するため、位相を少し遅らせて非対称に整形する。
 */
export function lensDarkness(u: number): number {
  const uv = uvLevel((u + 0.94) % 1);
  return Math.pow(uv, 0.8);
}
