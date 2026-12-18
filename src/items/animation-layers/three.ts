// アニメーションレイヤー(Three.js)
// 土台の歩行モーションに、上半身レイヤー(手振り)を部位ごとの重みで重ねる。
// 重みは 0→1→0 と滑らかに出入りし、関節角を線形に混ぜる。すべて時刻 t の関数。
import * as THREE from "three";
import { TAU, fract, lerp, smoothstep } from "../../kit/math";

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
  const clothMat = new THREE.MeshStandardMaterial({ color: "#4a8c6f", roughness: 0.7 });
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

export const LAYER_LOOP = 6;
export const WALK_CYCLES = 6;

export type LayerState = {
  /** 上半身レイヤーの重み 0..1 */
  weight: number;
  walkPhase: number;
  /** 右肩の角度(度)。歩行の腕振りから手振りの上げへ移る */
  rightShoulderDeg: number;
};

/** 上半身レイヤーの重み。出入り各 0.8 秒、保持はその間 */
export function layerWeight(t: number, on: boolean): number {
  if (!on) return 0;
  const lt = fract(t / LAYER_LOOP) * LAYER_LOOP;
  return smoothstep(0.8, 1.6, lt) * (1 - smoothstep(4.4, 5.2, lt));
}

export function layerState(t: number, on: boolean): LayerState {
  const w = layerWeight(t, on);
  const a = fract(t / LAYER_LOOP) * TAU * WALK_CYCLES;
  const walkShoulder = -0.55 * Math.sin(a);              // 右腕の歩行の振り
  const waveShoulder = -2.65;                            // 手振りで腕を上げる角度
  return {
    weight: w,
    walkPhase: a,
    rightShoulderDeg: THREE.MathUtils.radToDeg(lerp(walkShoulder, waveShoulder, w)),
  };
}

/** 歩行+上半身レイヤーの姿勢をマネキンに付ける */
export function poseLayeredWalk(f: Figure, t: number, on: boolean): LayerState {
  const st = layerState(t, on);
  const w = st.weight;
  const a = st.walkPhase;
  const sL = Math.sin(a);
  const sR = Math.sin(a + Math.PI);
  // 脚: 土台の歩行そのまま(重み 0)
  f.legL.hip.rotation.x = -0.58 * sL;
  f.legR.hip.rotation.x = -0.58 * sR;
  f.legL.knee.rotation.x = Math.max(0, Math.sin(a - 0.9)) * 0.85;
  f.legR.knee.rotation.x = Math.max(0, Math.sin(a + Math.PI - 0.9)) * 0.85;
  f.hips.position.y = 0.98 + Math.abs(Math.cos(a)) * 0.045;
  f.hips.rotation.y = 0.14 * sL * (1 - w * 0.5);
  // 左腕: 歩行の振りを少し弱める(重み 0.4)
  f.armL.shoulder.rotation.x = -0.55 * sR * (1 - w * 0.4);
  f.armL.shoulder.rotation.z = 0.1 + w * 0.15;
  f.armL.elbow.rotation.x = -0.45 - 0.2 * sR;
  // 右腕: 歩行の振り → 腕を上げて手を振る(重み 1)
  const wave = Math.sin(fract(t / LAYER_LOOP) * TAU * 12);   // 2 回/s の手振り
  f.armR.shoulder.rotation.x = lerp(-0.55 * sL, -2.65, w);
  f.armR.shoulder.rotation.z = lerp(-0.1, -0.35, w);
  f.armR.elbow.rotation.x = lerp(-0.45 - 0.2 * sL, -0.35 + wave * 0.55, w);
  // 体幹と頭: こちらを向いて挨拶(重み 0.7)
  f.torso.rotation.y = lerp(-0.16 * sL, 0.35, w * 0.7);
  f.head.rotation.y = lerp(0, 0.45, w);
  f.head.rotation.z = lerp(0, Math.sin(fract(t / LAYER_LOOP) * TAU * 6) * 0.06, w);
  return st;
}
