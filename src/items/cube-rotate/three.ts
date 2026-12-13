// 立方体の回転転換(Three.js)
// 場面を立方体の隣り合う面に貼り、立方体ごと縦軸で回す。
// 向かい合う面に同じ場面を貼ると、180° 回して元の絵に戻る。
export const LOOP = 6;
export const SIZE = 2.6;
const smooth = (a: number, b: number, x: number): number => {
  const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return v * v * (3 - 2 * v);
};
/** 回転の進み具合 u(0 = A正面、1 = B正面、2 = A正面に戻る) */
export function cubeProgress(t: number): number {
  const x = ((t % LOOP) + LOOP) % LOOP;
  return x < 3 ? smooth(1.8, 3.0, x) : 1 + smooth(4.8, 6.0, x);
}
/** 進み具合 u のときの rotation.y(ラジアン)。u=2 で -180° */
export function cubeAngle(u: number): number {
  return (-Math.PI / 2) * u;
}
