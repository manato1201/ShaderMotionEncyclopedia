// 弾んで止まる(Three.js)
// 反発係数 e の球を高さ h0 から落とす。n 回目に跳ね返る速さは e^n 倍、頂点の高さは h0 · e^(2n)、
// 空中にいる時間は 2 · t0 · e^n(t0 = √(2h0 / g) は最初に落ちるまでの時間)。
// 時刻 τ がどの弾みの区間に入るかを、この時間の等比数列を引いていって決めるので、t だけで位置が決まる(物理演算なし)。
// 弾みの時間の合計は t0 · (1 + 2e / (1 − e)) で有限になり、球はそこで止まる。

export type Drop = {
  /** 落とす高さ(球の底の高さ) */
  height: number;
  /** 反発係数 e(1 = 同じ高さで弾み続ける) */
  restitution: number;
  /** 重力加速度 */
  gravity: number;
};

/** 落とし始めてから τ 秒後の高さと、何回目の弾みか(n = 0 は最初の落下) */
export function bounceAt(tau: number, d: Drop): { y: number; n: number } {
  if (tau <= 0) return { y: d.height, n: 0 };
  const g = d.gravity;
  const t0 = Math.sqrt((2 * d.height) / g);
  if (tau < t0) return { y: d.height - 0.5 * g * tau * tau, n: 0 };
  let rest = tau - t0;
  for (let n = 1; n <= 40; n++) {
    const en = Math.pow(d.restitution, n);
    const air = 2 * t0 * en;
    if (air < 1e-3) break; // 弾みが目に見えなくなったら止める
    if (rest < air) {
      const v = g * t0 * en; // 跳ね返る速さ
      return { y: v * rest - 0.5 * g * rest * rest, n };
    }
    rest -= air;
  }
  return { y: 0, n: -1 }; // 止まった
}

/** 弾みの時間の合計(止まるまで) */
export function settleTime(d: Drop): number {
  const t0 = Math.sqrt((2 * d.height) / d.gravity);
  const e = d.restitution;
  return e >= 1 ? Infinity : t0 * (1 + (2 * e) / (1 - e));
}

const inOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 5 秒のループ: 0.3s で落とし、4.0〜4.8s でイージングで元の高さへ戻す(ループの頭と尻で一致する) */
export function dropLoop(t: number, d: Drop): { y: number; n: number } {
  const x = ((t % 5) + 5) % 5;
  if (x < 4) return bounceAt(x - 0.3, d);
  const from = bounceAt(4 - 0.3, d).y;
  const u = inOutCubic(clamp01((x - 4) / 0.8));
  return { y: from + (d.height - from) * u, n: 0 };
}
