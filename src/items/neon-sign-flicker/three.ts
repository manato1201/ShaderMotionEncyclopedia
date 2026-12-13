// ネオン管のちらつき(Three.js)
// 消灯の時刻と長さを表で決めると、不規則に見えて t だけで再現できる。
// 管の発光と周りを照らす点光源に同じ係数を掛けると、反射まで一緒に消えて本物らしくなる。

/** 消灯の表: [開始秒, 終了秒, 落ちる割合] */
export const NEON_DROPS: [number, number, number][] = [
  [1.2, 1.38, 0.92],
  [3.0, 3.12, 0.85],
  [4.5, 4.62, 0.92],
  [5.4, 5.52, 0.6],
];

const smooth = (a: number, b: number, x: number) => {
  const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return v * v * (3 - 2 * v);
};

/** 時刻 t の明るさ係数(0〜1)。flicker = 0 なら安定点灯 */
export function neonLevel(loop: number, t: number, flicker = 1): number {
  if (!flicker) return 1;
  const ph = ((t % loop) + loop) % loop;
  let level = 0.94 + 0.06 * Math.sin(2 * Math.PI * 13 * t); // かすかな震え
  for (const [a, b, depth] of NEON_DROPS) {
    level *= 1 - depth * smooth(a - 0.06, a, ph) * (1 - smooth(b - 0.06, b + 0.02, ph));
  }
  return Math.max(0.02, level);
}
