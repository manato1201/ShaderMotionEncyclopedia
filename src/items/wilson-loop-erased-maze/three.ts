/* 迷路生成(ウィルソン法, Three.js)
   ランダムウォークのループを消しながら木へつなぐと、偏りのない迷路ができる。
   完成した迷路には閉路がなく、どの2マスの間にも道がちょうど1本だけある。 */
import { rng } from "../../kit/math";

export const MAZE_LOOP = 6;
export const COLS = 22;
export const ROWS = 15;

export type Maze = {
  /** 右の壁があるか(行優先) */
  wallRight: boolean[];
  /** 下の壁があるか */
  wallDown: boolean[];
  /** 壁が取り除かれた順序(生成アニメーション用) */
  carveOrder: { index: number; side: "right" | "down" }[];
  /** 入口から出口への解の経路(マス番号) */
  solution: number[];
};

export function generateMaze(): Maze {
  const rand = rng(31415);
  const n = COLS * ROWS;
  const wallRight = new Array<boolean>(n).fill(true);
  const wallDown = new Array<boolean>(n).fill(true);
  const inTree = new Array<boolean>(n).fill(false);
  const carveOrder: Maze["carveOrder"] = [];
  const idx = (x: number, y: number) => y * COLS + x;
  const neighbors = (x: number, y: number): [number, number][] => {
    const list: [number, number][] = [];
    if (x > 0) list.push([x - 1, y]);
    if (x < COLS - 1) list.push([x + 1, y]);
    if (y > 0) list.push([x, y - 1]);
    if (y < ROWS - 1) list.push([x, y + 1]);
    return list;
  };
  const carve = (x: number, y: number, nx: number, ny: number) => {
    if (nx === x + 1) { wallRight[idx(x, y)] = false; carveOrder.push({ index: idx(x, y), side: "right" }); }
    if (nx === x - 1) { wallRight[idx(nx, ny)] = false; carveOrder.push({ index: idx(nx, ny), side: "right" }); }
    if (ny === y + 1) { wallDown[idx(x, y)] = false; carveOrder.push({ index: idx(x, y), side: "down" }); }
    if (ny === y - 1) { wallDown[idx(nx, ny)] = false; carveOrder.push({ index: idx(nx, ny), side: "down" }); }
  };
  // 最初の1マスを木に入れる
  inTree[idx(COLS - 1, ROWS - 1)] = true;
  let remaining = n - 1;
  while (remaining > 0) {
    // 木の外のマスからランダムウォークし、ループを消す
    let start: number;
    do { start = Math.floor(rand() * n); } while (inTree[start]);
    const path: [number, number][] = [[start % COLS, Math.floor(start / COLS)]];
    const inPath = new Map<number, number>([[start, 0]]);
    let [x, y] = path[0]!;
    while (!inTree[idx(x, y)]) {
      const ns = neighbors(x, y);
      const [nx, ny] = ns[Math.floor(rand() * ns.length)]!;
      const ni = idx(nx, ny);
      if (inPath.has(ni)) {
        // ループを消す
        const cut = inPath.get(ni)!;
        for (let i = path.length - 1; i > cut; i--) inPath.delete(idx(path[i]![0], path[i]![1]));
        path.length = cut + 1;
      } else {
        inPath.set(ni, path.length);
        path.push([nx, ny]);
      }
      x = nx; y = ny;
    }
    // 経路を木へつなぐ
    for (let i = 0; i < path.length - 1; i++) {
      const [cx, cy] = path[i]!;
      const [nx, ny] = path[i + 1]!;
      carve(cx, cy, nx, ny);
      if (!inTree[idx(cx, cy)]) { inTree[idx(cx, cy)] = true; remaining--; }
    }
  }
  // 解: 左上から右下へ BFS
  const prev = new Array<number>(n).fill(-1);
  const queue = [0];
  prev[0] = 0;
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur === n - 1) break;
    const cx = cur % COLS;
    const cy = Math.floor(cur / COLS);
    const moves: [number, boolean][] = [
      [idx(cx + 1, cy), cx < COLS - 1 && !wallRight[cur]],
      [idx(cx - 1, cy), cx > 0 && !wallRight[idx(cx - 1, cy)]],
      [idx(cx, cy + 1), cy < ROWS - 1 && !wallDown[cur]],
      [idx(cx, cy - 1), cy > 0 && !wallDown[idx(cx, cy - 1)]],
    ];
    for (const [ni, open] of moves) {
      if (open && prev[ni] === -1) { prev[ni] = cur; queue.push(ni); }
    }
  }
  const solution: number[] = [];
  let cur = n - 1;
  while (cur !== 0) { solution.push(cur); cur = prev[cur]!; }
  solution.push(0);
  solution.reverse();
  return { wallRight, wallDown, carveOrder, solution };
}
