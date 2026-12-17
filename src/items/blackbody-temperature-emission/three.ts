/* 黒体放射の温度色(Three.js)
   放射の開閉を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(1)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const COUNT = 67;
export const FREQ = 7;
export const CYCLES = 1;
export const AMP = 0.27;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type BlackbodyTemperatureEmission = { group: THREE.Group; update(t: number, on: boolean): void };

export function createBlackbodyTemperatureEmission(): BlackbodyTemperatureEmission {
  const group = new THREE.Group();
  const size = 0.2;
  void size;
  const mats = ["#123a5c", "#2e86ab", "#a8dadc"].map(
    (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.32, metalness: 0.08, emissive: new THREE.Color(hex).multiplyScalar(0.34) }),
  );

  const core = new THREE.Mesh(new THREE.SphereGeometry(0.4, 36, 26), mats[1]);
  core.position.y = 1.3; core.castShadow = true; group.add(core);
  const petals: THREE.Group[] = [];
  for (let i = 0; i < COUNT; i++) {
    const pivot = new THREE.Group();
    pivot.position.y = 1.3;
    pivot.rotation.y = (i / COUNT) * TAU;
    const petal = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.5, size * 0.5, size * 1.4, 24), mats[i % 3]);
    petal.scale.set(0.8, 2.4, 0.8);
    petal.position.set(0, 0.62, 0);
    petal.castShadow = true;
    pivot.add(petal); group.add(pivot); petals.push(pivot);
  }
  return { group, update(t, on) {
    const ph = phase(t);
    const open = on ? 0.5 + pingpong(ph) * (0.45 + AMP) : 0.12;
    for (let i = 0; i < COUNT; i++) {
      petals[i]!.rotation.z = open;
      petals[i]!.rotation.y = (i / COUNT) * TAU + (on ? ph * TAU : 0);
    }
    core.scale.setScalar(on ? 1 + Math.sin(ph * CYCLES * TAU) * AMP * 0.45 : 1);
  } };

}
