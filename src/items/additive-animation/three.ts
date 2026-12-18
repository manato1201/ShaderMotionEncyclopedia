// アディティブアニメーション(Three.js)
// 基本の歩行(脚と腕の振り・上下動)に、差分の動き(右腕を上げて振る・体の傾き)を重み w で足す。
// w は 0.8〜1.6s で上がり、2.8〜3.6s で下がる。時刻 t だけの式なのでシークしても同じ姿になる。
export const LOOP = 4;

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number): number => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

/** 加算の重み(0..1)。on=false では常に 0 */
export function weightAt(t: number, on: boolean): number {
  if (!on) return 0;
  const tt = ((t % LOOP) + LOOP) % LOOP;
  return smooth(0.8, 1.6, tt) * (1 - smooth(2.8, 3.6, tt));
}

/** 歩行の位相(0..1)。ループで 2 歩 */
export function walkPhase(t: number): number {
  return (((t % LOOP) + LOOP) % LOOP) / LOOP;
}
