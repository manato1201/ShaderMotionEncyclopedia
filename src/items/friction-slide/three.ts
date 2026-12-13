// 摩擦で止まる(Three.js)
// 動摩擦の減速度は a = μ·g で一定。速度は v = v0 − a·τ と直線に減り、
// 止まるまでの時間は v0/a、距離は v0²/(2a)(初速の二乗に比例する)。
// v0 = 1.8, μ = 0.36, g = 5 なら a = 1.8、1.0 秒で 0.9 進んで止まる。
export type FrictionSlide = {
  /** 初速 v0 */
  speed: number;
  /** 動摩擦係数 μ */
  mu: number;
  /** 重力加速度 */
  gravity: number;
};

export function stopInfo(f: FrictionSlide): { a: number; time: number; distance: number } {
  const a = f.mu * f.gravity;
  return { a, time: f.speed / a, distance: (f.speed * f.speed) / (2 * a) };
}

/** 滑り始めてから τ 秒後の進んだ距離と速さ */
export function slideAt(tau: number, f: FrictionSlide): { x: number; v: number } {
  const { a, time, distance } = stopInfo(f);
  const x = Math.min(Math.max(tau, 0), time);
  return {
    x: tau >= time ? distance : f.speed * x - 0.5 * a * x * x,
    v: tau < 0 ? 0 : Math.max(f.speed - a * x, 0),
  };
}

const inOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 5 秒のループ: 0.5s 構える → 滑る(2.1s まで観察) → 3.2〜4.4s で元の位置へ戻す */
export function slideLoop(t: number, f: FrictionSlide): { x: number; v: number } {
  const x = ((t % 5) + 5) % 5;
  if (x < 3.2) return slideAt(Math.min(x - 0.5, 1.6), f);
  const from = slideAt(1.6, f).x;
  const s = clamp01((x - 3.2) / 1.2);
  const u = inOutCubic(s);
  const du = (s <= 0 || s >= 1 ? 0 : s < 0.5 ? 12 * s * s : 3 * Math.pow(-2 * s + 2, 2)) / 1.2;
  return { x: from * (1 - u), v: -from * du };
}
