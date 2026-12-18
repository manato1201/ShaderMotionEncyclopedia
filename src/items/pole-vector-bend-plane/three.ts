/* IKのポールベクター(Three.js)
   手の目標位置だけでは肘の向きが決まらない。補助点(ポール)を置くと、
   肘は肩・手・ポールの作る平面の中でポールの側へ曲がる。 */
import * as THREE from "three";
import { clamp } from "../../kit/math";

export const POLE_LOOP = 4;
export const UPPER_LEN = 0.62;
export const FORE_LEN = 0.58;

/** 2 ボーン IK。肩 shoulder から手 target へ届く肘の位置を返す */
export function solveElbow(
  shoulder: THREE.Vector3,
  target: THREE.Vector3,
  pole: THREE.Vector3,
  out: THREE.Vector3,
): THREE.Vector3 {
  const toTarget = target.clone().sub(shoulder);
  const dist = clamp(toTarget.length(), 0.15, UPPER_LEN + FORE_LEN - 0.02);
  const dir = toTarget.normalize();
  // 余弦定理で、肩から肘の射影までの距離と高さを求める
  const a = (UPPER_LEN * UPPER_LEN - FORE_LEN * FORE_LEN + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, UPPER_LEN * UPPER_LEN - a * a));
  // ポールの方向を、肩→手の軸に直交する成分だけ残す
  const poleDir = pole.clone().sub(shoulder);
  poleDir.addScaledVector(dir, -poleDir.dot(dir));
  if (poleDir.lengthSq() < 1e-6) poleDir.set(0, -1, 0);
  poleDir.normalize();
  return out.copy(shoulder).addScaledVector(dir, a).addScaledVector(poleDir, h);
}

/** 肘の内角 [deg] */
export function elbowAngle(shoulder: THREE.Vector3, elbow: THREE.Vector3, target: THREE.Vector3): number {
  const v1 = shoulder.clone().sub(elbow).normalize();
  const v2 = target.clone().sub(elbow).normalize();
  return Math.acos(clamp(v1.dot(v2), -1, 1)) * 57.2958;
}
