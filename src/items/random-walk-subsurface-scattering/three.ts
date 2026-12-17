/* ランダムウォーク表面下散乱(Three.js)
   点群を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(2)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const COUNT = 102;
export const FREQ = 8;
export const CYCLES = 2;
export const AMP = 0.495;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type RandomWalkSubsurfaceScattering = { group: THREE.Group; update(t: number, on: boolean): void };

export function createRandomWalkSubsurfaceScattering(): RandomWalkSubsurfaceScattering {
  const group = new THREE.Group();
  const size = 0.16;
  void size;
  const mats = ["#2b2d42", "#8d99ae", "#edf2f4"].map(
    (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.38, metalness: 0.08 }),
  );

  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  const cols = [new THREE.Color("#2b2d42"), new THREE.Color("#8d99ae"), new THREE.Color("#edf2f4")];
  for (let i = 0; i < COUNT; i++) { const cc = cols[i % 3]!; col.set([cc.r, cc.g, cc.b], i * 3); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.17, vertexColors: true, sizeAttenuation: true }));
  group.add(pts);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 24), mats[1]);
  core.position.y = 1.15; core.castShadow = true; group.add(core);
  return { group, update(t, on) {
    const ph = phase(t);
    for (let i = 0; i < COUNT; i++) {
      const u = i / COUNT;
      const a = u * TAU * 3 + (on ? ph * CYCLES * TAU : 0);
      const rad = on ? 0.45 + 1.25 * u : 1.3;
      const y = on ? 0.25 + u * 2.1 + Math.sin((u * FREQ + ph * CYCLES) * TAU) * AMP * 0.5 : 0.3 + (i % 8) * 0.26;
      pos.set([Math.cos(a) * rad, y, Math.sin(a) * rad * 0.72], i * 3);
    }
    geo.attributes.position!.needsUpdate = true;
    core.scale.setScalar(on ? 1 + Math.sin(ph * CYCLES * TAU) * AMP * 0.35 : 1);
  } };

}
