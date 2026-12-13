// 自由落下(Three.js)
// 静止から落ちる球は、速さ v = g·τ、落ちた距離は ½·g·τ²。距離が時間の二乗で伸びるのが加速の正体。
// ここでは読みやすさのため g = 3.2 と弱め、高さ 1.6 をちょうど 1.0 秒で落ちるようにしてある。
export type GravityDrop = {
  /** 落とす高さ(球の底) */
  height: number;
  /** 重力加速度 */
  gravity: number;
};

/** 落ちきるまでの秒数 */
export function fallTime(d: GravityDrop): number {
  return Math.sqrt((2 * d.height) / d.gravity);
}

/** 落とし始めてから τ 秒後の高さと速さ。accelerate = false なら同じ時間を等速で落ちる */
export function dropAt(
  tau: number,
  d: GravityDrop,
  accelerate = true,
): { y: number; v: number } {
  const T = fallTime(d);
  const x = Math.min(Math.max(tau, 0), T);
  if (accelerate) {
    return { y: d.height - 0.5 * d.gravity * x * x, v: tau <= 0 || tau > T ? 0 : d.gravity * x };
  }
  const v = d.height / T; // 等速: 同じ高さを同じ時間で
  return { y: d.height - v * x, v: tau <= 0 || tau >= T ? 0 : v };
}

const inOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 4 秒のループ: 0.5s 構える → 落ちる → 床で休む → 2.6〜3.6s で持ち上げて戻す */
export function dropLoop(
  t: number,
  d: GravityDrop,
  accelerate = true,
): { y: number; v: number } {
  const x = ((t % 4) + 4) % 4;
  if (x < 2.6) return dropAt(x - 0.5, d, accelerate);
  const s = clamp01((x - 2.6) / 1.0);
  const u = inOutCubic(s);
  const du = s <= 0 || s >= 1 ? 0 : s < 0.5 ? 12 * s * s : 3 * Math.pow(-2 * s + 2, 2);
  return { y: d.height * u, v: d.height * du }; // 持ち上げ中の速さ(上向き)
}
