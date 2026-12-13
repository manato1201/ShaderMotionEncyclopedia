// 浮力で浮く(Three.js)
// 側面が垂直な箱では、沈む深さ(喫水)は高さ × 密度比になる。密度比 0.6・高さ 0.5 なら喫水 0.30。
// 落とした直後の上下の揺れは、喫水を中心とした減衰振動 y = y_eq + A·e^(−ζωt)·cos(ωt) で書ける。
export type Buoyancy = {
  /** 箱の高さ */
  height: number;
  /** 密度比(物体 / 水) */
  densityRatio: number;
  /** 揺れの周期(秒) */
  period: number;
  /** 減衰比 ζ */
  damping: number;
};

/** 水面から測った箱の底の深さ(正が下)。落としてから τ 秒後 */
export function floatDepth(tau: number, b: Buoyancy): number {
  const draft = b.height * b.densityRatio;
  if (b.densityRatio >= 1) {
    // 沈む: 底(深さ 0.85)へゆっくり近づく
    const x = Math.min(Math.max(tau, 0), 3);
    const u = x / 3;
    return draft + (0.85 - draft) * (u * u * (3 - 2 * u));
  }
  const w = (2 * Math.PI) / b.period;
  const x = Math.max(tau, 0);
  return draft - 0.22 * Math.exp(-b.damping * w * x) * Math.cos(w * x);
}

const inOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 6 秒のループ: 0.4s で落とし、揺れて落ち着き、4.8〜5.8s で持ち上げて戻す */
export function floatLoop(t: number, b: Buoyancy): number {
  const x = ((t % 6) + 6) % 6;
  if (x < 4.8) return floatDepth(x - 0.4, b);
  const from = floatDepth(4.4, b);
  const start = floatDepth(0, b);
  const u = inOutCubic(clamp01((x - 4.8) / 1.0));
  return from + (start - from) * u;
}
