/* 掴む前に手の形が決まる(Three.js)
   到達距離に応じて指の開きを先に用意する(最大開口は接触前、そこから対象寸法へ閉じる)把持の事前形成の芯。
   update(t, on) の t は秒、on=false が比較の off。ループ 10s で頭と尻が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 10;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));

export type ReachGraspPreshaping = { group: THREE.Group; update(t: number, on: boolean): void };

export function createReachGraspPreshaping(): ReachGraspPreshaping {
  const group = new THREE.Group();
  const apple = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18),
    new THREE.MeshStandardMaterial({ color: "#d90429", roughness: 0.35 }));
  apple.position.set(0.85, 0.85, 0);
  const skin = new THREE.MeshStandardMaterial({ color: "#f2c9a0", roughness: 0.55 });
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.34), skin);
  const fingerA = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 6, 12), skin);
  const fingerB = fingerA.clone();
  group.add(apple, palm, fingerA, fingerB);
  const smooth = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  return { group, update(t, on) {
    const ph = phase(t);
    const approach = smooth(0.05, 0.75, ph);
    const handX = -1.15 + approach * 1.35;
    // on: 接触前に開いて用意し、対象寸法へ閉じる / off: 触れてから開く
    const preshape = smooth(0.05, 0.55, ph) * (1 - smooth(0.72, 0.82, ph) * 0.55);
    const aperture = on ? 0.14 + preshape * 0.62 : 0.14 + smooth(0.82, 0.95, ph) * 0.62;
    palm.position.set(handX, 0.85, 0);
    fingerA.position.set(handX + 0.42, 0.85 + aperture / 2, 0);
    fingerB.position.set(handX + 0.42, 0.85 - aperture / 2, 0);
    fingerA.rotation.z = -Math.PI / 2.4; fingerB.rotation.z = -Math.PI / 1.7;
    apple.position.x = 0.85 + (!on && ph > 0.72 && ph < 0.9 ? Math.sin(ph * 90) * 0.03 : 0);
  } };
}
