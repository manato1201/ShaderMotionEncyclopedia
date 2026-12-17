/* Loop細分割(三角形)(Three.js)
   組み立てを時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(2)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 5;
export const COUNT = 23;
export const FREQ = 4;
export const CYCLES = 2;
export const AMP = 0.23;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type LoopSubdivisionTriangles = { group: THREE.Group; update(t: number, on: boolean): void };

export function createLoopSubdivisionTriangles(): LoopSubdivisionTriangles {
  const group = new THREE.Group();
  const size = 0.34;
  void size;
  const mats = ["#4361ee", "#b8f1cc", "#f72585"].map(
    (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.32, metalness: 0.08, emissive: new THREE.Color(hex).multiplyScalar(0.34) }),
  );

  const cols = Math.ceil(Math.sqrt(COUNT));
  const parts: THREE.Mesh[] = [];
  const geo = new THREE.CylinderGeometry(size * 0.5, size * 0.5, size * 1.4, 24);
  for (let i = 0; i < COUNT; i++) {
    const m = new THREE.Mesh(geo, mats[i % 3]);
    m.castShadow = true; m.receiveShadow = true; group.add(m); parts.push(m);
  }
  return { group, update(t, on) {
    const ph = phase(t);
    const prog = on ? pingpong(ph) : 1;
    for (let i = 0; i < COUNT; i++) {
      const cx = i % cols, cy = Math.floor(i / cols);
      const rows = Math.ceil(COUNT / cols);
      const tx = (cx - (cols - 1) / 2) * 0.52;
      const ty = 0.3 + cy * 0.5;
      const local = clamp(prog * 1.35 - (i / COUNT) * 0.35);
      const e = local * local * (3 - 2 * local);
      parts[i]!.position.set(tx, ty + (1 - e) * 1.6, (cy - rows / 2) * 0.18);
      parts[i]!.rotation.set(0, (1 - e) * Math.PI, 0);
      parts[i]!.scale.setScalar(0.25 + 0.75 * e);
    }
  } };

}
