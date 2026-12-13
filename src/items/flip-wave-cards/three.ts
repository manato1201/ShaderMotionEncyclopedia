// めくる波(カードを列ごとに返す)(Three.js)
// 遅れ = 列 / 6 × 2.0s、角度 = 進み具合 × 180°。姿は時刻 t と比較の on だけで決まるので、シークしても同じ絵になる。
import * as THREE from "three";

export type FlipWaveCards = {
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
export function delay01(p: FlipWaveCards, col: number, _row: number): number {
  return col / (p.cols - 1);
}

const smooth = (a: number, b: number, x: number): number => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/** 進み具合 0〜1。遅れて進み、4.7s から 5.6s で戻る */
export function amountAt(p: FlipWaveCards, col: number, row: number, _x: number, _z: number, t: number, on: boolean): number {
  const d = on ? delay01(p, col, row) * p.spread : 0;
  return smooth(p.start + d, p.start + d + p.duration, t) * (1 - smooth(p.reset, p.reset + 0.9, t));
}

export function createFlipWaveCards(
  p: FlipWaveCards,
  geometry: THREE.BufferGeometry, faceGeometry: THREE.BufferGeometry,
  materials: { base: THREE.Material; accent: THREE.Material },
): { group: THREE.Group; update(t: number, on: boolean): void } {
  const group = new THREE.Group();
  const cells: { col: number; row: number; x: number; z: number; obj: THREE.Object3D; mat: THREE.MeshStandardMaterial | null }[] = [];
  for (let row = 0; row < p.rows; row++) {
    for (let col = 0; col < p.cols; col++) {
      const x = (col - (p.cols - 1) / 2) * p.spacing;
      const z = (row - (p.rows - 1) / 2) * p.spacing;
      const card = new THREE.Group();
      const body = new THREE.Mesh(geometry, materials.base);
      const face = new THREE.Mesh(faceGeometry, materials.accent);
      face.position.z = -0.032;
      body.castShadow = body.receiveShadow = true;
      card.add(body, face);
      group.add(card);
      cells.push({ col, row, x, z, obj: card, mat: null });
    }
  }
  return {
    group,
    update(t, on) {
      for (const c of cells) {
      const a = amountAt(p, c.col, c.row, c.x, c.z, t, on);
      c.obj.position.set(c.x, 0.55 + c.row * 0.82, 0);
      c.obj.rotation.x = Math.PI * a;
      }
    },
  };
}
