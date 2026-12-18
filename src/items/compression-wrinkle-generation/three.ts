/* 関節の皺(圧縮で寄る布・皮膚)(Three.js)
   曲げで内側に生じる圧縮ひずみに比例して、圧縮方向と直交する皺の振幅を出す芯。曲げ角が大きいほど深く寄る。
   update(t, on) の t は秒、on=false が比較の off。ループ 4s で頭と尻が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));

export type CompressionWrinkleGeneration = { group: THREE.Group; update(t: number, on: boolean): void };

export function createCompressionWrinkleGeneration(): CompressionWrinkleGeneration {
  const group = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: "#7fb069", roughness: 0.75 });
  const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.8, 8, 18), cloth);
  upper.position.y = 1.55;
  const elbow = new THREE.Group();
  elbow.position.y = 1.05;
  const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.75, 8, 18), cloth);
  fore.position.y = -0.5;
  elbow.add(fore);
  const wrinkles: THREE.Mesh[] = [];
  for (let k = 0; k < 4; k++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 8, 28), cloth);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.02 - k * 0.11;
    wrinkles.push(ring); group.add(ring);
  }
  group.add(upper, elbow);
  return { group, update(t, on) {
    const ph = phase(t);
    const bend = (0.5 + 0.5 * Math.sin(ph * TAU)) * 1.9; // 肘の曲げ角
    elbow.rotation.z = bend;
    // 内側の圧縮ひずみに比例して皺を深く(太く)する
    wrinkles.forEach((ring, k) => {
      const depth = on ? bend * 0.55 * (1 - k * 0.18) : 0;
      ring.scale.set(1 + depth * 0.25, 1 + depth * 0.25, 1 + depth);
    });
  } };
}
