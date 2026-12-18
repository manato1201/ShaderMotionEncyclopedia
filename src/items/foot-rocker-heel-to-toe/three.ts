/* かかとからつま先への転がり(Three.js)
   接地点がかかとからつま先へ移り、足は接地点を支点に転がる最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 8;
export const STRIDE = 1.5;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

/** 接地相の進み具合から足の傾き(度)と接地点の足内位置を返す */
export function rockerAt(k: number, on: boolean): { pitchDeg: number; contact: number } {
  if (!on) return { pitchDeg: 0, contact: 0.5 };
  const pitchDeg = 24 + (-36 - 24) * k;
  const contact = k; // 0=かかと, 1=つま先
  return { pitchDeg, contact };
}

export type FootRockerHeelToToe = { group: THREE.Group; update(t: number, on: boolean): void };

export function createFootRockerHeelToToe(): FootRockerHeelToToe {
  const group = new THREE.Group();
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.08, 1.2),
    new THREE.MeshStandardMaterial({ color: "#5a5148", roughness: 0.95 }),
  );
  ground.position.y = -0.04;
  group.add(ground);
  const footPivot = new THREE.Group();
  const foot = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.13, 0.30),
    new THREE.MeshStandardMaterial({ color: "#b03a2e", roughness: 0.6 }),
  );
  foot.position.set(0, 0.065, 0);
  footPivot.add(foot);
  const shin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.11, 1.05, 12),
    new THREE.MeshStandardMaterial({ color: "#3a6ea5", roughness: 0.65 }),
  );
  shin.position.set(-0.22, 0.62, 0);
  footPivot.add(shin);
  group.add(footPivot);
  const contactMark = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 8),
    new THREE.MeshBasicMaterial({ color: "#f2c14e" }),
  );
  group.add(contactMark);
  return {
    group,
    update(t, on) {
      const ph = phase(t);
      const k = ph < 0.62 ? ph / 0.62 : 0; // 接地相
      const swing = ph >= 0.62 ? (ph - 0.62) / 0.38 : 0;
      const { pitchDeg, contact } = rockerAt(k, on);
      const rootX = -STRIDE / 2 + STRIDE * (ph < 0.62 ? k * 0.62 : 0.62 + swing * 0.38);
      const lift = Math.sin(swing * Math.PI) * 0.34;
      footPivot.position.set(rootX, lift, 0);
      footPivot.rotation.z = (-pitchDeg * Math.PI) / 180 + Math.sin(swing * Math.PI) * 0.25;
      contactMark.position.set(rootX + (contact - 0.5) * 0.78, 0.02, 0.22);
      contactMark.visible = ph < 0.62;
    },
  };
}
