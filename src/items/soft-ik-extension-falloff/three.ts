/* ソフトIK(伸び切りの緩和)(Three.js)
   到達距離を伸び切り付近で滑らかに圧縮してから2ボーンIKを解く最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 8;
export const L1 = 0.78;
export const L2 = 0.74;
export const SOFTNESS = 0.18;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

/** ソフトIK:伸び切り付近で実効距離を圧縮する */
export function softDistance(d: number, on: boolean): number {
  const maxD = L1 + L2;
  if (!on) return Math.min(d, maxD);
  const start = maxD - SOFTNESS;
  if (d <= start) return d;
  const x = (d - start) / SOFTNESS;
  return start + SOFTNESS * (1 - Math.exp(-x)) / (1 - Math.exp(-1)) * 0.92;
}

/** 肩・肘・手の位置を解く */
export function solveArm(target: THREE.Vector2, on: boolean): [THREE.Vector2, THREE.Vector2, THREE.Vector2] {
  const shoulder = new THREE.Vector2(-0.9, 1.45);
  const toT = target.clone().sub(shoulder);
  const dRaw = toT.length();
  const dir = toT.clone().divideScalar(Math.max(dRaw, 1e-5));
  const d = softDistance(dRaw, on);
  const hand = shoulder.clone().addScaledVector(dir, d);
  const cosA = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * Math.max(d, 1e-5))));
  const a = Math.acos(cosA);
  const baseAng = Math.atan2(dir.y, dir.x);
  const elbow = shoulder.clone().add(new THREE.Vector2(Math.cos(baseAng - a), Math.sin(baseAng - a)).multiplyScalar(L1));
  return [shoulder, elbow, hand];
}

export type SoftIkExtensionFalloff = { group: THREE.Group; update(t: number, on: boolean): void };

function limb(r: number, color: string): THREE.Mesh {
  return new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, 1, 12),
    new THREE.MeshStandardMaterial({ color, roughness: 0.65 }),
  );
}
function placeLimb(mesh: THREE.Mesh, a: THREE.Vector2, b: THREE.Vector2): void {
  const mid = a.clone().add(b).multiplyScalar(0.5);
  mesh.position.set(mid.x, mid.y, 0);
  mesh.scale.y = a.distanceTo(b);
  mesh.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
}

export function createSoftIkExtensionFalloff(): SoftIkExtensionFalloff {
  const group = new THREE.Group();
  const upper = limb(0.09, "#3a6ea5");
  const fore = limb(0.075, "#d9a583");
  const apple = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 18, 12),
    new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.45 }),
  );
  const handBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.10, 16, 12),
    new THREE.MeshStandardMaterial({ color: "#e8b48c", roughness: 0.6 }),
  );
  group.add(upper, fore, apple, handBall);
  return {
    group,
    update(t, on) {
      const reach = 0.55 + pingpong(phase(t)) * 1.25;
      const target = new THREE.Vector2(-0.9 + reach, 1.45 + Math.sin(phase(t) * TAU) * 0.18);
      apple.position.set(target.x, target.y, 0);
      const [shoulder, elbow, hand] = solveArm(target, on);
      placeLimb(upper, shoulder, elbow);
      placeLimb(fore, elbow, hand);
      handBall.position.set(hand.x, hand.y, 0);
    },
  };
}
