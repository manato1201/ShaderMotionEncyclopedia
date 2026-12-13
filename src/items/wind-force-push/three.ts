// 風の力と抵抗(Three.js)
// 一定の力 F と速度に比例する抵抗 c·v を受ける物体は、
//   v(t) = (F/c)·(1 − e^(−t/τ)),  τ = m/c
// と終端速度 F/c へ近づく。位置はその積分 x = (F/c)·(t − τ·(1 − e^(−t/τ)))。
// F = 2.4, m = 2, c = 1.2 なら終端速度 2.0、時定数約 1.67 秒。
export type WindPush = {
  /** 風の力 F */
  force: number;
  /** 質量 m */
  mass: number;
  /** 抵抗係数 c(0 なら抵抗なし) */
  drag: number;
};

/** 押し始めてから τ 秒後の進んだ距離と速さ */
export function windAt(tau: number, w: WindPush): { x: number; v: number } {
  const t = Math.max(tau, 0);
  if (w.drag <= 0) {
    const a = w.force / w.mass;
    return { x: 0.5 * a * t * t, v: a * t };
  }
  const vTerm = w.force / w.drag;
  const tc = w.mass / w.drag;
  const e = 1 - Math.exp(-t / tc);
  return { x: vTerm * (t - tc * e), v: vTerm * e };
}

const inOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 5 秒のループ: 0.5s 構える → 2.0s 押される → 3.2〜4.4s で元の位置へ戻す */
export function windLoop(t: number, w: WindPush): { x: number; v: number } {
  const x = ((t % 5) + 5) % 5;
  if (x < 3.2) return windAt(Math.min(x - 0.5, 2.0), w);
  const from = windAt(2.0, w).x;
  const s = clamp01((x - 3.2) / 1.2);
  const u = inOutCubic(s);
  const du = (s <= 0 || s >= 1 ? 0 : s < 0.5 ? 12 * s * s : 3 * Math.pow(-2 * s + 2, 2)) / 1.2;
  return { x: from * (1 - u), v: -from * du };
}
