// 押し出しの場面転換(Three.js)
// 2つの場面を同じ速さで横へ動かす。A の x は -幅*u、B の x は 幅*(1-u)。
// 境目が常に接しているので、隙間も重なりもできない。

/** ループ秒数 */
export const LOOP = 6;
/** 場面の幅(= 移動量) */
export const WIDTH = 4.4;

const smooth = (a: number, b: number, x: number): number => {
  const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return v * v * (3 - 2 * v);
};

/** 進み具合 u(0 = A、1 = B)。1.8s 止まる → 1.2s 押し出す → 1.8s 止まる → 1.2s 戻す */
export function pushProgress(t: number): number {
  const x = ((t % LOOP) + LOOP) % LOOP;
  return x < 3 ? smooth(1.8, 3.0, x) : 1 - smooth(4.8, 6.0, x);
}

/** 進み具合 u のときの2場面の x 位置 */
export function pushPositions(u: number): { a: number; b: number } {
  return { a: -WIDTH * u, b: WIDTH * (1 - u) };
}

