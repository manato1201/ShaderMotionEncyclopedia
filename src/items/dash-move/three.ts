// ダッシュ(Three.js)
// 構え→加速→疾走→減速の速度カーブを時刻 t の関数として決め、前傾と脚の回転を速度に従わせる。
// 移動距離は速度の数値積分(固定刻み)で求めるので、同じ t では同じ値になりループも一致する。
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
  const clothMat = new THREE.MeshStandardMaterial({ color: "#c94a3c", roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.55 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: "#f2ead8", roughness: 0.6 });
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

export const DASH_LOOP = 4;
export const JOG_SPEED = 3.0;
export const TOP_SPEED = 9.0;

export type DashState = {
  speed: number;       // m/s
  leanDeg: number;     // 前傾角
  crouch: number;      // 構えの沈み 0..1
  stridePhase: number; // 脚の回転の位相(rad)
  distance: number;    // ループ開始からの移動距離(m)
};

/** 速度カーブ。on=ダッシュ(構え→加速→疾走→減速)、off=一定のジョグ */
export function dashSpeed(t: number, on: boolean): number {
  if (!on) return JOG_SPEED;
  const lt = fract(t / DASH_LOOP) * DASH_LOOP;
  if (lt < 0.6) return 0.4 * (1 - lt / 0.6);                    // 構え: ほぼ止まる
  if (lt < 1.2) return TOP_SPEED * smoothstep(0.6, 1.2, lt);    // 加速
  if (lt < 3.0) return TOP_SPEED - (lt - 1.2) * 0.55;           // 疾走(少し落ちる)
  const u = (lt - 3.0) / 1.0;
  return (TOP_SPEED - 1.8 * 0.55) * (1 - smoothstep(0, 1, u)) + 0.4 * smoothstep(0, 1, u);
}

/** 移動距離(速度の数値積分。刻み固定で決定的) */
export function dashDistance(t: number, on: boolean): number {
  const lt = fract(t / DASH_LOOP) * DASH_LOOP;
  const steps = 200;
  let d = 0;
  for (let i = 0; i < steps; i++) {
    const s = (i + 0.5) / steps * lt;
    d += dashSpeed(s, on) * (lt / steps);
  }
  return d;
}

export function dashState(t: number, on: boolean): DashState {
  const lt = fract(t / DASH_LOOP) * DASH_LOOP;
  const speed = dashSpeed(t, on);
  const distance = dashDistance(t, on);
  const crouch = on
    ? (lt < 0.6 ? smoothstep(0, 0.6, lt) : lt > 3.4 ? smoothstep(3.4, 4.0, lt) : 0)
    : 0;
  return {
    speed,
    leanDeg: on ? clamp(speed / TOP_SPEED, 0, 1) * 34 - crouch * 6 : 6,
    crouch,
    stridePhase: (distance / 1.55) * TAU,   // 1 周期 = 1.55 m
    distance,
  };
}

/** ダッシュの姿勢をマネキンに付ける */
export function poseDash(f: Figure, t: number, on: boolean): DashState {
  const st = dashState(t, on);
  const a = st.stridePhase;
  const amp = clamp(st.speed / TOP_SPEED, 0.15, 1);
  const sL = Math.sin(a);
  const sR = Math.sin(a + Math.PI);
  f.legL.hip.rotation.x = -0.95 * amp * sL - st.crouch * 0.55;
  f.legR.hip.rotation.x = -0.95 * amp * sR + st.crouch * 0.35;
  f.legL.knee.rotation.x = Math.max(0, Math.sin(a - 0.9)) * 1.25 * amp + st.crouch * 0.8;
  f.legR.knee.rotation.x = Math.max(0, Math.sin(a + Math.PI - 0.9)) * 1.25 * amp + st.crouch * 0.5;
  f.armL.shoulder.rotation.x = -0.95 * amp * sR + st.crouch * 0.5;
  f.armR.shoulder.rotation.x = -0.95 * amp * sL - st.crouch * 0.4;
  f.armL.elbow.rotation.x = -1.15 - 0.35 * amp * sR;
  f.armR.elbow.rotation.x = -1.15 - 0.35 * amp * sL;
  f.armL.shoulder.rotation.z = 0.12;
  f.armR.shoulder.rotation.z = -0.12;
  f.torso.rotation.x = THREE.MathUtils.degToRad(st.leanDeg);
  f.torso.rotation.y = 0.16 * amp * sL;
  f.head.rotation.x = -THREE.MathUtils.degToRad(st.leanDeg) * 0.75; // 視線は前へ
  f.hips.position.y = 0.98 - st.crouch * 0.24 + Math.abs(Math.cos(a)) * 0.07 * amp;
  f.hips.rotation.y = -0.1 * amp * sL;
  return st;
}
