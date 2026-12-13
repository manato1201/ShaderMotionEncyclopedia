// 列の滝(列ごとに落ちて積む)(Three.js)
// 遅れ = (列 / 6 × 0.85 + 上からの段 / 4 × 0.15) × 2.2s。姿は時刻 t と比較の on だけで決まるので、シークしても同じ絵になる。
import * as THREE from "three";

export type ColumnCascade = {
  cols: number;
  rows: number;
  spacing: number;
  loop: number;
  /** 動き始める時刻 */
  start: number;
  /** 遅れの最大値(秒) */
  spread: number;
  /** 1 個が動くのにかかる秒数 */
  duration: number;
  /** 戻し始める時刻(進んで止まる動き用) */
  reset: number;
};

/** 0〜1 の遅れの割合 */
export function delay01(p: ColumnCascade, col: number, row: number): number {
  return (col / (p.cols - 1)) * 0.85 + ((p.rows - 1 - row) / (p.rows - 1)) * 0.15;
}

const smooth = (a: number, b: number, x: number): number => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/** 進み具合 0〜1。遅れて進み、4.7s から 5.6s で戻る */
export function amountAt(p: ColumnCascade, col: number, row: number, _x: number, _z: number, t: number, on: boolean): number {
  const d = on ? delay01(p, col, row) * p.spread : 0;
  return smooth(p.start + d, p.start + d + p.duration, t) * (1 - smooth(p.reset, p.reset + 0.9, t));
}

export function createColumnCascade(
  p: ColumnCascade,
  geometry: THREE.BufferGeometry,
  materials: { make: () => THREE.Material; base: THREE.ColorRepresentation; accent: THREE.ColorRepresentation },
): { group: THREE.Group; update(t: number, on: boolean): void } {
  const group = new THREE.Group();
  const baseCol = new THREE.Color(materials.base);
  const accentCol = new THREE.Color(materials.accent);
  const tmp = new THREE.Color();
  const tint = (mat: THREE.MeshStandardMaterial | null, a: number): void => {
    if (!mat) return;
    mat.color.copy(tmp.copy(baseCol).lerp(accentCol, a));
    mat.emissive.copy(accentCol);
    mat.emissiveIntensity = 0.35 * a;
  };
  const cells: { col: number; row: number; x: number; z: number; obj: THREE.Object3D; mat: THREE.MeshStandardMaterial | null }[] = [];
  for (let row = 0; row < p.rows; row++) {
    for (let col = 0; col < p.cols; col++) {
      const x = (col - (p.cols - 1) / 2) * p.spacing;
      const z = (row - (p.rows - 1) / 2) * p.spacing;
      const mat = materials.make() as THREE.MeshStandardMaterial;
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
      cells.push({ col, row, x, z, obj: mesh, mat });
    }
  }
  return {
    group,
    update(t, on) {
      for (const c of cells) {
      const a = amountAt(p, c.col, c.row, c.x, c.z, t, on);
      c.obj.position.set(c.x, 0.35 + c.row * p.spacing + 1.1 * (1 - a), -0.25 * (1 - a));
      tint(c.mat, a);
      }
    },
  };
}
