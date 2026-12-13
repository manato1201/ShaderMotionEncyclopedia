// 回転灯(Three.js)
// 主光束と弱い副光束を背中合わせに回すと、回転の向きが伝わる。
// 回転角は t に比例するだけなので、どのコマからでも同じ向きになる。
import * as THREE from "three";

export type Beacon = {
  loop: number; // 1 周の秒数
  angleDeg: number; // 光束の半角(度)
  subRatio: number; // 副光束の強さの割合
};

/** 時刻 t の回転角(ラジアン)。rotate = 0 なら固定 */
export function beaconAngle(p: Beacon, t: number, rotate = 1): number {
  return rotate ? (2 * Math.PI * t) / p.loop : 0;
}

/** 回転灯の光束 2 本。原点が回転灯の位置。update(t, rotate) で向きを決める */
export function createBeaconBeams(
  p: Beacon,
  intensity: number,
): { group: THREE.Group; update(t: number, rotate?: number): void } {
  const group = new THREE.Group();
  const mk = (ratio: number) => {
    const s = new THREE.SpotLight("#ff4030", intensity * ratio, 0, THREE.MathUtils.degToRad(p.angleDeg), 0.5, 0);
    s.castShadow = ratio === 1;
    s.shadow.mapSize.set(1024, 1024);
    s.shadow.bias = -0.0005;
    group.add(s, s.target);
    return s;
  };
  const main = mk(1);
  const sub = mk(p.subRatio);
  const origin = new THREE.Vector3();
  return {
    group,
    update(t: number, rotate = 1) {
      const az = beaconAngle(p, t, rotate);
      group.getWorldPosition(origin);
      for (const [spot, sign] of [[main, 1], [sub, -1]] as const) {
        spot.position.copy(origin);
        spot.target.position.set(origin.x + sign * 4 * Math.sin(az), 0.1, origin.z + sign * 4 * Math.cos(az));
        spot.target.updateMatrixWorld();
      }
    },
  };
}
