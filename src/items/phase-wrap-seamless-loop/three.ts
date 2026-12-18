/* シームレスループ(継ぎ目なく巡る)(Three.js)
   位相を周期の剰余で表し係数を整数周期にそろえると頭と尾が一致するシームレスループの芯。offは2.35回転で頭で跳ぶ。
   update(t, on) の t は秒、on=false が比較の off。ループ 4s で頭と尻が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));

export type PhaseWrapSeamlessLoop = { group: THREE.Group; update(t: number, on: boolean): void };

export function createPhaseWrapSeamlessLoop(): PhaseWrapSeamlessLoop {
  const group = new THREE.Group();
  const wheel = new THREE.Group();
  wheel.position.y = 1.35;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.05, 10, 48),
    new THREE.MeshStandardMaterial({ color: "#118ab2", roughness: 0.4 }));
  wheel.add(rim);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24),
      new THREE.MeshStandardMaterial({ color: k === 0 ? "#ef476f" : "#ffd166", roughness: 0.45 }));
    cabin.position.set(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0);
    wheel.add(cabin);
  }
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.35, 12),
    new THREE.MeshStandardMaterial({ color: "#5a6270", roughness: 0.6 }));
  post.position.y = 0.67;
  group.add(wheel, post);
  return { group, update(t, on) {
    const ph = phase(t);
    const cycles = on ? 2 : 2.35; // 整数周期なら頭と尾が一致する
    wheel.rotation.z = -TAU * ((ph * cycles) % 1);
  } };
}
