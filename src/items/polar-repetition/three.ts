/* 輪状配置(放射状の花びら)(Three.js)
   同じ花びらを等角度で繰り返す配置の芯。デモの花は demo.ts が組む。 */

export const LOOP = 6;
export const OUTER_PETALS = 12; // 30°ごと
export const INNER_PETALS = 8; // 45°ごと

export type PetalTransform = { angleDeg: number; radius: number; ring: "outer" | "inner" };

/** 外側12枚・内側8枚の花びらの角度と半径 */
export function petalTransforms(): PetalTransform[] {
  const out: PetalTransform[] = [];
  for (let i = 0; i < OUTER_PETALS; i++) out.push({ angleDeg: (360 / OUTER_PETALS) * i, radius: 0.62, ring: "outer" });
  for (let i = 0; i < INNER_PETALS; i++) out.push({ angleDeg: (360 / INNER_PETALS) * i + 22.5, radius: 0.34, ring: "inner" });
  return out;
}
