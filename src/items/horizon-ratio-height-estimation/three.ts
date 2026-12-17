/* 地平線比による高さの推定(Three.js)
   棒の列を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(3)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 10;
export const COUNT = 60;
export const FREQ = 3;
export const CYCLES = 3;
export const AMP = 0.33;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type HorizonRatioHeightEstimation = { group: THREE.Group; update(t: number, on: boolean): void };

export function createHorizonRatioHeightEstimation(): HorizonRatioHeightEstimation {
  const group = new THREE.Group();
  const size = 0.26;
  void size;
  const mats = ["#3a86ff", "#8338ec", "#ffbe0b"].map(
    (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.32, metalness: 0.08, emissive: new THREE.Color(hex).multiplyScalar(0.34) }),
  );

  const geo = new THREE.BoxGeometry(0.26, 1, 0.42);
  geo.translate(0, 0.5, 0);
  const bars: THREE.Mesh[] = [];
  for (let i = 0; i < COUNT; i++) {
    const m = new THREE.Mesh(geo, mats[i % 3]);
    m.position.set((i / (COUNT - 1) - 0.5) * 4.4, 0, 0);
    m.castShadow = true; m.receiveShadow = true;
    group.add(m); bars.push(m);
  }
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.1, 0.8), mats[0]);
  base.position.y = -0.05; base.receiveShadow = true; group.add(base);
  return { group, update(t, on) {
    const ph = phase(t);
    for (let i = 0; i < COUNT; i++) {
      const u = i / (COUNT - 1);
      const h = on ? 0.35 + AMP * 4.0 * (0.5 + 0.5 * Math.sin((u * FREQ + ph * CYCLES) * TAU)) * (0.45 + 0.55 * Math.sin(u * Math.PI)) : 0.8;
      bars[i]!.scale.y = h;
      bars[i]!.rotation.y = on ? Math.sin((u * 2 + ph * CYCLES) * TAU) * 0.25 : 0;
    }
  } };

}
