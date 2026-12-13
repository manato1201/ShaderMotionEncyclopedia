// サーチライトの首振り(Three.js)
// 光源は塔の上に固定し、向きだけを az = A·cos(2πt/T) で振る。端で減速するので重い器具らしく見える。
// 光の柱は加算合成の円錐を薄く重ね、実際の照明はスポットライトが作る。
import * as THREE from "three";

export type Searchlight = {
  loop: number; // 往復の秒数 T
  ampDeg: number; // 首振りの振幅(度)
  angleDeg: number; // スポットの半角(度)
  reach: number; // 的までの水平距離の目安
};

/** 時刻 t の首振り角度(ラジアン)。sweep = 0 なら正面固定 */
export function sweepAzimuth(p: Searchlight, t: number, sweep = 1): number {
  return THREE.MathUtils.degToRad(p.ampDeg) * sweep * Math.cos((2 * Math.PI * t) / p.loop);
}

/** 探照灯一式(器具+光の柱+スポット)。原点が光源の位置。update(t, sweep) で向きを決める */
export function createSearchlight(
  p: Searchlight,
  bodyMaterial: THREE.Material,
  lensMaterial: THREE.Material,
): { group: THREE.Group; spot: THREE.SpotLight; update(t: number, sweep?: number): void } {
  const group = new THREE.Group();
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.5, 28), bodyMaterial);
  drum.rotation.x = Math.PI / 2;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.28, 28), lensMaterial);
  lens.position.z = 0.26;
  const beamLen = 9;
  const beamGeo = new THREE.ConeGeometry(Math.tan(THREE.MathUtils.degToRad(p.angleDeg)) * beamLen, beamLen, 32, 1, true);
  beamGeo.translate(0, -beamLen / 2, 0);
  beamGeo.rotateX(-Math.PI / 2); // 頂点を原点に、+Z へ伸ばす
  const beam = new THREE.Mesh(
    beamGeo,
    new THREE.MeshBasicMaterial({ color: "#cfe6ff", transparent: true, opacity: 0.10, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  );
  beam.position.z = 0.26;
  group.add(drum, lens, beam);
  group.traverse((c) => { if (c !== beam) c.castShadow = true; });

  const spot = new THREE.SpotLight("#e8f2ff", 60, 0, THREE.MathUtils.degToRad(p.angleDeg), 0.4, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0005;
  const origin = new THREE.Vector3();
  return {
    group,
    spot,
    update(t: number, sweep = 1) {
      const az = sweepAzimuth(p, t, sweep);
      group.rotation.set(0.42, az, 0); // 下向き 0.42 rad で首を振る
      group.getWorldPosition(origin);
      spot.position.copy(origin);
      spot.target.position.set(origin.x + p.reach * Math.sin(az), 0.2, origin.z + p.reach * Math.cos(az));
      spot.target.updateMatrixWorld();
    },
  };
}
