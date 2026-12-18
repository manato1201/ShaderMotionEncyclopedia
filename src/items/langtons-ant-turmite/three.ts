/* ラングトンの蟻(Three.js)
   白いマスでは右へ、黒いマスでは左へ曲がり、マスの色を反転して進む。
   しばらく不規則にさまよった後、周期的な帯(高速道路)を伸ばし始める。 */

export const LANGTON_LOOP = 5;
export const COLS = 84;
export const ROWS = 56;
export const MAX_STEPS = 11800;

export type AntRun = {
  /** 各ステップで反転したマスの番号 */
  flips: Int32Array;
  /** 各ステップ後の蟻の位置(列, 行)と向き */
  ant: Int16Array;
  blackAtEnd: number;
};

export function simulateAnt(): AntRun {
  const grid = new Uint8Array(COLS * ROWS);
  const flips = new Int32Array(MAX_STEPS);
  const ant = new Int16Array(MAX_STEPS * 3);
  let x = Math.floor(COLS / 2);
  let y = Math.floor(ROWS / 2);
  let dir = 0; // 0=上 1=右 2=下 3=左
  const dx = [0, 1, 0, -1];
  const dy = [-1, 0, 1, 0];
  let black = 0;
  for (let s = 0; s < MAX_STEPS; s++) {
    const idx = y * COLS + x;
    if (grid[idx] === 0) {
      dir = (dir + 1) % 4;
      grid[idx] = 1;
      black++;
    } else {
      dir = (dir + 3) % 4;
      grid[idx] = 0;
      black--;
    }
    flips[s] = idx;
    x = (x + dx[dir]! + COLS) % COLS;
    y = (y + dy[dir]! + ROWS) % ROWS;
    ant[s * 3] = x;
    ant[s * 3 + 1] = y;
    ant[s * 3 + 2] = dir;
  }
  return { flips, ant, blackAtEnd: black };
}
