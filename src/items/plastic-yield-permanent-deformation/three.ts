/* 曲がりが残る変形(塑性変形)(Three.js)
   応力が降伏点を超えた分だけ塑性ひずみが残り、除荷しても元の形へ戻らない塑性変形の芯。弾性分だけが戻る。
   update(t, on) の t は秒、on=false が比較の off。ループ 4s で頭と尻が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));

export type PlasticYieldPermanentDeformation = { group: THREE.Group; update(t: number, on: boolean): void };

export function createPlasticYieldPermanentDeformation(): PlasticYieldPermanentDeformation {
  const group = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: "#9aa5b1", roughness: 0.35, metalness: 0.65 });
  const segs: THREE.Mesh[] = [];
  for (let k = 0; k < 7; k++) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.16), steel);
    segs.push(seg); group.add(seg);
  }
  const press = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.5),
    new THREE.MeshStandardMaterial({ color: "#495057", roughness: 0.6 }));
  group.add(press);
  return { group, update(t, on) {
    const ph = phase(t);
    const stress = Math.sin(ph * TAU) * 1.35; // 降伏点=1.0
    const maxStress = 1.35 * clamp(ph / 0.25);
    const plastic = Math.max(maxStress - 1.0, 0) * 0.85; // 残る変形
    const bend = stress * 0.22 + (on ? plastic : 0); // off は弾性だけ=戻る
    let x = -1.25; let y = 0.9; let ang = 0;
    segs.forEach((seg, k) => {
      ang = -bend * (k / 6) * 0.9;
      seg.position.set(x + Math.cos(ang) * 0.21, y + Math.sin(ang) * 0.21, 0);
      seg.rotation.z = ang;
      x += Math.cos(ang) * 0.42; y += Math.sin(ang) * 0.42;
    });
    press.position.set(0.9, 1.75 - Math.max(stress, 0) * 0.45, 0);
  } };
}
