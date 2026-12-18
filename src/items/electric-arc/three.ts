// 電撃アーク(Three.js)
// 2 電極間の折れ線を時刻 t の関数として作る。形は 1/12 秒ごとのコマ番号(step)と
// 折れ点の番号のハッシュで決まるので、同じ t では同じ形になり、ループも一致する。
import * as THREE from "three";
import { fract, hash1 } from "../../kit/math";

export const ARC_LOOP = 4;
export const ARC_POINTS = 25;
export const ARC_STEPS_PER_SEC = 12;
export const ARC_AMPLITUDE = 0.34;

export const ELECTRODE_L = new THREE.Vector3(-1.4, 1.55, 0);
export const ELECTRODE_R = new THREE.Vector3(1.4, 1.55, 0);

/** 時刻 t のコマ番号(1 ループで 48 コマ) */
export function arcStep(t: number): number {
  return Math.floor(fract(t / ARC_LOOP) * ARC_LOOP * ARC_STEPS_PER_SEC);
}

/** 主線の折れ点列。両端は電極に固定し、変位は中央ほど大きい */
export function arcPoints(t: number, amplitude = ARC_AMPLITUDE): THREE.Vector3[] {
  const step = arcStep(t);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < ARC_POINTS; i++) {
    const u = i / (ARC_POINTS - 1);
    const p = ELECTRODE_L.clone().lerp(ELECTRODE_R, u);
    const env = Math.sin(u * Math.PI);               // 両端で 0、中央で最大
    // 粗い折れ(4 区間)と細かい折れ(12 区間)を重ねる中点変位の近似
    const coarse = hash1(Math.floor(u * 4) + step * 17, 53) - 0.5;
    const fine = hash1(i + step * 131, 59) - 0.5;
    p.y += (coarse * 1.4 + fine * 0.55) * amplitude * env;
    p.z += (hash1(i + step * 197, 61) - 0.5) * amplitude * 0.8 * env;
    pts.push(p);
  }
  return pts;
}

/** 枝分かれ: 主線の途中から短く伸びる折れ線 */
export function arcBranch(t: number, fromIndex: number, seed: number): THREE.Vector3[] {
  const main = arcPoints(t);
  const start = main[fromIndex]!;
  const step = arcStep(t);
  const dir = new THREE.Vector3(
    (hash1(step + seed, 67) - 0.5) * 0.8,
    hash1(step + seed, 71) > 0.5 ? 1 : -1,
    (hash1(step + seed, 73) - 0.5) * 0.8,
  ).normalize();
  const pts: THREE.Vector3[] = [start.clone()];
  for (let i = 1; i <= 6; i++) {
    const u = i / 6;
    const p = start.clone().addScaledVector(dir, u * 0.55);
    p.y += (hash1(i + step * 31, seed) - 0.5) * 0.14 * u;
    p.x += (hash1(i + step * 37, seed + 1) - 0.5) * 0.14 * u;
    pts.push(p);
  }
  return pts;
}

/** 折れ線の全長(m)と直線からの最大変位(m)。HUD の実値用 */
export function arcMeasure(t: number): { length: number; maxDisp: number; step: number } {
  const pts = arcPoints(t);
  let length = 0;
  let maxDisp = 0;
  for (let i = 0; i < pts.length; i++) {
    if (i > 0) length += pts[i]!.distanceTo(pts[i - 1]!);
    const u = i / (pts.length - 1);
    const straight = ELECTRODE_L.clone().lerp(ELECTRODE_R, u);
    maxDisp = Math.max(maxDisp, pts[i]!.distanceTo(straight));
  }
  return { length, maxDisp, step: arcStep(t) };
}
