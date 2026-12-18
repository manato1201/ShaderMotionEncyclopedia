/* CCD IK(末端から関節を回す)(Three.js)
   末端側の関節から順に、先端が目標を向くよう角度差(atan2の外積・内積)を足すCCD反復の芯。uv.xが反復回数(1..14)の掃引で、右ほど先端が目標へ届く。
   update(t, on) の t は秒、on=false が比較の off。ループ 5s で頭と尻が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 5;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));

export type CcdIkIteration = { group: THREE.Group; update(t: number, on: boolean): void };

const SEG = 0.55;
export function createCcdIkIteration(): CcdIkIteration {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: "#0f766e", roughness: 0.4 });
  const jointMat = new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.4 });
  const pivots: THREE.Group[] = [];
  let parent: THREE.Object3D = group;
  for (let k = 0; k < 4; k++) {
    const pivot = new THREE.Group();
    pivot.position.y = k === 0 ? 0.2 : SEG;
    const seg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, SEG - 0.12, 6, 14), mat);
    seg.position.y = SEG / 2; pivot.add(seg);
    pivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), jointMat));
    parent.add(pivot); pivots.push(pivot); parent = pivot;
  }
  const targetMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 20, 14),
    new THREE.MeshStandardMaterial({ color: "#ef476f", roughness: 0.35 }),
  );
  group.add(targetMesh);
  return { group, update(t, on) {
    const ph = phase(t);
    const target = new THREE.Vector2(0.95 * Math.cos(ph * TAU), 1.55 + 0.7 * Math.sin(ph * TAU));
    targetMesh.position.set(target.x, target.y, 0);
    const angles = [0.5, -0.7, 0.6, -0.4];
    const iterations = on ? 14 : 1; // off は反復1回では届かない
    for (let it = 0; it < iterations; it++) {
      for (let j = 3; j >= 0; j--) { // 末端側の関節から順に回す(CCD)
        let joint = new THREE.Vector2(0, 0.2);
        let tip = joint.clone(); let ang = 0;
        for (let k = 0; k < 4; k++) {
          if (k === j) joint = tip.clone();
          ang += angles[k]!;
          tip = tip.clone().add(new THREE.Vector2(Math.sin(ang), Math.cos(ang)).multiplyScalar(SEG));
        }
        const toTip = tip.clone().sub(joint); const toTgt = target.clone().sub(joint);
        angles[j] = angles[j]! + Math.atan2(toTip.x * toTgt.y - toTip.y * toTgt.x, toTip.dot(toTgt));
      }
    }
    pivots.forEach((pivot, k) => { pivot.rotation.z = -angles[k]!; });
  } };
}
