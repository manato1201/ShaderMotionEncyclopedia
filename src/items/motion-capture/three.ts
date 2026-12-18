// モーションキャプチャ(Three.js)
// 体に付けた反射マーカーの位置をカメラで測り、関節の動きとして復元する。
// ここでは演技(膝上げと腕振り)の関節位置を式で作り、マーカー・骨格・体で見せる。
// 比較用の off は、マーカーの点群だけが見える状態。
import * as THREE from "three";
import { TAU } from "../../kit/math";

export const LOOP = 4;
/** マーカーの数(関節 15 点) */
export const MARKERS = 15;

export type MocapPose = {
  joints: THREE.Vector3[];
  /** 演技の位相 0..1 */
  phase: number;
};

/** 関節の並び: 0腰 1胸 2頭 3左腰 4左膝 5左足首 6右腰 7右膝 8右足首 9左肩 10左肘 11左手首 12右肩 13右肘 14右手首 */
export const BONES: [number, number][] = [
  [0, 1], [1, 2], [0, 3], [3, 4], [4, 5], [0, 6], [6, 7], [7, 8],
  [1, 9], [9, 10], [10, 11], [1, 12], [12, 13], [13, 14], [9, 12], [3, 6],
];

/** 時刻 t の演技: その場で膝を交互に上げ、腕を大きく振る。2 周期/ループ */
export function mocapPose(t: number): MocapPose {
  const phase = ((t % LOOP) + LOOP) % LOOP / LOOP;
  const a = phase * TAU * 2;
  const bob = Math.abs(Math.sin(a)) * 0.07;
  const hip = new THREE.Vector3(0, 0.94 + bob, 0);
  const chest = new THREE.Vector3(Math.sin(a) * 0.05, 1.46 + bob, 0);
  const head = new THREE.Vector3(Math.sin(a) * 0.07, 1.78 + bob, 0);
  const leg = (side: number, lift: number) => {
    const hipJ = hip.clone(); hipJ.z = side * 0.13;
    const knee = new THREE.Vector3(0.10 + lift * 0.38, 0.52 + lift * 0.34 + bob * 0.4, side * 0.16);
    const ankle = new THREE.Vector3(0.02 + lift * 0.30, 0.09 + lift * 0.42, side * 0.17);
    return { hipJ, knee, ankle };
  };
  const liftL = Math.max(Math.sin(a), 0) ** 1.5;
  const liftR = Math.max(-Math.sin(a), 0) ** 1.5;
  const lL = leg(1, liftL);
  const lR = leg(-1, liftR);
  const arm = (side: number, swing: number) => {
    const shoulder = chest.clone(); shoulder.z = side * 0.24;
    const elbow = shoulder.clone().add(new THREE.Vector3(swing * 0.30, -0.28 + Math.abs(swing) * 0.10, side * 0.10));
    const wrist = elbow.clone().add(new THREE.Vector3(swing * 0.34, -0.22 + Math.abs(swing) * 0.22, side * 0.06));
    return { shoulder, elbow, wrist };
  };
  const aL = arm(1, -Math.sin(a));
  const aR = arm(-1, Math.sin(a));
  return {
    phase,
    joints: [
      hip, chest, head,
      lL.hipJ, lL.knee, lL.ankle,
      lR.hipJ, lR.knee, lR.ankle,
      aL.shoulder, aL.elbow, aL.wrist,
      aR.shoulder, aR.elbow, aR.wrist,
    ],
  };
}
