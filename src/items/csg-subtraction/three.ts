/* 差集合で彫り込む(CSG subtraction, Three.js)
   石の塊から球と円筒の道具で形を引く。塊は小さな立方体の集まりで表し、
   道具の内側に入った立方体を取り除くことで、貫通穴と窪みの内壁まで実物として見える。 */

export const CSG_LOOP = 5;
/** 塊の一辺の分割数 */
export const GRID = 11;

export type Voxel = { pos: [number, number, number]; removedAt: number };

/** 道具(球+横向き円筒)が掃引する範囲に入るボクセルと、消える時刻を決める */
export function buildVoxels(size: number): Voxel[] {
  const voxels: Voxel[] = [];
  const step = size / GRID;
  for (let ix = 0; ix < GRID; ix++) {
    for (let iy = 0; iy < GRID; iy++) {
      for (let iz = 0; iz < GRID; iz++) {
        const x = -size / 2 + (ix + 0.5) * step;
        const y = (iy + 0.5) * step;
        const z = -size / 2 + (iz + 0.5) * step;
        // 球の窪み(手前右上)と、横に貫通する円筒の穴
        const inSphere = Math.hypot(x - 0.42, y - 1.62, z - 0.55) < 0.52;
        const inCylinder = Math.hypot(y - 0.78, z + 0.05) < 0.34;
        let removedAt = -1;
        if (inCylinder) removedAt = 0.18 + (x + size / 2) / size * 0.34; // 左から右へ掘り進む
        if (inSphere) removedAt = Math.max(removedAt, 0.58 + (0.55 - z) * 0.22);
        voxels.push({ pos: [x, y, z], removedAt });
      }
    }
  }
  return voxels;
}
