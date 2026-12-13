// ゴボの模様光(Three.js)
// スポットの前に穴の開いた型板を置くと、模様は影として床に現れる。
// 穴を輪に並べた型板を半回転させると模様が元に戻るので、ループの継ぎ目が消える。
import * as THREE from "three";

export type Gobo = {
  loop: number; // 半回転にかける秒数
  holes: number; // スポーク数の 2 倍(隙間の区画数も同じ)
  radius: number; // 型板の半径
};

/** 時刻 t の型板の回転角(ラジアン) */
export function goboAngle(p: Gobo, t: number): number {
  return (Math.PI * t) / p.loop;
}

/** 型板(穴の周りの板)。原点が中心で、水平に置く。影だけが仕事をする */
export function createGoboPlate(p: Gobo, material: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  // 板は輪と中心円盤と spokes で組み、隙間が穴になる
  const rim = new THREE.Mesh(new THREE.TorusGeometry(p.radius, 0.05, 10, 64), material);
  rim.rotation.x = Math.PI / 2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(p.radius * 0.34, p.radius * 0.34, 0.04, 32), material);
  group.add(rim, hub);
  for (let i = 0; i < p.holes / 2; i++) {
    const a = (2 * Math.PI * i) / (p.holes / 2);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(p.radius * 0.72, 0.04, 0.16), material);
    spoke.position.set(Math.cos(a) * p.radius * 0.62, 0, Math.sin(a) * p.radius * 0.62);
    spoke.rotation.y = -a;
    group.add(spoke);
  }
  group.traverse((c) => { c.castShadow = true; });
  return group;
}
