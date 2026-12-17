/* 慣性モーメントと質量の分布(Three.js)
   回転体を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(4)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 8;
export const COUNT = 32;
export const FREQ = 10;
export const CYCLES = 4;
export const AMP = 0.3;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type MomentOfInertiaDistribution = { group: THREE.Group; update(t: number, on: boolean): void };

export function createMomentOfInertiaDistribution(): MomentOfInertiaDistribution {
  const group = new THREE.Group();
  const size = 0.22;
  void size;
  const mats = ["#a5d6a7", "#2e7d32", "#fff59d"].map(
    (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.38, metalness: 0.08 }),
  );

  const hub = new THREE.Group(); hub.position.y = 1.45; group.add(hub);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 28), mats[0]);
  axle.rotation.x = Math.PI / 2; axle.castShadow = true; hub.add(axle);
  for (let i = 0; i < COUNT; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = (i / COUNT) * TAU;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.25, 0.07), mats[i % 3]);
    blade.position.y = 0.82; blade.rotation.y = 0.5; blade.castShadow = true;
    pivot.add(blade); hub.add(pivot);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.045, 12, 110), mats[1]);
  ring.position.y = 1.45; ring.castShadow = true; group.add(ring);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.45, 20), mats[0]);
  post.position.y = 0.72; post.castShadow = true; group.add(post);
  return { group, update(t, on) {
    const ph = phase(t);
    hub.rotation.z = on ? ph * CYCLES * TAU : 0;
    ring.rotation.z = on ? -ph * TAU : 0;
    hub.position.y = 1.45 + (on ? Math.sin(ph * CYCLES * TAU * 2) * AMP * 0.18 : 0);
  } };

}
