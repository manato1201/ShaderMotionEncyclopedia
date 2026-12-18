/* 樹枝状に育つ霜の結晶(拡散律速凝集)(Three.js)
   漂う粒子がランダムウォークして枝に触れたら固着する、格子110x72・粒子850個の芯。
   デモの窓ガラスの場面は demo.ts が組む。 */

export const LOOP = 10;
export const GRID_W = 110;
export const GRID_H = 72;
export const PARTICLE_COUNT = 850;

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** 固着した格子(1=結晶)を返す。種は中央下寄りの1点から育てる */
export function growDla(seed = 12345, particles = PARTICLE_COUNT): Uint8Array {
  const grid = new Uint8Array(GRID_W * GRID_H);
  const rand = rng(seed);
  const at = (x: number, y: number) => grid[y * GRID_W + x]!;
  grid[Math.floor(GRID_H * 0.55) * GRID_W + Math.floor(GRID_W / 2)] = 1;
  for (let n = 0; n < particles; n++) {
    let x = Math.floor(rand() * GRID_W);
    let y = Math.floor(rand() * GRID_H);
    for (let step = 0; step < 4000; step++) {
      const near =
        (x > 0 && at(x - 1, y)) || (x < GRID_W - 1 && at(x + 1, y)) ||
        (y > 0 && at(x, y - 1)) || (y < GRID_H - 1 && at(x, y + 1));
      if (near && !at(x, y)) { grid[y * GRID_W + x] = 1; break; }
      const d = Math.floor(rand() * 4);
      x = Math.min(GRID_W - 1, Math.max(0, x + (d === 0 ? 1 : d === 1 ? -1 : 0)));
      y = Math.min(GRID_H - 1, Math.max(0, y + (d === 2 ? 1 : d === 3 ? -1 : 0)));
    }
  }
  return grid;
}
