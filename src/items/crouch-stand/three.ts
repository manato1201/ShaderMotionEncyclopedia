// しゃがみと起き上がり(Three.js)
// 腰を落とし、膝を前に出し、上体を倒してしゃがむ。足は床に固定し、膝の位置は
// 2 ボーン IK(太もも・すねの長さから解析的に解く)で決める。
// 比較用の off は、膝を曲げずに体全体を縦に縮めるだけの動き。
import * as THREE from "three";
import { clamp, lerp, smoothstep } from "../../kit/math";

/** ループ秒数と体の寸法 */
export const LOOP = 6;
export const BODY = { thigh: 0.46, shin: 0.46, torso: 0.55, hipStand: 0.92, hipCrouch: 0.52 } as const;

export type CrouchPose = {
  /** しゃがみ具合 0(立つ)..1(しゃがむ) */
  crouch: number;
  hip: THREE.Vector3;
  chest: THREE.Vector3;
  head: THREE.Vector3;
  kneeL: THREE.Vector3;
  ankleL: THREE.Vector3;
  kneeR: THREE.Vector3;
  ankleR: THREE.Vector3;
  shoulderL: THREE.Vector3;
  elbowL: THREE.Vector3;
  wristL: THREE.Vector3;
  shoulderR: THREE.Vector3;
  elbowR: THREE.Vector3;
  wristR: THREE.Vector3;
};

/** 時刻 t のしゃがみ具合。立つ→しゃがむ→保持→起き上がる→立つ */
export function crouchAmount(t: number): number {
  const x = ((t % LOOP) + LOOP) % LOOP;
  if (x < 1.0) return 0;
  if (x < 2.2) return smoothstep(1.0, 2.2, x);
  if (x < 3.4) return 1;
  if (x < 4.6) return 1 - smoothstep(3.4, 4.6, x);
  return 0;
}

/** 足首 a と腰 h から膝の位置を解く(2 ボーン IK)。膝は前(+x)へ出る */
function solveKnee(hip: THREE.Vector3, ankle: THREE.Vector3): THREE.Vector3 {
  const L1 = BODY.thigh;
  const L2 = BODY.shin;
  const dx = hip.x - ankle.x;
  const dy = hip.y - ankle.y;
  const d = clamp(Math.hypot(dx, dy), 0.1, L1 + L2 - 1e-4);
  const a1 = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(L1 * L1 - a1 * a1, 0));
  const ux = dx / Math.hypot(dx, dy);
  const uy = dy / Math.hypot(dx, dy);
  // 垂直方向 (uy, -ux) は膝を前(+x)へ出す向き
  return new THREE.Vector3(
    ankle.x + ux * a1 + uy * h,
    ankle.y + uy * a1 - ux * h,
    hip.z,
  );
}

/** 時刻 t の姿勢。on = 膝・腰を曲げる / off = 体全体を縦に縮めるだけ */
export function crouchPose(t: number, on: boolean): CrouchPose {
  const c = crouchAmount(t);
  if (!on) {
    const base = crouchPoseAt(0);
    const k = 1 - 0.38 * c;
    const scale = (v: THREE.Vector3) => new THREE.Vector3(v.x, v.y * k, v.z);
    return {
      crouch: c,
      hip: scale(base.hip), chest: scale(base.chest), head: scale(base.head),
      kneeL: scale(base.kneeL), ankleL: base.ankleL, kneeR: scale(base.kneeR), ankleR: base.ankleR,
      shoulderL: scale(base.shoulderL), elbowL: scale(base.elbowL), wristL: scale(base.wristL),
      shoulderR: scale(base.shoulderR), elbowR: scale(base.elbowR), wristR: scale(base.wristR),
    };
  }
  return crouchPoseAt(c);
}

function crouchPoseAt(c: number): CrouchPose {
  const hip = new THREE.Vector3(lerp(0, -0.18, c), lerp(BODY.hipStand, BODY.hipCrouch, c), 0);
  const ankleL = new THREE.Vector3(0.02, 0.09, 0.15);
  const ankleR = new THREE.Vector3(0.02, 0.09, -0.15);
  const hipL = hip.clone(); hipL.z = 0.13;
  const hipR = hip.clone(); hipR.z = -0.13;
  const lean = lerp(0.05, 0.58, c);   // 上体の前傾(ラジアン)
  const chest = hip.clone().add(new THREE.Vector3(Math.sin(lean), Math.cos(lean), 0).multiplyScalar(BODY.torso));
  const head = chest.clone().add(new THREE.Vector3(Math.sin(lean * 0.7), Math.cos(lean * 0.7), 0).multiplyScalar(0.34));
  const arm = (side: number) => {
    const shoulder = chest.clone(); shoulder.z = side * 0.24;
    const wrist = shoulder.clone().add(new THREE.Vector3(lerp(0.04, 0.46, c), lerp(-0.62, -0.52, c), side * 0.05));
    const elbow = shoulder.clone().lerp(wrist, 0.5).add(new THREE.Vector3(-0.06, -0.05, side * 0.07));
    return { shoulder, elbow, wrist };
  };
  const aL = arm(1);
  const aR = arm(-1);
  return {
    crouch: c, hip, chest, head,
    kneeL: solveKnee(hipL, ankleL), ankleL,
    kneeR: solveKnee(hipR, ankleR), ankleR,
    shoulderL: aL.shoulder, elbowL: aL.elbow, wristL: aL.wrist,
    shoulderR: aR.shoulder, elbowR: aR.elbow, wristR: aR.wrist,
  };
}
