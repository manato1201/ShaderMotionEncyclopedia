/* 雲塊の影(体積影)(Three.js)
   光の向きに密度を刻んで光学的厚さτを積分し、透過率 exp(-τ) を得る芯。
   デモは雲の球46個の深さから同じ透過率を近似する。 */

export const LOOP = 5;
export const CLOUD_PUFFS = 46;
export const MAX_TAU = 2.7;

/** 光学的厚さτから透過率。τ=2.7 で約7%まで落ちる */
export function transmittance(tau: number, on: boolean): number {
  return on ? Math.exp(-tau) : 1;
}

/** 密度を返す関数を光の向きへ steps 段刻んでτを積分する(ライトマーチング) */
export function lightMarchTau(
  densityAt: (x: number, y: number, z: number) => number,
  origin: [number, number, number],
  sunDir: [number, number, number],
  steps = 8,
  stepSize = 0.18,
): number {
  let tau = 0;
  for (let i = 1; i <= steps; i++) {
    tau += densityAt(
      origin[0] + sunDir[0] * stepSize * i,
      origin[1] + sunDir[1] * stepSize * i,
      origin[2] + sunDir[2] * stepSize * i,
    ) * stepSize;
  }
  return tau;
}
