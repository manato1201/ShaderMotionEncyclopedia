// スミアフレーム(Three.js)
// 剣の振り下ろしの角度カーブと角速度を時刻 t の関数として決め、
// スミアの扇(軌跡の範囲)と濃さを角速度から求める。1 ループ 4 秒で 2 回振る。
import * as THREE from "three";
import { clamp, fract, smoothstep } from "../../kit/math";

export type Figure = {
  group: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: { shoulder: THREE.Group; elbow: THREE.Group };
  armR: { shoulder: THREE.Group; elbow: THREE.Group };
  legL: { hip: THREE.Group; knee: THREE.Group };
  legR: { hip: THREE.Group; knee: THREE.Group };
};

function capsule(r: number, len: number, mat: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), mat);
  mesh.castShadow = true;
  return mesh;
}

/** 関節のあるマネキン(高さ約 1.75)。原点は足元、+Z が正面 */
export function createFigure(): Figure {
  const group = new THREE.Group();
  const clothMat = new THREE.MeshStandardMaterial({ color: "#5a4a8c", roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.55 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: "#3a2e28", roughness: 0.85 });

  const hips = new THREE.Group();
  hips.position.y = 0.98;
  const pelvis = capsule(0.16, 0.14, pantsMat);
  pelvis.scale.set(1.25, 0.72, 0.85);
  hips.add(pelvis);
  group.add(hips);

  const torso = new THREE.Group();
  torso.position.y = 0.08;
  const chest = capsule(0.19, 0.32, clothMat);
  chest.position.y = 0.3;
  chest.scale.set(1.18, 1, 0.78);
  torso.add(chest);
  hips.add(torso);

  const head = new THREE.Group();
  head.position.y = 0.62;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 24), skinMat);
  skull.position.y = 0.12;
  skull.scale.set(0.92, 1.12, 1);
  skull.castShadow = true;
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.147, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.1), hairMat,
  );
  hair.position.y = 0.135;
  hair.scale.set(0.94, 1.05, 1.02);
  head.add(skull, hair);
  torso.add(head);

  const mkArm = (side: 1 | -1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.3, 0.5, 0);
    const upper = capsule(0.062, 0.22, clothMat);
    upper.position.y = -0.16;
    shoulder.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.32;
    const fore = capsule(0.052, 0.2, skinMat);
    fore.position.y = -0.14;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 18, 14), skinMat);
    hand.position.y = -0.3;
    hand.castShadow = true;
    elbow.add(fore, hand);
    shoulder.add(elbow);
    torso.add(shoulder);
    return { shoulder, elbow };
  };
  const mkLeg = (side: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.14, -0.04, 0);
    const thigh = capsule(0.085, 0.28, pantsMat);
    thigh.position.y = -0.21;
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.42;
    const shin = capsule(0.062, 0.28, pantsMat);
    shin.position.y = -0.19;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.26), shoeMat);
    foot.position.set(0, -0.41, 0.06);
    foot.castShadow = true;
    knee.add(shin, foot);
    hip.add(knee);
    hips.add(hip);
    return { hip, knee };
  };
  return {
    group, hips, torso, head,
    armL: mkArm(-1), armR: mkArm(1),
    legL: mkLeg(-1), legR: mkLeg(1),
  };
}

export const SMEAR_LOOP = 4;
/** 剣の角度(度)。150 = 振りかぶり、-40 = 振り下ろし終わり */
export const BLADE_UP = 150;
export const BLADE_DOWN = -40;

export type SmearState = {
  /** 剣の角度(度) */
  angleDeg: number;
  /** 角速度(度/秒) */
  angVelDeg: number;
  /** スミアの扇の角度範囲(度) */
  smearFromDeg: number;
  smearToDeg: number;
  /** スミアの濃さ 0..1 */
  smearOpacity: number;
};

/** 1 回の振り(2 秒)の角度カーブ。構え→振り下ろし 0.18s→保持→戻し */
function swingAngle(lt2: number): number {
  if (lt2 < 0.7) return BLADE_UP + 12 * smoothstep(0, 0.7, lt2);       // 振りかぶり
  if (lt2 < 0.88) {                                                      // 振り下ろし
    const u = (lt2 - 0.7) / 0.18;
    return (BLADE_UP + 12) + (BLADE_DOWN - BLADE_UP - 12) * (u * u * (3 - 2 * u));
  }
  if (lt2 < 1.3) return BLADE_DOWN + 6 * smoothstep(0.88, 1.3, lt2);    // 保持と反動
  const u = (lt2 - 1.3) / 0.7;
  return (BLADE_DOWN + 6) + (BLADE_UP - BLADE_DOWN - 6) * smoothstep(0, 1, u);
}

export function bladeAngle(t: number): number {
  const lt = fract(t / SMEAR_LOOP) * SMEAR_LOOP;
  return swingAngle(lt % 2);
}

export function smearState(t: number, on: boolean): SmearState {
  const eps = 0.008;
  const angVel = (bladeAngle(t + eps) - bladeAngle(t - eps)) / (2 * eps);
  const angle = bladeAngle(t);
  // スミアは少し前の角度から今の角度までの扇。濃さは角速度に比例
  const back = bladeAngle(t - 0.09);
  return {
    angleDeg: angle,
    angVelDeg: angVel,
    smearFromDeg: Math.max(angle, back),
    smearToDeg: Math.min(angle, back),
    smearOpacity: on ? clamp(Math.abs(angVel) / 1600, 0, 1) * 0.55 : 0,
  };
}

/** 剣を振る姿勢。右腕と体幹を剣の角度に従わせる */
export function poseSwing(f: Figure, t: number): SmearState {
  const st = smearState(t, true);
  const a = THREE.MathUtils.degToRad(st.angleDeg);
  // 肩の回転: 剣の角度 150°(上)〜 -40°(下)に対応
  f.armR.shoulder.rotation.x = -(a - Math.PI / 2) - 0.4;
  f.armR.elbow.rotation.x = -0.25 - 0.35 * Math.max(0, Math.sin(a));
  f.armL.shoulder.rotation.x = 0.5 * Math.sin(a) - 0.3;
  f.armL.elbow.rotation.x = -0.9;
  f.torso.rotation.x = 0.28 * Math.cos(a) + 0.12;
  f.torso.rotation.y = -0.3 * Math.sin(a);
  f.legL.hip.rotation.x = -0.4;
  f.legR.hip.rotation.x = 0.35;
  f.legL.knee.rotation.x = 0.5;
  f.legR.knee.rotation.x = 0.35;
  f.hips.position.y = 0.9 - 0.06 * Math.max(0, -Math.cos(a));
  f.head.rotation.x = -0.15 * Math.cos(a);
  return st;
}
