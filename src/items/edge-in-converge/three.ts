// 縁から集まる(外側が先に動く)(Three.js)
// 遅れ = (1 − 中心からの距離 / 最大距離) × 2.0s。姿は時刻 t と比較の on だけで決まるので、シークしても同じ絵になる。
import * as THREE from "three";

export type EdgeInConverge = {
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

function maxRadius(p: EdgeInConverge): number {
  return Math.hypot(((p.cols - 1) / 2) * p.spacing, ((p.rows - 1) / 2) * p.spacing);
}

/** 0〜1 の遅れの割合。x・z は格子の中心からの位置 */
export function delay01(p: EdgeInConverge, _col: number, _row: number, x: number, z: number): number {
  return 1 - Math.hypot(x, z) / maxRadius(p);
}

const smooth = (a: number, b: number, x: number): number => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/** 進み具合 0〜1。遅れて進み、4.7s から 5.6s で戻る */
export function amountAt(p: EdgeInConverge, col: number, row: number, x: number, z: number, t: number, on: boolean): number {
  const d = on ? delay01(p, col, row, x, z) * p.spread : 0;
  return smooth(p.start + d, p.start + d + p.duration, t) * (1 - smooth(p.reset, p.reset + 0.9, t));
}

export function createEdgeInConverge(
  p: EdgeInConverge,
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
      const k = 1.65 - 0.65 * a;
      c.obj.position.set(c.x * k, 0.55 - 0.37 * a, c.z * k);
      c.obj.scale.setScalar(1 + 0.2 * a);
      tint(c.mat, a);
      }
    },
  };
}
