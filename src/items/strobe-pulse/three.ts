// ストロボの断続光(Three.js)
// 閃光は位相の小数部が duty より小さい間だけ点く方形波。縁を少しぼかすと点滅が硬くなりすぎない。
// 閃光の間隔を動きの周期で割り切れない数にすると、少しずつ進んだ姿の列が見える。

export type Strobe = {
  hz: number; // 1 秒の閃光の回数
  duty: number; // 点灯している割合(0〜1)
};

/** 時刻 t の閃光の強さ(0〜1)。strobe = 0 なら連続光 */
export function strobeLevel(p: Strobe, t: number, strobe = 1): number {
  if (!strobe) return 1;
  const ph = t * p.hz;
  const frac = ph - Math.floor(ph);
  const v = Math.min(1, Math.max(0, (p.duty + 0.02 - frac) / 0.04));
  return v * v * (3 - 2 * v);
}
