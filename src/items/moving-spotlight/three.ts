// 移動するスポットライト(Three.js)
// 器具そのものをレールの上で横へ運ぶ。位置は x = A·cos(2πt/T) の往復で、端でゆっくり折り返す。
// 的は器具と同じ x で z = -0.4 に置くので、影の向きはほぼ変わらず、明るい場所だけが床を滑る。
import * as THREE from "three";

export type MovingSpot = {
  loop: number; // 往復の秒数 T
  amp: number; // 移動の振幅 A
  height: number; // 器具の高さ
  z: number; // 器具の奥行き位置
  angleDeg: number; // スポットの半角(度)
};

/** 時刻 t の器具の x 位置。travel = 0 なら中央に固定 */
export function spotX(p: MovingSpot, t: number, travel = 1): number {
  return p.amp * travel * Math.cos((2 * Math.PI * t) / p.loop);
}

/** レール上を運ぶスポットライト一式(器具の筒+光)。update(t, travel) で位置を決める */
export function createMovingSpot(
  p: MovingSpot,
  bodyMaterial: THREE.Material,
  lensMaterial: THREE.Material,
): { group: THREE.Group; spot: THREE.SpotLight; update(t: number, travel?: number): void } {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.42, 24), bodyMaterial);
  body.rotation.x = 0.35;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24), lensMaterial);
  lens.position.set(0, -0.2, 0.07);
  lens.rotation.x = Math.PI / 2 + 0.35;
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.06), bodyMaterial);
  yoke.position.y = 0.32;
  group.add(body, lens, yoke);
  group.traverse((c) => { c.castShadow = true; });

  const spot = new THREE.SpotLight("#ffe2bd", 30, 0, THREE.MathUtils.degToRad(p.angleDeg), 0.5, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0005;
  return {
    group,
    spot,
    update(t: number, travel = 1) {
      const x = spotX(p, t, travel);
      group.position.set(x, p.height, p.z);
      spot.position.set(x, p.height, p.z);
      spot.target.position.set(x, 0.6, -0.4);
      spot.target.updateMatrixWorld();
    },
  };
}
