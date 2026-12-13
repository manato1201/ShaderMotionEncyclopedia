// ロープの揺れ(Three.js)
// ロープを区間に分け、支点から s(0..1)の区間の角度を θ(s) = A·cos(ω·t − 遅れ·s) とする。
// 先ほど位相が遅れるので、向きが変わる瞬間に弓なりにしなる。遅れ = 0 なら棒の振り子。
// 長さ 1.8・周期 4.0 秒(重力に換算して約 4.4 と弱めた尺)。
export type RopeSwing = {
  /** ロープの長さ */
  length: number;
  /** 振れ幅(度) */
  ampDeg: number;
  /** 先端までの位相の遅れ(ラジアン) */
  lag: number;
  /** ループ秒数(= 周期) */
  loop: number;
};

/** 支点を原点として、s(0..1)の位置の点を返す */
export function ropePoint(
  s: number,
  t: number,
  r: RopeSwing,
  flexible = true,
  segments = 24,
): [number, number] {
  const w = (2 * Math.PI) / r.loop;
  const amp = (r.ampDeg * Math.PI) / 180;
  const lag = flexible ? r.lag : 0;
  let x = 0;
  let y = 0;
  const n = Math.max(1, Math.round(segments * s));
  const ds = (r.length * s) / n;
  for (let k = 0; k < n; k++) {
    const u = (s * (k + 0.5)) / n; // 区間の中点の s
    const theta = amp * Math.cos(w * t - lag * u);
    x += ds * Math.sin(theta);
    y -= ds * Math.cos(theta);
  }
  return [x, y];
}
