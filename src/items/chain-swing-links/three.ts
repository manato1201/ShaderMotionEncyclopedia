// 鎖の揺れ(Three.js)
// k 番目の輪の区間の角度を θ(k) = A·cos(ω·t − 遅れ·k) とし、支点から積み上げる。
// 輪 14 個・遅れ 0.22 rad なら先端の位相は 2.86 rad 遅れ、波が鎖を走って見える。
export const LINK_COUNT = 14;

export type ChainSwing = {
  /** 振れ幅(度) */
  ampDeg: number;
  /** 輪ごとの位相の遅れ(ラジアン) */
  lag: number;
  /** 輪の間隔 */
  step: number;
  /** ループ秒数(= 周期) */
  loop: number;
};

/** 支点を原点とした k 番目の輪の中心位置と、その区間の角度 */
export function linkAt(
  k: number,
  t: number,
  c: ChainSwing,
  flexible = true,
): { pos: [number, number]; angle: number } {
  const w = (2 * Math.PI) / c.loop;
  const amp = (c.ampDeg * Math.PI) / 180;
  const lag = flexible ? c.lag : 0;
  let x = 0;
  let y = 0;
  let angle = 0;
  for (let j = 0; j <= k; j++) {
    angle = amp * Math.cos(w * t - lag * j);
    x += c.step * Math.sin(angle);
    y -= c.step * Math.cos(angle);
  }
  return { pos: [x, y], angle };
}
