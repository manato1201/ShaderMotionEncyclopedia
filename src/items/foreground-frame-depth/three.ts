// 前景の枠で奥行きを作る(Three.js)
// 画面の手前に柱や門の枠を置くと、その内側の景色が一段奥にあることが分かる。カメラが少し動いたときのずれの差が、枠と主役の距離をそのまま見せる。
import * as THREE from "three";

export const LOOP = 8;
/** 0 → 1 → 0 の往復(ループの頭と尻で一致) */
export const cycle = (t: number): number => 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / LOOP);
/** カメラの横揺れ。視差で奥行きが読める */
export const swayX = (t: number): number => 0.35 * Math.cos((2 * Math.PI * t) / LOOP);
/** 並びの中の位置 0..1 */
export const depthT = (i: number, n: number): number => (n <= 1 ? 0 : i / (n - 1));
export const mat = (color: string, roughness = 0.5): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });

export const FRAME_Z = 2.6;
export const SUBJECT_Z = -2.5;
export function createForegroundFrame() {
  const group = new THREE.Group();
  const frame = new THREE.Group();
  for (const x of [-1.55, 1.55]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.4, 0.42), mat("#16181c", 0.85));
    post.position.set(x, 1.7, FRAME_Z);
    post.castShadow = post.receiveShadow = true;
    frame.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.42, 0.42), mat("#16181c", 0.85));
  beam.position.set(0, 3.05, FRAME_Z);
  beam.castShadow = true;
  frame.add(beam);
  group.add(frame);
  const hero = new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 32), mat("#3fd8c7", 0.38));
  hero.position.set(0, 1.05, SUBJECT_Z);
  hero.castShadow = hero.receiveShadow = true;
  group.add(hero);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.5, 40), mat("#2a2d33", 0.8));
  plinth.position.set(0, 0.25, SUBJECT_Z);
  plinth.castShadow = plinth.receiveShadow = true;
  group.add(plinth);
  for (let i = 0; i < 4; i++) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.6, 0.3), mat("#8d939b", 0.65));
    col.position.set(-2.7 + i * 1.8, 1.3, -5.5);
    col.castShadow = col.receiveShadow = true;
    group.add(col);
  }
  return {
    group,
    update(_t: number, on: boolean) {
      frame.visible = on;
    },
  };
}
