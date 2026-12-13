// ジャイロの歳差(Three.js)
// 回転する円盤の角運動量 L = I·ω にトルク τ がかかると、軸は倒れずに Ω = τ / L で歳差する。
// I = 0.04, ω = 4π ≈ 12.6 rad/s なら L ≈ 0.50。τ ≈ 0.39 で Ω = 0.785 rad/s(1 回転 8 秒)。
export type Gyroscope = {
  /** 支点から円盤までの腕の長さ */
  arm: number;
  /** 慣性モーメント I */
  inertia: number;
  /** 自転の角速度 ω(rad/s) */
  spin: number;
  /** 重力のトルク τ */
  torque: number;
  /** ループ秒数(= 歳差 1 回転) */
  loop: number;
};

/** 歳差の角速度 Ω = τ / (I·ω) */
export function precessionRate(g: Gyroscope): number {
  return g.torque / (g.inertia * g.spin);
}

/** 時刻 t の歳差・倒れ・自転の角度。spinning = false なら回転なしで倒れる */
export function gyroAngles(
  t: number,
  g: Gyroscope,
  spinning = true,
): { precession: number; fall: number; spin: number } {
  if (!spinning) {
    // 倒れる: ループの前半で倒れ切り、後半で戻す
    const x = ((t % g.loop) + g.loop) % g.loop;
    const u = x < g.loop / 2 ? x / (g.loop / 2) : 1 - (x - g.loop / 2) / (g.loop / 2);
    const e = u * u * (3 - 2 * u);
    return { precession: 0, fall: e * 1.15, spin: 0 };
  }
  return {
    precession: precessionRate(g) * t,
    fall: 0,
    spin: g.spin * t,
  };
}
