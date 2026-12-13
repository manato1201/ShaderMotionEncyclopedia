// ばらばらの順番(固定シードの乱数)(Three.js)
// 遅れ = hash(番号 + 1) × 2.4s。姿は時刻 t と比較の on だけで決まるので、シークしても同じ絵になる。
import * as THREE from "three";

export type RandomDelayOrder = {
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

function hash01(i: number): number {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}

/** 0〜1 の遅れの割合。番号のハッシュで決まるので毎回同じ散らばりになる */
export function delay01(p: RandomDelayOrder, col: number, row: number): number {
  return hash01(row * p.cols + col + 1);
}

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/** 山の割合 0〜1。sin の山を 1.5 乗して頂上を締める */
export function amountAt(p: RandomDelayOrder, col: number, row: number, _x: number, _z: number, t: number, on: boolean): number {
  const d = on ? delay01(p, col, row) * p.spread : 0;
  const u = clamp01((t - p.start - d) / p.duration);
  return u <= 0 || u >= 1 ? 0 : Math.pow(Math.sin(Math.PI * u), 1.5);
}

export function createRandomDelayOrder(
  p: RandomDelayOrder,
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
      c.obj.position.set(c.x, 0.15 + 0.65 * a, c.z);
      c.obj.scale.setScalar(1 + 0.25 * a);
      tint(c.mat, a);
      }
    },
  };
}
