
// セルオートマトン(Three.js)。48×32 の格子を B3/S23 で24世代分あらかじめ計算する。
export const CELLULAR_AUTOMATA_LOOP = 6;
export const CELL_W = 48;
export const CELL_H = 32;
export const CELL_GENS = 24;
function seedGrid(): Uint8Array {
  const g = new Uint8Array(CELL_W * CELL_H);
  const put = (x: number, y: number) => { g[((y + CELL_H) % CELL_H) * CELL_W + ((x + CELL_W) % CELL_W)] = 1; };
  const putAll = (pts: readonly (readonly [number, number])[]) => { for (const [x, y] of pts) put(x, y); };
  // グライダー2機(斜めに滑る。右は逆向き)
  putAll([[4, 3], [5, 4], [3, 5], [4, 5], [5, 5]]);
  putAll([[43, 3], [42, 4], [44, 5], [43, 5], [42, 5]]);
  // Rペントミノ(長く崩れながら模様を広げる)
  putAll([[16, 4], [17, 4], [15, 5], [16, 5], [16, 6]]);
  // 軽量宇宙船(横へ進む)
  putAll([[31, 5], [34, 5], [30, 6], [30, 7], [34, 7], [30, 8], [31, 8], [32, 8], [33, 8]]);
  // 静止するブロック
  putAll([[12, 8], [13, 8], [12, 9], [13, 9]]);
  // 振動子: ブリンカー2つ・ヒキガエル・ビーコン
  putAll([[6, 14], [7, 14], [8, 14]]);
  putAll([[38, 26], [39, 26], [40, 26]]);
  putAll([[9, 25], [10, 25], [11, 25], [8, 26], [9, 26], [10, 26]]);
  putAll([[40, 12], [41, 12], [40, 13], [42, 14], [43, 14], [43, 15]]);
  // 振動子パルサー(周期3、中央の大きな模様)
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    for (const i of [2, 3, 4]) {
      put(24 + sx * i, 17 + sy * 1); put(24 + sx * 1, 17 + sy * i);
      put(24 + sx * i, 17 + sy * 6); put(24 + sx * 6, 17 + sy * i);
    }
  }
  return g;
}
function stepGrid(g: Uint8Array): Uint8Array {
  const next = new Uint8Array(CELL_W * CELL_H);
  for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) {
    let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      n += g[((y + dy + CELL_H) % CELL_H) * CELL_W + ((x + dx + CELL_W) % CELL_W)]!;
    }
    const alive = g[y * CELL_W + x] === 1;
    next[y * CELL_W + x] = (n === 3 || (alive && n === 2)) ? 1 : 0;
  }
  return next;
}
export const CELL_GENERATIONS: Uint8Array[] = (() => {
  const gens = [seedGrid()];
  for (let i = 1; i < CELL_GENS; i++) gens.push(stepGrid(gens[i - 1]!));
  return gens;
})();
export function cellGenerationAt(t: number, on: boolean): number {
  if (!on) return 0;
  const tt = ((t % CELLULAR_AUTOMATA_LOOP) + CELLULAR_AUTOMATA_LOOP) % CELLULAR_AUTOMATA_LOOP;
  return Math.min(CELL_GENS - 1, Math.floor((tt / CELLULAR_AUTOMATA_LOOP) * CELL_GENS));
}
export function liveCells(gen: number): number {
  let n = 0;
  for (const v of CELL_GENERATIONS[gen]!) n += v;
  return n;
}
