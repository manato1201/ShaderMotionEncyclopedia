// ノックバック(Three.js)
// 打撃→吹き飛び(指数減衰)→立て直し→歩いて復帰、を時刻 t の関数として決める。
// 1 ループ 4 秒: 構え 0–0.8 / 打撃 0.8–1.0 / 吹き飛び 1.0–2.6 / 復帰 2.6–4.0。
import * as THREE from "three";
import { TAU, clamp, fract, smoothstep } from "../../kit/math";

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
  const clothMat = new THREE.MeshStandardMaterial({ color: "#3f6fb5", roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.55 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: "#ffb056", roughness: 0.6 });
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

export const KNOCK_LOOP = 4;
export const HIT_T = 1.0;
export const KNOCK_DISTANCE = 1.6;

export type KnockState = {
  /** 被弾者の後退距離(m) */
  displacement: number;
  /** 後退速度(m/s) */
  velocity: number;
  /** のけぞり角(度) */
  leanBackDeg: number;
  /** 打撃の腕の伸び 0..1 */
  punch: number;
  /** 復帰の歩きの進み 0..1 */
  recover: number;
};

/** 後退距離。打撃後は指数減衰で滑り、復帰区間で歩いて戻る */
export function knockDisplacement(t: number, on: boolean): number {
  if (!on) return 0;
  const lt = fract(t / KNOCK_LOOP) * KNOCK_LOOP;
  if (lt < HIT_T) return 0;
  if (lt < 2.6) return KNOCK_DISTANCE * (1 - Math.exp(-3 * (lt - HIT_T)));
  const u = (lt - 2.6) / 1.4;
  const peak = KNOCK_DISTANCE * (1 - Math.exp(-3 * 1.6));
  return peak * (1 - smoothstep(0, 1, u));
}

export function knockState(t: number, on: boolean): KnockState {
  const lt = fract(t / KNOCK_LOOP) * KNOCK_LOOP;
  const disp = knockDisplacement(t, on);
  const eps = 0.01;
  const velocity = (knockDisplacement(t + eps, on) - knockDisplacement(t - eps, on)) / (2 * eps);
  // のけぞり: 打撃直後に最大、減衰振動で戻る。off でも小さくひるむ
  const dt = lt - HIT_T;
  const flinch = dt > 0 && dt < 1.6
    ? Math.exp(-2.2 * dt) * Math.sin(Math.min(dt * 6, Math.PI * 0.5) + dt * 3)
    : 0;
  return {
    displacement: disp,
    velocity,
    leanBackDeg: (on ? 38 : 9) * Math.max(0, flinch),
    punch: lt < 0.8
      ? -0.35 * smoothstep(0.2, 0.8, lt)                    // 振りかぶり
      : lt < HIT_T
        ? -0.35 + 1.35 * smoothstep(0.8, HIT_T, lt)         // 打ち込み
        : 1 - smoothstep(1.2, 2.0, lt),                    // 引き戻し
    recover: clamp((lt - 2.6) / 1.4),
  };
}

/** 被弾者の姿勢。後退・のけぞり・腕の振り回し・復帰の歩き */
export function poseVictim(f: Figure, t: number, on: boolean): KnockState {
  const st = knockState(t, on);
  const lt = fract(t / KNOCK_LOOP) * KNOCK_LOOP;
  const dt = lt - HIT_T;
  const flail = dt > 0 && dt < 1.6 ? Math.exp(-1.8 * dt) : 0;
  const walkA = st.recover * TAU * 2.5;                     // 復帰は 2.5 歩行周期
  const walking = st.recover > 0 && st.recover < 1 ? Math.sin(st.recover * Math.PI) : 0;
  f.group.position.x = st.displacement;
  f.torso.rotation.x = -THREE.MathUtils.degToRad(st.leanBackDeg);
  f.head.rotation.x = THREE.MathUtils.degToRad(st.leanBackDeg) * 0.6;
  f.armL.shoulder.rotation.x = -2.2 * flail + walking * Math.sin(walkA) * 0.5;
  f.armR.shoulder.rotation.x = -1.7 * flail - walking * Math.sin(walkA) * 0.5;
  f.armL.shoulder.rotation.z = 0.25 + 0.9 * flail;
  f.armR.shoulder.rotation.z = -0.25 - 0.9 * flail;
  f.armL.elbow.rotation.x = -0.4 - 0.8 * flail;
  f.armR.elbow.rotation.x = -0.4 - 0.6 * flail;
  // 脚: 滑る間は前後に開いて踏ん張り、復帰では歩く
  const brace = on && dt > 0 && dt < 1.6 ? Math.exp(-1.2 * dt) : 0;
  f.legL.hip.rotation.x = 0.55 * brace + walking * Math.sin(walkA) * 0.55;
  f.legR.hip.rotation.x = -0.45 * brace - walking * Math.sin(walkA) * 0.55;
  f.legL.knee.rotation.x = 0.35 * brace + walking * Math.max(0, Math.sin(walkA - 0.9)) * 0.7;
  f.legR.knee.rotation.x = 0.5 * brace + walking * Math.max(0, Math.sin(walkA + Math.PI - 0.9)) * 0.7;
  f.hips.position.y = 0.98 - 0.12 * brace + walking * Math.abs(Math.cos(walkA)) * 0.04;
  return st;
}

/** 攻撃者の姿勢。振りかぶって右拳を打ち込む */
export function poseAttacker(f: Figure, t: number): void {
  const st = knockState(t, true);
  const p = st.punch;
  f.torso.rotation.y = -0.55 * clamp(p, -0.35, 1);
  f.torso.rotation.x = 0.18 * Math.max(0, p);
  f.armR.shoulder.rotation.x = -1.55 * Math.max(0, p) + 0.5 * Math.min(0, p);
  f.armR.elbow.rotation.x = -0.15 - 1.5 * (1 - Math.max(0, p)) + 0.6 * Math.min(0, p);
  f.armL.shoulder.rotation.x = -0.7 + 0.4 * Math.max(0, p);
  f.armL.elbow.rotation.x = -1.9;
  f.legL.hip.rotation.x = -0.35 - 0.2 * Math.max(0, p);
  f.legR.hip.rotation.x = 0.4;
  f.legL.knee.rotation.x = 0.45;
  f.legR.knee.rotation.x = 0.3;
  f.hips.position.y = 0.92;
  f.head.rotation.y = 0.3 * clamp(p, -0.35, 1);
}
