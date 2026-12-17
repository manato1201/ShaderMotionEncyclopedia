/* オプティカルフローによるフレーム補間(Three.js)
   道の移動を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(4)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 6;
export const COUNT = 47;
export const FREQ = 8;
export const CYCLES = 4;
export const AMP = 0.47;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type FrameInterpolationOpticalFlow = { group: THREE.Group; update(t: number, on: boolean): void };

export function createFrameInterpolationOpticalFlow(): FrameInterpolationOpticalFlow {
  const group = new THREE.Group();
  const size = 0.26;
  void size;
  const mats = ["#10002b", "#9d4edd", "#e0aaff"].map(
    (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.32, metalness: 0.08, emissive: new THREE.Color(hex).multiplyScalar(0.34) }),
  );

  const hero = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(size * 0.42, size * 0.8, 6, 18), mats[0]);
  body.scale.set(2.6, 1.5, 1.7); body.position.y = 0.42; body.castShadow = true; hero.add(body);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), mats[1]);
  top.position.set(-0.1, 0.82, 0); top.castShadow = true; hero.add(top);
  const wheels: THREE.Mesh[] = [];
  for (const [x, z] of [[-0.42, 0.34], [0.42, 0.34], [-0.42, -0.34], [0.42, -0.34]] as const) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.1, 24), mats[2]);
    w.rotation.x = Math.PI / 2; w.position.set(x, 0.19, z); w.castShadow = true;
    hero.add(w); wheels.push(w);
  }
  group.add(hero);
  const track = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.035, 10, 128), mats[1]);
  track.rotation.x = Math.PI / 2; track.position.y = 0.03; group.add(track);
  const posts: THREE.Mesh[] = [];
  for (let i = 0; i < COUNT; i++) {
    const p = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 14), mats[i % 3]);
    const a = (i / COUNT) * TAU;
    p.position.set(Math.cos(a) * 2.25, 0.21, Math.sin(a) * 2.25);
    p.castShadow = true; group.add(p); posts.push(p);
  }
  return { group, update(t, on) {
    const ph = phase(t);
    const a = on ? ph * CYCLES * TAU : 0;
    hero.position.set(Math.cos(a) * 1.7, on ? Math.abs(Math.sin(a * FREQ)) * AMP * 0.22 : 0, Math.sin(a) * 1.7);
    hero.rotation.y = -a;
    for (const w of wheels) w.rotation.y = on ? a * 8 : 0;
    top.scale.setScalar(on ? 1 + Math.sin(a * FREQ) * AMP * 0.3 : 1);
  } };

}
