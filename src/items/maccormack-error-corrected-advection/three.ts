/* MacCormack誤差補正移流(Three.js)
   波打つ面を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(1)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 8;
export const COUNT = 72;
export const FREQ = 13;
export const CYCLES = 1;
export const AMP = 0.54;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type MaccormackErrorCorrectedAdvection = { group: THREE.Group; update(t: number, on: boolean): void };

export function createMaccormackErrorCorrectedAdvection(): MaccormackErrorCorrectedAdvection {
  const group = new THREE.Group();
  const size = 0.2;
  void size;
  const mats = ["#264653", "#2a9d8f", "#e9c46a"].map(
    (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.32, metalness: 0.08, emissive: new THREE.Color(hex).multiplyScalar(0.34) }),
  );

  const side = Math.ceil(Math.sqrt(COUNT));
  const cells: THREE.Mesh[] = [];
  const geo = new THREE.CylinderGeometry(size * 0.5, size * 0.5, size * 1.4, 24);
  for (let i = 0; i < COUNT; i++) {
    const m = new THREE.Mesh(geo, mats[i % 3]);
    m.castShadow = true; m.receiveShadow = true; group.add(m); cells.push(m);
  }
  return { group, update(t, on) {
    const ph = phase(t);
    for (let i = 0; i < COUNT; i++) {
      const cx = i % side, cz = Math.floor(i / side);
      const u = cx / Math.max(side - 1, 1), v = cz / Math.max(side - 1, 1);
      const y = on ? 0.75 + Math.sin((u * FREQ * 0.5 + v * FREQ * 0.35 + ph * CYCLES) * TAU) * AMP * 1.3 : 0.75;
      cells[i]!.position.set((u - 0.5) * 4.2, y, (v - 0.5) * 2.6);
      cells[i]!.rotation.set(on ? Math.cos((u * FREQ + ph * CYCLES) * TAU) * 0.35 : 0, 0, 0);
    }
  } };

}
