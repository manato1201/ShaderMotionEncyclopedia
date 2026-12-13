// 爆発の破片(Three.js)
// 破片ごとに固定シードで向きと初速を決め、位置は放物運動 p = p0 + v0·τ − ½·g·τ²·ŷ。
// 床に着いた破片はその場に止まり、回転も着地時刻で止める。初速は 1.2〜2.6、g = 4.9。
export const DEBRIS_COUNT = 42;

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export type Debris = {
  dir: [number, number, number];
  speed: number;
  spin: number;
  size: number;
};

/** i 番目の破片の向き・初速・回転(固定シード) */
export function debrisOf(i: number): Debris {
  const theta = hash(i * 3 + 1) * Math.PI * 2;
  const up = 0.25 + hash(i * 3 + 2) * 0.95; // 上向き成分を厚めに
  const flat = Math.sqrt(Math.max(1 - Math.min(up, 1) ** 2, 0.05));
  return {
    dir: [Math.cos(theta) * flat, up, Math.sin(theta) * flat],
    speed: 1.2 + hash(i * 3 + 3) * 1.4,
    spin: 3 + hash(i * 5 + 1) * 7,
    size: 0.05 + hash(i * 5 + 2) * 0.07,
  };
}

const GRAVITY = 4.9;
const ORIGIN_Y = 0.85;

/** 爆発から τ 秒後の破片の位置と回転角。gravityOn = false なら直進する */
export function debrisAt(
  i: number,
  tau: number,
  gravityOn = true,
): { pos: [number, number, number]; angle: number } {
  const d = debrisOf(i);
  const t = Math.max(tau, 0);
  const vy = d.dir[1] * d.speed;
  // 着地時刻: ORIGIN_Y + vy·t − ½·g·t² = size
  const disc = vy * vy + 2 * GRAVITY * (ORIGIN_Y - d.size);
  const land = gravityOn ? (vy + Math.sqrt(disc)) / GRAVITY : Infinity;
  const tt = Math.min(t, land);
  const y = gravityOn
    ? Math.max(ORIGIN_Y + vy * tt - 0.5 * GRAVITY * tt * tt, d.size)
    : ORIGIN_Y + vy * Math.min(t, 1.6);
  const horiz = gravityOn ? tt : Math.min(t, 1.6);
  return {
    pos: [d.dir[0] * d.speed * horiz, y, d.dir[2] * d.speed * horiz],
    angle: d.spin * (gravityOn ? tt : Math.min(t, 1.6)),
  };
}

const inOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

/** 5 秒のループ: 1.2s 構える → 爆発 → 破片が落ちて休む → 4.2〜5.0s で元へ戻す */
export function debrisLoop(
  i: number,
  t: number,
  gravityOn = true,
): { pos: [number, number, number]; angle: number; scale: number } {
  const x = ((t % 5) + 5) % 5;
  if (x >= 4.2) {
    const from = debrisAt(i, 3.0, gravityOn);
    const home = debrisAt(i, 0, gravityOn);
    const u = inOutCubic(Math.min((x - 4.2) / 0.8, 1));
    return {
      pos: [
        from.pos[0] + (home.pos[0] - from.pos[0]) * u,
        from.pos[1] + (home.pos[1] - from.pos[1]) * u,
        from.pos[2] + (home.pos[2] - from.pos[2]) * u,
      ],
      angle: from.angle * (1 - u),
      scale: 1,
    };
  }
  const s = debrisAt(i, x - 1.2, gravityOn);
  return { ...s, scale: 1 };
}
