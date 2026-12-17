/* HSLとHSVの立体(Three.js)
   公転を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(4)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 8;
export const COUNT = 33;
export const FREQ = 12;
export const CYCLES = 4;
export const AMP = 0.315;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type HslHsvGeometry = { group: THREE.Group; update(t: number, on: boolean): void };

export function createHslHsvGeometry(): HslHsvGeometry {
  const group = new THREE.Group();
  const size = 0.26;
  void size;
  const mats = ["#22223b", "#9a8c98", "#f2e9e4"].map(
    (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.32, metalness: 0.08, emissive: new THREE.Color(hex).multiplyScalar(0.34) }),
  );

  const center = new THREE.Mesh(new THREE.SphereGeometry(0.52, 40, 28), mats[0]);
  center.position.y = 1.25; center.castShadow = true; group.add(center);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.02, 10, 96), mats[2]);
  ring.rotation.x = Math.PI / 2.25; ring.position.y = 1.25; group.add(ring);
  const sats: THREE.Mesh[] = [];
  const geo = new THREE.TorusGeometry(size * 0.55, size * 0.22, 14, 36);
  for (let i = 0; i < COUNT; i++) {
    const m = new THREE.Mesh(geo, mats[i % 3]);
    m.castShadow = true; group.add(m); sats.push(m);
  }
  return { group, update(t, on) {
    const ph = phase(t);
    center.rotation.y = on ? ph * CYCLES * TAU : 0;
    for (let i = 0; i < COUNT; i++) {
      const u = i / COUNT;
      const rad = 1.05 + (i % 3) * 0.42;
      const a = u * TAU + (on ? ph * CYCLES * TAU * (1 + (i % 3) * 0.5) : 0);
      sats[i]!.position.set(Math.cos(a) * rad, 1.25 + Math.sin(a * 2 + u * TAU) * AMP * 0.55, Math.sin(a) * rad * 0.78);
      sats[i]!.rotation.set(on ? ph * TAU * 2 : 0, a, 0);
    }
  } };

}
