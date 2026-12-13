// 二重らせんの並び(位相で回す)(Three.js)
// 角度 = 段 / 23 × 720° + 時刻 / 8s × 360°。姿は時刻 t と比較の on だけで決まるので、シークしても同じ絵になる。
import * as THREE from "three";

export type HelixArray = {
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
export function delay01(p: HelixArray, col: number, _row: number): number {
  return col / (p.cols - 1);
}

/** らせんでは amount は使わず、角度の式で姿を決める(HUD 用に回転の割合を返す) */
export function amountAt(p: HelixArray, col: number, row: number, _x: number, _z: number, t: number, on: boolean): number {
  void col;
  void row;
  void on;
  return (t % p.loop) / p.loop;
}

export function createHelixArray(
  p: HelixArray,
  geometry: THREE.BufferGeometry,
  materials: { base: THREE.Material; accent: THREE.Material; rung: THREE.Material },
): { group: THREE.Group; update(t: number, on: boolean): void } {
  const group = new THREE.Group();
  const balls: { step: number; strand: number; mesh: THREE.Mesh }[] = [];
  for (let strand = 0; strand < 2; strand++) {
    for (let step = 0; step < p.cols; step++) {
      const mesh = new THREE.Mesh(geometry, strand === 0 ? materials.base : materials.accent);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
      balls.push({ step, strand, mesh });
    }
  }
  const rungGeo = new THREE.CylinderGeometry(0.025, 0.025, 1, 8);
  const rungs: { step: number; mesh: THREE.Mesh }[] = [];
  for (let step = 0; step < p.cols; step += 2) {
    const mesh = new THREE.Mesh(rungGeo, materials.rung);
    mesh.castShadow = true;
    group.add(mesh);
    rungs.push({ step, mesh });
  }
  const pos = (step: number, strand: number, t: number, on: boolean): THREE.Vector3 => {
    if (!on) return new THREE.Vector3((step - (p.cols - 1) / 2) * p.spacing, 0.8 + strand * 0.55, 0);
    const ang = (step / (p.cols - 1)) * Math.PI * 4 + strand * Math.PI + (t / p.loop) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(ang) * 0.85, 0.35 + step * 0.11, Math.sin(ang) * 0.85);
  };
  const up = new THREE.Vector3(0, 1, 0);
  return {
    group,
    update(t, on) {
      for (const b of balls) b.mesh.position.copy(pos(b.step, b.strand, t, on));
      for (const r of rungs) {
        const a = pos(r.step, 0, t, on);
        const b = pos(r.step, 1, t, on);
        const dir = b.clone().sub(a);
        r.mesh.position.copy(a).add(b).multiplyScalar(0.5);
        r.mesh.scale.set(1, dir.length(), 1);
        r.mesh.quaternion.setFromUnitVectors(up, dir.normalize());
      }
    },
  };
}
