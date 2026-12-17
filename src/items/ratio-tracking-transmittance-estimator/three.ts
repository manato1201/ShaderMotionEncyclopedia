/* レシオトラッキング透過率推定(Three.js)
   曲線の粒を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(4)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 6;
export const COUNT = 27;
export const FREQ = 14;
export const CYCLES = 4;
export const AMP = 0.18;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type RatioTrackingTransmittanceEstimator = { group: THREE.Group; update(t: number, on: boolean): void };

export function createRatioTrackingTransmittanceEstimator(): RatioTrackingTransmittanceEstimator {
  const group = new THREE.Group();
  const size = 0.34;
  void size;
  const mats = ["#5f0f40", "#fb8b24", "#ffe8d6"].map(
    (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.32, metalness: 0.08, emissive: new THREE.Color(hex).multiplyScalar(0.34) }),
  );

  const beads: THREE.Mesh[] = [];
  const geo = new THREE.TorusGeometry(size * 0.55, size * 0.22, 14, 36);
  for (let i = 0; i < COUNT; i++) {
    const m = new THREE.Mesh(geo, mats[i % 3]);
    m.castShadow = true; group.add(m); beads.push(m);
  }
  return { group, update(t, on) {
    const ph = phase(t);
    for (let i = 0; i < COUNT; i++) {
      const u = i / (COUNT - 1);
      const x = (u - 0.5) * 4.6;
      const y = on ? 1.15 + Math.sin((u * FREQ + ph * CYCLES) * TAU) * AMP * 1.5 * Math.sin(u * Math.PI) : 1.15;
      const z = on ? Math.cos((u * FREQ * 0.5 + ph * CYCLES) * TAU) * AMP * 0.9 : 0;
      beads[i]!.position.set(x, y, z);
      beads[i]!.rotation.set(0, on ? ph * CYCLES * TAU + u * TAU : 0, 0);
      const sc = 0.75 + 0.5 * Math.sin(u * Math.PI);
      beads[i]!.scale.setScalar(sc);
    }
  } };

}
