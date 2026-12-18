/* 凹凸に吸着するシート(シュリンクラップ投影)(Three.js)
   地形の高さ関数と、シートの各点を地形+隙間0.045へ投影する芯。
   デモのシートは72x48分割で demo.ts が組む。 */

export const LOOP = 6;
export const SHEET_SEGMENTS_X = 72;
export const SHEET_SEGMENTS_Z = 48;
export const GAP = 0.045;

/** 丘の地形の高さ(デモと同じ式) */
export function terrainHeight(x: number, z: number): number {
  return 0.72 * Math.exp(-((x + 1.55) ** 2 + (z + 0.5) ** 2) / 1.7)
    + 0.95 * Math.exp(-((x - 1.35) ** 2 + (z - 0.35) ** 2) / 1.25)
    + 0.42 * Math.exp(-((x - 0.1) ** 2 + (z + 1.45) ** 2) / 0.9)
    + 0.1 * Math.sin(x * 1.7) * Math.cos(z * 1.9);
}

/** シートの点の高さ。on は地形へ吸着し、off は平らなまま丘に食い込む */
export function sheetHeight(x: number, z: number, lift: number, on: boolean): number {
  return on ? terrainHeight(x, z) + GAP + lift : 0.78 + lift * 0.55;
}
