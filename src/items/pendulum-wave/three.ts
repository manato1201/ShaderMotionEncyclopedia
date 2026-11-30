// 振り子の波(Three.js)
// N 本の振り子の振動数を f_i = (K + i) / T にすると、T 秒ごとに全部がそろい、その間に波・二列・ばらばらの模様が順に現れる。
// 振れ幅が小さければ周期は長さの平方根に比例するので、長さは L_i = L_0 · (K / (K + i))^2 にする。
// 角度は時間 t だけの式(cos)なので、シークしても同じ姿になる。
import * as THREE from "three";

export type PendulumWave = {
  count: number; // 本数 N
  loop: number; // そろうまでの秒数 T
  baseCycles: number; // 1 本目が T 秒で振れる回数 K
  amplitudeDeg: number; // 振れ幅(度)
  spacing: number; // 支点の間隔
  longest: number; // 1 本目の長さ L_0
};

/** i 本目の長さ。spread = 0 なら全部 1 本目と同じ(同じ周期) */
export function pendulumLength(p: PendulumWave, i: number, spread = 1): number {
  return p.longest * Math.pow(p.baseCycles / (p.baseCycles + i * spread), 2);
}

/** i 本目の時刻 t の角度(ラジアン)。+ で手前(+Z)へ振れる */
export function pendulumAngle(
  p: PendulumWave,
  i: number,
  t: number,
  spread = 1,
): number {
  const f = (p.baseCycles + i * spread) / p.loop;
  return (
    THREE.MathUtils.degToRad(p.amplitudeDeg) * Math.cos(2 * Math.PI * f * t)
  );
}

/** 振り子の列を作る。支点は group の原点の高さに X 方向へ並ぶ */
export function createPendulumWave(
  p: PendulumWave,
  bobMaterial: THREE.Material,
  stringMaterial: THREE.Material,
  bobRadius = 0.085,
): { group: THREE.Group; update(t: number, spread?: number): void } {
  const group = new THREE.Group();
  const stringGeo = new THREE.CylinderGeometry(0.006, 0.006, 1, 6);
  stringGeo.translate(0, -0.5, 0); // 上端を支点に
  const bobGeo = new THREE.SphereGeometry(bobRadius, 32, 24);
  const arms: { pivot: THREE.Object3D; string: THREE.Mesh; bob: THREE.Mesh }[] =
    [];
  for (let i = 0; i < p.count; i++) {
    const pivot = new THREE.Object3D();
    pivot.position.x = (i - (p.count - 1) / 2) * p.spacing;
    const string = new THREE.Mesh(stringGeo, stringMaterial);
    const bob = new THREE.Mesh(bobGeo, bobMaterial);
    string.castShadow = bob.castShadow = true;
    pivot.add(string, bob);
    group.add(pivot);
    arms.push({ pivot, string, bob });
  }
  return {
    group,
    update(t: number, spread = 1) {
      arms.forEach((a, i) => {
        const len = pendulumLength(p, i, spread);
        a.string.scale.y = len;
        a.bob.position.y = -len;
        a.pivot.rotation.x = pendulumAngle(p, i, t, spread);
      });
    },
  };
}
