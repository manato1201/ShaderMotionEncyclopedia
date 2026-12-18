// 歩行の腕振りと体幹の反回旋(Three.js)
// その場歩行するマネキン。on は反対側の腕と脚が前に出て、肩と骨盤が逆に回る。
// off は同側の腕と脚が同時に出て、体幹が脚の回転に引きずられる。
// 1 ループ 10 秒で 8 歩行周期(16 歩)。係数はすべて整数周期で頭と尻が一致する。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 10;
export const GAIT_CYCLES = 8;
export type WalkState = { armDeg: number; torsoDeg: number; pelvisDeg: number; cadence: number };

export function walkState(t: number, on: boolean): WalkState {
  const a = phase(t, LOOP) * TAU * GAIT_CYCLES;
  const swing = Math.sin(a);
  return {
    armDeg: THREE.MathUtils.radToDeg(0.62 * swing),
    torsoDeg: THREE.MathUtils.radToDeg(on ? -0.2 * swing : 0.34 * swing),
    pelvisDeg: THREE.MathUtils.radToDeg(0.14 * swing),
    cadence: (GAIT_CYCLES * 2 * 60) / LOOP,
  };
}

function capsule(r: number, len: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), mat);
  m.castShadow = true;
  return m;
}

export function createWalker() {
  const group = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: "#3f6fb5", roughness: 0.7 });
  const pants = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.8 });
  const skin = new THREE.MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.55 });
  const shoe = new THREE.MeshStandardMaterial({ color: "#ff6f61", roughness: 0.6 });

  const hips = new THREE.Group();
  hips.position.y = 0.98;
  const pelvis = capsule(0.16, 0.16, pants);
  pelvis.scale.set(1.25, 0.72, 0.85);
  hips.add(pelvis);
  group.add(hips);

  const torso = new THREE.Group();
  torso.position.y = 0.1;
  const chest = capsule(0.19, 0.34, cloth);
  chest.position.y = 0.3;
  chest.scale.set(1.18, 1, 0.78);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 24), skin);
  head.position.y = 0.78;
  head.scale.set(0.92, 1.12, 1);
  head.castShadow = true;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.145, 32, 16, 0, TAU, 0, Math.PI / 2.2), shoe);
  cap.position.y = 0.8;
  torso.add(chest, head, cap);
  hips.add(torso);

  const mkArm = (side: 1 | -1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.3, 0.52, 0);
    const upper = capsule(0.062, 0.24, cloth);
    upper.position.y = -0.17;
    shoulder.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.34;
    const fore = capsule(0.052, 0.22, skin);
    fore.position.y = -0.15;
    elbow.add(fore);
    shoulder.add(elbow);
    torso.add(shoulder);
    return { shoulder, elbow };
  };
  const mkLeg = (side: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.14, -0.05, 0);
    const thigh = capsule(0.085, 0.3, pants);
    thigh.position.y = -0.22;
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.44;
    const shin = capsule(0.065, 0.3, pants);
    shin.position.y = -0.2;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.26), shoe);
    foot.position.set(0, -0.42, 0.06);
    foot.castShadow = true;
    knee.add(shin, foot);
    hip.add(knee);
    hips.add(hip);
    return { hip, knee };
  };
  const armL = mkArm(-1), armR = mkArm(1);
  const legL = mkLeg(-1), legR = mkLeg(1);

  // ベルトの縞(歩行速度で手前へ流れる)
  const stripes: THREE.Mesh[] = [];
  const stripeMat = new THREE.MeshStandardMaterial({ color: "#3fd8c7", roughness: 0.8 });
  for (let i = 0; i < 14; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.012, 0.07), stripeMat);
    s.position.y = 0.008;
    group.add(s);
    stripes.push(s);
  }

  return {
    group,
    update(t: number, on: boolean) {
      const a = phase(t, LOOP) * TAU * GAIT_CYCLES;
      const sL = Math.sin(a), sR = Math.sin(a + Math.PI);
      legL.hip.rotation.x = -0.58 * sL;
      legR.hip.rotation.x = -0.58 * sR;
      legL.knee.rotation.x = Math.max(0, Math.sin(a - 0.9)) * 0.85;
      legR.knee.rotation.x = Math.max(0, Math.sin(a + Math.PI - 0.9)) * 0.85;
      // on: 腕は反対側の脚と同期 / off: 同側の脚と同期
      armL.shoulder.rotation.x = -0.62 * (on ? sR : sL);
      armR.shoulder.rotation.x = -0.62 * (on ? sL : sR);
      armL.elbow.rotation.x = -0.45 - 0.25 * (on ? sR : sL);
      armR.elbow.rotation.x = -0.45 - 0.25 * (on ? sL : sR);
      const w = walkState(t, on);
      hips.rotation.y = THREE.MathUtils.degToRad(w.pelvisDeg);
      torso.rotation.y = THREE.MathUtils.degToRad(w.torsoDeg);
      torso.rotation.z = on ? 0.02 * sL : 0.09 * sL;
      hips.position.y = 0.98 + Math.abs(Math.cos(a)) * 0.045;
      hips.position.x = 0.03 * sL;
      const belt = (phase(t, LOOP) * GAIT_CYCLES * 1.4) % 0.5;
      stripes.forEach((s, i) => {
        s.position.z = -3.25 + ((i * 0.5 + belt) % 7);
      });
    },
  };
}
