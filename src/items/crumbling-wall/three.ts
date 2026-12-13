// 崩れる壁(Three.js)
// れんがの崩れ始めは、衝撃点からの距離 / 伝播速度だけ遅れる。遅れの後に倒れながら落ち、
// 床の瓦礫の位置で止まる。れんが 8×5、伝播速度 2.2 なら最大の遅れは約 1.52 秒。
export const WALL_COLS = 8;
export const WALL_ROWS = 5;
export const BRICK_W = 0.42;
export const BRICK_H = 0.21;

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** 列 col・行 row(0 が最下段)のれんがの元の中心位置 */
export function brickHome(col: number, row: number): [number, number] {
  const offset = row % 2 === 0 ? 0 : BRICK_W / 2;
  return [(col - (WALL_COLS - 1) / 2) * BRICK_W + offset - BRICK_W / 4, BRICK_H / 2 + row * BRICK_H];
}

/** 崩れ始めてから τ 秒後のれんがの位置と回転。wave = false なら一斉に崩れる */
export function brickAt(
  col: number,
  row: number,
  tau: number,
  wave = true,
): { pos: [number, number, number]; angle: number } {
  const [hx, hy] = brickHome(col, row);
  const i = row * WALL_COLS + col;
  // 衝撃点は左下
  const dist = Math.hypot(hx + 1.7, hy - 0.1);
  const delay = wave ? dist / 2.2 : 0;
  const t = tau - delay;
  if (t <= 0) return { pos: [hx, hy, 0], angle: 0 };
  const restY = BRICK_H / 2 + hash(i * 3 + 1) * 0.16;
  const restX = hx + 0.25 + hash(i * 3 + 2) * 0.5;
  const restZ = (hash(i * 3 + 3) - 0.5) * 0.7;
  const fall = Math.sqrt((2 * Math.max(hy - restY, 0.01)) / 4.9);
  const u = Math.min(t / fall, 1);
  const y = hy - 0.5 * 4.9 * Math.min(t, fall) ** 2;
  return {
    pos: [hx + (restX - hx) * u, Math.max(y, restY), restZ * u],
    angle: u * (0.9 + hash(i * 5 + 1) * 1.4),
  };
}

const inOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 7 秒のループ: 0.7s 構える → 崩れる → 瓦礫で休む → 5.4〜6.6s で組み直す */
export function brickLoop(
  col: number,
  row: number,
  t: number,
  wave = true,
): { pos: [number, number, number]; angle: number } {
  const x = ((t % 7) + 7) % 7;
  if (x < 5.4) return brickAt(col, row, x - 0.7, wave);
  const from = brickAt(col, row, 4.7, wave);
  const [hx, hy] = brickHome(col, row);
  const u = inOutCubic(clamp01((x - 5.4) / 1.2));
  return {
    pos: [
      from.pos[0] + (hx - from.pos[0]) * u,
      from.pos[1] + (hy - from.pos[1]) * u + Math.sin(u * Math.PI) * 0.25,
      from.pos[2] * (1 - u),
    ],
    angle: from.angle * (1 - u),
  };
}
