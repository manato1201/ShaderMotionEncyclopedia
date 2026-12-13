// 跳ねる波(点が列ごとに跳ぶ)(Three.js)
// 遅れ = 列 / 10 × 2.0s、高さ = 0.85 × 4u(1 − u)。姿は時刻 t と比較の on だけで決まるので、シークしても同じ絵になる。
import * as THREE from "three";

export type BounceWaveDots = {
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
export function delay01(p: BounceWaveDots, col: number, _row: number): number {
  return col / (p.cols - 1);
}

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/** 跳ねの割合 u(0〜1)。跳ねていない間は 0 か 1 に張り付く */
export function phaseAt(p: BounceWaveDots, col: number, row: number, t: number, on: boolean): number {
  const d = on ? delay01(p, col, row) * p.spread : 0;
  return clamp01((t - p.start - d) / p.duration);
}

/** 跳ねの高さの割合。放物線 4u(1 − u) */
export function amountAt(p: BounceWaveDots, col: number, row: number, _x: number, _z: number, t: number, on: boolean): number {
  const u = phaseAt(p, col, row, t, on);
  return 4 * u * (1 - u);
}

export function createBounceWaveDots(
  p: BounceWaveDots,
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
      const z = (row - (p.rows - 1) / 2) * 0.48;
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
      const u = phaseAt(p, c.col, c.row, t, on);
      const stretch = a > 0 ? 1 + 0.18 * Math.abs(1 - 2 * u) : 1;
      c.obj.position.set(c.x, 0.14 + 0.85 * a, c.z);
      c.obj.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
      tint(c.mat, a);
      }
    },
  };
}
