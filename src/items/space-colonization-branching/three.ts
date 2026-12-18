/* 枝分かれする樹木(空間占拠)(Three.js)
   誘引点260個へ枝先が歩幅0.21で伸び、近づいた誘引点を消す空間占拠法の芯。
   デモの樹木の描画は demo.ts が組む。 */

export const LOOP = 8;
export const ATTRACTOR_COUNT = 260;
export const BRANCH_STEP = 0.21;
export const KILL_DISTANCE = 0.24;
export const REACH_DISTANCE = 1.15;

export type BranchNode = { x: number; y: number; parent: number };

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** 樹冠の中に誘引点を撒き、枝を育てた節の列を返す */
export function growTree(seed = 777, attractors = ATTRACTOR_COUNT): BranchNode[] {
  const rand = rng(seed);
  const points: { x: number; y: number; alive: boolean }[] = [];
  for (let i = 0; i < attractors; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand());
    points.push({ x: Math.cos(a) * r * 1.5, y: 2.1 + Math.sin(a) * r * 1.1, alive: true });
  }
  const nodes: BranchNode[] = [{ x: 0, y: 0, parent: -1 }];
  for (let iter = 0; iter < 220; iter++) {
    const growth = new Map<number, { dx: number; dy: number; count: number }>();
    for (const p of points) {
      if (!p.alive) continue;
      let best = -1;
      let bestD = Infinity;
      nodes.forEach((n, i) => {
        const d = Math.hypot(p.x - n.x, p.y - n.y);
        if (d < bestD) { bestD = d; best = i; }
      });
      if (bestD < KILL_DISTANCE) { p.alive = false; continue; }
      if (best >= 0 && bestD < REACH_DISTANCE) {
        const n = nodes[best]!;
        const g = growth.get(best) ?? { dx: 0, dy: 0, count: 0 };
        g.dx += (p.x - n.x) / bestD;
        g.dy += (p.y - n.y) / bestD;
        g.count++;
        growth.set(best, g);
      }
    }
    if (growth.size === 0) break;
    for (const [parent, g] of growth) {
      const len = Math.hypot(g.dx, g.dy) || 1;
      const n = nodes[parent]!;
      nodes.push({ x: n.x + (g.dx / len) * BRANCH_STEP, y: n.y + (g.dy / len) * BRANCH_STEP, parent });
    }
  }
  return nodes;
}
