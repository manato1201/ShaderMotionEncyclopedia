/* ねじれた腕の太さを保つ(DQスキニング)(Three.js)
   芯の計算: 回転として補間するDQと行列平均(LBS)の断面の潰れの比較。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 10;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type DualQuaternionSkinning = { group: THREE.Group; update(t: number, on: boolean): void };

/** LBSで重み w の断面が縮む率。DQでは回転補間なので 1 のまま */
export function lbsRadiusScale(w: number, twist: number): number {
  return Math.sqrt(Math.max(1 - 2 * w * (1 - w) * (1 - Math.cos(twist)), 0.02));
}

export function createDualQuaternionSkinning(): DualQuaternionSkinning {
  const group = new THREE.Group();
  const segments: THREE.Mesh[] = [];
  const geo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 24);
  const matA = new THREE.MeshStandardMaterial({ color: "#4a7fb5", roughness: 0.55 });
  const matB = new THREE.MeshStandardMaterial({ color: "#e08a4c", roughness: 0.55 });
  for (let i = 0; i < 17; i++) {
    const m = new THREE.Mesh(geo, i % 2 === 0 ? matA : matB);
    m.rotation.z = Math.PI / 2;
    group.add(m);
    segments.push(m);
  }
  return {
    group,
    update(t, on) {
      const twist = THREE.MathUtils.degToRad(160) * pingpong(phase(t));
      for (let i = 0; i < segments.length; i++) {
        const u = i / (segments.length - 1);
        const w = clamp((u - 0.32) / 0.36); // 関節付近で重みが移る
        const scale = on ? 1 : lbsRadiusScale(w, twist);
        const m = segments[i]!;
        m.position.set(-2 + u * 4, 1.4, 0);
        m.scale.set(1, scale, scale);
        m.rotation.x = twist * w;
      }
    },
  };
}
