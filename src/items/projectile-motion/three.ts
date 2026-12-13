// 放物運動(Three.js)
// 水平は等速(x = vx·τ)、垂直は初速つきの自由落下(y = vy·τ − ½·g·τ²)。
// v0 = 3.2・角度 50°・g = 4.9 なら、飛行は約 1.00 秒、到達は約 2.06、頂点は約 0.61。
export type Projectile = {
  /** 初速 v0 */
  speed: number;
  /** 投げる角度(度) */
  angleDeg: number;
  /** 重力加速度 */
  gravity: number;
};

export function launch(p: Projectile): { vx: number; vy: number; flight: number; range: number; apex: number } {
  const a = (p.angleDeg * Math.PI) / 180;
  const vx = p.speed * Math.cos(a);
  const vy = p.speed * Math.sin(a);
  const flight = (2 * vy) / p.gravity;
  return { vx, vy, flight, range: vx * flight, apex: (vy * vy) / (2 * p.gravity) };
}

/** 投げてから τ 秒後の位置と速度。gravityOn = false なら重力なしで直進する */
export function projectileAt(
  tau: number,
  p: Projectile,
  gravityOn = true,
): { x: number; y: number; vx: number; vy: number } {
  const { vx, vy, flight } = launch(p);
  const x = Math.min(Math.max(tau, 0), flight);
  const flying = tau >= 0 && tau <= flight;
  if (!gravityOn) return { x: vx * x, y: vy * x, vx: flying ? vx : 0, vy: flying ? vy : 0 };
  return {
    x: vx * x,
    y: vy * x - 0.5 * p.gravity * x * x,
    vx: flying ? vx : 0,
    vy: flying ? vy - p.gravity * x : 0,
  };
}

const inOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 4 秒のループ: 0.5s 構える → 飛ぶ → 着地して休む → 2.4〜3.5s で発射点へ戻す */
export function projectileLoop(
  t: number,
  p: Projectile,
  gravityOn = true,
): { x: number; y: number; vx: number; vy: number } {
  const x = ((t % 4) + 4) % 4;
  if (x < 2.4) return projectileAt(x - 0.5, p, gravityOn);
  const end = projectileAt(launch(p).flight, p, gravityOn);
  const s = clamp01((x - 2.4) / 1.1);
  const u = inOutCubic(s);
  const du = (s <= 0 || s >= 1 ? 0 : s < 0.5 ? 12 * s * s : 3 * Math.pow(-2 * s + 2, 2)) / 1.1;
  return { x: end.x * (1 - u), y: end.y * (1 - u), vx: -end.x * du, vy: -end.y * du };
}
