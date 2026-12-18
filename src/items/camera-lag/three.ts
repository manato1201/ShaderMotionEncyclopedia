// カメラの遅延追従(Three.js)
// 被写体は左右に往復し、カメラは位相を遅らせ振幅を弱めて追従する。
// すべて時刻 t の関数で、係数は整数周期なのでループの頭と尻が一致する。
import * as THREE from "three";
import { TAU, fract } from "../../kit/math";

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
  const clothMat = new THREE.MeshStandardMaterial({ color: "#e8a13c", roughness: 0.7 });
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

export const LAG_LOOP = 8;
export const SUBJECT_AMP = 2.6;
export const LAG_PHASE = 0.55;      // 位相の遅れ(rad)。周期 8s では約 0.7 秒
export const FOLLOW_RATIO = 0.82;   // 追従の振幅比

export type LagState = {
  subjectX: number;
  cameraX: number;
  /** 被写体とカメラのずれ(m)。画面の中で被写体が寄る量 */
  lag: number;
  subjectSpeed: number;
};

export function lagState(t: number, on: boolean): LagState {
  const a = fract(t / LAG_LOOP) * TAU;
  const subjectX = Math.sin(a) * SUBJECT_AMP;
  const cameraX = on
    ? Math.sin(a - LAG_PHASE) * SUBJECT_AMP * FOLLOW_RATIO
    : subjectX;
  return {
    subjectX,
    cameraX,
    lag: subjectX - cameraX,
    subjectSpeed: Math.cos(a) * SUBJECT_AMP * (TAU / LAG_LOOP),
  };
}

/** 走る被写体の姿勢。速さで脚の振りを変え、向きは進行方向へ */
export function poseRunner(f: Figure, t: number): LagState {
  const st = lagState(t, true);
  const a = fract(t / LAG_LOOP) * TAU * 10;              // 脚の回転 10 周期
  const amp = Math.min(1, Math.abs(st.subjectSpeed) / 2.2);
  const sL = Math.sin(a);
  const sR = Math.sin(a + Math.PI);
  f.legL.hip.rotation.x = -0.8 * amp * sL;
  f.legR.hip.rotation.x = -0.8 * amp * sR;
  f.legL.knee.rotation.x = Math.max(0, Math.sin(a - 0.9)) * 1.1 * amp;
  f.legR.knee.rotation.x = Math.max(0, Math.sin(a + Math.PI - 0.9)) * 1.1 * amp;
  f.armL.shoulder.rotation.x = -0.8 * amp * sR;
  f.armR.shoulder.rotation.x = -0.8 * amp * sL;
  f.armL.elbow.rotation.x = -1.0;
  f.armR.elbow.rotation.x = -1.0;
  f.torso.rotation.x = 0.22 * amp;
  f.hips.position.y = 0.98 + Math.abs(Math.cos(a)) * 0.06 * amp;
  f.group.position.x = st.subjectX;
  f.group.rotation.y = ((1 - Math.tanh(st.subjectSpeed * 2.5)) / 2) * Math.PI + Math.PI / 2;
  return st;
}
