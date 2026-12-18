/* リトポロジーの四角形エッジフロー(Three.js)
   高密度スカルプトの表面に、変形で伸びる方向と稜線に沿う四角形の流れを張り直す。
   関節や目の周りは同心円状のループにすると、曲げても潰れにくい。 */
import { rng } from "../../kit/math";

export const RETOPO_LOOP = 10;

export type Segment = { a: [number, number, number]; b: [number, number, number]; x: number };

/** 頭の形(少し縦長の球)の表面の点 */
function headPoint(theta: number, phi: number): [number, number, number] {
  const r = 0.78;
  const x = r * Math.sin(phi) * Math.sin(theta) * 0.86;
  const y = r * Math.cos(phi) * 1.08;
  const z = r * Math.sin(phi) * Math.cos(theta) * 0.94;
  return [x, y, z];
}

/** 流れのない三角形の網(スカルプトの生メッシュ) */
export function triangleMesh(): Segment[] {
  const rand = rng(2024);
  const pts: [number, number, number][] = [];
  for (let i = 0; i < 260; i++) {
    pts.push(headPoint(rand() * Math.PI * 2, Math.acos(2 * rand() - 1)));
  }
  const segs: Segment[] = [];
  for (const p of pts) {
    // 近い点同士を結ぶ(向きに規則はない)
    const near = pts
      .map((q) => ({ q, d: Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) }))
      .filter((e) => e.d > 0.01)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    for (const e of near) segs.push({ a: p, b: e.q, x: (p[0] + e.q[0]) / 2 });
  }
  return segs.sort((a, b) => a.x - b.x);
}

/** 四角形の流れ(緯度・経度のループ+目の周りの同心円) */
export function quadFlow(): Segment[] {
  const segs: Segment[] = [];
  const rings = 13;
  const around = 24;
  const grid: [number, number, number][][] = [];
  for (let r = 0; r <= rings; r++) {
    const phi = 0.18 + (r / rings) * (Math.PI - 0.36);
    const row: [number, number, number][] = [];
    for (let c = 0; c < around; c++) {
      row.push(headPoint((c / around) * Math.PI * 2, phi));
    }
    grid.push(row);
  }
  for (let r = 0; r <= rings; r++) {
    for (let c = 0; c < around; c++) {
      const p = grid[r]![c]!;
      const next = grid[r]![(c + 1) % around]!;
      segs.push({ a: p, b: next, x: (p[0] + next[0]) / 2 });
      if (r < rings) {
        const below = grid[r + 1]![c]!;
        segs.push({ a: p, b: below, x: (p[0] + below[0]) / 2 });
      }
    }
  }
  return segs.sort((a, b) => a.x - b.x);
}
