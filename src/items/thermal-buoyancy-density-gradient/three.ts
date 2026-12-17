/* 温度差による熱浮力(Three.js)
   群れを時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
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

export type ThermalBuoyancyDensityGradient = { group: THREE.Group; update(t: number, on: boolean): void };

export function createThermalBuoyancyDensityGradient(): ThermalBuoyancyDensityGradient {
  const group = new THREE.Group();
  const size = 0.2;
  void size;
  const mats = ["#123a5c", "#2e86ab", "#a8dadc"].map(
    (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.32, metalness: 0.08, emissive: new THREE.Color(hex).multiplyScalar(0.34) }),
  );

  const members: THREE.Mesh[] = [];
  const geo = new THREE.CylinderGeometry(size * 0.5, size * 0.5, size * 1.4, 24);
  for (let i = 0; i < COUNT; i++) {
    const m = new THREE.Mesh(geo, mats[i % 3]);
    m.castShadow = true; group.add(m); members.push(m);
  }
  return { group, update(t, on) {
    const ph = phase(t);
    for (let i = 0; i < COUNT; i++) {
      const u = i / COUNT;
      if (!on) {
        members[i]!.position.set((i % 8 - 3.5) * 0.5, 0.35 + Math.floor(i / 8) * 0.34, 0);
        members[i]!.rotation.set(0, 0, 0);
        continue;
      }
      const a = ph * CYCLES * TAU + u * TAU;
      const rad = 1.15 + Math.sin((u * FREQ + ph * CYCLES) * TAU) * AMP;
      const x = Math.cos(a) * rad * 1.45;
      const y = 1.25 + Math.sin((u * FREQ * 0.5 + ph * CYCLES * 2) * TAU) * AMP * 1.1;
      const z = Math.sin(a) * rad * 0.8;
      members[i]!.position.set(x, y, z);
      members[i]!.rotation.set(0, -a, Math.sin(a * 3) * 0.4);
    }
  } };

}
