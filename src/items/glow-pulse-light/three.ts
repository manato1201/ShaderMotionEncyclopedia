// 発光の脈動(Three.js)
// 明るさ・大きさ・周りの光を同じ cos で動かすと、呼吸している一体感が出る。
// 最小の明るさを半分以上に保つと、消えずに脈打つ感じになる。

export type GlowPulse = {
  loop: number; // 呼吸の周期(秒)
  minLevel: number; // 最小の明るさの割合
  swell: number; // 膨らみの割合(半径の増分)
};

/** 時刻 t の脈動の係数(minLevel〜1)。pulse = 0 なら中央の値 */
export function pulseLevel(p: GlowPulse, t: number, pulse = 1): number {
  const mid = (1 + p.minLevel) / 2;
  if (!pulse) return mid;
  return mid + ((1 - p.minLevel) / 2) * Math.cos((2 * Math.PI * t) / p.loop);
}
