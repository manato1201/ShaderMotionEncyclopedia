// カードの裏返し(Three.js)
// 板を縦軸で裏返す。90° では板が線になって中身が見えず、面が入れ替わる。
export const LOOP = 6;
const smooth = (a: number, b: number, x: number): number => {
  const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return v * v * (3 - 2 * v);
};
/** 回転の進み具合 u(0 = 表、1 = 裏、2 = 表に戻る) */
export function flipProgress(t: number): number {
  const x = ((t % LOOP) + LOOP) % LOOP;
  return x < 3 ? smooth(1.8, 3.0, x) : 1 + smooth(4.8, 6.0, x);
}
/** 進み具合 u のときの rotation.y(ラジアン)。u=0.5 で 90° */
export function flipAngle(u: number): number {
  return Math.PI * u;
}
