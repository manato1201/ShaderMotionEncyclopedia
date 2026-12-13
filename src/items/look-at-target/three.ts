// 目標を見続ける(Three.js)
// 目標は半径 1.9 の円を 6 秒で一周し、高さも上下する。向きは目標への方向ベクトルそのもの。
import * as THREE from "three";
export const LOOP = 6;
export const EYE = new THREE.Vector3(0, 1.15, 0);

export function targetAt(t: number): THREE.Vector3 {
  const a = (2 * Math.PI * t) / LOOP;
  return new THREE.Vector3(1.9 * Math.sin(a), 1.15 + 0.55 * Math.sin(2 * a + 0.6), 1.9 * Math.cos(a) - 0.4);
}

/** 目標へのヨー(度)とピッチ(度)。on=false は正面(0, 0) */
export function aimAt(t: number, on: boolean): { yaw: number; pitch: number } {
  if (!on) return { yaw: 0, pitch: 0 };
  const d = targetAt(t).sub(EYE);
  return {
    yaw: THREE.MathUtils.radToDeg(Math.atan2(d.x, d.z)),
    pitch: THREE.MathUtils.radToDeg(Math.atan2(d.y, Math.hypot(d.x, d.z))),
  };
}
