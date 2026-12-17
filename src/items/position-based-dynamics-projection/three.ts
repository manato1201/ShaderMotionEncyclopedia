/* 位置ベース動力学(PBD)(Three.js)
   関節を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(3)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 8;
export const COUNT = 60;
export const FREQ = 8;
export const CYCLES = 3;
export const AMP = 0.45;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type PositionBasedDynamicsProjection = { group: THREE.Group; update(t: number, on: boolean): void };

export function createPositionBasedDynamicsProjection(): PositionBasedDynamicsProjection {
  const group = new THREE.Group();
  const size = 0.26;
  void size;
  const mats = ["#ef476f", "#ffd166", "#06d6a0"].map(
    (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.32, metalness: 0.08, emissive: new THREE.Color(hex).multiplyScalar(0.34) }),
  );

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.3, 36), mats[0]);
  base.position.y = 0.15; base.castShadow = true; base.receiveShadow = true; group.add(base);
  const pivots: THREE.Group[] = [];
  let parent: THREE.Object3D = group;
  const y = 0.3;
  for (let i = 0; i < 3; i++) {
    const pivot = new THREE.Group();
    pivot.position.y = i === 0 ? y : 0.78;
    const seg = new THREE.Mesh(new THREE.CapsuleGeometry(0.16 - i * 0.03, 0.55, 8, 22), mats[i % 3]);
    seg.position.y = 0.39; seg.castShadow = true; pivot.add(seg);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2 - i * 0.03, 26, 18), mats[(i + 1) % 3]);
    ball.castShadow = true; pivot.add(ball);
    parent.add(pivot); pivots.push(pivot); parent = pivot;
  }
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.24, 30, 22), mats[2]);
  tip.position.y = 0.85; tip.castShadow = true; parent.add(tip);
  const fingers: THREE.Mesh[] = [];
  for (let i = 0; i < COUNT; i++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.34, 12), mats[i % 3]);
    const a = (i / COUNT) * TAU;
    f.position.set(Math.cos(a) * 1.35, 0.17, Math.sin(a) * 1.35);
    f.castShadow = true; group.add(f); fingers.push(f);
  }
  return { group, update(t, on) {
    const ph = phase(t);
    for (let i = 0; i < 3; i++) {
      const sway = on ? Math.sin((ph * CYCLES + i * 0.18) * TAU) * AMP * (0.7 + i * 0.35) : 0;
      pivots[i]!.rotation.z = sway;
      pivots[i]!.rotation.x = on ? Math.cos((ph * CYCLES + i * 0.18) * TAU) * AMP * 0.45 : 0;
    }
    tip.scale.setScalar(on ? 1 + Math.sin(ph * CYCLES * TAU * 2) * AMP * 0.4 : 1);
  } };

}
