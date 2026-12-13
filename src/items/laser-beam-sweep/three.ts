// レーザーの走査(Three.js)
// 着弾点は x = A·cos(2πt/T) の往復に上下の揺れを重ねて決める。
// 線は細い円柱を発射口から着弾点へ向け直し、着弾点には発光の小球を置く。
import * as THREE from "three";

export type Laser = {
  loop: number; // 往復の秒数
  amp: number; // 走査の振幅
  baseY: number; // 着弾点の高さの中心
  bobY: number; // 上下の揺れの振幅
};

/** 時刻 t の着弾点。sweep = 0 なら中央固定。z は壁の位置 */
export function laserHit(p: Laser, t: number, z: number, sweep = 1): THREE.Vector3 {
  const a = (2 * Math.PI * t) / p.loop;
  return new THREE.Vector3(p.amp * sweep * Math.cos(a), p.baseY + p.bobY * sweep * Math.sin(2 * a), z);
}

/** レーザー一式(線+着弾点)。from は発射口。update(t, sweep) で向きを決める */
export function createLaser(
  p: Laser,
  from: THREE.Vector3,
  wallZ: number,
  beamMaterial: THREE.Material,
  dotMaterial: THREE.Material,
): { group: THREE.Group; update(t: number, sweep?: number): THREE.Vector3 } {
  const group = new THREE.Group();
  const beamGeo = new THREE.CylinderGeometry(0.012, 0.012, 1, 8, 1, true);
  beamGeo.translate(0, 0.5, 0); // 根元を原点に +Y へ
  const beam = new THREE.Mesh(beamGeo, beamMaterial);
  beam.position.copy(from);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), dotMaterial);
  group.add(beam, dot);
  const dir = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  return {
    group,
    update(t: number, sweep = 1) {
      const hit = laserHit(p, t, wallZ, sweep);
      dir.copy(hit).sub(from);
      beam.scale.set(1, dir.length(), 1);
      beam.quaternion.setFromUnitVectors(up, dir.normalize());
      dot.position.copy(hit);
      return hit;
    },
  };
}
