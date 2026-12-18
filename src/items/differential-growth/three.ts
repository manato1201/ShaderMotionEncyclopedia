/* 珊瑚・脳皺の成長模様(微分成長)(Three.js)
   成長で輪が長くなり折れ畳みが深くなる。点は弧長で再配分して間隔を保つ近似で、
   近傍反発を解く完全なシミュレーションではない。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 6;
export const COUNT = 260;
export const FOLDS = 7;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

/** 成長量 g のときの輪の上の点(媒介変数 s) */
export function growthPoint(s: number, g: number): THREE.Vector3 {
  const ang = s * TAU;
  const r = 1.15 * (1 + g * 0.38 * Math.sin(ang * FOLDS + 1.3) + g * 0.18 * Math.sin(ang * 13));
  return new THREE.Vector3(Math.cos(ang) * r, 0.95 + Math.sin(ang) * r * 0.72, Math.sin(ang * 5) * 0.22 * g);
}

/** 弧長表で等間隔に引き直した点列 */
export function growthRing(g: number, count: number): THREE.Vector3[] {
  const seg = 360;
  const pts: THREE.Vector3[] = [];
  const cum: number[] = [0];
  for (let k = 0; k <= seg; k++) pts.push(growthPoint(k / seg, g));
  for (let k = 1; k <= seg; k++) cum.push(cum[k - 1]! + pts[k]!.distanceTo(pts[k - 1]!));
  const total = cum[seg]!;
  const out: THREE.Vector3[] = [];
  let j = 1;
  for (let i = 0; i < count; i++) {
    const target = (i / count) * total;
    while (j < seg && cum[j]! < target) j++;
    const f = (target - cum[j - 1]!) / Math.max(cum[j]! - cum[j - 1]!, 1e-6);
    out.push(pts[j - 1]!.clone().lerp(pts[j]!, f));
  }
  return out;
}

export type DifferentialGrowth = { group: THREE.Group; update(t: number, on: boolean): void };

export function createDifferentialGrowth(): DifferentialGrowth {
  const group = new THREE.Group();
  const rock = new THREE.Mesh(
    new THREE.SphereGeometry(1.25, 24, 16),
    new THREE.MeshStandardMaterial({ color: "#4a4238", roughness: 0.95 }),
  );
  rock.scale.set(1.25, 0.42, 1);
  rock.position.y = 0.05;
  group.add(rock);
  const polyps = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.055, 10, 8),
    new THREE.MeshStandardMaterial({ color: "#e2725b", roughness: 0.6, emissive: "#571f12" }),
    COUNT,
  );
  group.add(polyps);
  const m4 = new THREE.Matrix4();
  return {
    group,
    update(t, on) {
      const g = on ? pingpong(phase(t)) : 0;
      const ring = growthRing(g, COUNT);
      for (let i = 0; i < COUNT; i++) {
        m4.makeTranslation(ring[i]!.x, ring[i]!.y, ring[i]!.z);
        polyps.setMatrixAt(i, m4);
      }
      polyps.instanceMatrix.needsUpdate = true;
    },
  };
}
