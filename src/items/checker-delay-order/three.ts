// 市松の順番(2色で交互に遅らせる)(Three.js)
// 遅れ = ((列 + 行) % 2) × 1.6s。姿は時刻 t と比較の on だけで決まるので、シークしても同じ絵になる。
import * as THREE from "three";

export type CheckerDelayOrder = {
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
export function delay01(_p: CheckerDelayOrder, col: number, row: number): number {
  return (col + row) % 2;
}

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/** 山の割合 0〜1。sin の山を 1.5 乗して頂上を締める */
export function amountAt(p: CheckerDelayOrder, col: number, row: number, _x: number, _z: number, t: number, on: boolean): number {
  const d = on ? delay01(p, col, row) * p.spread : 0;
  const u = clamp01((t - p.start - d) / p.duration);
  return u <= 0 || u >= 1 ? 0 : Math.pow(Math.sin(Math.PI * u), 1.5);
}

export function createCheckerDelayOrder(
  p: CheckerDelayOrder,
  geometry: THREE.BufferGeometry,
  materials: { base: THREE.Material; accent: THREE.Material },
): { group: THREE.Group; update(t: number, on: boolean): void } {
  const group = new THREE.Group();
  const cells: { col: number; row: number; x: number; z: number; obj: THREE.Object3D; mat: THREE.MeshStandardMaterial | null }[] = [];
  for (let row = 0; row < p.rows; row++) {
    for (let col = 0; col < p.cols; col++) {
      const x = (col - (p.cols - 1) / 2) * p.spacing;
      const z = (row - (p.rows - 1) / 2) * p.spacing;
      const mesh = new THREE.Mesh(geometry, (col + row) % 2 === 0 ? materials.base : materials.accent);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
      cells.push({ col, row, x, z, obj: mesh, mat: null });
    }
  }
  return {
    group,
    update(t, on) {
      for (const c of cells) {
      const a = amountAt(p, c.col, c.row, c.x, c.z, t, on);
      c.obj.position.set(c.x, 0.06 + 0.5 * a, c.z);
      c.obj.scale.setScalar(1 + 0.12 * a);
      }
    },
  };
}
